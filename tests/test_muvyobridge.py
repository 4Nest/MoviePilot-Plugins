"""MuvyoBridge 联动插件核心引擎与 API 回归测试。"""
from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace
from unittest.mock import MagicMock

from app.core.event import Event
from app.plugins.muvyobridge import MuvyoBridge
from app.plugins.muvyobridge.engine import (
    PathMappingRule,
    build_offline_task_candidate_paths,
    classify_failed_event,
    diff_external_offline_tasks,
    diff_tracked_offline_tasks,
    evaluate_retry_candidates,
    extract_115_share_urls,
    extract_info_hash_from_url,
    extract_offline_urls,
    find_cloud_move_source_rule,
    format_offline_complete_notice,
    format_offline_failed_notice,
    is_monitor_busy,
    map_mp_path_to_mv,
    match_companion_subtitle_rename,
    resolve_cloud_dir_to_strm,
    resolve_cloud_library_base_from_mp_dir,
    summarize_offline_tasks,
    validate_neo_cloud_transfer_paths,
)
from app.schemas.types import EventType


def test_path_mapping_longest_prefix() -> None:
    """路径映射应按最长前缀匹配并自动取文件父目录。"""
    rules = [
        PathMappingRule(mp_prefix="/media/link", mv_cloud_prefix="/media", mv_strm_prefix="/strm"),
        PathMappingRule(
            mp_prefix="/media/link/Anime",
            mv_cloud_prefix="/media/AnimeCloud",
            mv_strm_prefix="/strm/Anime",
            storage="115-anime",
        ),
    ]
    mapped = map_mp_path_to_mv(
        "/media/link/Anime/日番/测试番 (2026)/Season 01/ep01.mkv",
        rules,
        use_parent_dir=True,
    )
    assert mapped is not None
    assert mapped["storage"] == "115-anime"
    assert mapped["cloud_dir"] == "/media/AnimeCloud/日番/测试番 (2026)/Season 01"
    assert mapped["strm_dir"] == "/strm/Anime/日番/测试番 (2026)/Season 01"


def test_classify_and_evaluate_failed_uploads() -> None:
    """失败上传评估应正确区分常规可重试、需清锁重传、需人工核对、冷却中与超限项。"""
    events = [
        {"id": 101, "file_name": "a.mkv", "error": "connection timed out"},
        {
            "id": 102,
            "file_name": "b.mkv",
            "message": "115 已接受上传请求，源文件已保留，请先核对云盘文件，勿重复上传。",
        },
        {"id": 103, "file_name": "c.mkv", "error": "502 bad gateway"},
        {"id": 104, "file_name": "d.mkv", "error": "network reset"},
        {"id": 105, "file_name": "e.mkv", "error": "115 风控拦截"},
    ]
    cat_lock, _ = classify_failed_event(events[1], clear_attempts_before_retry=True)
    assert cat_lock == "clear_lock_retry"
    cat_manual, _ = classify_failed_event(events[1], clear_attempts_before_retry=False)
    assert cat_manual == "manual_confirm"
    cat_risk, _ = classify_failed_event(events[4], clear_attempts_before_retry=True)
    assert cat_risk == "manual_confirm"

    tracker = {
        "103": {"attempts": 1, "last_ts": 1000.0},
        "104": {"attempts": 3, "last_ts": 100.0},
    }
    res = evaluate_retry_candidates(
        failed_events=events,
        retry_tracker=tracker,
        max_retries=3,
        cooldown_minutes=15,
        clear_attempts_before_retry=True,
        now_ts=1200.0,
    )
    assert [e["id"] for e in res["to_retry"]] == [101]
    assert [e["id"] for e in res["to_clear_and_retry"]] == [102]
    assert [e["id"] for e in res["manual_confirm"]] == [105]
    assert [e["id"] for e in res["cooldown"]] == [103]
    assert [e["id"] for e in res["exhausted"]] == [104]


def test_extract_115_share_urls() -> None:
    """应从消息中准确提取 115 分享链接及访问码。"""
    text = "帮忙转存 https://115cdn.com/s/sw3abc12345 访问码：9x2k 谢谢"
    links = extract_115_share_urls(text)
    assert links == [
        {"share_url": "https://115cdn.com/s/sw3abc12345", "receive_code": "9x2k"}
    ]

    text2 = "https://115.com/s/sw3xyz99999?password=abcd"
    assert extract_115_share_urls(text2) == [
        {"share_url": "https://115.com/s/sw3xyz99999?password=abcd", "receive_code": "abcd"}
    ]


def test_upload_retry_cycle_clears_lock_and_retries() -> None:
    """自动巡检应先清理 offline115-attempts/*.json 再强制重传锁失败项，并对风控项去重告警。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "notify": True,
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.clear_offline115_attempts.return_value = {"deleted": 2, "found": 2}
    fake_client.monitor_events.return_value = {
        "items": [
            {"id": 201, "file_name": "ok_retry.mkv", "error": "ReadTimeout"},
            {"id": 202, "file_name": "locked.mkv", "message": "请先核对云盘文件，勿重复上传"},
            {"id": 203, "file_name": "risk.mkv", "error": "115 风控"},
        ]
    }
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    result = plugin.run_upload_retry_cycle(source="test")
    assert result["success"] is True
    assert set(result["retried_ids"]) == {201, 202}
    assert result["manual_confirm_count"] == 1
    fake_client.clear_offline115_attempts.assert_called_once_with(
        attempts_dir="/opt/config/offline115-attempts"
    )
    assert fake_client.batch_retry_monitor_events.call_count == 2
    assert plugin._send_notice.call_count == 2


def test_user_message_share_and_legacy_config_compat() -> None:
    """用户分享链消息应按开关转存，且旧配置残留的 delete_hooks / emby_hooks 应平滑忽略不报错。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "debounce_seconds": 30,
            "transfer_hooks": {"enabled": True, "trigger_monitor_sync": True},
            "delete_hooks": {"enabled": True, "trigger_cleanup_scan": True},
            "emby_hooks": {"enabled": True, "run_mediainfo": True},
            "share_transfer": {"enabled": True, "listen_user_message": True, "default_target_path": "/media/Inbox"},
        }
    )
    assert "transfer_hooks" not in plugin._config
    assert "debounce_seconds" not in plugin._config
    assert "delete_hooks" not in plugin._config
    assert "emby_hooks" not in plugin._config

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    msg_event = Event(
        EventType.UserMessage,
        {"text": "转存一下 https://115.com/s/sw3demo1234 提取码:1a2b"},
    )
    plugin.on_user_message(msg_event)
    fake_client.share_receive.assert_called_once_with(
        share_url="https://115.com/s/sw3demo1234",
        target_path="/media/Inbox",
        storage="115-default",
        receive_code="1a2b",
    )

    # 验证渲染模式与侧栏入口
    assert plugin.get_render_mode() == ("vue", "dist/assets")
    nav = plugin.get_sidebar_nav()
    assert len(nav) == 1 and nav[0]["nav_key"] == "main"
    assert isinstance(SimpleNamespace(ok=True), SimpleNamespace)


