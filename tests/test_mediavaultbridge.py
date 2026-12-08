"""MediaVaultBridge 联动插件核心引擎与 API 回归测试。"""
from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import MagicMock

from app.core.event import Event
from app.plugins.mediavaultbridge import MediaVaultBridge
from app.plugins.mediavaultbridge.engine import (
    PathMappingRule,
    classify_failed_event,
    diff_tracked_offline_tasks,
    evaluate_retry_candidates,
    extract_115_share_urls,
    extract_info_hash_from_url,
    extract_offline_urls,
    find_cloud_move_source_rule,
    is_monitor_busy,
    map_mp_path_to_mv,
    resolve_cloud_dir_to_strm,
    summarize_offline_tasks,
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
    plugin = MediaVaultBridge()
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
    plugin = MediaVaultBridge()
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
    plugin = MediaVaultBridge()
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
    plugin2 = MediaVaultBridge()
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
    plugin = MediaVaultBridge()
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

    plugin = MediaVaultBridge()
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
    fake_client.strm_cleanup_execute.return_value = {"deleted": 2}
    fake_client.strm_play_health_regenerate.return_value = {"queued": 1}
    plugin._build_client = MagicMock(return_value=fake_client)

    browse_res = plugin.api_browse_dir(mode="cloud", path="/media", storage="115-default")
    assert browse_res.success is True
    assert len(browse_res.data["items"]) == 1
    assert browse_res.data["items"][0]["name"] == "Anime"

    q_res = plugin.api_queue_action(payload={"action": "skip_delay", "file_path": "/media/link/a.mkv"})
    assert q_res.success is True
    fake_client.monitor_skip_delay.assert_called_once_with(file_path="/media/link/a.mkv")

    cl_res = plugin.api_strm_cleanup_execute(payload={"items": [{"id": 1}, {"id": 2}]})
    assert cl_res.success is True
    fake_client.strm_cleanup_execute.assert_called_once()

    ph_res = plugin.api_strm_play_health_action(payload={"keys": ["k1"], "action": "regenerate"})
    assert ph_res.success is True
    fake_client.strm_play_health_regenerate.assert_called_once_with(keys=["k1"])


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
    plugin = MediaVaultBridge()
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
    plugin = MediaVaultBridge()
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
