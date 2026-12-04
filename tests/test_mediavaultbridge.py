"""MediaVaultBridge 联动插件核心引擎与 API 回归测试。"""
from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import MagicMock

from app.core.event import Event
from app.plugins.mediavaultbridge import MediaVaultBridge
from app.plugins.mediavaultbridge.engine import (
    PathMappingRule,
    classify_failed_event,
    evaluate_retry_candidates,
    extract_115_share_urls,
    map_mp_path_to_mv,
    select_monitor_sync_rule_indices,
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


def test_delete_hook_and_user_message_share() -> None:
    """删片事件与用户分享链消息应按开关调用对应 MediaVault 接口。"""
    plugin = MediaVaultBridge()
    plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "delete_hooks": {"enabled": True, "trigger_cleanup_scan": True, "trigger_orphan_scan": True},
            "share_transfer": {"enabled": True, "listen_user_message": True, "default_target_path": "/media/Inbox"},
        }
    )

    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    plugin._build_client = MagicMock(return_value=fake_client)
    plugin._send_notice = MagicMock()

    del_event = Event(
        EventType.HistoryDeleted,
        {"dest": "/media/link/Movie/Demo (2026)/demo.mkv"},
    )
    plugin.on_history_deleted(del_event)
    fake_client.strm_cleanup_scan.assert_called_once()
    fake_client.orphan_index_scan.assert_called_once()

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


def test_transfer_hook_skips_realtime_and_targets_exact_rule_idx() -> None:
    """默认不触发冗余监控同步；开启时自动跳过实时监控规则且仅按命中的非实时规则索引精确同步。"""
    monitor_cfg = {
        "rules": [
            {
                "enabled": True,
                "source_dir": "/media/link",
                "target_dir": "/media",
                "watch_mode": "realtime_performance",
            },
            {
                "enabled": False,
                "source_dir": "/media/disabled",
                "target_dir": "/media",
                "watch_mode": "scan",
            },
            {
                "enabled": True,
                "source_dir": "/media/scan_inbox",
                "target_dir": "/media",
                "watch_mode": "scan",
            },
            {
                "enabled": True,
                "source_dir": "/AnimeBT",
                "target_dir": "/media/Anime",
                "watch_mode": "scan",
            },
        ]
    }

    plan_rt = select_monitor_sync_rule_indices(
        ["/media/link/Anime/Show/S01E01.mkv"],
        monitor_cfg,
        skip_realtime=True,
    )
    assert plan_rt["rule_indices"] == []
    assert len(plan_rt["skipped_realtime"]) == 1
    assert plan_rt["skipped_realtime"][0]["rule_idx"] == 0

    plan_scan = select_monitor_sync_rule_indices(
        [
            "/media/link/Anime/Show/S01E01.mkv",
            "/media/scan_inbox/Movie/Demo.mkv",
        ],
        monitor_cfg,
        skip_realtime=True,
    )
    assert plan_scan["rule_indices"] == [2]
    assert len(plan_scan["skipped_realtime"]) == 1

    # 默认配置下 trigger_monitor_sync 为 False，且无其他入库动作时不启动防抖定时器
    default_plugin = MediaVaultBridge()
    default_plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
        }
    )
    assert default_plugin._config["transfer_hooks"]["trigger_monitor_sync"] is False
    default_plugin.on_transfer_complete(
        Event(EventType.TransferComplete, {"dest": "/media/link/Anime/ep01.mkv"})
    )
    assert default_plugin._debounce_timer is None

    # 即使旧配置显式开启 trigger_monitor_sync=True，命中实时规则也不调用 trigger-sync
    legacy_plugin = MediaVaultBridge()
    legacy_plugin.init_plugin(
        {
            "enabled": True,
            "mv_url": "http://127.0.0.1:7811",
            "mv_api_key": "test-key",
            "transfer_hooks": {"enabled": True, "trigger_monitor_sync": True},
        }
    )
    fake_client = MagicMock()
    fake_client.is_configured.return_value = True
    fake_client.monitor_config.return_value = monitor_cfg
    legacy_plugin._build_client = MagicMock(return_value=fake_client)

    legacy_plugin._pending_paths = ["/media/link/Anime/Show/S01E01.mkv"]
    legacy_plugin._flush_pending_transfers()
    fake_client.trigger_monitor_sync.assert_not_called()

    # 命中非实时规则时仅按精确 rule_idx=2 触发，绝不传 -1 波及 /AnimeBT
    legacy_plugin._pending_paths = ["/media/scan_inbox/Movie/Demo.mkv"]
    legacy_plugin._flush_pending_transfers()
    fake_client.trigger_monitor_sync.assert_called_once_with(rule_idx=2, full=False)