def test_resolve_transfer_strm_paths_rules_and_fallback() -> None:
    """整理历史桥接应优先通过本地+MV 规则微秒级换算，未命中项走 /strm/records 短缓存兜底。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "path_mappings": [
                {
                    "mp_prefix": "/media/link",
                    "mv_cloud_prefix": "/media",
                    "mv_strm_prefix": "/media/strm",
                    "storage": "115-default",
                    "enabled": True,
                }
            ],
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.monitor_config.return_value = {
        "rules": [
            {
                "enabled": True,
                "source_dir": "/AnimeBT",
                "target_dir": "/media/Anime",
                "strm_dir": "/media/strm/Anime",
                "target_storage": "115-default",
            }
        ]
    }
    fake_client.strm_records.return_value = {
        "items": [
            {
                "source_path": "/cloud/Other/SpecialFilm (2026).mkv",
                "strm_path": "/media/strm/Other/SpecialFilm (2026).strm",
            }
        ]
    }
    plugin._build_client = MagicMock(return_value=fake_client)

    items = [
        {"id": 1, "dest": "/media/link/Movie/Demo (2026)/Demo.mkv"},
        {"id": 2, "dest": "/media/Series/Show/S01E01.mp4"},
        {"id": 3, "dest": "/AnimeBT/日番/番剧/E01.mkv"},
        {"id": 4, "dest": "/unmapped/SpecialFilm (2026).mkv"},
    ]
    resolved = plugin.resolve_transfer_strm_paths(items)

    assert resolved[1] == {
        "strm_path": "/media/strm/Movie/Demo (2026)/Demo.strm",
        "cloud_path": "/media/Movie/Demo (2026)/Demo.mkv",
    }
    assert resolved[2] == {
        "strm_path": "/media/strm/Series/Show/S01E01.strm",
        "cloud_path": "/media/Series/Show/S01E01.mp4",
    }
    assert resolved[3] == {
        "strm_path": "/media/strm/Anime/日番/番剧/E01.strm",
        "cloud_path": "/media/Anime/日番/番剧/E01.mkv",
    }
    assert resolved[4] == {
        "strm_path": "/media/strm/Other/SpecialFilm (2026).strm",
        "cloud_path": "/cloud/Other/SpecialFilm (2026).mkv",
    }
    fake_client.strm_records.assert_called_once()

    # 同 mp_prefix 本地规则未填 mv_strm_prefix 时，自动用 MediaVault 监控规则的 strm_dir 补齐
    plugin2 = MuvyoBridge()
    plugin2.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "path_mappings": [
                {
                    "mp_prefix": "/media/link",
                    "mv_cloud_prefix": "/media",
                    "mv_strm_prefix": "",
                    "storage": "115-default",
                    "enabled": True,
                }
            ],
        }
    )
    fake_client2 = MagicMock()
    fake_client2.is_configured.return_value = True
    fake_client2.monitor_config.return_value = {
        "rules": [
            {
                "enabled": True,
                "source_dir": "/media/link",
                "target_dir": "/media",
                "strm_dir": "/media/strm",
                "target_storage": "115-default",
            }
        ]
    }
    plugin2._build_client = MagicMock(return_value=fake_client2)
    resolved2 = plugin2.resolve_transfer_strm_paths(
        [{"id": 9, "dest": "/media/link/Movies/Test (2026)/Test.mkv"}]
    )
    assert resolved2[9] == {
        "strm_path": "/media/strm/Movies/Test (2026)/Test.strm",
        "cloud_path": "/media/Movies/Test (2026)/Test.mkv",
    }


def test_upload_retry_pauses_on_cloud_guard_risk_and_recovers() -> None:
    """CloudGuard 风控熔断时自动重试巡检应暂停并推送去重告警，恢复后恢复重试。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "notify": True,
            "upload_retry": {"pause_on_cloud_guard": True},
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.cloud_guard_overview.return_value = {
        "summary": {"paused_drives": 1, "risk_drives": 1},
        "drives": [{"name": "115主盘", "health": "paused", "summary": "触发频率限制"}],
    }
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    res1 = plugin.run_upload_retry_cycle(source="schedule")
    assert res1["paused_by_cloud_guard"] is True
    fake_client.monitor_events.assert_not_called()
    assert plugin._send_notice.call_count == 1

    # 二次仍处于风控状态时不再重复推送告警
    res2 = plugin.run_upload_retry_cycle(source="schedule")
    assert res2["paused_by_cloud_guard"] is True
    assert plugin._send_notice.call_count == 1

    # 风控恢复后正常巡检
    fake_client.cloud_guard_overview.return_value = {
        "summary": {"paused_drives": 0, "risk_drives": 0},
        "drives": [{"name": "115主盘", "health": "healthy", "summary": ""}],
    }
    fake_client.monitor_events.return_value = {"items": []}
    res3 = plugin.run_upload_retry_cycle(source="schedule")
    assert res3.get("paused_by_cloud_guard") is not True
    fake_client.monitor_events.assert_called_once()


def test_p0_api_endpoints_queue_health_browse_and_admin_guard() -> None:
    """新增队列/体检清理/目录浏览/导入映射端点应工作正常且全部受管理员鉴权保护。"""
    import inspect
    from app.db.user_oper import get_current_admin

    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
        }
    )

    for api_def in plugin.get_api():
        deps = [
            getattr(p.default, "dependency", None)
            for p in inspect.signature(api_def["endpoint"]).parameters.values()
        ]
        assert get_current_admin in deps, f"缺少管理员鉴权守卫: {api_def['path']}"

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.browse_cloud.return_value = {
        "current_path": "/media",
        "items": [
            {"name": "Anime", "path": "/media/Anime", "is_dir": True},
            {"name": "readme.txt", "path": "/media/readme.txt", "is_dir": False},
        ],
    }
    fake_client.monitor_skip_delay.return_value = {"ok": True}
    plugin._build_client = MagicMock(return_value=fake_client)

    browse_res = plugin.api_browse_dir(mode="cloud", path="/media", storage="115-default")
    assert browse_res.success is True
    assert len(browse_res.data["items"]) == 1
    assert browse_res.data["items"][0]["name"] == "Anime"

    q_res = plugin.api_queue_action(payload={"action": "skip_delay", "file_path": "/media/link/a.mkv"})
    assert q_res.success is True
    fake_client.monitor_skip_delay.assert_called_once_with(file_path="/media/link/a.mkv")


def test_missing_source_file_never_auto_retries() -> None:
    """源文件不存在错误即使旧配置清空 skip_regex 也应强制跳过自动重试。"""
    events = [
        {
            "id": 41801,
            "file_name": "ep188.mkv",
            "error_message": "源文件不存在：/media/link/Anime/ep188.mkv",
        },
        {
            "id": 41807,
            "file_name": "ep50.mkv",
            "error": "No such file or directory: /media/link/Anime/ep50.mkv",
        },
    ]
    for ev in events:
        cat, _ = classify_failed_event(ev, skip_regex="", clear_attempts_before_retry=True)
        assert cat == "manual_confirm"

    evaluated = evaluate_retry_candidates(
        failed_events=events,
        retry_tracker={},
        skip_regex="",
        clear_attempts_before_retry=True,
    )
    assert evaluated["to_retry"] == []
    assert evaluated["to_clear_and_retry"] == []
    assert [e["id"] for e in evaluated["manual_confirm"]] == [41801, 41807]


def test_offline_url_extraction_hash_and_cloud_strm_mapping() -> None:
    """离线链接提取应自动过滤 115 分享链与聊天普通网址，并正确规范化 Base32/Hex 磁力 hash 及云盘到 STRM 映射。"""
    raw_post = (
        "片源推荐 https://example.com/file.mkv\n"
        "磁力 magnet:?xt=urn:btih:3AD7D61B42B631FB3499E84CFB985305E5F3EDE6&dn=Demo\n"
        "电驴 ed2k://|file|Demo.mkv|1024|AABBCCDD|/\n"
        "115分享 https://115cdn.com/s/sw3abc12345\n"
        "重复磁力 magnet:?xt=urn:btih:3ad7d61b42b631fb3499e84cfb985305e5f3ede6&dn=Demo"
    )
    all_urls = extract_offline_urls(raw_post, include_http=True)
    assert len(all_urls) == 3
    assert all_urls[0] == "https://example.com/file.mkv"
    assert all_urls[1].startswith("magnet:?xt=urn:btih:3AD7D61B")
    assert all_urls[2].startswith("ed2k://|file|")

    strict_urls = extract_offline_urls(raw_post, include_http=False)
    assert len(strict_urls) == 2
    assert all(not u.startswith("https://") for u in strict_urls)

    assert (
        extract_info_hash_from_url("magnet:?xt=urn:btih:3AD7D61B42B631FB3499E84CFB985305E5F3EDE6&dn=x")
        == "3ad7d61b42b631fb3499e84cfb985305e5f3ede6"
    )
    # 32 位 Base32（全 'A' 解码为 20 字节全 0）
    assert extract_info_hash_from_url("magnet:?xt=urn:btih:" + ("A" * 32)) == "0" * 40

    rules = [
        PathMappingRule(mp_prefix="/media/link", mv_cloud_prefix="/media", mv_strm_prefix="/media/strm", storage="115-default"),
        PathMappingRule(mp_prefix="/media/link/Anime", mv_cloud_prefix="/media/Anime", mv_strm_prefix="/media/strm/Anime", storage="115-default"),
    ]
    mapped = resolve_cloud_dir_to_strm("/media/Anime/新番/Season 01", rules, storage="115-default")
    assert mapped == {
        "storage": "115-default",
        "cloud_dir": "/media/Anime/新番/Season 01",
        "strm_dir": "/media/strm/Anime/新番/Season 01",
        "matched_prefix": "/media/Anime",
    }

    summary = summarize_offline_tasks(
        [
            {"status": 0},
            {"status": 1},
            {"status": 2, "display_status": "finished"},
            {"status": -1, "display_status": "failed"},
        ]
    )
    assert summary == {"total": 4, "active": 2, "finished": 1, "failed": 1}


def test_offline_download_api_message_watch_and_post_strm_linkage() -> None:
    """离线下载应支持网页/消息提交、完成追踪后自动通知并按映射触发增量 STRM，及 CloudGuard 解除熔断与安全监控同步。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "notify": True,
            "path_mappings": [
                {
                    "mp_prefix": "/media/link",
                    "mv_cloud_prefix": "/media",
                    "mv_strm_prefix": "/media/strm",
                    "storage": "115-default",
                    "enabled": True,
                }
            ],
            "offline_download": {
                "enabled": True,
                "listen_user_message": True,
                "default_target_path": "/media/Inbox",
                "watch_completion": True,
                "notify_on_complete": True,
                "trigger_strm_after": True,
                "trigger_scrape_after": False,
            },
            "share_transfer": {
                "enabled": True,
                "listen_user_message": True,
                "default_target_path": "/media/Inbox",
                "trigger_strm_after": True,
            },
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.offline_add.return_value = {"ok": True}
    fake_client.offline_quota.return_value = {"surplus": 2978, "count": 3000, "max_size": 500}
    fake_client.offline_routes.return_value = {"drives": [{"slug": "115-default", "route": "native", "type": "115"}]}
    fake_client.share_drives.return_value = {"drives": [{"slug": "115-default", "share_receive": True}]}
    fake_client.monitor_config.return_value = {
        "rules": [
            {"enabled": True, "source_dir": "/media/link", "watch_mode": "realtime_performance"},
            {"enabled": True, "source_dir": "/media/scan", "watch_mode": "scan"},
        ]
    }
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    ih = "3ad7d61b42b631fb3499e84cfb985305e5f3ede6"
    magnet = f"magnet:?xt=urn:btih:{ih}&dn=DemoShow"

    # 1. 消息通道自动识别磁力链接提交离线并登记追踪
    plugin.on_user_message(Event(EventType.UserMessage, {"text": f"帮我离线一下 {magnet} 顺便看 https://example.com"}))
    fake_client.offline_add.assert_called_once_with(
        urls=magnet,
        wp_path="/media/Inbox",
        storage="115-default",
        delete_after_upload=None,
    )
    assert ih in plugin._get_offline_tracker()

    # 2. 巡检发现任务完成 → 发送完成通知 + 自动按映射生成 STRM
    fake_client.offline_tasks.return_value = {
        "tasks": [
            {
                "info_hash": ih,
                "name": "DemoShow.S01",
                "size": 1024 * 1024 * 1024,
                "status": 2,
                "display_status": "finished",
                "status_text": "下载成功",
            }
        ],
        "total": 1,
        "page": 1,
        "page_count": 1,
    }
    watch_res = plugin.run_offline_watch_cycle(source="test")
    assert watch_res["completed"] == 1
    assert plugin._get_offline_tracker() == {}
    fake_client.strm_generate.assert_called_once_with(
        source_dir="/media/Inbox",
        target_dir="/media/strm/Inbox",
        cloud="115-default",
        overwrite=False,
    )

    # 3. 验证离线 REST API（overview / delete / clear）与 CloudGuard 解除熔断
    ov = plugin.api_offline_overview(storage="115-default", page=1)
    assert ov.success is True
    assert ov.data["summary"]["finished"] == 1

    del_res = plugin.api_offline_delete(payload={"info_hash": ih, "del_source_file": True, "storage": "115-default"})
    assert del_res.success is True
    fake_client.offline_delete.assert_called_once_with(info_hash=ih, del_source_file=True, storage="115-default")

    clr_res = plugin.api_offline_clear(payload={"flag": 0, "storage": "115-default"})
    assert clr_res.success is True
    fake_client.offline_clear.assert_called_once_with(flag=0, storage="115-default")

    res_cg = plugin.api_cloud_guard_resume(payload={"slug": "115-default"})
    assert res_cg.success is True
    fake_client.cloud_guard_resume.assert_called_once_with(slug="115-default")

    # 4. diff_tracked_offline_tasks 正确识别失败项
    diff_fail = diff_tracked_offline_tasks(
        {"abc": {"info_hash": "abc", "name": "Bad", "submitted_ts": 100.0}},
        [{"info_hash": "abc", "name": "Bad", "status": -1, "display_status": "failed", "status_text": "离线失败"}],
        now_ts=200.0,
    )
    assert len(diff_fail["failed"]) == 1 and diff_fail["remaining"] == {}


def test_concurrency_guards_prevent_duplicate_organize_and_strm() -> None:
    """全面防重护栏：MV 忙碌拦截清锁、尊重用户 skip_regex、拦截中转 move 目录生成 STRM。"""
    # 1. 用户显式将“勿重复上传”加入 skip_regex 时，优先拦截为 manual_confirm 不绕过
    ev_dup = {"id": 301, "file_name": "a.mkv", "message": "115 已接受上传请求，勿重复上传"}
    cat, _ = classify_failed_event(
        ev_dup,
        skip_regex="勿重复上传|请先核对云盘文件",
        clear_attempts_before_retry=True,
    )
    assert cat == "manual_confirm"

    # 2. is_monitor_busy 正确识别忙碌态
    busy, reason = is_monitor_busy({"processing": 1, "uploading_count": 0, "queued": 0})
    assert busy is True and "处理中" in reason
    idle, _ = is_monitor_busy({"processing": 0, "uploading_count": 0, "queued": 0, "active_uploads": [], "active_tasks": {}})
    assert idle is False

    # 3. find_cloud_move_source_rule 命中云盘 move 中转目录（如 /AnimeBT）
    mv_cfg = {
        "rules": [
            {
                "enabled": True,
                "source_dir": "/AnimeBT",
                "cloud_source": True,
                "target_dir": "/media/Anime",
                "strm_dir": "/media/strm/Anime",
                "mode": "move",
                "watch_mode": "scan",
            }
        ]
    }
    assert find_cloud_move_source_rule("/AnimeBT/Season 1", mv_cfg) is not None
    assert find_cloud_move_source_rule("/media/Anime", mv_cfg) is None

    # 4. MV 忙碌时：自动巡检跳过清锁重传；中转目录拦截 strm_generate
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "upload_retry": {"clear_attempts_before_retry": True, "pause_on_cloud_guard": False},
        }
    )
    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.monitor_config.return_value = mv_cfg
    fake_client.monitor_status.return_value = {"processing": 0, "uploading_count": 1, "queued": 0}
    fake_client.monitor_events.return_value = {"items": [ev_dup]}
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    retry_res = plugin.run_upload_retry_cycle(source="schedule")
    assert retry_res["skipped_clear_busy"] is True
    fake_client.clear_offline115_attempts.assert_not_called()

    strm_res = plugin.api_trigger_action(
        payload={"action": "strm_generate", "source_dir": "/AnimeBT", "target_dir": "/media/strm/Anime"}
    )
    assert strm_res.success is False
    assert "自动拦截" in strm_res.message
    fake_client.strm_generate.assert_not_called()


def test_neo_cloud_transfer_path_guards_and_external_baseline() -> None:
    """校验 NEO 云端整理路径防嵌套护栏、候选路径推导与外部离线任务基线去重。"""
    assert validate_neo_cloud_transfer_paths("/云下载/Movie.2026", "/115中转")[0] is True
    assert validate_neo_cloud_transfer_paths("/", "/115中转")[0] is False
    assert validate_neo_cloud_transfer_paths("/115中转", "/115中转")[0] is False
    assert validate_neo_cloud_transfer_paths("/云下载", "/云下载/中转")[0] is False
    assert validate_neo_cloud_transfer_paths("/115中转/子目录", "/115中转")[0] is False

    parent, cands = build_offline_task_candidate_paths(
        {"name": "Demo.2026", "del_path": "/云下载/Demo.2026", "wp_path": "/云下载"},
        default_wp_path="/默认离线",
    )
    assert parent == "/云下载"
    assert cands == ["/云下载/Demo.2026"]

    # 外部任务首次仅建基线，不触发历史已完成任务
    history_tasks = [
        {"info_hash": "old1", "name": "OldMovie", "status": 2, "display_status": "finished"},
        {"info_hash": "run1", "name": "RunningShow", "status": 1, "display_status": "downloading"},
    ]
    d1 = diff_external_offline_tasks(
        tasks=history_tasks,
        seen_hashes={},
        initialized=False,
        tracked_hashes=set(),
        default_wp_path="/云下载",
        now_ts=100.0,
    )
    assert d1["completed"] == []
    assert d1["baseline_seeded"] == 1
    assert "old1" in d1["next_seen"]
    assert "run1" not in d1["next_seen"]

    # 第二轮：run1 完成且出现秒离新任务 fast2，均被精准捕获且 old1 不再重复
    next_tasks = [
        {"info_hash": "old1", "name": "OldMovie", "status": 2, "display_status": "finished"},
        {"info_hash": "run1", "name": "RunningShow", "status": 2, "display_status": "finished", "file_id": "9901"},
        {"info_hash": "fast2", "name": "FastMovie.mkv", "status": 2, "display_status": "finished"},
    ]
    d2 = diff_external_offline_tasks(
        tasks=next_tasks,
        seen_hashes=d1["next_seen"],
        initialized=True,
        tracked_hashes=set(),
        default_wp_path="/云下载",
        now_ts=200.0,
    )
    assert [it["info_hash"] for it in d2["completed"]] == ["run1", "fast2"]
    assert d2["completed"][0]["file_id"] == "9901"
    assert d2["completed"][0]["wp_path"] == "/云下载"


def test_offline_completion_triggers_neo_u115_transfer_with_retry_and_cleanup() -> None:
    """离线完成后按 file_id/路径定位、支持延迟重试、调用 NEO 115 秒移并清理空目录且跳过源目录 STRM。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "notify": True,
            "path_mappings": [
                {
                    "mp_prefix": "/media/link",
                    "mv_cloud_prefix": "/云下载",
                    "mv_strm_prefix": "/media/strm/dl",
                    "storage": "115-default",
                    "enabled": True,
                }
            ],
            "offline_download": {
                "enabled": True,
                "default_target_path": "/云下载",
                "watch_completion": True,
                "watch_external_tasks": True,
                "trigger_strm_after": True,  # 验证被 NEO 整理接管后不会对源目录误出 STRM
                "trigger_neo_transfer": True,
                "neo_transfer_engine": "neo_storage",
                "neo_transfer_storage": "u115",
                "neo_transfer_target_path": "/115中转",
                "neo_transfer_type": "move",
                "neo_transfer_scrape": False,
                "neo_transfer_type_folder": True,
                "neo_transfer_category_folder": True,
                "neo_transfer_cleanup_empty_dir": True,
            },
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.offline_add.return_value = {"ok": True}
    fake_client.offline_routes.return_value = {
        "drives": [{"slug": "115-default", "cloud_download_default_path": "/云下载"}]
    }
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    fake_storage = MagicMock()
    fake_transfer = MagicMock()
    plugin._get_storage_chain = MagicMock(return_value=fake_storage)
    plugin._get_transfer_chain = MagicMock(return_value=fake_transfer)

    ih = "4bd7d61b42b631fb3499e84cfb985305e5f3ede7"
    plugin._submit_offline_urls(
        raw_text=f"magnet:?xt=urn:btih:{ih}&dn=Frieren",
        wp_path="/云下载",
        source="web",
    )

    # 第一轮：远端已完成，但 115 OpenAPI 目录尚有短暂同步延迟 -> 应延后重试而非丢失任务
    fake_client.offline_tasks.return_value = {
        "tasks": [
            {
                "info_hash": "legacy_old_hash",
                "name": "LegacyMovie",
                "status": 2,
                "display_status": "finished",
            },
            {
                "info_hash": ih,
                "name": "Frieren.S01",
                "file_id": "321001",
                "status": 2,
                "display_status": "finished",
                "status_text": "下载成功",
            },
        ]
    }
    fake_storage.get_file_item.return_value = None
    fake_storage.list_files.return_value = []

    res1 = plugin.run_offline_watch_cycle(source="schedule")
    assert res1["deferred_locate"] == 1
    assert res1["neo_transferred"] == 0
    assert ih in plugin._get_offline_tracker()
    assert plugin._get_offline_tracker()[ih]["transfer_retry"] == 1
    fake_transfer.manual_transfer.assert_not_called()

    # 第二轮：精确路径名字略有差异，但父目录 list_files 按 file_id 精确命中 -> 整理成功并清理空目录
    parent_item = SimpleNamespace(storage="u115", path="/云下载", name="云下载", type="dir", fileid="100")
    task_dir_item = SimpleNamespace(
        storage="u115",
        path="/云下载/Frieren_Renamed_By_115",
        name="Frieren_Renamed_By_115",
        type="dir",
        fileid="321001",
        pickcode="pc321",
    )

    def _fake_get_item(storage: str, path: Path):
        if path.as_posix() == "/云下载":
            return parent_item
        return None

    def _fake_list_files(item):
        if item is parent_item:
            return [task_dir_item]
        if item is task_dir_item:
            return []  # move 后目录已空
        return []

    fake_storage.get_file_item.side_effect = _fake_get_item
    fake_storage.list_files.side_effect = _fake_list_files
    fake_storage.delete_file.return_value = True
    fake_transfer.manual_transfer.return_value = (True, "")

    res2 = plugin.run_offline_watch_cycle(source="schedule")
    assert res2["completed"] == 1
    assert res2["neo_transferred"] == 1
    assert plugin._get_offline_tracker() == {}
    fake_transfer.manual_transfer.assert_called_once_with(
        fileitem=task_dir_item,
        target_storage="u115",
        target_path=Path("/115中转"),
        transfer_type="move",
        scrape=False,
        library_type_folder=True,
        library_category_folder=True,
        background=False,
    )
    fake_storage.delete_file.assert_called_once_with(task_dir_item)
    # 已被 NEO 移走的任务，不得对离线源目录误触发 STRM 生成
    fake_client.strm_generate.assert_not_called()

    # 第三轮：验证外部新建完成任务（如直接在 Muvyo UI 提交）自动被捕获整理，而 legacy_old_hash 永不误触发
    ext_file_item = SimpleNamespace(
        storage="u115",
        path="/云下载/ExternalMovie.2026.mkv",
        name="ExternalMovie.2026.mkv",
        type="file",
        fileid="88002",
        pickcode="pc88002",
    )
    fake_transfer.manual_transfer.reset_mock()
    fake_storage.delete_file.reset_mock()
    fake_storage.get_file_item.side_effect = (
        lambda storage, path: ext_file_item if path.as_posix() == "/云下载/ExternalMovie.2026.mkv" else None
    )
    fake_client.offline_tasks.return_value = {
        "tasks": [
            {"info_hash": "legacy_old_hash", "name": "LegacyMovie", "status": 2, "display_status": "finished"},
            {"info_hash": "ext_new_hash", "name": "ExternalMovie.2026.mkv", "status": 2, "display_status": "finished"},
        ]
    }
    res3 = plugin.run_offline_watch_cycle(source="schedule")
    assert res3["completed"] == 1
    assert res3["neo_transferred"] == 1
    fake_transfer.manual_transfer.assert_called_once_with(
        fileitem=ext_file_item,
        target_storage="u115",
        target_path=Path("/115中转"),
        transfer_type="move",
        scrape=False,
        library_type_folder=True,
        library_category_folder=True,
        background=False,
    )
    # 单文件整理不会误删父目录
    fake_storage.delete_file.assert_not_called()

    # 验证手动补触发 API（POST /offline/transfer）
    fake_transfer.manual_transfer.reset_mock()
    api_res = plugin.api_offline_transfer(
        payload={
            "info_hash": "ext_new_hash",
            "name": "ExternalMovie.2026.mkv",
            "wp_path": "/云下载",
            "storage": "115-default",
        }
    )
    assert api_res.success is True
    assert "/115中转" in api_res.message
    fake_transfer.manual_transfer.assert_called_once()


def test_mv_cloud_proxy_transfer_renames_moves_subtitles_and_generates_strm() -> None:
    """默认 Muvyo 代理模式免 MP 登 115：先改名后秒移、同步伴随字幕、清理空目录并精准生成 STRM。"""
    rules = [
        PathMappingRule(
            mp_prefix="/media/link",
            mv_cloud_prefix="/media",
            mv_strm_prefix="/media/strm",
            storage="115-default",
            enabled=True,
        )
    ]
    assert (
        resolve_cloud_library_base_from_mp_dir("/media/link/Anime/日番", rules)
        == "/media/Anime/日番"
    )
    assert (
        match_companion_subtitle_rename(
            "Show.01.mkv",
            "示例番剧 - S01E01.mkv",
            "Show.01.sc.ass",
        )
        == "示例番剧 - S01E01.sc.ass"
    )

    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://192.168.2.110:7811",
            "mv_api_key": "test-key",
            "path_mappings": [
                {
                    "mp_prefix": "/media/link",
                    "mv_cloud_prefix": "/media",
                    "mv_strm_prefix": "/media/strm",
                    "storage": "115-default",
                    "enabled": True,
                }
            ],
            "offline_download": {
                "enabled": True,
                "default_target_path": "/BT",
                "trigger_neo_transfer": True,
                "neo_transfer_engine": "auto",
                "neo_transfer_target_path": "/media",
                "neo_transfer_type": "move",
                "neo_transfer_cleanup_empty_dir": True,
                "neo_transfer_strm_after": True,
            },
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.monitor_config.return_value = {"rules": []}
    fake_client.ensure_cloud_dir.return_value = "cid_season_01"

    task_dir = {
        "file_id": "dir_9001",
        "name": "[LoliHouse] DemoShow - 01",
        "path": "/BT/[LoliHouse] DemoShow - 01",
        "is_dir": True,
    }
    video_entry = {
        "file_id": "vid_9002",
        "name": "DemoShow.01.mkv",
        "path": "/BT/[LoliHouse] DemoShow - 01/DemoShow.01.mkv",
        "is_dir": False,
        "size": 800 * 1024 * 1024,
    }
    sub_entry = {
        "file_id": "sub_9003",
        "name": "DemoShow.01.sc.ass",
        "path": "/BT/[LoliHouse] DemoShow - 01/DemoShow.01.sc.ass",
        "is_dir": False,
        "size": 45 * 1024,
    }
    browse_calls = {"task_dir": 0}

    def _fake_browse(path: str = "/", storage: str = "115-default", limit: int = 200):
        if path == "/BT":
            return {"data": [task_dir]}
        if path == "/BT/[LoliHouse] DemoShow - 01":
            browse_calls["task_dir"] += 1
            # 第一次递归收集文件，第二次（移动后）校验目录为空
            return {"data": [video_entry, sub_entry] if browse_calls["task_dir"] <= 2 else []}
        return {"data": []}

    fake_client.browse_cloud.side_effect = _fake_browse
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._record_mv_cloud_transfer_history = MagicMock()
    plugin._plan_mv_cloud_file_dest = MagicMock(
        return_value=(
            "/media/Anime/日番/示例番剧 (2026) {tmdb-10001}/Season 01/示例番剧 - S01E01 - [1080p].mkv",
            SimpleNamespace(name="示例番剧"),
            SimpleNamespace(title="示例番剧", type=SimpleNamespace(value="电视剧"), category="日番"),
            "",
        )
    )

    res = plugin.api_offline_transfer(
        payload={
            "info_hash": "hash_demo_1",
            "name": "[LoliHouse] DemoShow - 01",
            "file_id": "dir_9001",
            "wp_path": "/BT",
            "storage": "115-default",
        }
    )
    assert res.success is True
    assert res.data["moved_count"] == 1
    assert res.data["sub_moved_count"] == 1
    assert res.data["cleaned_empty_dir"] is True
    fake_client.ensure_cloud_dir.assert_called_with(
        "/media/Anime/日番/示例番剧 (2026) {tmdb-10001}/Season 01",
        storage="115-default",
        cid_cache={},
    )
    # move 模式先改名后移入目标目录，且同步改名并移入伴随字幕
    fake_client.rename_115.assert_any_call(
        file_id="vid_9002",
        new_name="示例番剧 - S01E01 - [1080p].mkv",
        storage="115-default",
    )
    fake_client.rename_115.assert_any_call(
        file_id="sub_9003",
        new_name="示例番剧 - S01E01 - [1080p].sc.ass",
        storage="115-default",
    )
    fake_client.move_115.assert_any_call(
        file_ids=["vid_9002"],
        target_cid="cid_season_01",
        storage="115-default",
    )
    fake_client.move_115.assert_any_call(
        file_ids=["sub_9003"],
        target_cid="cid_season_01",
        storage="115-default",
    )
    fake_client.delete_115.assert_called_once_with(
        ["dir_9001"],
        storage="115-default",
        delete_strm=False,
    )
    fake_client.strm_generate.assert_called_once_with(
        source_dir="/media/Anime/日番/示例番剧 (2026) {tmdb-10001}/Season 01",
        target_dir="/media/strm/Anime/日番/示例番剧 (2026) {tmdb-10001}/Season 01",
        cloud="115-default",
        overwrite=False,
    )


def test_external_offline_tasks_filter_by_watch_dir_cid() -> None:
    """外部离线任务应按目标离线目录 CID（如 /BT）精准过滤，静默跳过其他目录任务。"""
    tasks = [
        {
            "info_hash": "hash_bt_ok",
            "name": "TargetShow.E01.mkv",
            "status": 2,
            "file_id": "fid_1",
            "wp_path_id": "cid_bt_folder",
        },
        {
            "info_hash": "hash_other_dir",
            "name": "SomeBDMV.COMPLETE.BLURAY",
            "status": 2,
            "file_id": "fid_2",
            "wp_path_id": "cid_cloud_download",
        },
        {
            "info_hash": "hash_root_dir",
            "name": "RootFile.mkv",
            "status": 2,
            "file_id": "fid_3",
            "wp_path_id": "0",
        },
    ]
    res = diff_external_offline_tasks(
        tasks=tasks,
        seen_hashes={},
        initialized=True,
        default_wp_path="/BT",
        storage="115-default",
        allowed_wp_path_ids={"cid_bt_folder"},
        now_ts=1700000000.0,
    )
    assert len(res["completed"]) == 1
    assert res["completed"][0]["info_hash"] == "hash_bt_ok"
    assert res["completed"][0]["wp_path_id"] == "cid_bt_folder"
    assert res["skipped_other_dir"] == 2
    assert "hash_other_dir" in res["next_seen"]
    assert "hash_root_dir" in res["next_seen"]


def test_format_offline_complete_notice_groups_episodes_and_protects_path() -> None:
    """单作品入库（含部分失败）、全失败离线与离线失败通知均应输出整齐展开的任务表与表内等宽目录，并通过 TG Rich HTML 校验。"""
    from app.helper.notification_template_editor import validate_telegram_rich_html
    from app.modules.telegram.rich import build_rich_message

    media = [
        {
            "title": "二十世纪电气目录",
            "year": "2026",
            "media_type": "电视剧",
            "category": "日番",
            "season": 1,
            "episode": 6,
            "size": 826977905,
            "image": "https://image.tmdb.org/t/p/w780/backdrop.jpg",
            "orig_name": "[Sakurato] Nijuuseiki Denki Mokuroku [06].mkv",
            "dest_dir": "/media/Anime/日番/二十世纪电气目录 (2026) {tmdb-153217}/Season 01",
            "dest_name": "二十世纪电气目录 - S01E06.mkv",
            "strm_generated": True,
        },
        {
            "title": "二十世纪电气目录",
            "year": "2026",
            "media_type": "电视剧",
            "category": "日番",
            "season": 1,
            "episode": 5,
            "size": 585548086,
            "image": "https://image.tmdb.org/t/p/w780/backdrop.jpg",
            "orig_name": "[Sakurato] Nijuuseiki Denki Mokuroku [05].mkv",
            "dest_dir": "/media/Anime/日番/二十世纪电气目录 (2026) {tmdb-153217}/Season 01",
            "dest_name": "二十世纪电气目录 - S01E05.mkv",
            "strm_generated": True,
        },
        {
            "title": "二十世纪电气目录",
            "year": "2026",
            "media_type": "电视剧",
            "category": "日番",
            "season": 1,
            "episode": 7,
            "size": 926344428,
            "image": "https://image.tmdb.org/t/p/w780/backdrop.jpg",
            "orig_name": "[Sakurato] Nijuuseiki Denki Mokuroku [07].mkv",
            "dest_dir": "/media/Anime/日番/二十世纪电气目录 (2026) {tmdb-153217}/Season 01",
            "dest_name": "二十世纪电气目录 - S01E07.mkv",
            "strm_generated": True,
        },
    ]
    notice = format_offline_complete_notice(completed_tasks=[], transferred_media=media)
    assert notice["title"] == "二十世纪电气目录 (2026) 离线入库完成"
    assert notice["image"] == "https://image.tmdb.org/t/p/w780/backdrop.jpg"
    assert "分类：电视剧 / 日番" in notice["text"]
    assert "集数：S01E05–E07（共 3 集）" in notice["text"]
    assert "STRM：已生成" in notice["text"]
    assert "目录：/media/Anime/日番/二十世纪电气目录 (2026) {tmdb-153217}/Season 01" in notice["text"]
    assert "[Sakurato] Nijuuseiki Denki Mokuroku [05].mkv" in notice["text"]

    # 1) 单作品全成功 Rich HTML 协议与排版校验：目录嵌在主表末行 <code> 内、任务表折叠在 <details> 且按 E05→E06→E07 升序
    rich_html = notice.get("telegram_rich_html") or ""
    errors, warnings = validate_telegram_rich_html(rich_html)
    assert errors == [], f"Rich HTML 校验失败: {errors}"
    assert warnings == [], f"Rich HTML 存在警告: {warnings}"
    rich_payload, _ = build_rich_message(
        title=notice["title"],
        text=notice["text"],
        image_url=notice["image"],
        rich_html=rich_html,
    )
    html = rich_payload.get("html") or ""
    assert "<details><summary>任务明细（3 项）</summary><table" in html
    assert "<i>" not in html and "<em>" not in html
    assert "<code>/media/Anime/日番/二十世纪电气目录 (2026) {tmdb-153217}/Season 01</code>" in html
    assert "https://image.tmdb.org/t/p/w780/backdrop.jpg" in html
    assert html.index("S01E05") < html.index("S01E06") < html.index("S01E07")
    assert "[Sakurato] Nijuuseiki Denki Mokuroku [05].mkv" in html

    # 2) 单作品部分失败（如图 2 场景）：明确列出失败任务名与精简原因
    partial_notice = format_offline_complete_notice(
        completed_tasks=[],
        transferred_media=media,
        failed_items=[
            {
                "name": "[Sakurato] Nijuuseiki Denki Mokuroku [04].mkv",
                "reason": "浏览 115 目录超时: HTTPConnectionPool Read timed out",
                "size": 700_000_000,
            }
        ],
    )
    p_html = partial_notice["telegram_rich_html"]
    p_errs, p_warns = validate_telegram_rich_html(p_html)
    assert p_errs == [] and p_warns == []
    assert "3 成功 · 1 失败" in p_html
    assert "[Sakurato] Nijuuseiki Denki Mokuroku [04].mkv" in p_html
    assert "目录读取超时" in p_html
    assert "<details><summary>任务明细（4 项）</summary><table" in p_html
    assert "<footer>" in p_html

    # 3) 全部识别失败离线完成（如图 1 场景）：/BT 包 <code> 不变蓝、状态去重聚合、任务 01..08 顺序收进折叠表格
    raw_tasks = [
        {
            "info_hash": f"ih_{i}",
            "name": f"[Yuuki] Saikyou Soubi - 0{i} [1080p x265 Ma10p AAC].mkv",
            "size": 230 * 1024 * 1024,
            "storage": "115-default",
            "wp_path": "/BT",
        }
        for i in range(8, 0, -1)
    ]
    failed_all_items = [
        {
            "name": t["name"],
            "reason": f"{t['name']}: 未识别到媒体信息",
            "size": t["size"],
        }
        for t in raw_tasks
    ]
    unmatched_notice = format_offline_complete_notice(
        completed_tasks=raw_tasks,
        transferred_media=[],
        failed_items=failed_all_items,
    )
    u_html = unmatched_notice["telegram_rich_html"]
    u_errs, u_warns = validate_telegram_rich_html(u_html)
    assert u_errs == [] and u_warns == []
    assert "<details><summary>任务明细（8 项）</summary><table" in u_html
    assert "<code>/BT</code>" in u_html
    assert "8 项未识别媒体信息" in u_html
    # 按自然序 01 -> 08 排列且全部 8 条完整展示
    assert u_html.index("Saikyou Soubi - 01") < u_html.index("Saikyou Soubi - 08")
    assert "<code>01</code>" in u_html and "<code>08</code>" in u_html

    # 4) 离线下载失败卡片
    fail_notice = format_offline_failed_notice(
        [{"name": "Demo.mkv", "status_text": "超时", "storage": "115-default", "wp_path": "/BT"}]
    )
    assert fail_notice["title"] == "Muvyo 离线下载失败"
    assert "Demo.mkv" in fail_notice["text"]
    f_errs, f_warns = validate_telegram_rich_html(fail_notice["telegram_rich_html"])
    assert f_errs == [] and f_warns == []
    assert "<code>/BT</code>" in fail_notice["telegram_rich_html"]


def test_batch_offline_transfer_with_tmdbid_dedups_strm_and_persists_status() -> None:
    """批量指定 TMDB ID 整理多集时应透传 override_tmdbid、仅触发 1 次目标目录 STRM 并落盘整理状态。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://192.168.2.110:7811",
            "mv_api_key": "test-key",
            "notify": True,
            "path_mappings": [
                {
                    "mp_prefix": "/media/link",
                    "mv_cloud_prefix": "/media",
                    "mv_strm_prefix": "/media/strm",
                    "storage": "115-default",
                    "enabled": True,
                }
            ],
            "offline_download": {
                "enabled": True,
                "default_target_path": "/BT",
                "trigger_neo_transfer": True,
                "neo_transfer_engine": "auto",
                "neo_transfer_target_path": "/media",
                "neo_transfer_type": "move",
                "neo_transfer_cleanup_empty_dir": True,
                "neo_transfer_strm_after": True,
                "notify_on_complete": True,
            },
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.monitor_config.return_value = {"rules": []}
    fake_client.ensure_cloud_dir.return_value = "cid_s01"
    fake_client.strm_generate_status.return_value = {"running": False}

    def _fake_browse(path: str = "/", storage: str = "115-default", limit: int = 200):
        if path == "/BT":
            return {
                "data": [
                    {"file_id": "d1", "name": "[Yuuki] Saikyou Soubi - 01.mkv", "path": "/BT/[Yuuki] Saikyou Soubi - 01.mkv", "is_dir": False, "size": 500_000_000},
                    {"file_id": "d2", "name": "[Yuuki] Saikyou Soubi - 02.mkv", "path": "/BT/[Yuuki] Saikyou Soubi - 02.mkv", "is_dir": False, "size": 520_000_000},
                ]
            }
        return {"data": []}

    fake_client.browse_cloud.side_effect = _fake_browse
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._record_mv_cloud_transfer_history = MagicMock()
    plugin._send_notice = MagicMock()

    seen_tmdbid = []

    def _fake_plan(cloud_path, explicit_target_dir, storage, mapping_rules, custom_words, media_cache, ep_cache, override_tmdbid=None, override_mtype="", override_season=None):
        seen_tmdbid.append((override_tmdbid, override_mtype, override_season))
        ep = 1 if "01" in cloud_path else 2
        return (
            f"/media/Anime/日番/测试番剧 (2026) {{tmdb-283692}}/Season 01/测试番剧 - S01E{ep:02d}.mkv",
            SimpleNamespace(name="测试番剧", begin_season=1, begin_episode=ep),
            SimpleNamespace(title="测试番剧", year="2026", type=SimpleNamespace(value="电视剧"), category="日番", backdrop_path="https://example.com/bg.jpg"),
            "",
        )

    plugin._plan_mv_cloud_file_dest = _fake_plan
    res = plugin.api_offline_transfer(
        payload={
            "tmdbid": 283692,
            "mtype": "电视剧",
            "season": 1,
            "wp_path": "/BT",
            "storage": "115-default",
            "sync": True,
            "tasks": [
                {"info_hash": "hash_ep1", "name": "[Yuuki] Saikyou Soubi - 01.mkv", "file_id": "d1"},
                {"info_hash": "hash_ep2", "name": "[Yuuki] Saikyou Soubi - 02.mkv", "file_id": "d2"},
            ],
        }
    )
    assert res.success is True
    assert res.data["ok_count"] == 2
    assert seen_tmdbid == [(283692, "电视剧", 1), (283692, "电视剧", 1)]
    # 同一个目标目录只触发 1 次精准 STRM 生成
    fake_client.strm_generate.assert_called_once_with(
        source_dir="/media/Anime/日番/测试番剧 (2026) {tmdb-283692}/Season 01",
        target_dir="/media/strm/Anime/日番/测试番剧 (2026) {tmdb-283692}/Season 01",
        cloud="115-default",
        overwrite=False,
    )
    # 整理状态已落盘
    recs = plugin._get_offline_transfer_records()
    assert recs["hash_ep1"]["status"] == "ok"
    assert recs["hash_ep2"]["status"] == "ok"
    # 合并发 1 条带海报双栏通知（含 telegram_rich_html 任务明细表）
    plugin._send_notice.assert_called_once()
    call_args = plugin._send_notice.call_args
    assert "测试番剧 (2026) 离线入库完成" == call_args.args[0]
    assert "S01E01–E02（共 2 集）" in call_args.args[1]
    assert call_args.kwargs.get("image") == "https://example.com/bg.jpg"
    rich_html = call_args.kwargs.get("telegram_rich_html") or ""
    assert "<code>S01E01</code>" in rich_html and "<code>S01E02</code>" in rich_html
    assert "[Yuuki] Saikyou Soubi - 01.mkv" in rich_html
    assert "<code>/media/Anime/日番/测试番剧 (2026) {tmdb-283692}/Season 01</code>" in rich_html

    # 验证 preview_notice 管理员预览动作可直接推送模拟卡片
    plugin._send_notice.reset_mock()
    prev_res = plugin.api_trigger_action(payload={"action": "preview_notice", "scene": "all"})
    assert prev_res.success is True
    assert len(prev_res.data["sent_titles"]) == 2
    assert plugin._send_notice.call_count == 2


def test_muvyobridge_auto_migrates_legacy_mediavaultbridge_config_and_data() -> None:
    """首次从旧插件 ID (MediaVaultBridge) 切换到 MuvyoBridge 时应自动继承配置与运行记录。"""
    plugin = MuvyoBridge()
    # 先写入旧插件 ID 下的配置与持久化数据
    plugin.update_config(
        {
            "enabled": True,
            "mv_url": "http://192.168.2.110:7811",
            "mv_api_key": "legacy-secret-key",
            "default_storage": "115-default",
        },
        plugin_id="MediaVaultBridge",
    )
    plugin.save_data(
        "offline_transfer_records",
        {"ih_old": {"status": "ok", "target_path": "/media/Anime/Demo"}},
        plugin_id="MediaVaultBridge",
    )
    # 清除新插件数据以模拟首次安装
    plugin.del_data("legacy_migrated")
    plugin.del_data("offline_transfer_records")

    plugin.init_plugin(None)
    assert plugin.get_state() is True
    assert plugin._config["mv_url"] == "http://192.168.2.110:7811"
    assert plugin._config["mv_api_key"] == "legacy-secret-key"
    assert plugin.get_data("offline_transfer_records")["ih_old"]["status"] == "ok"
    assert plugin.get_data("legacy_migrated") is True


def test_offline_overview_caches_remote_calls_and_overlays_live_transfer_status() -> None:
    """api_offline_overview 应命中 20s 缓存避免重复打远端，但始终实时叠加最新整理状态，并在 force=True 或写操作后失效。"""
    plugin = MuvyoBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://192.168.2.110:7811",
            "mv_api_key": "test-key",
            "default_storage": "115-default",
        }
    )
    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.offline_routes.return_value = {"drives": [{"slug": "115-default", "is_default": True}]}
    fake_client.offline_tasks.return_value = {
        "tasks": [{"info_hash": "ih_cache_1", "name": "Demo.mkv", "status": 2}],
        "total": 1,
        "page": 1,
        "page_count": 1,
    }
    fake_client.offline_quota.return_value = {"surplus": 100, "count": 1000}
    fake_client.share_drives.return_value = {"drives": []}
    plugin._build_client = MagicMock(return_value=fake_client)

    r1 = plugin.api_offline_overview(storage="115-default", page=1)
    assert r1.success is True
    assert fake_client.offline_tasks.call_count == 1
    assert "neo_transfer" not in r1.data["tasks"][0]

    # 更新本地整理状态后再次调用：命中缓存不重打远端，但返回结果已实时叠加最新 neo_transfer
    plugin._save_offline_transfer_record("ih_cache_1", status="ok", message="已入库", target_path="/media/Demo")
    r2 = plugin.api_offline_overview(storage="115-default", page=1)
    assert r2.success is True
    assert fake_client.offline_tasks.call_count == 1
    assert r2.data["tasks"][0]["neo_transfer"]["status"] == "ok"

    # force=True 强制击穿缓存重拉远端
    r3 = plugin.api_offline_overview(storage="115-default", page=1, force=True)
    assert r3.success is True
    assert fake_client.offline_tasks.call_count == 2
