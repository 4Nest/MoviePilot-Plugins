"""MoviePilot V2 Muvyo 联动管家插件。"""
from __future__ import annotations

import copy
from concurrent.futures import ThreadPoolExecutor
import threading
import time
from datetime import datetime
from pathlib import Path, PurePosixPath
from typing import Any, Dict, List, Optional, Tuple

from apscheduler.triggers.cron import CronTrigger
from fastapi import Body, Depends

from app import schemas
from app.core.event import Event, eventmanager
from app.db.models.user import User
from app.db.user_oper import get_current_admin
from app.log import logger
from app.plugins import _PluginBase
from app.plugins.muvyobridge.client import MuvyoClient, MuvyoError
from app.plugins.muvyobridge.engine import (
    DEFAULT_SKIP_RETRY_KEYWORDS,
    PathMappingRule,
    build_offline_task_candidate_paths,
    classify_failed_event,
    diff_external_offline_tasks,
    diff_tracked_offline_tasks,
    evaluate_retry_candidates,
    extract_115_share_urls,
    extract_cloud_guard_risk,
    extract_info_hash_from_url,
    extract_monitor_mapping_rules,
    extract_offline_urls,
    find_cloud_move_source_rule,
    format_offline_complete_notice,
    format_offline_failed_notice,
    is_monitor_busy,
    match_companion_subtitle_rename,
    normalize_posix_path,
    resolve_cloud_dir_to_strm,
    resolve_cloud_library_base_from_mp_dir,
    resolve_transfer_file_paths,
    summarize_offline_tasks,
    validate_neo_cloud_transfer_paths,
)
from app.schemas.types import EventType, NotificationType

MAX_LOG_ENTRIES = 200
MAX_TRACKER_ENTRIES = 500
MAX_OFFLINE_TRACKER_ENTRIES = 200
MAX_NEO_TRANSFER_LOCATE_RETRIES = 3
LEGACY_PLUGIN_ID = "MediaVaultBridge"
_LEGACY_DATA_KEYS = (
    "logs",
    "retry_tracker",
    "offline_tracker",
    "offline_external_seen",
    "offline_transfer_records",
    "notified_manual_ids",
    "cloud_guard_alerted",
)


DEFAULT_CONFIG: Dict[str, Any] = {
    "enabled": False,
    "mv_url": "http://192.168.2.110:7811",
    "mv_api_key": "",
    "timeout": 20,
    "notify": True,
    "default_storage": "115-default",
    "path_mappings": [
        {
            "mp_prefix": "/media/link",
            "mv_cloud_prefix": "/media",
            "mv_strm_prefix": "/media/strm",
            "storage": "115-default",
            "enabled": True,
        }
    ],
    "quick_path_pairs": [],
    "upload_retry": {
        "enabled": True,
        "cron": "*/15 * * * *",
        "max_retries": 3,
        "cooldown_minutes": 15,
        "force_retry": False,
        "clear_attempts_before_retry": True,
        "attempts_dir": "/opt/config/offline115-attempts",
        "skip_keywords_regex": DEFAULT_SKIP_RETRY_KEYWORDS,
        "pause_on_cloud_guard": True,
        "notify_on_retry": True,
        "notify_on_manual_required": True,
    },
    "history_bridge": {
        "enabled": True,
        "query_mv_fallback": True,
    },
    "share_transfer": {
        "enabled": True,
        "listen_user_message": True,
        "default_target_path": "",
        "trigger_strm_after": False,
    },
    "offline_download": {
        "enabled": True,
        "listen_user_message": True,
        "default_storage": "",
        "default_target_path": "",
        "delete_after_upload": False,
        "watch_completion": True,
        "watch_external_tasks": False,
        "notify_on_complete": True,
        "trigger_strm_after": False,
        "trigger_scrape_after": False,
        "trigger_neo_transfer": False,
        "neo_transfer_engine": "auto",
        "neo_transfer_storage": "u115",
        "neo_transfer_target_path": "",
        "neo_transfer_type": "move",
        "neo_transfer_scrape": False,
        "neo_transfer_type_folder": True,
        "neo_transfer_category_folder": True,
        "neo_transfer_cleanup_empty_dir": True,
        "neo_transfer_strm_after": True,
    },
}


def _now_str() -> str:
    """返回当前本地时间字符串。"""
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


class MuvyoBridge(_PluginBase):
    """联动 Muvyo 的综合管家插件。"""

    plugin_name = "Muvyo 联动管家"
    plugin_desc = (
        "联动 Muvyo：115/BT 离线下载与分享转存、离线完成后 NEO 115 云端识别整理与 STRM、"
        "整理历史 STRM/云盘路径透传、115 上传队列与风控护盾。"
    )
    plugin_icon = "cloud.png"
    plugin_version = "2.0.0"
    plugin_author = "4Nest"
    author_url = "https://github.com/4Nest"
    plugin_label = "网盘,STRM,115,离线下载,联动"
    plugin_config_prefix = "muvyobridge_"
    plugin_order = 25
    auth_level = 1

    def __init__(self) -> None:
        """初始化插件运行态与并发锁。"""
        super().__init__()
        self._enabled = False
        self._config: Dict[str, Any] = copy.deepcopy(DEFAULT_CONFIG)
        self._retry_lock = threading.Lock()
        self._offline_watch_lock = threading.Lock()
        self._fastcheck_timer: Optional[threading.Timer] = None
        self._mv_monitor_config_cache: Tuple[float, Dict[str, Any]] = (0.0, {})
        self._mv_rules_cache: Tuple[float, List[PathMappingRule]] = (0.0, [])
        self._strm_lookup_cache: Dict[str, Tuple[float, Optional[Dict[str, str]]]] = {}
        self._offline_overview_cache: Dict[Tuple[str, int], Tuple[float, Dict[str, Any]]] = {}
        self._offline_static_cache: Dict[str, Tuple[float, Any]] = {}
        self._share_records_cache: Dict[Tuple[int, int], Tuple[float, Any]] = {}

    def _invalidate_offline_cache(self, clear_static: bool = False) -> None:
        """写操作或巡检状态变更后即时失效离线概览与配额缓存。"""
        self._offline_overview_cache.clear()
        if clear_static:
            self._offline_static_cache.clear()
        else:
            for k in list(self._offline_static_cache.keys()):
                if k.startswith("quota:"):
                    self._offline_static_cache.pop(k, None)

    def _invalidate_share_cache(self) -> None:
        """分享转存或删记录后失效转存历史缓存。"""
        self._share_records_cache.clear()

    def _migrate_legacy_state_if_needed(self, config: Optional[dict]) -> Optional[dict]:
        """首次从旧插件 ID (MediaVaultBridge) 切换时自动继承配置与运行状态，避免重新填写。"""
        effective_cfg = config
        if not isinstance(config, dict) or not config:
            try:
                legacy_cfg = self.get_config(plugin_id=LEGACY_PLUGIN_ID)
                if isinstance(legacy_cfg, dict) and legacy_cfg:
                    effective_cfg = legacy_cfg
                    self.update_config(self._merge_config(legacy_cfg))
                    logger.info("[MuvyoBridge] 已自动继承旧插件 MediaVaultBridge 的配置")
            except Exception as err:
                logger.debug(f"[MuvyoBridge] 检查旧插件配置跳过: {err}")

        try:
            if not self.get_data("legacy_migrated"):
                migrated_any = False
                for key in _LEGACY_DATA_KEYS:
                    if self.get_data(key) is not None:
                        continue
                    old_val = self.get_data(key, plugin_id=LEGACY_PLUGIN_ID)
                    if old_val is not None:
                        self.save_data(key, old_val)
                        migrated_any = True
                self.save_data("legacy_migrated", True)
                if migrated_any:
                    logger.info("[MuvyoBridge] 已自动迁移旧插件 MediaVaultBridge 的历史记录与追踪状态")
        except Exception as err:
            logger.debug(f"[MuvyoBridge] 迁移旧插件数据跳过: {err}")

        return effective_cfg

    def init_plugin(self, config: dict = None) -> None:
        """合并并规范化插件配置，重建运行状态。"""
        self.stop_service()
        effective_cfg = self._migrate_legacy_state_if_needed(config)
        merged = self._merge_config(effective_cfg)
        self._config = merged
        self._enabled = bool(merged.get("enabled", False))
        self._mv_monitor_config_cache = (0.0, {})
        self._mv_rules_cache = (0.0, [])
        self._strm_lookup_cache.clear()
        self._invalidate_offline_cache(clear_static=True)
        self._invalidate_share_cache()

    def _merge_config(self, config: Optional[Dict[str, Any]]) -> Dict[str, Any]:
        """将外部配置与默认配置深度合并并清洗字段类型。"""
        merged = copy.deepcopy(DEFAULT_CONFIG)
        if isinstance(config, dict):
            for key, value in config.items():
                if key in ("emby_hooks", "default_emby_slug", "delete_hooks", "transfer_hooks", "debounce_seconds"):
                    continue
                if key in (
                    "upload_retry",
                    "history_bridge",
                    "share_transfer",
                    "offline_download",
                ):
                    if isinstance(value, dict):
                        merged[key].update(value)
                else:
                    merged[key] = value

        merged["enabled"] = bool(merged.get("enabled", False))
        merged["mv_url"] = str(merged.get("mv_url") or "").strip().rstrip("/")
        merged["mv_api_key"] = str(merged.get("mv_api_key") or "").strip()
        merged["timeout"] = max(5, min(120, int(merged.get("timeout") or 20)))
        merged["notify"] = bool(merged.get("notify", True))
        merged["default_storage"] = str(merged.get("default_storage") or "115-default").strip() or "115-default"

        raw_mappings = merged.get("path_mappings")
        mappings: List[Dict[str, Any]] = []
        if isinstance(raw_mappings, list):
            for item in raw_mappings:
                if isinstance(item, dict):
                    rule = PathMappingRule.from_dict(item)
                    if rule.mp_prefix or rule.mv_cloud_prefix:
                        mappings.append(rule.to_dict())
        merged["path_mappings"] = mappings

        raw_pairs = merged.get("quick_path_pairs")
        quick_pairs: List[Dict[str, Any]] = []
        if isinstance(raw_pairs, list):
            for idx, item in enumerate(raw_pairs):
                if not isinstance(item, dict):
                    continue
                src = str(item.get("source_dir") or "").strip()
                dst = str(item.get("target_dir") or "").strip()
                if not src and not dst:
                    continue
                quick_pairs.append(
                    {
                        "id": str(item.get("id") or f"pair_{idx + 1}"),
                        "name": str(item.get("name") or src or dst).strip(),
                        "source_dir": src,
                        "target_dir": dst,
                        "storage": str(item.get("storage") or merged["default_storage"]).strip()
                        or merged["default_storage"],
                    }
                )
        merged["quick_path_pairs"] = quick_pairs

        ur = merged["upload_retry"]
        ur["enabled"] = bool(ur.get("enabled", True))
        ur["cron"] = str(ur.get("cron") or "*/15 * * * *").strip() or "*/15 * * * *"
        ur["max_retries"] = max(1, min(20, int(ur.get("max_retries") or 3)))
        ur["cooldown_minutes"] = max(1, min(1440, int(ur.get("cooldown_minutes") or 15)))
        ur["force_retry"] = bool(ur.get("force_retry", False))
        ur["clear_attempts_before_retry"] = bool(ur.get("clear_attempts_before_retry", True))
        ur["attempts_dir"] = (
            str(ur.get("attempts_dir") or "/opt/config/offline115-attempts").strip()
            or "/opt/config/offline115-attempts"
        )
        ur["skip_keywords_regex"] = str(ur.get("skip_keywords_regex") or "").strip()
        ur["pause_on_cloud_guard"] = bool(ur.get("pause_on_cloud_guard", True))
        ur["notify_on_retry"] = bool(ur.get("notify_on_retry", True))
        ur["notify_on_manual_required"] = bool(ur.get("notify_on_manual_required", True))

        hb = merged["history_bridge"]
        hb["enabled"] = bool(hb.get("enabled", True))
        hb["query_mv_fallback"] = bool(hb.get("query_mv_fallback", True))

        st = merged["share_transfer"]
        st["enabled"] = bool(st.get("enabled", True))
        st["listen_user_message"] = bool(st.get("listen_user_message", True))
        st["default_target_path"] = str(st.get("default_target_path") or "").strip()
        st["trigger_strm_after"] = bool(st.get("trigger_strm_after", False))

        od = merged["offline_download"]
        od["enabled"] = bool(od.get("enabled", True))
        od["listen_user_message"] = bool(od.get("listen_user_message", True))
        od["default_storage"] = str(od.get("default_storage") or "").strip()
        od["default_target_path"] = normalize_posix_path(str(od.get("default_target_path") or ""))
        od["delete_after_upload"] = bool(od.get("delete_after_upload", False))
        od["watch_completion"] = bool(od.get("watch_completion", True))
        od["watch_external_tasks"] = bool(od.get("watch_external_tasks", False))
        od["notify_on_complete"] = bool(od.get("notify_on_complete", True))
        od["trigger_strm_after"] = bool(od.get("trigger_strm_after", False))
        od["trigger_scrape_after"] = bool(od.get("trigger_scrape_after", False))
        od["trigger_neo_transfer"] = bool(od.get("trigger_neo_transfer", False))
        raw_engine = str(od.get("neo_transfer_engine") or "auto").strip().lower()
        od["neo_transfer_engine"] = (
            raw_engine if raw_engine in ("auto", "mv_cloud", "neo_storage") else "auto"
        )
        od["neo_transfer_storage"] = str(od.get("neo_transfer_storage") or "u115").strip() or "u115"
        od["neo_transfer_target_path"] = normalize_posix_path(
            str(od.get("neo_transfer_target_path") or "")
        )
        raw_ttype = str(od.get("neo_transfer_type") or "move").strip().lower()
        od["neo_transfer_type"] = raw_ttype if raw_ttype in ("move", "copy") else "move"
        od["neo_transfer_scrape"] = bool(od.get("neo_transfer_scrape", False))
        od["neo_transfer_type_folder"] = bool(od.get("neo_transfer_type_folder", True))
        od["neo_transfer_category_folder"] = bool(od.get("neo_transfer_category_folder", True))
        od["neo_transfer_cleanup_empty_dir"] = bool(od.get("neo_transfer_cleanup_empty_dir", True))
        od["neo_transfer_strm_after"] = bool(od.get("neo_transfer_strm_after", True))
        return merged

    def _build_client(
        self,
        mv_url: Optional[str] = None,
        mv_api_key: Optional[str] = None,
        timeout: Optional[int] = None,
    ) -> MuvyoClient:
        """基于当前配置或临时参数创建 MediaVault 客户端。"""
        return MuvyoClient(
            base_url=mv_url if mv_url is not None else self._config.get("mv_url", ""),
            api_key=mv_api_key if mv_api_key is not None else self._config.get("mv_api_key", ""),
            timeout=timeout if timeout is not None else int(self._config.get("timeout", 20)),
        )

    def _mapping_rules(self) -> List[PathMappingRule]:
        """返回结构化的路径映射规则列表。"""
        return [
            PathMappingRule.from_dict(item)
            for item in (self._config.get("path_mappings") or [])
            if isinstance(item, dict)
        ]

    def get_state(self) -> bool:
        """获取插件启用状态。"""
        return self._enabled

    @staticmethod
    def get_render_mode() -> Tuple[str, Optional[str]]:
        """声明插件使用 Vue 模块联邦渲染。"""
        return "vue", "dist/assets"

    def get_sidebar_nav(self) -> List[Dict[str, Any]]:
        """启用时在整理分组注册 MediaVault 全页导航入口。"""
        if not self._enabled:
            return []
        return [
            {
                "nav_key": "main",
                "title": "Muvyo",
                "icon": "mdi-cloud-upload",
                "section": "organize",
                "permission": "manage",
                "order": 25,
            }
        ]

    @staticmethod
    def get_command() -> List[Dict[str, Any]]:
        """注册远程交互命令（离线下载、失败重试）。"""
        return [
            {
                "cmd": "/mv_offline",
                "event": EventType.PluginAction,
                "desc": "查看或提交 Muvyo 115 离线下载任务",
                "category": "网盘",
                "data": {"action": "mv_offline_download"},
            },
            {
                "cmd": "/mv_retry",
                "event": EventType.PluginAction,
                "desc": "重试 Muvyo 115 上传失败任务",
                "category": "网盘",
                "data": {"action": "mv_retry_uploads"},
            },
        ]

    def get_service(self) -> List[Dict[str, Any]]:
        """注册 115 上传失败巡检与离线下载完成追踪定时任务。"""
        if not self._enabled:
            return []
        services: List[Dict[str, Any]] = []
        ur = self._config.get("upload_retry") or {}
        if ur.get("enabled"):
            cron = str(ur.get("cron") or "*/15 * * * *").strip()
            try:
                trigger = CronTrigger.from_crontab(cron)
            except Exception as err:
                logger.warning(f"[MuvyoBridge] 无效的定时表达式 {cron!r}，回退默认每 15 分钟: {err}")
                trigger = CronTrigger.from_crontab("*/15 * * * *")
            services.append(
                {
                    "id": "muvyo_upload_retry",
                    "name": "Muvyo 115 上传失败巡检与重试",
                    "trigger": trigger,
                    "func": self.run_upload_retry_cycle,
                    "kwargs": {"source": "schedule"},
                }
            )
        od = self._config.get("offline_download") or {}
        if od.get("enabled") and od.get("watch_completion", True):
            services.append(
                {
                    "id": "muvyo_offline_watch",
                    "name": "Muvyo 离线任务完成追踪与联动",
                    "trigger": CronTrigger.from_crontab("*/1 * * * *"),
                    "func": self.run_offline_watch_cycle,
                    "kwargs": {"source": "schedule"},
                }
            )
        return services

    def get_form(self) -> Tuple[List[dict], Dict[str, Any]]:
        """Vue 模式下返回当前默认配置模型。"""
        return [], copy.deepcopy(self._config)

    def get_page(self) -> List[dict]:
        """Vue 模式下详情页由联邦 Page 组件渲染。"""
        return []

    def stop_service(self) -> None:
        """插件停止时清理运行态缓存与延迟快检定时器。"""
        if self._fastcheck_timer is not None:
            try:
                self._fastcheck_timer.cancel()
            except Exception:
                pass
            self._fastcheck_timer = None
        self._mv_monitor_config_cache = (0.0, {})
        self._mv_rules_cache = (0.0, [])
        self._invalidate_offline_cache(clear_static=True)
        self._invalidate_share_cache()

    # ── 日志与持久化状态 ───────────────────────────────────────────────────────

    def _append_log(
        self,
        category: str,
        status: str,
        summary: str,
        detail: str = "",
    ) -> None:
        """追加一条结构化联动日志并裁剪保留上限。"""
        logs = self.get_data("logs") or []
        if not isinstance(logs, list):
            logs = []
        logs.insert(
            0,
            {
                "id": f"log_{int(time.time() * 1000)}_{len(logs)}",
                "time": _now_str(),
                "category": category,
                "status": status,
                "summary": summary,
                "detail": detail[:600],
            },
        )
        self.save_data("logs", logs[:MAX_LOG_ENTRIES])
        log_msg = f"[MuvyoBridge] [{category}] {summary}" + (f" | {detail[:300]}" if detail else "")
        if status == "error":
            logger.error(log_msg)
        elif status == "warning":
            logger.warning(log_msg)
        else:
            logger.info(log_msg)

    def _get_retry_tracker(self) -> Dict[str, Dict[str, Any]]:
        """读取失败上传事件的自动重试计数与冷却状态。"""
        data = self.get_data("retry_tracker")
        return data if isinstance(data, dict) else {}

    def _save_retry_tracker(self, tracker: Dict[str, Dict[str, Any]]) -> None:
        """持久化失败上传重试追踪表并限制记录数量。"""
        if len(tracker) > MAX_TRACKER_ENTRIES:
            ordered = sorted(
                tracker.items(),
                key=lambda kv: float((kv[1] or {}).get("last_ts") or 0.0),
                reverse=True,
            )
            tracker = dict(ordered[:MAX_TRACKER_ENTRIES])
        self.save_data("retry_tracker", tracker)

    def _get_offline_tracker(self) -> Dict[str, Dict[str, Any]]:
        """读取正在追踪完成状态的离线任务表。"""
        data = self.get_data("offline_tracker")
        return data if isinstance(data, dict) else {}

    def _save_offline_tracker(self, tracker: Dict[str, Dict[str, Any]]) -> None:
        """持久化离线任务追踪表并裁剪上限。"""
        if len(tracker) > MAX_OFFLINE_TRACKER_ENTRIES:
            ordered = sorted(
                tracker.items(),
                key=lambda kv: float((kv[1] or {}).get("submitted_ts") or 0.0),
                reverse=True,
            )
            tracker = dict(ordered[:MAX_OFFLINE_TRACKER_ENTRIES])
        self.save_data("offline_tracker", tracker)

    def _get_offline_external_seen(self) -> Dict[str, Any]:
        """读取外部提交离线任务的去重基线状态（防止回溯误整理历史任务）。"""
        data = self.get_data("offline_external_seen")
        if isinstance(data, dict):
            return {
                "initialized": bool(data.get("initialized", False)),
                "hashes": data.get("hashes") if isinstance(data.get("hashes"), dict) else {},
            }
        return {"initialized": False, "hashes": {}}

    def _save_offline_external_seen(self, initialized: bool, hashes: Dict[str, float]) -> None:
        """持久化外部离线任务基线状态。"""
        self.save_data(
            "offline_external_seen",
            {
                "initialized": bool(initialized),
                "hashes": hashes,
            },
        )

    def _get_offline_transfer_records(self) -> Dict[str, Dict[str, Any]]:
        """读取离线任务 NEO 整理结果状态表（供前端列表清晰展示已入库 / 识别失败状态）。"""
        data = self.get_data("offline_transfer_records")
        return data if isinstance(data, dict) else {}

    def _save_offline_transfer_record(
        self,
        info_hash: str,
        status: str,
        message: str = "",
        target_path: str = "",
        title: str = "",
    ) -> None:
        """写入单条离线任务的整理结果状态并裁剪上限。"""
        ih = str(info_hash or "").strip().lower()
        if not ih:
            return
        records = self._get_offline_transfer_records()
        records[ih] = {
            "status": status,
            "message": str(message or "")[:240],
            "target_path": str(target_path or "")[:240],
            "title": str(title or "")[:120],
            "time": _now_str(),
            "ts": time.time(),
        }
        if len(records) > 300:
            ordered = sorted(
                records.items(),
                key=lambda kv: float((kv[1] or {}).get("ts") or 0.0),
                reverse=True,
            )
            records = dict(ordered[:300])
        self.save_data("offline_transfer_records", records)

    def _schedule_fast_offline_watch(self, delay_seconds: float = 12.0) -> None:
        """离线提交后预约一次轻量延迟快检，使秒离线任务 12 秒内即刻触发整理入库。"""
        if self._fastcheck_timer is not None:
            try:
                self._fastcheck_timer.cancel()
            except Exception:
                pass
            self._fastcheck_timer = None

        def _run() -> None:
            try:
                self.run_offline_watch_cycle(source="fastcheck")
            except Exception as err:
                logger.debug(f"[MuvyoBridge] 提交后快检异常: {err}")

        timer = threading.Timer(max(1.0, float(delay_seconds)), _run)
        timer.daemon = True
        self._fastcheck_timer = timer
        timer.start()

    @staticmethod
    def _get_storage_chain() -> Any:
        """延迟获取 MoviePilot StorageChain 实例，避免插件导入期产生重依赖。"""
        from app.chain.storage import StorageChain

        return StorageChain()

    @staticmethod
    def _get_transfer_chain() -> Any:
        """延迟获取 MoviePilot TransferChain 实例，避免插件导入期产生重依赖。"""
        from app.chain.transfer import TransferChain

        return TransferChain()

    @staticmethod
    def _extract_mv_cloud_entries(browsed: Any) -> List[Dict[str, Any]]:
        """兼容提取 Muvyo /files/cloud/browse 返回的目录条目列表。"""
        if not isinstance(browsed, dict):
            return []
        for key in ("data", "files", "items"):
            val = browsed.get(key)
            if isinstance(val, list):
                return [x for x in val if isinstance(x, dict)]
        return []

    def _locate_mv_cloud_offline_entry(
        self,
        client: MuvyoClient,
        task: Dict[str, Any],
        default_wp_path: str,
        storage: str,
        dir_entries_cache: Optional[Dict[str, List[Dict[str, Any]]]] = None,
    ) -> Tuple[Optional[Dict[str, Any]], str]:
        """通过 Muvyo /files/cloud/browse 在 115 离线目录精准定位单条任务条目（支持跨任务目录缓存）。"""
        parent_dir, candidate_paths = build_offline_task_candidate_paths(
            task=task,
            default_wp_path=default_wp_path,
        )
        want_fid = str(task.get("file_id") or "").strip()
        want_pc = str(task.get("pick_code") or "").strip()
        want_name = str(task.get("name") or "").strip()

        def _search_in_dir(dir_path: str) -> Optional[Dict[str, Any]]:
            if not dir_path:
                return None
            entries: Optional[List[Dict[str, Any]]] = (
                dir_entries_cache.get(dir_path) if isinstance(dir_entries_cache, dict) else None
            )
            if entries is None:
                try:
                    browsed = client.browse_cloud(path=dir_path, storage=storage, limit=200)
                    entries = self._extract_mv_cloud_entries(browsed)
                    if isinstance(dir_entries_cache, dict):
                        dir_entries_cache[dir_path] = entries
                except Exception as err:
                    logger.debug(f"[MuvyoBridge] 浏览 MV 115 目录失败 ({dir_path}): {err}")
                    return None
            if want_fid:
                for entry in entries:
                    if str(entry.get("file_id") or entry.get("id") or "").strip() == want_fid:
                        return entry
            if want_pc:
                for entry in entries:
                    if str(entry.get("pickcode") or entry.get("pick_code") or entry.get("pc") or "").strip() == want_pc:
                        return entry
            if want_name:
                want_lower = want_name.lower()
                for entry in entries:
                    en = str(entry.get("name") or entry.get("n") or "").strip()
                    if en.lower() == want_lower:
                        return entry
            return None

        # 优先查父目录（直接命中 file_id / pick_code / 名称，且一次返回完整 file_id 与 is_dir）
        if parent_dir:
            found = _search_in_dir(parent_dir)
            if found:
                return found, parent_dir

        # 回退查各候选路径所在父目录
        seen_parents = {parent_dir} if parent_dir else set()
        for cand in candidate_paths:
            cand_parent = normalize_posix_path(str(PurePosixPath(cand).parent))
            if not cand_parent or cand_parent in seen_parents:
                continue
            seen_parents.add(cand_parent)
            found = _search_in_dir(cand_parent)
            if found:
                return found, cand_parent
        return None, parent_dir

    def _collect_mv_cloud_files(
        self,
        client: MuvyoClient,
        root_entry: Dict[str, Any],
        storage: str,
        max_depth: int = 6,
        existing_names_cache: Optional[Dict[str, set]] = None,
    ) -> List[Dict[str, Any]]:
        """递归收集单条离线任务下的全部云盘文件条目（遇偶发网络超时重试 1 次并回填目录名缓存）。"""
        if not root_entry.get("is_dir"):
            return [root_entry]

        ignored_dirs = {"@eadir", ".recycle", "#recycle", "@recycle", "__macosx", "extrafanart"}
        collected: List[Dict[str, Any]] = []

        def _walk(dir_path: str, depth: int) -> None:
            if depth > max_depth or not dir_path:
                return
            browsed = None
            for attempt in range(2):
                try:
                    browsed = client.browse_cloud(path=dir_path, storage=storage, limit=500)
                    break
                except Exception as err:
                    if attempt == 0:
                        time.sleep(1.5)
                        continue
                    logger.warning(f"[MuvyoBridge] 遍历 115 任务子目录失败 ({dir_path}): {err}")
                    return
            entries = self._extract_mv_cloud_entries(browsed)
            if isinstance(existing_names_cache, dict):
                existing_names_cache[dir_path] = {
                    str(e.get("name") or e.get("n") or "").strip().lower()
                    for e in entries
                    if str(e.get("name") or e.get("n") or "").strip()
                }
            for entry in entries:
                name = str(entry.get("name") or entry.get("n") or "").strip()
                if not name or name.startswith(".") or name.lower() in ignored_dirs:
                    continue
                entry_path = normalize_posix_path(str(entry.get("path") or f"{dir_path}/{name}"))
                enriched = {**entry, "name": name, "path": entry_path}
                if entry.get("is_dir"):
                    _walk(entry_path, depth + 1)
                else:
                    collected.append(enriched)

        root_path = normalize_posix_path(str(root_entry.get("path") or ""))
        _walk(root_path, 0)
        return collected

    @staticmethod
    def _match_neo_library_dir_for_media(mediainfo: Any) -> Optional[Any]:
        """按 NEO 目录规则匹配最优媒体库目录（优先精准命中 类型+二级分类，其次同类型通配）。"""
        from app.helper.directory import DirectoryHelper

        lib_dirs = DirectoryHelper().get_library_dirs()
        if not lib_dirs:
            return None
        mtype = mediainfo.type.value if getattr(mediainfo, "type", None) else ""
        mcat = str(getattr(mediainfo, "category", "") or "").strip()

        exact_cat = []
        type_only = []
        any_type = []
        for d in lib_dirs:
            if not getattr(d, "library_path", None):
                continue
            d_type = str(getattr(d, "media_type", "") or "").strip()
            d_cat = str(getattr(d, "media_category", "") or "").strip()
            if mtype and d_type == mtype and mcat and d_cat == mcat:
                exact_cat.append(d)
            elif mtype and d_type == mtype and not d_cat:
                type_only.append(d)
            elif not d_type:
                any_type.append(d)

        for bucket in (exact_cat, type_only, any_type):
            if bucket:
                return bucket[0]
        return None

    def _plan_mv_cloud_file_dest(
        self,
        cloud_path: str,
        explicit_target_dir: str,
        storage: str,
        mapping_rules: List[PathMappingRule],
        custom_words: List[str],
        media_cache: Dict[Tuple[Any, ...], Any],
        ep_cache: Dict[Tuple[Any, int], Any],
        override_tmdbid: Optional[int] = None,
        override_mtype: str = "",
        override_season: Optional[int] = None,
    ) -> Tuple[Optional[str], Optional[Any], Optional[Any], str]:
        """
        使用 MoviePilot NEO 识别与重命名引擎计算单个 115 云盘文件的最终落盘路径。

        支持传入 ``override_tmdbid`` / ``override_mtype`` / ``override_season`` 手动锁定作品兜底整理。
        返回 ``(dest_cloud_path, meta, mediainfo, err_reason)``。
        """
        from app.chain.media import MediaChain
        from app.chain.tmdb import TmdbChain
        from app.core.config import settings
        from app.core.metainfo import MetaInfoPath
        from app.helper.directory import build_media_library_path
        from app.modules.filemanager.transhandler import TransHandler
        from app.schemas.types import MediaType

        src_path_obj = Path(cloud_path)
        meta = MetaInfoPath(src_path_obj, custom_words=custom_words or None)
        if not meta or (not meta.name and not override_tmdbid):
            return None, meta, None, "文件名无法解析媒体元数据"

        if override_season is not None:
            try:
                meta.begin_season = int(override_season)
            except (TypeError, ValueError):
                pass

        mediainfo = None
        if override_tmdbid:
            norm_mtype = str(override_mtype or "").strip().lower()
            if norm_mtype in ("电影", "movie"):
                try_types = [MediaType.MOVIE]
            elif norm_mtype in ("电视剧", "tv", "剧集", "动漫"):
                try_types = [MediaType.TV]
            else:
                try_types = [MediaType.TV, MediaType.MOVIE]
            cache_key: Tuple[Any, ...] = ("tmdb", int(override_tmdbid), norm_mtype)
            if cache_key in media_cache:
                mediainfo = media_cache[cache_key]
            else:
                mc = MediaChain()
                for mt in try_types:
                    try:
                        mediainfo = mc.recognize_media(mtype=mt, tmdbid=int(override_tmdbid))
                    except Exception:
                        mediainfo = None
                    if mediainfo:
                        break
                media_cache[cache_key] = mediainfo
            if not mediainfo:
                return None, meta, None, f"未查询到 TMDB #{override_tmdbid} 媒体信息"
            if mediainfo.type == MediaType.TV and meta.begin_season is None:
                meta.begin_season = 1
        else:
            cache_key = (
                str(meta.name or "").strip().lower(),
                str(meta.year or "").strip(),
                meta.begin_season,
            )
            if cache_key in media_cache:
                mediainfo = media_cache[cache_key]
            else:
                mediainfo = MediaChain().recognize_by_meta(meta)
                media_cache[cache_key] = mediainfo
            if not mediainfo:
                return None, meta, None, f"未识别到媒体信息（{meta.name}）"

        # 判定是否走 MP 自动目录规则映射：
        # 目标留空，或显式目标正好等于某映射规则的云盘根目录（如 /media）时，自动复用 MP 的 Movie/Series/Anime 分类目录。
        od = self._config.get("offline_download") or {}
        mv_cloud_prefixes = {
            r.mv_cloud_prefix for r in mapping_rules if r.enabled and r.mv_cloud_prefix
        }
        use_mp_auto_dir = (not explicit_target_dir) or (explicit_target_dir in mv_cloud_prefixes)

        cloud_category_base = ""
        if use_mp_auto_dir:
            matched_dir = self._match_neo_library_dir_for_media(mediainfo)
            if matched_dir is not None:
                try:
                    mp_base = build_media_library_path(matched_dir, mediainfo)
                    cloud_category_base = resolve_cloud_library_base_from_mp_dir(
                        mp_library_path=mp_base.as_posix(),
                        mapping_rules=mapping_rules,
                        fallback_cloud_base="",
                        storage=storage,
                    )
                except Exception as err:
                    logger.debug(f"[MuvyoBridge] 计算 MP 目录映射失败: {err}")

        if not cloud_category_base:
            fallback_root = explicit_target_dir or (
                next((r.mv_cloud_prefix for r in mapping_rules if r.enabled and r.mv_cloud_prefix), "")
            )
            if not fallback_root:
                return None, meta, mediainfo, "未配置整理目标目录且无法从路径映射推导出云盘根目录"
            parts = [fallback_root]
            if bool(od.get("neo_transfer_type_folder", True)) and getattr(mediainfo, "type", None):
                parts.append(mediainfo.type.value)
            if bool(od.get("neo_transfer_category_folder", True)) and getattr(mediainfo, "category", None):
                parts.append(str(mediainfo.category).strip())
            cloud_category_base = normalize_posix_path("/".join(p.strip("/") for p in parts if p))
            if not cloud_category_base.startswith("/"):
                cloud_category_base = f"/{cloud_category_base}"

        episodes_info = None
        if mediainfo.type == MediaType.TV and mediainfo.tmdb_id and meta.begin_season is not None:
            ep_key = (mediainfo.tmdb_id, int(meta.begin_season))
            if ep_key in ep_cache:
                episodes_info = ep_cache[ep_key]
            else:
                try:
                    episodes_info = TmdbChain().tmdb_episodes(
                        tmdbid=mediainfo.tmdb_id,
                        season=int(meta.begin_season),
                        episode_group=getattr(mediainfo, "episode_group", None),
                    )
                except Exception:
                    episodes_info = None
                ep_cache[ep_key] = episodes_info

        template_str = settings.RENAME_FORMAT(mediainfo.type)
        rename_dict = TransHandler.get_naming_dict(
            meta=meta,
            mediainfo=mediainfo,
            file_ext=src_path_obj.suffix,
            episodes_info=episodes_info,
        )
        rel_path = TransHandler.get_rename_path(
            template_string=template_str,
            rename_dict=rename_dict,
            source_path=cloud_path,
        )
        dest_full = normalize_posix_path(f"{cloud_category_base}/{rel_path.as_posix().lstrip('/')}")
        return dest_full, meta, mediainfo, ""

    def _record_mv_cloud_transfer_history(
        self,
        src_path: str,
        dest_path: str,
        mode: str,
        meta: Any,
        mediainfo: Any,
        file_size: int = 0,
    ) -> None:
        """向 MoviePilot 整理历史写入一条 115 云端整理成功记录（失败不影响主流程）。"""
        try:
            from app.db.transferhistory_oper import TransferHistoryOper
            from app.schemas import FileItem, TransferInfo

            src_p = PurePosixPath(src_path)
            dst_p = PurePosixPath(dest_path)
            src_item = FileItem(
                storage="u115",
                type="file",
                path=src_path,
                name=src_p.name,
                basename=src_p.stem,
                extension=src_p.suffix.lstrip("."),
                size=int(file_size or 0),
            )
            dst_item = FileItem(
                storage="u115",
                type="file",
                path=dest_path,
                name=dst_p.name,
                basename=dst_p.stem,
                extension=dst_p.suffix.lstrip("."),
                size=int(file_size or 0),
            )
            tinfo = TransferInfo(
                success=True,
                fileitem=src_item,
                target_item=dst_item,
                target_diritem=FileItem(
                    storage="u115",
                    type="dir",
                    path=str(dst_p.parent),
                    name=dst_p.parent.name,
                ),
                transfer_type=mode,
                file_list=[src_path],
                file_list_new=[dest_path],
                total_size=int(file_size or 0),
            )
            TransferHistoryOper().add_success(
                fileitem=src_item,
                mode=mode,
                meta=meta,
                mediainfo=mediainfo,
                transferinfo=tinfo,
            )
        except Exception as err:
            logger.debug(f"[MuvyoBridge] 写入云端整理历史失败（已忽略）: {err}")

    def _transfer_task_via_mv_cloud(
        self,
        task: Dict[str, Any],
        client: MuvyoClient,
        target_path_override: str = "",
        source_label: str = "离线完成",
        override_tmdbid: Optional[int] = None,
        override_mtype: str = "",
        override_season: Optional[int] = None,
        shared_caches: Optional[Dict[str, Dict[Any, Any]]] = None,
        defer_strm: bool = False,
    ) -> Dict[str, Any]:
        """
        免 MP 登录 115 的纯云端整理闭环：
        通过 MediaVault 定位 115 文件 → 调用 NEO 识别与重命名规划 → 经 MediaVault 115 API 秒移改名 → 精准生成 STRM。
        """
        import re as _re
        from app.core.config import settings
        from app.helper.words import WordsHelper
        from app.schemas.types import SystemConfigKey

        od = self._config.get("offline_download") or {}
        task_storage = str(task.get("storage") or self._resolve_offline_storage())
        task_label = str(task.get("name") or task.get("info_hash") or "未命名任务")
        explicit_target = normalize_posix_path(
            str(target_path_override or od.get("neo_transfer_target_path") or "")
        )
        default_wp = normalize_posix_path(str(task.get("wp_path") or "")) or self._resolve_mv_offline_default_path(
            client=client,
            storage=task_storage,
        )

        caches = shared_caches if isinstance(shared_caches, dict) else {}
        dir_entries_cache: Dict[str, List[Dict[str, Any]]] = caches.setdefault("dir_entries", {})
        cid_cache: Dict[str, str] = caches.setdefault("cid", {})
        existing_names_cache: Dict[str, set] = caches.setdefault("existing", {})
        media_cache: Dict[Tuple[Any, ...], Any] = caches.setdefault("media", {})
        ep_cache: Dict[Tuple[Any, int], Any] = caches.setdefault("ep", {})

        root_entry, parent_dir = self._locate_mv_cloud_offline_entry(
            client=client,
            task=task,
            default_wp_path=default_wp,
            storage=task_storage,
            dir_entries_cache=dir_entries_cache,
        )
        if not root_entry:
            msg = f"暂未在 115[{task_storage}] 找到离线产物（任务={task_label}，目录={default_wp or '未指定'}）"
            if source_label != "离线完成":
                self._append_log("offline_download", "warning", f"{source_label}未定位到 115 离线文件", msg)
                task_hash = str(task.get("info_hash") or "").strip().lower()
                if task_hash:
                    self._save_offline_transfer_record(info_hash=task_hash, status="failed", message=msg)
            return {
                "status": "not_found",
                "message": msg,
                "source_path": "",
                "target_path": explicit_target,
            }

        root_path = normalize_posix_path(str(root_entry.get("path") or ""))
        if explicit_target:
            ok_paths, path_err = validate_neo_cloud_transfer_paths(root_path, explicit_target)
            if not ok_paths:
                self._append_log("offline_download", "warning", f"{source_label}拦截非法整理路径", path_err)
                task_hash = str(task.get("info_hash") or "").strip().lower()
                if task_hash:
                    self._save_offline_transfer_record(info_hash=task_hash, status="failed", message=path_err)
                return {
                    "status": "error",
                    "message": path_err,
                    "source_path": root_path,
                    "target_path": explicit_target,
                }

        all_files = self._collect_mv_cloud_files(
            client=client,
            root_entry=root_entry,
            storage=task_storage,
            existing_names_cache=existing_names_cache,
        )
        media_exts = {ext.lower() for ext in (settings.RMT_MEDIAEXT or [])}
        sub_exts = {ext.lower() for ext in (settings.RMT_SUBEXT or [])}
        exclude_words = WordsHelper.get_merged_words(SystemConfigKey.TransferExcludeWords) or []
        custom_words = WordsHelper.get_merged_words(SystemConfigKey.CustomIdentifiers) or []

        def _is_excluded(p: str) -> bool:
            for kw in exclude_words:
                if not kw:
                    continue
                try:
                    if _re.search(kw, p, _re.IGNORECASE):
                        return True
                except _re.error:
                    if kw.lower() in p.lower():
                        return True
            return False

        videos_by_dir: Dict[str, List[Dict[str, Any]]] = {}
        subs_by_dir: Dict[str, List[Dict[str, Any]]] = {}
        for fitem in all_files:
            fpath = normalize_posix_path(str(fitem.get("path") or ""))
            if not fpath or _is_excluded(fpath):
                continue
            ext = PurePosixPath(fpath).suffix.lower()
            dir_key = normalize_posix_path(str(PurePosixPath(fpath).parent))
            if ext in media_exts:
                videos_by_dir.setdefault(dir_key, []).append(fitem)
            elif ext in sub_exts:
                subs_by_dir.setdefault(dir_key, []).append(fitem)

        total_videos = sum(len(v) for v in videos_by_dir.values())
        if total_videos == 0:
            msg = f"离线任务 {task_label} 内未找到可整理的视频文件"
            self._append_log("offline_download", "warning", f"{source_label}{msg}", root_path)
            task_hash = str(task.get("info_hash") or "").strip().lower()
            if task_hash:
                self._save_offline_transfer_record(info_hash=task_hash, status="failed", message=msg)
            return {
                "status": "error",
                "message": msg,
                "source_path": root_path,
                "target_path": explicit_target,
            }

        transfer_type = str(od.get("neo_transfer_type") or "move").strip().lower()
        if transfer_type not in ("move", "copy"):
            transfer_type = "move"
        cleanup_empty = bool(od.get("neo_transfer_cleanup_empty_dir", True))
        mapping_rules = self._effective_mapping_rules(allow_remote=True)

        def _get_existing_names(dir_path: str) -> set:
            if dir_path not in existing_names_cache:
                try:
                    browsed = client.browse_cloud(path=dir_path, storage=task_storage, limit=500)
                    existing_names_cache[dir_path] = {
                        str(e.get("name") or e.get("n") or "").strip().lower()
                        for e in self._extract_mv_cloud_entries(browsed)
                        if str(e.get("name") or e.get("n") or "").strip()
                    }
                except Exception:
                    existing_names_cache[dir_path] = set()
            return existing_names_cache[dir_path]

        def _transfer_single_cloud_file(
            src_fid: str,
            src_name: str,
            src_dir: str,
            dest_dir: str,
            dest_name: str,
        ) -> Tuple[bool, str]:
            target_cid = client.ensure_cloud_dir(dest_dir, storage=task_storage, cid_cache=cid_cache)
            existing = _get_existing_names(dest_dir)
            if dest_name.lower() in existing:
                return False, f"目标已存在同名文件：{dest_name}"
            if transfer_type == "move":
                # 先在源目录改名再移入目标，目标目录瞬间呈现最终规范名（零未改名中间态）
                renamed_before = False
                if src_name != dest_name:
                    src_existing = _get_existing_names(src_dir)
                    if dest_name.lower() not in src_existing:
                        client.rename_115(file_id=src_fid, new_name=dest_name, storage=task_storage)
                        src_existing.discard(src_name.lower())
                        src_existing.add(dest_name.lower())
                        renamed_before = True
                client.move_115(file_ids=[src_fid], target_cid=target_cid, storage=task_storage)
                if src_name != dest_name and not renamed_before:
                    client.rename_115(file_id=src_fid, new_name=dest_name, storage=task_storage)
                existing.add(dest_name.lower())
                return True, ""
            # copy 模式：先复制到目标目录再对副本改名
            client.copy_115(file_ids=[src_fid], target_cid=target_cid, storage=task_storage)
            if src_name != dest_name:
                browsed = client.browse_cloud(path=dest_dir, storage=task_storage, limit=500)
                copied_fid = ""
                for e in self._extract_mv_cloud_entries(browsed):
                    if str(e.get("name") or e.get("n") or "").strip() == src_name:
                        copied_fid = str(e.get("file_id") or e.get("id") or "").strip()
                        break
                if copied_fid:
                    client.rename_115(file_id=copied_fid, new_name=dest_name, storage=task_storage)
            existing.add(dest_name.lower())
            return True, ""

        moved_count = 0
        sub_moved_count = 0
        skipped_count = 0
        failed_msgs: List[str] = []
        dest_dirs: List[str] = []
        dest_dirs_seen = set()
        media_items: List[Dict[str, Any]] = []

        for dir_key, v_list in videos_by_dir.items():
            sub_list = list(subs_by_dir.get(dir_key) or [])
            used_sub_ids = set()
            single_video_in_dir = len(v_list) == 1

            for v_item in v_list:
                v_path = normalize_posix_path(str(v_item.get("path") or ""))
                v_fid = str(v_item.get("file_id") or v_item.get("id") or "").strip()
                v_name = str(v_item.get("name") or PurePosixPath(v_path).name)
                if not v_fid:
                    failed_msgs.append(f"{v_name}: 缺少 115 file_id")
                    continue

                try:
                    dest_full, meta, mediainfo, plan_err = self._plan_mv_cloud_file_dest(
                        cloud_path=v_path,
                        explicit_target_dir=explicit_target,
                        storage=task_storage,
                        mapping_rules=mapping_rules,
                        custom_words=custom_words,
                        media_cache=media_cache,
                        ep_cache=ep_cache,
                        override_tmdbid=override_tmdbid,
                        override_mtype=override_mtype,
                        override_season=override_season,
                    )
                except Exception as err:
                    failed_msgs.append(f"{v_name}: 识别/模板异常({err})")
                    continue

                if not dest_full or not mediainfo:
                    failed_msgs.append(f"{v_name}: {plan_err or '识别失败'}")
                    continue

                dest_parent = normalize_posix_path(str(PurePosixPath(dest_full).parent))
                dest_name = PurePosixPath(dest_full).name
                ok_pair, pair_err = validate_neo_cloud_transfer_paths(v_path, dest_parent)
                if not ok_pair:
                    failed_msgs.append(f"{v_name}: {pair_err}")
                    continue

                try:
                    ok_one, skip_reason = _transfer_single_cloud_file(
                        src_fid=v_fid,
                        src_name=v_name,
                        src_dir=dir_key,
                        dest_dir=dest_parent,
                        dest_name=dest_name,
                    )
                except Exception as err:
                    failed_msgs.append(f"{v_name}: 云端搬移失败({err})")
                    continue

                if not ok_one:
                    skipped_count += 1
                    self._append_log("offline_download", "warning", f"{source_label}跳过已存在文件", skip_reason)
                    continue

                moved_count += 1
                if dest_parent not in dest_dirs_seen:
                    dest_dirs_seen.add(dest_parent)
                    dest_dirs.append(dest_parent)
                v_size = int(v_item.get("size") or v_item.get("file_size") or 0)
                self._record_mv_cloud_transfer_history(
                    src_path=v_path,
                    dest_path=dest_full,
                    mode=transfer_type,
                    meta=meta,
                    mediainfo=mediainfo,
                    file_size=v_size,
                )
                img_url = ""
                try:
                    img_url = str(mediainfo.get_message_image() or "").strip()
                except Exception:
                    img_url = ""
                if not img_url:
                    img_url = str(
                        getattr(mediainfo, "backdrop_path", None)
                        or getattr(mediainfo, "poster_path", None)
                        or ""
                    ).strip()
                mtype_obj = getattr(mediainfo, "type", None)
                media_items.append(
                    {
                        "title": str(getattr(mediainfo, "title", None) or getattr(meta, "name", None) or v_name).strip(),
                        "year": str(getattr(mediainfo, "year", None) or getattr(meta, "year", None) or "").strip(),
                        "media_type": str(getattr(mtype_obj, "value", mtype_obj) or "").strip(),
                        "category": str(getattr(mediainfo, "category", None) or "").strip(),
                        "season": getattr(meta, "begin_season", None),
                        "episode": getattr(meta, "begin_episode", None),
                        "size": v_size,
                        "image": img_url,
                        "orig_name": v_name,
                        "dest_dir": dest_parent,
                        "dest_name": dest_name,
                        "strm_generated": False,
                    }
                )

                # 同步伴随字幕
                for sub_item in sub_list:
                    s_fid = str(sub_item.get("file_id") or sub_item.get("id") or "").strip()
                    s_name = str(sub_item.get("name") or "")
                    if not s_fid or s_fid in used_sub_ids or not s_name:
                        continue
                    new_sub_name = match_companion_subtitle_rename(
                        video_orig_name=v_name,
                        video_new_name=dest_name,
                        sub_orig_name=s_name,
                        allow_single_fallback=single_video_in_dir,
                    )
                    if not new_sub_name:
                        continue
                    try:
                        ok_sub, _ = _transfer_single_cloud_file(
                            src_fid=s_fid,
                            src_name=s_name,
                            src_dir=dir_key,
                            dest_dir=dest_parent,
                            dest_name=new_sub_name,
                        )
                        if ok_sub:
                            used_sub_ids.add(s_fid)
                            sub_moved_count += 1
                    except Exception as err:
                        logger.debug(f"[MuvyoBridge] 伴随字幕搬移失败 ({s_name}): {err}")

        # 全部成功且为 move 模式时清理已变空的任务子目录（绝不删除离线根目录）
        cleaned_empty_dir = False
        root_fid = str(root_entry.get("file_id") or root_entry.get("id") or "").strip()
        if (
            transfer_type == "move"
            and cleanup_empty
            and root_entry.get("is_dir")
            and root_fid
            and parent_dir
            and root_path != normalize_posix_path(parent_dir)
            and moved_count > 0
            and not failed_msgs
        ):
            try:
                all_moved = len(all_files) > 0 and (moved_count + sub_moved_count) >= len(all_files)
                if all_moved:
                    is_empty = True
                else:
                    rem_files = self._collect_mv_cloud_files(
                        client=client,
                        root_entry=root_entry,
                        storage=task_storage,
                    )
                    is_empty = len(rem_files) == 0
                if is_empty:
                    client.delete_115([root_fid], storage=task_storage, delete_strm=False)
                    cleaned_empty_dir = True
            except Exception as err:
                logger.debug(f"[MuvyoBridge] 清理空 115 离线目录失败 ({root_path}): {err}")

        # 整理落盘后精准触发单作品目录 STRM 生成（批量模式由调用方合并去重后统一触发）
        strm_notes: List[str] = []
        strm_generated_dirs = set()
        if not defer_strm and moved_count > 0 and bool(od.get("neo_transfer_strm_after", True)):
            for d_dir in dest_dirs:
                done_actions = self._trigger_cloud_dir_post_actions(
                    client=client,
                    cloud_dir=d_dir,
                    storage=task_storage,
                    trigger_strm=True,
                    trigger_scrape=False,
                    source_label="云端整理",
                )
                if done_actions:
                    strm_generated_dirs.add(d_dir)
                strm_notes.extend(done_actions)
        if strm_generated_dirs:
            for m_it in media_items:
                if m_it.get("dest_dir") in strm_generated_dirs:
                    m_it["strm_generated"] = True

        task_hash = str(task.get("info_hash") or "").strip().lower()
        if moved_count == 0 and skipped_count == 0:
            err_summary = "；".join(failed_msgs[:3]) or "未成功整理任何视频文件"
            self._append_log("offline_download", "warning", f"{source_label}NEO 云端整理未成功", err_summary)
            if task_hash:
                self._save_offline_transfer_record(
                    info_hash=task_hash,
                    status="failed",
                    message=err_summary,
                )
            return {
                "status": "error",
                "message": err_summary,
                "source_path": root_path,
                "target_path": explicit_target,
                "failed": failed_msgs,
            }

        target_display = dest_dirs[0] if len(dest_dirs) == 1 else (explicit_target or "/media")
        if task_hash:
            self._save_offline_transfer_record(
                info_hash=task_hash,
                status="ok",
                message=f"已入库至 {target_display}",
                target_path=target_display,
                title=media_items[0]["title"] if media_items else "",
            )
        parts = [f"视频 {moved_count} 个"]
        if sub_moved_count:
            parts.append(f"字幕 {sub_moved_count} 个")
        if skipped_count:
            parts.append(f"跳过重名 {skipped_count} 个")
        if failed_msgs:
            parts.append(f"失败 {len(failed_msgs)} 个")
        if strm_notes:
            parts.append("、".join(strm_notes[:2]))
        summary = f"{source_label}已由 NEO 云端整理（{'，'.join(parts)}）"
        detail = (
            f"源={root_path} -> 目标={', '.join(dest_dirs[:3]) or target_display}"
            + ("；已清理空目录" if cleaned_empty_dir else "")
            + (f"；失败明细={'; '.join(failed_msgs[:3])}" if failed_msgs else "")
        )
        self._append_log("offline_download", "success" if not failed_msgs else "warning", summary, detail)
        return {
            "status": "ok",
            "message": f"已整理 {' / '.join(parts)} 至 {target_display}",
            "source_path": root_path,
            "target_path": target_display,
            "dest_dirs": dest_dirs,
            "moved_count": moved_count,
            "sub_moved_count": sub_moved_count,
            "skipped_count": skipped_count,
            "failed": failed_msgs,
            "strm_notes": strm_notes,
            "cleaned_empty_dir": cleaned_empty_dir,
            "media_items": media_items,
        }

    def _resolve_mv_offline_default_path(
        self,
        client: MuvyoClient,
        storage: str = "",
    ) -> str:
        """解析指定云盘的离线保存目录（优先插件配置，其次查询 MediaVault 默认离线路径）。"""
        od = self._config.get("offline_download") or {}
        configured = normalize_posix_path(str(od.get("default_target_path") or ""))
        if configured:
            return configured
        target_storage = self._resolve_offline_storage(storage)
        try:
            routes_data = client.offline_routes()
            drives = routes_data.get("drives") if isinstance(routes_data, dict) else []
            if isinstance(drives, list):
                matched = next(
                    (
                        d
                        for d in drives
                        if isinstance(d, dict) and str(d.get("slug") or "").strip() == target_storage
                    ),
                    None,
                )
                if matched is None and drives:
                    matched = next(
                        (d for d in drives if isinstance(d, dict) and d.get("is_default")),
                        drives[0],
                    )
                if isinstance(matched, dict):
                    return normalize_posix_path(str(matched.get("cloud_download_default_path") or ""))
        except Exception as err:
            logger.debug(f"[MuvyoBridge] 查询 MediaVault 默认离线路径失败: {err}")
        return ""

    def _locate_neo_offline_fileitem(
        self,
        task: Dict[str, Any],
        default_wp_path: str,
        neo_storage: str,
    ) -> Tuple[Optional[Any], str]:
        """
        在 NEO 115 存储中精准定位已完成离线任务对应的文件或任务子目录。

        优先按候选路径直查；未命中时退回父目录列表按 file_id / pick_code / 任务名精确匹配，
        严禁对整个离线根目录做盲扫整理。
        """
        storage_chain = self._get_storage_chain()
        parent_dir, candidate_paths = build_offline_task_candidate_paths(
            task=task,
            default_wp_path=default_wp_path,
        )

        for cand in candidate_paths:
            try:
                item = storage_chain.get_file_item(storage=neo_storage, path=Path(cand))
            except Exception as err:
                logger.debug(f"[MuvyoBridge] 查询 115 路径失败 ({cand}): {err}")
                item = None
            if item:
                return item, parent_dir

        if not parent_dir:
            return None, ""

        try:
            parent_item = storage_chain.get_file_item(storage=neo_storage, path=Path(parent_dir))
            if not parent_item:
                return None, parent_dir
            children = storage_chain.list_files(parent_item) or []
        except Exception as err:
            logger.debug(f"[MuvyoBridge] 列举 115 离线父目录失败 ({parent_dir}): {err}")
            return None, parent_dir

        want_fid = str(task.get("file_id") or "").strip()
        want_pc = str(task.get("pick_code") or "").strip()
        want_name = str(task.get("name") or "").strip()

        if want_fid:
            for child in children:
                if str(getattr(child, "fileid", "") or "").strip() == want_fid:
                    return child, parent_dir

        if want_pc:
            for child in children:
                if str(getattr(child, "pickcode", "") or "").strip() == want_pc:
                    return child, parent_dir

        if want_name:
            want_lower = want_name.lower()
            for child in children:
                if str(getattr(child, "name", "") or "").strip().lower() == want_lower:
                    return child, parent_dir

        return None, parent_dir

    def _trigger_neo_cloud_transfer_for_task(
        self,
        task: Dict[str, Any],
        client: MuvyoClient,
        target_path_override: str = "",
        source_label: str = "离线完成",
        override_tmdbid: Optional[int] = None,
        override_mtype: str = "",
        override_season: Optional[int] = None,
        shared_caches: Optional[Dict[str, Dict[Any, Any]]] = None,
        defer_strm: bool = False,
    ) -> Dict[str, Any]:
        """调用 NEO 识别重命名并对单条已完成离线任务执行 115→115 云端整理（默认经 Muvyo 代理免 MP 重复登录 115）。"""
        od = self._config.get("offline_download") or {}
        engine_mode = str(od.get("neo_transfer_engine") or "auto").strip().lower()
        if engine_mode != "neo_storage":
            return self._transfer_task_via_mv_cloud(
                task=task,
                client=client,
                target_path_override=target_path_override,
                source_label=source_label,
                override_tmdbid=override_tmdbid,
                override_mtype=override_mtype,
                override_season=override_season,
                shared_caches=shared_caches,
                defer_strm=defer_strm,
            )

        neo_storage = str(od.get("neo_transfer_storage") or "u115").strip() or "u115"
        target_dir = normalize_posix_path(
            str(target_path_override or od.get("neo_transfer_target_path") or "")
        )
        task_label = str(task.get("name") or task.get("info_hash") or "未命名任务")

        if not target_dir:
            msg = "未配置 NEO 整理输出目录，已跳过云端识别整理"
            self._append_log("offline_download", "warning", f"{source_label}{msg}", task_label)
            return {"status": "skipped", "message": msg, "source_path": "", "target_path": ""}

        task_storage = str(task.get("storage") or self._resolve_offline_storage())
        default_wp = normalize_posix_path(str(task.get("wp_path") or "")) or self._resolve_mv_offline_default_path(
            client=client,
            storage=task_storage,
        )

        src_item, parent_dir = self._locate_neo_offline_fileitem(
            task=task,
            default_wp_path=default_wp,
            neo_storage=neo_storage,
        )
        if not src_item:
            msg = f"暂未在 NEO[{neo_storage}] 找到离线产物（任务={task_label}，目录={default_wp or '未指定'}）"
            return {
                "status": "not_found",
                "message": msg,
                "source_path": "",
                "target_path": target_dir,
            }

        src_path = normalize_posix_path(str(getattr(src_item, "path", "") or ""))
        ok_paths, path_err = validate_neo_cloud_transfer_paths(src_path, target_dir)
        if not ok_paths:
            self._append_log("offline_download", "warning", f"{source_label}拦截非法整理路径", path_err)
            return {
                "status": "error",
                "message": path_err,
                "source_path": src_path,
                "target_path": target_dir,
            }

        transfer_type = str(od.get("neo_transfer_type") or "move").strip().lower()
        if transfer_type not in ("move", "copy"):
            transfer_type = "move"
        scrape = bool(od.get("neo_transfer_scrape", False))
        type_folder = bool(od.get("neo_transfer_type_folder", True))
        category_folder = bool(od.get("neo_transfer_category_folder", True))
        cleanup_empty = bool(od.get("neo_transfer_cleanup_empty_dir", True))

        try:
            state, errmsg = self._get_transfer_chain().manual_transfer(
                fileitem=src_item,
                target_storage=neo_storage,
                target_path=Path(target_dir),
                transfer_type=transfer_type,
                scrape=scrape,
                library_type_folder=type_folder,
                library_category_folder=category_folder,
                background=False,
            )
        except Exception as err:
            self._append_log(
                "offline_download",
                "error",
                f"{source_label}调用 NEO 整理异常",
                f"{src_path} -> {target_dir}: {err}",
            )
            return {
                "status": "error",
                "message": f"调用 NEO 整理异常：{err}",
                "source_path": src_path,
                "target_path": target_dir,
            }

        if not state:
            err_text = str(errmsg or "NEO 识别或整理失败")
            self._append_log(
                "offline_download",
                "warning",
                f"{source_label}NEO 整理未成功",
                f"{src_path} -> {target_dir}: {err_text}",
            )
            return {
                "status": "error",
                "message": err_text,
                "source_path": src_path,
                "target_path": target_dir,
            }

        cleaned_empty_dir = False
        if (
            transfer_type == "move"
            and cleanup_empty
            and getattr(src_item, "type", "") == "dir"
            and parent_dir
            and src_path != normalize_posix_path(parent_dir)
        ):
            try:
                storage_chain = self._get_storage_chain()
                remaining = storage_chain.list_files(src_item)
                if isinstance(remaining, list) and len(remaining) == 0:
                    cleaned_empty_dir = bool(storage_chain.delete_file(src_item))
            except Exception as err:
                logger.debug(f"[MuvyoBridge] 清理空离线目录失败 ({src_path}): {err}")

        summary = f"{source_label}已由 NEO 云端整理至 {target_dir}"
        detail = (
            f"源={src_path}；模式={transfer_type}；刮削={'开' if scrape else '关'}"
            + ("；已清理空目录" if cleaned_empty_dir else "")
        )
        self._append_log("offline_download", "success", summary, detail)
        return {
            "status": "ok",
            "message": f"已整理至 {neo_storage}:{target_dir}",
            "source_path": src_path,
            "target_path": target_dir,
            "cleaned_empty_dir": cleaned_empty_dir,
        }

    def _resolve_offline_storage(self, storage: str = "") -> str:
        """确定离线下载目标云盘标识（入参 > 离线默认存储 > 全局默认存储）。"""
        od = self._config.get("offline_download") or {}
        return (
            str(storage or "").strip()
            or str(od.get("default_storage") or "").strip()
            or str(self._config.get("default_storage") or "115-default").strip()
            or "115-default"
        )

    def _trigger_cloud_dir_post_actions(
        self,
        client: MuvyoClient,
        cloud_dir: str,
        storage: str,
        trigger_strm: bool = False,
        trigger_scrape: bool = False,
        source_label: str = "云盘入库",
    ) -> List[str]:
        """在离线下载完成或分享转存完成后，按云盘映射自动触发增量 STRM / 刮削。"""
        if not cloud_dir or (not trigger_strm and not trigger_scrape):
            return []
        rules = self._effective_mapping_rules(allow_remote=True)
        mapped = resolve_cloud_dir_to_strm(cloud_dir, rules, storage=storage)
        if not mapped:
            self._append_log(
                "offline_download",
                "warning",
                f"{source_label}未命中 STRM 映射规则，跳过后处理",
                f"cloud_dir={cloud_dir} storage={storage}",
            )
            return []

        actions_done: List[str] = []
        if trigger_strm and mapped.get("strm_dir"):
            monitor_cfg = self._get_cached_monitor_config(client=client, ttl_seconds=60.0)
            move_rule = find_cloud_move_source_rule(mapped["cloud_dir"], monitor_cfg)
            if move_rule:
                self._append_log(
                    "offline_download",
                    "warning",
                    f"{source_label}已跳过中转目录 STRM 生成",
                    f"{mapped['cloud_dir']} 由 MV 规则#{move_rule['rule_idx']} 自动移至 {move_rule['target_dir']} 并生成 STRM",
                )
            else:
                try:
                    # 等待上一单目录 STRM 异步生成空闲，避免多季/多作品连续触发被并发拒绝
                    for _ in range(15):
                        gen_st = client.strm_generate_status()
                        if not isinstance(gen_st, dict) or not bool(gen_st.get("running")):
                            break
                        time.sleep(1.0)
                    client.strm_generate(
                        source_dir=mapped["cloud_dir"],
                        target_dir=mapped["strm_dir"],
                        cloud=mapped.get("storage") or storage,
                        overwrite=False,
                    )
                    actions_done.append(f"增量STRM({mapped['strm_dir']})")
                except Exception as err:
                    self._append_log(
                        "offline_download",
                        "warning",
                        f"{source_label}联动 STRM 失败",
                        f"{mapped['cloud_dir']}: {err}",
                    )
        if trigger_scrape and (mapped.get("strm_dir") or mapped.get("cloud_dir")):
            target = mapped.get("strm_dir") or mapped["cloud_dir"]
            try:
                client.scrape_directory(target_dir=target)
                actions_done.append(f"刮削({target})")
            except Exception as err:
                self._append_log(
                    "offline_download",
                    "warning",
                    f"{source_label}联动刮削失败",
                    f"{target}: {err}",
                )
        return actions_done

    def _submit_offline_urls(
        self,
        raw_text: str,
        wp_path: str = "",
        storage: str = "",
        delete_after_upload: Optional[bool] = None,
        source: str = "web",
        include_http: bool = True,
    ) -> Dict[str, Any]:
        """提取并提交离线下载链接，同时登记可追踪的磁力任务 hash。"""
        client = self._build_client()
        if not client.is_configured():
            raise MuvyoError("请先配置 Muvyo 地址与 API Key")

        urls = extract_offline_urls(raw_text, include_http=include_http)
        if not urls:
            raise MuvyoError("未识别到有效的磁力、电驴或直链离线下载地址")

        od = self._config.get("offline_download") or {}
        target_storage = self._resolve_offline_storage(storage)
        target_path = (
            str(wp_path).strip()
            if wp_path is not None and str(wp_path).strip()
            else str(od.get("default_target_path") or "").strip()
        )
        del_after = (
            bool(delete_after_upload)
            if delete_after_upload is not None
            else (bool(od.get("delete_after_upload", False)) if od.get("delete_after_upload") else None)
        )

        res = client.offline_add(
            urls="\n".join(urls),
            wp_path=target_path,
            storage=target_storage,
            delete_after_upload=del_after,
        )

        # 登记磁力任务的 info_hash 以便后台追踪完成通知与自动 STRM
        tracked_count = 0
        if od.get("watch_completion", True):
            tracker = self._get_offline_tracker()
            now_ts = time.time()
            for u in urls:
                ih = extract_info_hash_from_url(u)
                if not ih:
                    continue
                tracker[ih] = {
                    "info_hash": ih,
                    "url": u[:300],
                    "storage": target_storage,
                    "wp_path": target_path,
                    "source": source,
                    "submitted_ts": now_ts,
                }
                tracked_count += 1
            if tracked_count:
                self._save_offline_tracker(tracker)
                self._schedule_fast_offline_watch(delay_seconds=12.0)

        self._invalidate_offline_cache()

        summary = f"提交 {len(urls)} 条离线下载任务（{target_storage}）"
        detail = f"来源={source}；目录={target_path or '默认离线目录'}；首个链接={urls[0][:120]}"
        self._append_log("offline_download", "success", summary, detail)
        return {
            "count": len(urls),
            "urls": urls,
            "storage": target_storage,
            "wp_path": target_path,
            "tracked_count": tracked_count,
            "result": res,
        }

    def run_offline_watch_cycle(self, source: str = "schedule") -> Dict[str, Any]:
        """巡检离线下载任务状态；完成时按配置联动 NEO 云端识别整理或增量 STRM / 刮削并推送通知。"""
        od = self._config.get("offline_download") or {}
        tracker = self._get_offline_tracker()
        watch_external = bool(od.get("watch_external_tasks", False))
        if not tracker and not watch_external:
            return {"success": True, "checked": 0, "completed": 0, "failed": 0}

        client = self._build_client()
        if not client.is_configured():
            return {"success": False, "message": "未配置 Muvyo 地址或 API Key"}

        if not self._offline_watch_lock.acquire(blocking=False):
            return {"success": False, "message": "上一次离线任务巡检尚未结束"}

        try:
            default_storage = self._resolve_offline_storage()
            by_storage: Dict[str, Dict[str, Dict[str, Any]]] = {}
            for key, rec in tracker.items():
                if not isinstance(rec, dict):
                    continue
                st = str(rec.get("storage") or default_storage)
                by_storage.setdefault(st, {})[key] = rec
            if watch_external and default_storage not in by_storage:
                by_storage[default_storage] = {}

            external_state = self._get_offline_external_seen()
            ext_initialized = bool(external_state.get("initialized", False))
            ext_seen_hashes: Dict[str, float] = dict(external_state.get("hashes") or {})
            ext_dirty = False
            now_ts = time.time()

            completed_all: List[Dict[str, Any]] = []
            failed_all: List[Dict[str, Any]] = []
            next_tracker: Dict[str, Dict[str, Any]] = {}

            for storage, sub_tracker in by_storage.items():
                try:
                    resp = client.offline_tasks(storage=storage, page=1)
                    tasks = resp.get("tasks") if isinstance(resp, dict) else []
                    if not isinstance(tasks, list):
                        tasks = []
                except Exception as err:
                    logger.debug(f"[MuvyoBridge] 轮询离线任务失败({storage}): {err}")
                    next_tracker.update(sub_tracker)
                    continue

                diff = diff_tracked_offline_tasks(sub_tracker, tasks, now_ts=now_ts)
                completed_all.extend(diff["completed"])
                failed_all.extend(diff["failed"])
                next_tracker.update(diff["remaining"])

                for done_item in diff["completed"]:
                    ih_done = str(done_item.get("info_hash") or "").strip().lower()
                    if ih_done and ih_done not in ext_seen_hashes:
                        ext_seen_hashes[ih_done] = now_ts
                        ext_dirty = True

                if watch_external and storage == default_storage:
                    default_wp = self._resolve_mv_offline_default_path(client=client, storage=storage)
                    allowed_wp_ids: Optional[set] = None
                    if default_wp and default_wp != "/":
                        try:
                            wp_browsed = client.browse_cloud(path=default_wp, storage=storage, limit=1)
                            wp_cid = str(
                                (wp_browsed.get("cid") if isinstance(wp_browsed, dict) else "") or ""
                            ).strip()
                            if wp_cid:
                                allowed_wp_ids = {wp_cid}
                        except Exception as err:
                            logger.debug(f"[MuvyoBridge] 解析监控离线目录 CID 失败 ({default_wp}): {err}")
                    ext_diff = diff_external_offline_tasks(
                        tasks=tasks,
                        seen_hashes=ext_seen_hashes,
                        initialized=ext_initialized,
                        tracked_hashes=set(sub_tracker.keys()),
                        default_wp_path=default_wp,
                        storage=storage,
                        now_ts=now_ts,
                        allowed_wp_path_ids=allowed_wp_ids,
                    )
                    ext_seen_hashes = ext_diff["next_seen"]
                    if not ext_initialized:
                        ext_initialized = True
                        ext_dirty = True
                        self._append_log(
                            "offline_download",
                            "info",
                            f"已建立外部离线任务基线（忽略历史 {ext_diff['baseline_seeded']} 条）",
                            f"storage={storage}" + (f"；仅监听目录={default_wp}" if default_wp else ""),
                        )
                    else:
                        if ext_diff.get("skipped_other_dir"):
                            ext_dirty = True
                        if ext_diff["completed"]:
                            completed_all.extend(ext_diff["completed"])
                            ext_dirty = True

            neo_transfer_enabled = bool(od.get("trigger_neo_transfer", False))
            final_completed: List[Dict[str, Any]] = []
            neo_handled_hashes = set()
            post_notes: List[str] = []
            notice_extra_notes: List[str] = []
            transferred_media_all: List[Dict[str, Any]] = []
            failed_items_all: List[Dict[str, Any]] = []
            deferred_strm_targets: List[Tuple[str, str]] = []
            deferred_strm_seen = set()
            shared_caches: Dict[str, Dict[Any, Any]] = {}
            failed_reason_counts: Dict[str, int] = {}
            neo_transferred_count = 0
            deferred_locate_count = 0
            use_batch_strm = len(completed_all) > 1 and bool(od.get("neo_transfer_strm_after", True))

            for item in completed_all:
                ih = str(item.get("info_hash") or "").strip().lower()
                item_name = str(item.get("name") or ih or "未命名任务")
                item_size = int(item.get("size") or 0)
                if neo_transfer_enabled:
                    t_res = self._trigger_neo_cloud_transfer_for_task(
                        task=item,
                        client=client,
                        source_label="离线完成",
                        shared_caches=shared_caches,
                        defer_strm=use_batch_strm,
                    )
                    if t_res["status"] == "not_found":
                        retry_cnt = int(item.get("transfer_retry") or 0) + 1
                        if retry_cnt <= MAX_NEO_TRANSFER_LOCATE_RETRIES and ih:
                            deferred_item = {
                                **item,
                                "transfer_retry": retry_cnt,
                                "submitted_ts": float(item.get("submitted_ts") or now_ts),
                            }
                            next_tracker[ih] = deferred_item
                            deferred_locate_count += 1
                            self._append_log(
                                "offline_download",
                                "info",
                                f"115 离线产物暂未可见，已延后重试（{retry_cnt}/{MAX_NEO_TRANSFER_LOCATE_RETRIES}）",
                                t_res["message"],
                            )
                            continue
                        warn_note = f"定位超时({item_name})"
                        post_notes.append(f"NEO{warn_note}")
                        failed_items_all.append(
                            {
                                "name": item_name,
                                "reason": "未在 115 离线目录定位到文件",
                                "size": item_size,
                            }
                        )
                        if ih:
                            self._save_offline_transfer_record(
                                info_hash=ih,
                                status="failed",
                                message="未在 115 离线目录定位到文件",
                            )
                        self._append_log(
                            "offline_download",
                            "warning",
                            "离线任务多次未能在 115 定位，已停止自动整理",
                            t_res["message"],
                        )
                    elif t_res["status"] == "ok":
                        neo_transferred_count += 1
                        neo_handled_hashes.add(ih)
                        note = f"NEO整理({t_res['target_path']})"
                        if note not in post_notes:
                            post_notes.append(note)
                        if isinstance(t_res.get("media_items"), list):
                            transferred_media_all.extend(t_res["media_items"])
                        for sub_err in t_res.get("failed") or []:
                            sub_text = str(sub_err or "").strip()
                            if not sub_text:
                                continue
                            if ": " in sub_text:
                                s_name, s_reason = sub_text.split(": ", 1)
                            else:
                                s_name, s_reason = item_name, sub_text
                            failed_items_all.append({"name": s_name.strip(), "reason": s_reason.strip(), "size": 0})
                        if use_batch_strm:
                            item_st = str(item.get("storage") or default_storage)
                            for d_dir in t_res.get("dest_dirs") or []:
                                pair = (item_st, d_dir)
                                if d_dir and pair not in deferred_strm_seen:
                                    deferred_strm_seen.add(pair)
                                    deferred_strm_targets.append(pair)
                    elif t_res["status"] == "error":
                        neo_handled_hashes.add(ih)
                        raw_err = str(t_res.get("message") or "整理失败").strip()
                        # 去掉前置文件名，保留核心原因便于同作品多集去重汇总
                        short_reason = raw_err.split(": ", 1)[1] if ": " in raw_err else raw_err
                        failed_reason_counts[short_reason] = failed_reason_counts.get(short_reason, 0) + 1
                        failed_items_all.append(
                            {
                                "name": item_name,
                                "reason": short_reason,
                                "size": item_size,
                            }
                        )
                final_completed.append(item)

            if use_batch_strm and deferred_strm_targets:
                strm_done_dirs = set()
                for st_slug, d_dir in deferred_strm_targets:
                    done_actions = self._trigger_cloud_dir_post_actions(
                        client=client,
                        cloud_dir=d_dir,
                        storage=st_slug,
                        trigger_strm=True,
                        trigger_scrape=False,
                        source_label="云端整理",
                    )
                    if done_actions:
                        strm_done_dirs.add(d_dir)
                if strm_done_dirs:
                    for m_it in transferred_media_all:
                        if m_it.get("dest_dir") in strm_done_dirs:
                            m_it["strm_generated"] = True

            for reason_text, cnt in failed_reason_counts.items():
                summary_reason = f"{cnt} 项{reason_text}" if cnt > 1 else reason_text
                post_notes.append(f"NEO整理失败({summary_reason[:48]})")

            self._save_offline_tracker(next_tracker)
            if ext_dirty:
                self._save_offline_external_seen(ext_initialized, ext_seen_hashes)

            if final_completed or failed_all:
                self._invalidate_offline_cache()

            if final_completed:
                if od.get("trigger_strm_after") or od.get("trigger_scrape_after"):
                    seen_dirs = set()
                    for item in final_completed:
                        ih = str(item.get("info_hash") or "").strip().lower()
                        if ih and ih in neo_handled_hashes:
                            # 已由 NEO 移入中转目录交由 Muvyo 目录监控接管，不再对离线源目录生成 STRM
                            continue
                        wp_path = str(item.get("wp_path") or "").strip()
                        st = str(item.get("storage") or default_storage)
                        key = (st, wp_path)
                        if not wp_path or key in seen_dirs:
                            continue
                        seen_dirs.add(key)
                        done = self._trigger_cloud_dir_post_actions(
                            client=client,
                            cloud_dir=wp_path,
                            storage=st,
                            trigger_strm=bool(od.get("trigger_strm_after")),
                            trigger_scrape=bool(od.get("trigger_scrape_after")),
                            source_label="离线完成",
                        )
                        post_notes.extend(done)
                        notice_extra_notes.extend(done)

                self._append_log(
                    "offline_download",
                    "success",
                    f"{len(final_completed)} 个离线下载任务已完成",
                    f"来源={source}；{'; '.join(str(it.get('name') or it.get('info_hash')) for it in final_completed[:3])}"
                    + (f"；联动={'、'.join(post_notes)}" if post_notes else ""),
                )
                if od.get("notify_on_complete", True):
                    notice = format_offline_complete_notice(
                        completed_tasks=final_completed,
                        transferred_media=transferred_media_all,
                        extra_notes=notice_extra_notes,
                        failed_items=failed_items_all,
                    )
                    self._send_notice(
                        notice["title"],
                        notice["text"],
                        image=notice.get("image"),
                        telegram_rich_html=notice.get("telegram_rich_html"),
                    )

            if failed_all:
                names = "\n".join(
                    f"- {it.get('name') or it.get('info_hash')} ({it.get('status_text') or '失败'})"
                    for it in failed_all[:5]
                )
                self._append_log(
                    "offline_download",
                    "error",
                    f"{len(failed_all)} 个离线下载任务失败",
                    names,
                )
                if od.get("notify_on_complete", True):
                    fail_notice = format_offline_failed_notice(failed_all)
                    self._send_notice(
                        fail_notice["title"],
                        fail_notice["text"],
                        telegram_rich_html=fail_notice.get("telegram_rich_html"),
                    )

            return {
                "success": True,
                "checked": len(tracker),
                "completed": len(final_completed),
                "neo_transferred": neo_transferred_count,
                "deferred_locate": deferred_locate_count,
                "failed": len(failed_all),
                "remaining": len(next_tracker),
            }
        finally:
            self._offline_watch_lock.release()

    def _send_notice(
        self,
        title: str,
        text: str,
        image: Optional[str] = None,
        telegram_rich_html: Optional[str] = None,
    ) -> None:
        """按全局通知开关发送 MoviePilot 系统消息（支持可选海报图与 NEO Telegram Rich HTML）。"""
        if not self._config.get("notify", True):
            return
        try:
            kwargs: Dict[str, Any] = {
                "mtype": NotificationType.Plugin,
                "title": title,
                "text": text,
            }
            if image:
                kwargs["image"] = image
            if telegram_rich_html:
                notif_cls = getattr(schemas, "Notification", None)
                notif_fields = getattr(notif_cls, "model_fields", None) or getattr(notif_cls, "__fields__", {})
                if isinstance(notif_fields, dict) and "telegram_rich_html" in notif_fields:
                    kwargs["telegram_rich_html"] = telegram_rich_html
            self.post_message(**kwargs)
        except Exception as err:
            logger.warning(f"[MuvyoBridge] 发送通知失败: {err}")

    # ── 核心业务：115 上传失败巡检与自动重试 ───────────────────────────────────

    def run_upload_retry_cycle(self, source: str = "schedule") -> Dict[str, Any]:
        """巡检 MediaVault 115 上传失败事件，自动重试可恢复项并对需核对项告警。"""
        client = self._build_client()
        if not client.is_configured():
            return {"success": False, "message": "未配置 Muvyo 地址或 API Key"}

        if not self._retry_lock.acquire(blocking=False):
            return {"success": False, "message": "上一次上传失败巡检尚未结束"}

        try:
            ur = self._config.get("upload_retry") or {}
            # 巡检前检查 CloudGuard 风控/限流熔断状态，命中时暂停盲目重试并告警
            if ur.get("pause_on_cloud_guard", True):
                try:
                    guard_data = client.cloud_guard_overview()
                    risk_info = extract_cloud_guard_risk(guard_data)
                    if risk_info["at_risk"]:
                        reason_text = "；".join(risk_info["reasons"]) or (
                            f"暂停驱动 {risk_info['paused_drives']} / 风控驱动 {risk_info['risk_drives']}"
                        )
                        if not self.get_data("cloud_guard_alerted"):
                            self.save_data("cloud_guard_alerted", True)
                            self._append_log(
                                "cloud_guard",
                                "warning",
                                "检测到 115 CloudGuard 风控/熔断，已暂停自动重试",
                                reason_text,
                            )
                            self._send_notice(
                                "Muvyo 115 风控熔断告警",
                                f"CloudGuard 检测到异常状态，已自动暂停 115 上传失败重试：\n{reason_text}",
                            )
                        return {
                            "success": True,
                            "paused_by_cloud_guard": True,
                            "message": f"CloudGuard 风控熔断中，已暂停自动重试（{reason_text}）",
                            "total_failed": 0,
                            "retried_count": 0,
                            "retried_ids": [],
                            "manual_confirm_count": 0,
                            "cooldown_count": 0,
                            "exhausted_count": 0,
                        }
                    if self.get_data("cloud_guard_alerted"):
                        self.save_data("cloud_guard_alerted", False)
                        self._append_log(
                            "cloud_guard",
                            "success",
                            "115 CloudGuard 风控状态已恢复正常",
                            "自动重试巡检已恢复",
                        )
                except Exception as guard_err:
                    logger.debug(f"[MuvyoBridge] 读取 CloudGuard 概览跳过: {guard_err}")

            res = client.monitor_events(status="failed", page=1, page_size=100)
            items = res.get("items") if isinstance(res, dict) else []
            if not isinstance(items, list):
                items = []

            tracker = self._get_retry_tracker()
            clear_attempts = bool(ur.get("clear_attempts_before_retry", True))
            attempts_dir = str(ur.get("attempts_dir") or "/opt/config/offline115-attempts")
            evaluated = evaluate_retry_candidates(
                failed_events=items,
                retry_tracker=tracker,
                max_retries=int(ur.get("max_retries") or 3),
                cooldown_minutes=int(ur.get("cooldown_minutes") or 15),
                skip_regex=str(ur.get("skip_keywords_regex") or ""),
                clear_attempts_before_retry=clear_attempts,
            )

            to_retry = evaluated["to_retry"]
            to_clear_and_retry = evaluated["to_clear_and_retry"]
            manual_items = evaluated["manual_confirm"]
            retried_ids: List[int] = []
            retried_events: List[Dict[str, Any]] = []
            attempts_deleted = 0
            skipped_clear_busy = False
            now_ts = time.time()

            if to_clear_and_retry:
                # 清理全局 offline115-attempts/*.json 前强校验监控空闲，避免误删在途上传任务的防重锁
                try:
                    busy, busy_reason = is_monitor_busy(client.monitor_status())
                except Exception:
                    busy, busy_reason = False, ""
                if busy:
                    skipped_clear_busy = True
                    self._append_log(
                        "upload_retry",
                        "warning",
                        f"MV 上传忙碌（{busy_reason}），本轮跳过自动清锁重传（{len(to_clear_and_retry)} 项）",
                        "待下轮巡检空闲后再清理尝试锁，避免误伤正在上传的文件",
                    )
                else:
                    clear_res = client.clear_offline115_attempts(attempts_dir=attempts_dir)
                    attempts_deleted = int(clear_res.get("deleted") or 0)
                    lock_ids = [int(ev["id"]) for ev in to_clear_and_retry]
                    client.batch_retry_monitor_events(event_ids=lock_ids, force=True)
                    retried_ids.extend(lock_ids)
                    retried_events.extend(to_clear_and_retry)

            if to_retry:
                event_ids = [int(ev["id"]) for ev in to_retry]
                force = bool(ur.get("force_retry", False))
                client.batch_retry_monitor_events(event_ids=event_ids, force=force)
                retried_ids.extend(event_ids)
                retried_events.extend(to_retry)

            all_retried_events = retried_events
            if retried_ids:
                for eid in retried_ids:
                    key = str(eid)
                    prev = tracker.get(key) or {}
                    tracker[key] = {
                        "attempts": int(prev.get("attempts") or 0) + 1,
                        "last_ts": now_ts,
                    }
                self._save_retry_tracker(tracker)
                names = "、".join(
                    str(ev.get("file_name") or ev.get("id")) for ev in all_retried_events[:5]
                )
                suffix = f" 等 {len(all_retried_events)} 项" if len(all_retried_events) > 5 else ""
                clear_note = (
                    f"（已清理 {attempts_deleted} 个 115 尝试锁 JSON）"
                    if to_clear_and_retry and not skipped_clear_busy
                    else ""
                )
                summary = f"已自动重试 {len(retried_ids)} 个 115 上传失败任务{clear_note}"
                self._append_log("upload_retry", "success", summary, f"来源={source}；文件={names}{suffix}")
                if ur.get("notify_on_retry", True):
                    self._send_notice(
                        "Muvyo 115 上传失败自动重试",
                        f"{summary}\n文件：{names}{suffix}",
                    )

            # 对命中“勿重复上传/风控”等需人工核对的失败事件，仅首次推送提醒
            notified_manual = self.get_data("notified_manual_ids") or []
            if not isinstance(notified_manual, list):
                notified_manual = []
            notified_set = {str(x) for x in notified_manual}
            new_manual = [ev for ev in manual_items if str(ev.get("id")) not in notified_set]
            if new_manual:
                for ev in new_manual:
                    notified_set.add(str(ev.get("id")))
                self.save_data("notified_manual_ids", list(notified_set)[-300:])
                names = "\n".join(
                    f"- {ev.get('file_name') or ev.get('id')}: {str(ev.get('error') or ev.get('message') or '')[:80]}"
                    for ev in new_manual[:5]
                )
                self._append_log(
                    "upload_retry",
                    "warning",
                    f"发现 {len(new_manual)} 个需人工核对的 115 上传失败项",
                    names,
                )
                if ur.get("notify_on_manual_required", True):
                    self._send_notice(
                        "Muvyo 115 上传异常（需人工核对）",
                        f"以下 {len(new_manual)} 个上传失败命中防重复/风控规则，已跳过自动重试，请在 Muvyo 联动面板核对后决定是否强制重试：\n{names}",
                    )

            return {
                "success": True,
                "total_failed": len(items),
                "retried_count": len(retried_ids),
                "retried_ids": retried_ids,
                "manual_confirm_count": len(manual_items),
                "cooldown_count": len(evaluated["cooldown"]),
                "exhausted_count": len(evaluated["exhausted"]),
                "skipped_clear_busy": skipped_clear_busy,
            }
        except Exception as err:
            logger.error(f"[MuvyoBridge] 上传失败巡检异常: {err}")
            self._append_log("upload_retry", "error", "115 上传失败巡检异常", str(err))
            return {"success": False, "message": str(err)}
        finally:
            self._retry_lock.release()

    # ── 事件监听 ───────────────────────────────────────────────────────────────

    @eventmanager.register(EventType.PluginAction)
    def on_plugin_action(self, event: Event) -> None:
        """响应远程命令（/mv_offline、/mv_retry）。"""
        if not self._enabled or not event or not event.event_data:
            return
        action = event.event_data.get("action")
        if action == "mv_offline_download":
            arg_str = str(event.event_data.get("arg_str") or "").strip()
            try:
                if arg_str:
                    info = self._submit_offline_urls(
                        raw_text=arg_str,
                        source="command",
                        include_http=True,
                    )
                    quota_note = ""
                    try:
                        q = self._build_client().offline_quota(storage=info["storage"])
                        if isinstance(q, dict) and q.get("surplus") is not None:
                            quota_note = f"\n剩余配额：{q.get('surplus')} / {q.get('count', '-')}"
                    except Exception:
                        pass
                    self._send_notice(
                        "Muvyo 离线下载已提交",
                        f"已提交 {info['count']} 条离线任务到 {info['storage']}（{info['wp_path'] or '默认目录'}）{quota_note}",
                    )
                else:
                    client = self._build_client()
                    storage = self._resolve_offline_storage()
                    tasks_res = client.offline_tasks(storage=storage, page=1)
                    summary = summarize_offline_tasks(tasks_res.get("tasks") if isinstance(tasks_res, dict) else [])
                    quota_res = {}
                    try:
                        quota_res = client.offline_quota(storage=storage)
                    except Exception:
                        quota_res = {}
                    quota_line = (
                        f"剩余配额：{quota_res.get('surplus')} / {quota_res.get('count')}（单任务上限 {quota_res.get('max_size', '-')} GB）\n"
                        if isinstance(quota_res, dict) and quota_res.get("surplus") is not None
                        else ""
                    )
                    self._send_notice(
                        "Muvyo 离线下载概览",
                        f"存储：{storage}\n{quota_line}"
                        f"任务总数：{summary['total']}（进行中 {summary['active']} · 已完成 {summary['finished']} · 失败 {summary['failed']}）\n"
                        "发送 /mv_offline <磁力/电驴/直链> 可直接添加离线任务。",
                    )
            except Exception as err:
                self._append_log("offline_download", "error", "远程命令离线操作失败", str(err))
                self._send_notice("Muvyo 离线下载失败", str(err))
        elif action == "mv_retry_uploads":
            result = self.run_upload_retry_cycle(source="command")
            msg = (
                f"失败总数 {result.get('total_failed', 0)}，已重试 {result.get('retried_count', 0)} 项，"
                f"需人工核对 {result.get('manual_confirm_count', 0)} 项"
                if result.get("success")
                else f"执行失败：{result.get('message')}"
            )
            self._send_notice("Muvyo 115 失败重试结果", msg)

    @eventmanager.register(EventType.UserMessage)
    def on_user_message(self, event: Event) -> None:
        """监听用户消息中的 115 分享链接与磁力/电驴离线链接，自动调用 MediaVault 转存或离线下载。"""
        if not self._enabled or not event or not event.event_data:
            return
        text = str(event.event_data.get("text") or "").strip()
        if not text:
            return

        client = self._build_client()
        if not client.is_configured():
            return

        # 1. 115 分享链接自动转存
        st = self._config.get("share_transfer") or {}
        if st.get("enabled") and st.get("listen_user_message"):
            links = extract_115_share_urls(text)
            if links:
                storage = str(self._config.get("default_storage") or "115-default")
                target_path = str(st.get("default_target_path") or "").strip()
                results: List[str] = []
                succeeded_share = False
                for item in links:
                    url = item["share_url"]
                    code = item["receive_code"]
                    try:
                        client.share_receive(
                            share_url=url,
                            target_path=target_path,
                            storage=storage,
                            receive_code=code,
                        )
                        succeeded_share = True
                        results.append(f"✅ {url}")
                        self._append_log("share_transfer", "success", "消息自动转存 115 分享链接", url)
                    except Exception as err:
                        results.append(f"❌ {url} ({err})")
                        self._append_log("share_transfer", "error", "消息自动转存失败", f"{url}: {err}")

                if succeeded_share and st.get("trigger_strm_after") and target_path:
                    post_done = self._trigger_cloud_dir_post_actions(
                        client=client,
                        cloud_dir=target_path,
                        storage=storage,
                        trigger_strm=True,
                        trigger_scrape=False,
                        source_label="分享转存",
                    )
                    if post_done:
                        results.append(f"联动：{'、'.join(post_done)}")

                self._send_notice(
                    "Muvyo 115 分享链转存",
                    "\n".join(results),
                )

        # 2. 磁力 / 电驴链接自动提交离线下载（严格排除普通 HTTP 网址以防误触）
        od = self._config.get("offline_download") or {}
        if od.get("enabled") and od.get("listen_user_message"):
            offline_links = extract_offline_urls(text, include_http=False)
            if offline_links:
                try:
                    info = self._submit_offline_urls(
                        raw_text="\n".join(offline_links),
                        source="user_message",
                        include_http=False,
                    )
                    quota_note = ""
                    try:
                        q = client.offline_quota(storage=info["storage"])
                        if isinstance(q, dict) and q.get("surplus") is not None:
                            quota_note = f"\n剩余配额：{q.get('surplus')} / {q.get('count', '-')}"
                    except Exception:
                        pass
                    self._send_notice(
                        "Muvyo 自动提交离线下载",
                        f"已从消息识别并提交 {info['count']} 条离线任务到 {info['storage']}（{info['wp_path'] or '默认目录'}）{quota_note}",
                    )
                except Exception as err:
                    self._append_log("offline_download", "error", "消息自动提交离线失败", str(err))
                    self._send_notice("Muvyo 自动离线下载失败", str(err))

    # ── 原生整理历史 STRM / 云盘路径桥接 ───────────────────────────────────────

    def _get_cached_monitor_config(
        self,
        client: Optional[MuvyoClient] = None,
        ttl_seconds: float = 300.0,
    ) -> Dict[str, Any]:
        """带短缓存读取 MediaVault /monitor/config，供规则映射与防重同步共用。"""
        now_ts = time.time()
        cached_ts, cached_cfg = self._mv_monitor_config_cache
        if cached_ts > 0 and (now_ts - cached_ts) <= ttl_seconds and isinstance(cached_cfg, dict):
            return cached_cfg

        cli = client or self._build_client()
        if not cli.is_configured():
            self._mv_monitor_config_cache = (now_ts, {})
            return {}
        try:
            mc = cli.monitor_config()
            if isinstance(mc, dict):
                self._mv_monitor_config_cache = (now_ts, mc)
                return mc
        except Exception as err:
            logger.debug(f"[MuvyoBridge] 拉取 MediaVault 监控配置失败: {err}")
        self._mv_monitor_config_cache = (now_ts, {})
        return {}

    def _effective_mapping_rules(self, allow_remote: bool = True) -> List[PathMappingRule]:
        """合并本地配置的路径映射与缓存的 MediaVault 监控规则。"""
        local_rules = self._mapping_rules()
        if not allow_remote:
            return local_rules

        now_ts = time.time()
        cached_ts, cached_rules = self._mv_rules_cache
        if cached_ts <= 0 or (now_ts - cached_ts) > 300:
            mc = self._get_cached_monitor_config()
            cached_rules = extract_monitor_mapping_rules(
                mc,
                default_storage=str(self._config.get("default_storage") or "115-default"),
            )
            self._mv_rules_cache = (now_ts, cached_rules)

        if not cached_rules:
            return local_rules

        # 用户显式配置优先，但若同 mp_prefix 缺少 mv_strm_prefix / mv_cloud_prefix 则用 MediaVault 规则补齐
        remote_by_prefix = {r.mp_prefix: r for r in cached_rules if r.enabled and r.mp_prefix}
        existing_prefixes: set = set()
        merged: List[PathMappingRule] = []
        for rule in local_rules:
            if rule.enabled and rule.mp_prefix:
                existing_prefixes.add(rule.mp_prefix)
                remote = remote_by_prefix.get(rule.mp_prefix)
                if remote and (not rule.mv_strm_prefix or not rule.mv_cloud_prefix):
                    merged.append(
                        PathMappingRule(
                            mp_prefix=rule.mp_prefix,
                            mv_cloud_prefix=rule.mv_cloud_prefix or remote.mv_cloud_prefix,
                            mv_strm_prefix=rule.mv_strm_prefix or remote.mv_strm_prefix,
                            storage=rule.storage or remote.storage,
                            enabled=rule.enabled,
                        )
                    )
                    continue
            merged.append(rule)
        for rule in cached_rules:
            if rule.mp_prefix not in existing_prefixes:
                merged.append(rule)
        return merged

    def resolve_transfer_strm_paths(self, items: List[Dict[str, Any]]) -> Dict[Any, Dict[str, str]]:
        """
        为 MoviePilot 原生「整理历史」批量反查每条记录对应的 MediaVault .strm 与 115 云盘路径。

        优先使用路径映射规则做微秒级本地换算；未命中项在开启兜底且客户端可用时按文件名短缓存检索
        MediaVault /strm/records，并限制单次兜底条数与耗时预算以防拖慢列表翻页。
        """
        hb = self._config.get("history_bridge") or {}
        if not self._enabled or not hb.get("enabled", True) or not items:
            return {}

        rules = self._effective_mapping_rules(allow_remote=True)
        resolved: Dict[Any, Dict[str, str]] = {}
        unresolved: List[Tuple[Any, str]] = []

        for item in items:
            if not isinstance(item, dict):
                continue
            dest = str(item.get("dest") or "").strip()
            if not dest:
                continue
            item_key = item.get("id") if item.get("id") is not None else dest
            mapped = resolve_transfer_file_paths(dest, rules)
            if mapped and (mapped.get("strm_path") or mapped.get("cloud_path")):
                resolved[item_key] = {
                    "strm_path": mapped.get("strm_path") or "",
                    "cloud_path": mapped.get("cloud_path") or "",
                }
            else:
                unresolved.append((item_key, dest))

        if not unresolved or not hb.get("query_mv_fallback", True):
            return resolved

        client = self._build_client()
        if not client.is_configured():
            return resolved

        now_ts = time.time()
        deadline = now_ts + 3.0
        remote_queries = 0
        for item_key, dest in unresolved:
            stem = PurePosixPath(dest.replace("\\", "/")).stem.strip()
            if not stem or len(stem) < 3:
                continue
            cached = self._strm_lookup_cache.get(stem)
            if cached and (now_ts - cached[0]) < 300:
                if cached[1]:
                    resolved[item_key] = dict(cached[1])
                continue
            if remote_queries >= 8 or time.time() >= deadline:
                break
            remote_queries += 1
            try:
                resp = client.strm_records(keyword=stem, page=1, page_size=5)
                rec_items = resp.get("items") if isinstance(resp, dict) else []
                matched_entry: Optional[Dict[str, str]] = None
                if isinstance(rec_items, list):
                    dest_name_lower = PurePosixPath(dest.replace("\\", "/")).name.lower()
                    for rec in rec_items:
                        if not isinstance(rec, dict):
                            continue
                        src_path = str(rec.get("source_path") or "").strip()
                        strm_path = str(rec.get("strm_path") or "").strip()
                        src_name = PurePosixPath(src_path).name.lower() if src_path else ""
                        strm_stem = PurePosixPath(strm_path).stem.lower() if strm_path else ""
                        if src_name == dest_name_lower or strm_stem == stem.lower():
                            matched_entry = {"strm_path": strm_path, "cloud_path": src_path}
                            break
                if len(self._strm_lookup_cache) > 500:
                    self._strm_lookup_cache.clear()
                self._strm_lookup_cache[stem] = (now_ts, matched_entry)
                if matched_entry:
                    resolved[item_key] = dict(matched_entry)
            except Exception as err:
                logger.debug(f"[MuvyoBridge] 兜底检索 STRM 记录失败({stem}): {err}")
                break

        return resolved

    # ── 插件 REST API（供联邦前端调用） ────────────────────────────────────────

    def get_api(self) -> List[Dict[str, Any]]:
        """注册插件管理员 API 端点。"""
        return [
            {
                "path": "/overview",
                "endpoint": self.api_overview,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取 Muvyo 联动总览",
            },
            {
                "path": "/config",
                "endpoint": self.api_get_config,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取插件配置",
            },
            {
                "path": "/config",
                "endpoint": self.api_save_config,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "保存并重载插件配置",
            },
            {
                "path": "/test",
                "endpoint": self.api_test_connection,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "测试 Muvyo 连通性",
            },
            {
                "path": "/browse",
                "endpoint": self.api_browse_dir,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "浏览 Muvyo 云盘或本地目录",
            },
            {
                "path": "/monitor/import-mappings",
                "endpoint": self.api_import_mappings,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "从 Muvyo 监控规则导入路径映射",
            },
            {
                "path": "/queue",
                "endpoint": self.api_get_queue,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取 115 监控实时上传队列与风控状态",
            },
            {
                "path": "/queue/action",
                "endpoint": self.api_queue_action,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "操作实时队列（跳过延迟/取消/清空）",
            },
            {
                "path": "/failed-uploads",
                "endpoint": self.api_failed_uploads,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取 115 上传失败事件与记录",
            },
            {
                "path": "/retry-uploads",
                "endpoint": self.api_retry_uploads,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "重试单个/批量 115 上传失败任务",
            },
            {
                "path": "/actions/trigger",
                "endpoint": self.api_trigger_action,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "手动触发 Muvyo 运维动作",
            },
            {
                "path": "/quick-paths",
                "endpoint": self.api_save_quick_paths,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "保存常用运维路径对列表",
            },
            {
                "path": "/share/parse",
                "endpoint": self.api_share_parse,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "解析 115 分享链接",
            },
            {
                "path": "/share/browse",
                "endpoint": self.api_share_browse,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "浏览 115 分享链接内文件列表",
            },
            {
                "path": "/share/receive",
                "endpoint": self.api_share_receive,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "转存 115 分享链接到网盘",
            },
            {
                "path": "/share/records",
                "endpoint": self.api_share_records,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取 115 分享转存历史",
            },
            {
                "path": "/share/record/delete",
                "endpoint": self.api_share_delete_record,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "删除单条分享转存记录",
            },
            {
                "path": "/offline/overview",
                "endpoint": self.api_offline_overview,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取离线下载路由、配额与任务列表",
            },
            {
                "path": "/offline/add",
                "endpoint": self.api_offline_add,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "提交磁力/电驴/HTTP 离线下载任务",
            },
            {
                "path": "/offline/delete",
                "endpoint": self.api_offline_delete,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "删除单条离线下载任务",
            },
            {
                "path": "/offline/clear",
                "endpoint": self.api_offline_clear,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "按策略批量清空离线任务",
            },
            {
                "path": "/offline/transfer",
                "endpoint": self.api_offline_transfer,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "手动触发已完成离线任务的 NEO 115 云端识别整理",
            },
            {
                "path": "/cloud-guard/resume",
                "endpoint": self.api_cloud_guard_resume,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "解除指定云盘 CloudGuard 风控熔断",
            },
            {
                "path": "/cloud-guard/events",
                "endpoint": self.api_cloud_guard_events,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "查询 CloudGuard 最近风控事件",
            },
            {
                "path": "/logs",
                "endpoint": self.api_get_logs,
                "methods": ["GET"],
                "auth": "bear",
                "summary": "获取插件联动执行日志",
            },
            {
                "path": "/logs/clear",
                "endpoint": self.api_clear_logs,
                "methods": ["POST"],
                "auth": "bear",
                "summary": "清空插件联动执行日志",
            },
        ]

    def api_get_config(
        self,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """返回当前插件完整配置。"""
        return schemas.Response(success=True, data=copy.deepcopy(self._config))

    def api_save_config(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """保存并立即生效插件配置。"""
        merged = self._merge_config(payload)
        self.update_config(merged)
        self.init_plugin(merged)
        return schemas.Response(success=True, message="配置已保存", data=copy.deepcopy(self._config))

    def api_test_connection(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """使用表单参数或当前配置测试 MediaVault 连通性。"""
        mv_url = payload.get("mv_url") if payload.get("mv_url") is not None else self._config.get("mv_url")
        mv_api_key = payload.get("mv_api_key") if payload.get("mv_api_key") is not None else self._config.get("mv_api_key")
        timeout = int(payload.get("timeout") or self._config.get("timeout") or 10)
        ok, msg, data = self._build_client(mv_url=mv_url, mv_api_key=mv_api_key, timeout=timeout).test_connection()
        return schemas.Response(success=ok, message=msg, data=data)

    def api_overview(
        self,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """聚合 MediaVault 运行状态、今日上传、STRM 与 Emby 后处理概览。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(
                success=True,
                data={
                    "configured": False,
                    "connected": False,
                    "error": "尚未配置 Muvyo 服务地址与 API Key",
                    "config": copy.deepcopy(self._config),
                },
            )

        errors: List[str] = []
        health: Dict[str, Any] = {}
        today_upload: Dict[str, Any] = {}
        monitor_status: Dict[str, Any] = {}
        strm_stats: Dict[str, Any] = {}
        strm_gen_status: Dict[str, Any] = {}
        drives: List[Dict[str, Any]] = []
        drives_summary: Dict[str, Any] = {}
        cloud_guard: Dict[str, Any] = {}
        orphan_status: Dict[str, Any] = {}
        offline_routes: Dict[str, Any] = {}
        offline_quota: Dict[str, Any] = {}
        offline_tasks_data: Dict[str, Any] = {}
        suggested_path_pairs: List[Dict[str, Any]] = []

        def _safe(label: str, fn) -> Tuple[str, Any, Optional[str]]:
            try:
                return label, fn(), None
            except Exception as err:
                return label, {}, f"{label}: {err}"

        _, health, health_err = _safe("健康检查", client.health)
        if health_err:
            errors.append(health_err)
        connected = bool(isinstance(health, dict) and (health.get("status") == "ok" or health.get("version")))
        if connected:
            default_storage = str(self._config.get("default_storage") or "115-default")
            offline_storage = self._resolve_offline_storage()
            tasks_map = {
                "today_upload": ("今日上传", client.today_upload),
                "monitor_status": ("监控状态", client.monitor_status),
                "strm_stats": ("STRM统计", client.strm_stats),
                "strm_gen_status": ("STRM状态", client.strm_generate_status),
                "cloud_drives": ("云盘实例", client.cloud_drives),
                "cloud_guard": ("CloudGuard风控", client.cloud_guard_overview),
                "orphan_status": ("孤立索引", lambda: client.orphan_index_status(storage=default_storage)),
                "monitor_config": ("监控规则", client.monitor_config),
                "offline_routes": ("离线通道", client.offline_routes),
                "offline_quota": ("离线配额", lambda: client.offline_quota(storage=offline_storage)),
                "offline_tasks": ("离线任务", lambda: client.offline_tasks(storage=offline_storage, page=1)),
            }
            fetched: Dict[str, Any] = {}
            with ThreadPoolExecutor(max_workers=6) as pool:
                futures = {k: pool.submit(_safe, label, fn) for k, (label, fn) in tasks_map.items()}
                for k, fut in futures.items():
                    _, data_val, err_msg = fut.result()
                    fetched[k] = data_val if isinstance(data_val, dict) else {}
                    if err_msg:
                        errors.append(err_msg)

            today_upload = fetched.get("today_upload") or {}
            monitor_status = fetched.get("monitor_status") or {}
            strm_stats = fetched.get("strm_stats") or {}
            strm_gen_status = fetched.get("strm_gen_status") or {}
            cd = fetched.get("cloud_drives") or {}
            if isinstance(cd, dict):
                drives = cd.get("instances") if isinstance(cd.get("instances"), list) else []
                drives_summary = cd.get("summary") if isinstance(cd.get("summary"), dict) else {}
            cloud_guard = fetched.get("cloud_guard") or {}
            orphan_status = fetched.get("orphan_status") or {}
            offline_routes = fetched.get("offline_routes") or {}
            offline_quota = fetched.get("offline_quota") or {}
            offline_tasks_data = fetched.get("offline_tasks") or {}

            mc = fetched.get("monitor_config") or {}
            seen_pairs = set()
            for rule in (mc.get("rules") if isinstance(mc, dict) else []) or []:
                if not isinstance(rule, dict):
                    continue
                cloud_dir = str(rule.get("target_dir") or "").strip()
                strm_dir = str(rule.get("strm_dir") or "").strip()
                if not rule.get("enabled") or not cloud_dir:
                    continue
                pair_key = (cloud_dir, strm_dir)
                if pair_key in seen_pairs:
                    continue
                seen_pairs.add(pair_key)
                label = str(rule.get("name") or "").strip() or (
                    cloud_dir.rsplit("/", 1)[-1] if "/" in cloud_dir.strip("/") else "全库"
                )
                suggested_path_pairs.append(
                    {
                        "id": f"mv_{len(suggested_path_pairs) + 1}",
                        "name": label,
                        "source_dir": cloud_dir,
                        "target_dir": strm_dir,
                        "storage": str(rule.get("target_storage") or default_storage),
                        "auto": True,
                    }
                )

        guard_risk = extract_cloud_guard_risk(cloud_guard)
        offline_task_list = (
            offline_tasks_data.get("tasks") if isinstance(offline_tasks_data.get("tasks"), list) else []
        )
        offline_counts = summarize_offline_tasks(offline_task_list)
        return schemas.Response(
            success=True,
            data={
                "configured": True,
                "connected": connected,
                "errors": errors,
                "health": health,
                "today_upload": today_upload,
                "monitor_status": monitor_status,
                "strm_stats": strm_stats,
                "strm_gen_status": strm_gen_status,
                "drives": drives or [],
                "drives_summary": drives_summary,
                "cloud_guard": {
                    **(cloud_guard if isinstance(cloud_guard, dict) else {}),
                    "risk": guard_risk,
                },
                "offline_summary": {
                    "storage": self._resolve_offline_storage(),
                    "total": int(offline_tasks_data.get("total") or offline_counts["total"]),
                    "active": offline_counts["active"],
                    "finished": offline_counts["finished"],
                    "failed": offline_counts["failed"],
                    "quota_surplus": offline_quota.get("surplus"),
                    "quota_count": offline_quota.get("count"),
                    "quota_used": offline_quota.get("used"),
                    "quota_max_size": offline_quota.get("max_size"),
                    "routes": offline_routes.get("drives") if isinstance(offline_routes.get("drives"), list) else [],
                    "bt_downloader": offline_routes.get("bt_downloader") if isinstance(offline_routes.get("bt_downloader"), dict) else {},
                },
                "orphan_status": orphan_status,
                "suggested_path_pairs": suggested_path_pairs,
                "config": copy.deepcopy(self._config),
            },
        )

    def api_failed_uploads(
        self,
        page: int = 1,
        page_size: int = 50,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """获取 MediaVault 失败的监控上传事件，并附加智能重试分类与计数。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        try:
            ur = self._config.get("upload_retry") or {}
            skip_regex = str(ur.get("skip_keywords_regex") or "")
            clear_attempts = bool(ur.get("clear_attempts_before_retry", True))
            res = client.monitor_events(status="failed", page=page, page_size=page_size)
            raw_items = res.get("items") if isinstance(res, dict) else []
            if not isinstance(raw_items, list):
                raw_items = []
            tracker = self._get_retry_tracker()

            enriched_items: List[Dict[str, Any]] = []
            for ev in raw_items:
                category, reason = classify_failed_event(
                    ev,
                    skip_regex=skip_regex,
                    clear_attempts_before_retry=clear_attempts,
                )
                rec = tracker.get(str(ev.get("id"))) or {}
                enriched_items.append(
                    {
                        **ev,
                        "retry_category": category,
                        "retry_reason": reason,
                        "auto_attempts": int(rec.get("attempts") or 0),
                    }
                )

            upload_rec = client.upload_records(status="failed", page=1, page_size=20)
            return schemas.Response(
                success=True,
                data={
                    "items": enriched_items,
                    "total": int(res.get("total") or len(enriched_items)) if isinstance(res, dict) else len(enriched_items),
                    "upload_records": (upload_rec.get("items") if isinstance(upload_rec, dict) else []) or [],
                },
            )
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_retry_uploads(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """手动触发单条、批量或自动策略重试 115 上传失败任务。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        try:
            mode = str(payload.get("mode") or "ids")
            force = bool(payload.get("force", False))
            clear_attempts = bool(payload.get("clear_attempts", False))
            ur = self._config.get("upload_retry") or {}
            attempts_dir = str(ur.get("attempts_dir") or "/opt/config/offline115-attempts")

            if mode == "auto":
                result = self.run_upload_retry_cycle(source="manual_auto")
                return schemas.Response(
                    success=bool(result.get("success")),
                    message=result.get("message") or f"已重试 {result.get('retried_count', 0)} 项",
                    data=result,
                )

            event_ids = payload.get("event_ids") or []
            if not isinstance(event_ids, list) or not event_ids:
                return schemas.Response(success=False, message="请选择至少一条失败任务")

            cleared_count = 0
            if clear_attempts:
                clear_res = client.clear_offline115_attempts(attempts_dir=attempts_dir)
                cleared_count = int(clear_res.get("deleted") or 0)

            ids_int = [int(x) for x in event_ids]
            if len(ids_int) == 1:
                resp = client.retry_monitor_event(ids_int[0], force=force)
            else:
                resp = client.batch_retry_monitor_events(ids_int, force=force)

            clear_note = f"（清理 {cleared_count} 个锁文件）" if clear_attempts else ""
            self._append_log(
                "upload_retry",
                "success",
                f"手动{'强制' if force else ''}重试 {len(ids_int)} 条 115 上传任务{clear_note}",
                f"event_ids={ids_int}",
            )
            return schemas.Response(
                success=True,
                message=f"已提交 {len(ids_int)} 条任务重试{clear_note}",
                data=resp,
            )
        except Exception as err:
            self._append_log("upload_retry", "error", "手动重试上传任务失败", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_save_quick_paths(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """保存用户自定义的常用运维路径对列表。"""
        pairs = payload.get("quick_path_pairs")
        if not isinstance(pairs, list):
            return schemas.Response(success=False, message="quick_path_pairs 参数格式无效")
        next_cfg = copy.deepcopy(self._config)
        next_cfg["quick_path_pairs"] = pairs
        merged = self._merge_config(next_cfg)
        self.update_config(merged)
        self._config = merged
        return schemas.Response(
            success=True,
            message="常用路径对已保存",
            data=copy.deepcopy(merged["quick_path_pairs"]),
        )

    def api_trigger_action(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """统一执行前端一键运维操作（STRM、刮削、清理与审计）。"""
        action = str(payload.get("action") or "").strip()
        if action == "preview_notice":
            scene = str(payload.get("scene") or "transfer").strip().lower()
            custom_image = str(payload.get("image") or "").strip()
            custom_tasks = payload.get("completed_tasks") if isinstance(payload.get("completed_tasks"), list) else None
            custom_media = payload.get("transferred_media") if isinstance(payload.get("transferred_media"), list) else None
            custom_failed = payload.get("failed_items") if isinstance(payload.get("failed_items"), list) else None
            sent_titles: List[str] = []

            def _dispatch_preview(
                tasks_in: List[Dict[str, Any]],
                media_in: Optional[List[Dict[str, Any]]] = None,
                failed_in: Optional[List[Dict[str, Any]]] = None,
            ) -> None:
                n = format_offline_complete_notice(
                    completed_tasks=tasks_in,
                    transferred_media=media_in,
                    failed_items=failed_in,
                )
                self._send_notice(
                    n["title"],
                    n["text"],
                    image=n.get("image"),
                    telegram_rich_html=n.get("telegram_rich_html"),
                )
                sent_titles.append(n["title"])

            if custom_tasks is not None or custom_media is not None or custom_failed is not None:
                _dispatch_preview(custom_tasks or [], custom_media or [], custom_failed or [])
            else:
                if scene in ("transfer", "all"):
                    sample_media = [
                        {
                            "title": "示例番剧（预览）",
                            "year": "2026",
                            "media_type": "电视剧",
                            "category": "日番",
                            "season": 1,
                            "episode": ep,
                            "size": 235 * 1024 * 1024,
                            "image": custom_image,
                            "orig_name": f"[Yuuki] Sample Show - 0{ep} [1080p x265 Ma10p AAC].mkv",
                            "dest_dir": "/media/Anime/日番/示例番剧 (2026) {tmdb-10001}/Season 01",
                            "dest_name": f"示例番剧 - S01E0{ep}.mkv",
                            "strm_generated": True,
                        }
                        for ep in (1, 2, 3, 5, 6, 7, 8)
                    ]
                    sample_failed = [
                        {
                            "name": "[Yuuki] Sample Show - 04 [1080p x265 Ma10p AAC].mkv",
                            "reason": "目录读取超时",
                            "size": 231 * 1024 * 1024,
                        }
                    ]
                    _dispatch_preview([], sample_media, sample_failed)
                if scene in ("unmatched", "all"):
                    sample_tasks = [
                        {
                            "info_hash": f"preview_{i}",
                            "name": f"[Yuuki] Sample Show - 0{i} [1080p x265 Ma10p AAC].mkv",
                            "size": 235 * 1024 * 1024,
                            "storage": str(self._config.get("default_storage") or "115-default"),
                            "wp_path": str((self._config.get("offline_download") or {}).get("default_target_path") or "/BT"),
                        }
                        for i in range(1, 9)
                    ]
                    sample_unmatched_failed = [
                        {"name": t["name"], "reason": "未识别媒体信息", "size": t["size"]}
                        for t in sample_tasks
                    ]
                    _dispatch_preview(sample_tasks, [], sample_unmatched_failed)
            return schemas.Response(
                success=bool(sent_titles),
                message=f"已推送 {len(sent_titles)} 条模拟通知预览" if sent_titles else "未匹配到有效预览场景",
                data={"sent_titles": sent_titles},
            )

        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")

        storage = str(payload.get("storage") or self._config.get("default_storage") or "115-default")
        source_dir = str(payload.get("source_dir") or "").strip()
        target_dir = str(payload.get("target_dir") or "").strip()

        try:
            if action == "strm_generate":
                if not source_dir:
                    rules = self._mapping_rules()
                    if rules:
                        source_dir = rules[0].mv_cloud_prefix
                        target_dir = target_dir or rules[0].mv_strm_prefix
                if not source_dir:
                    return schemas.Response(success=False, message="请填写云盘源目录或先配置路径映射")
                monitor_cfg = self._get_cached_monitor_config(client=client, ttl_seconds=60.0)
                move_rule = find_cloud_move_source_rule(source_dir, monitor_cfg)
                if move_rule:
                    msg = (
                        f"目录 {source_dir} 已配置 Muvyo 自动移动整理至 {move_rule['target_dir'] or '目标库'}，"
                        f"直接生成 STRM 会产生重复与死链，已自动拦截（请对 {move_rule['target_dir'] or '/media'} 执行）"
                    )
                    self._append_log("manual_action", "warning", "拦截中转目录 STRM 生成", msg)
                    return schemas.Response(success=False, message=msg)
                res = client.strm_generate(
                    source_dir=source_dir,
                    target_dir=target_dir,
                    cloud=storage,
                    overwrite=bool(payload.get("overwrite", False)),
                )
                label = f"增量 STRM 生成 ({source_dir})"
            elif action == "scrape":
                if not target_dir:
                    return schemas.Response(success=False, message="请填写需要刮削的目录路径")
                res = client.scrape_directory(target_dir=target_dir, overwrite=bool(payload.get("overwrite", False)))
                label = f"目录刮削 ({target_dir})"
            elif action == "orphan_scan":
                res = client.orphan_index_scan(storage=storage, path=source_dir)
                label = "网盘孤立索引扫描"
            elif action == "clear_115_attempts":
                ur = self._config.get("upload_retry") or {}
                attempts_dir = str(
                    payload.get("attempts_dir") or ur.get("attempts_dir") or "/opt/config/offline115-attempts"
                )
                res = client.clear_offline115_attempts(attempts_dir=attempts_dir)
                label = f"清理 115 尝试锁（已删除 {res.get('deleted', 0)} 个 JSON）"
            else:
                return schemas.Response(success=False, message=f"未知操作类型: {action}")

            self._append_log("manual_action", "success", f"手动触发：{label}", str(res)[:300])
            return schemas.Response(success=True, message=f"已触发{label}", data=res)
        except Exception as err:
            self._append_log("manual_action", "error", f"手动触发失败：{action}", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_share_parse(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """解析 115 分享链接。"""
        share_url = str(payload.get("share_url") or "").strip()
        if not share_url:
            return schemas.Response(success=False, message="请输入 115 分享链接")
        try:
            data = self._build_client().share_parse(share_url)
            return schemas.Response(success=True, data=data)
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_share_browse(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """浏览 115 分享链接内部目录文件列表。"""
        share_code = str(payload.get("share_code") or "").strip()
        if not share_code:
            return schemas.Response(success=False, message="缺少 share_code 参数")
        storage = str(payload.get("storage") or self._config.get("default_storage") or "115-default")
        try:
            data = self._build_client().share_browse(
                share_code=share_code,
                receive_code=str(payload.get("receive_code") or "").strip(),
                cid=str(payload.get("cid") or "").strip(),
                storage=storage,
                offset=int(payload.get("offset") or 0),
                limit=min(500, max(1, int(payload.get("limit") or 200))),
            )
            raw_list = data.get("list") if isinstance(data, dict) else (data if isinstance(data, list) else [])
            if not isinstance(raw_list, list):
                raw_list = []
            return schemas.Response(success=True, data={"items": raw_list, "raw": data})
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_share_receive(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """执行 115 分享链接转存（支持整链或按 file_ids 勾选转存，及可选联动 STRM）。"""
        share_url = str(payload.get("share_url") or "").strip()
        share_code = str(payload.get("share_code") or "").strip()
        if not share_url and not share_code:
            return schemas.Response(success=False, message="请输入 115 分享链接")
        st = self._config.get("share_transfer") or {}
        storage = str(payload.get("storage") or self._config.get("default_storage") or "115-default")
        target_path = str(
            payload.get("target_path")
            if payload.get("target_path") is not None
            else st.get("default_target_path") or ""
        ).strip()
        receive_code = str(payload.get("receive_code") or "").strip()
        raw_fids = payload.get("file_ids")
        file_ids = [str(x) for x in raw_fids if x] if isinstance(raw_fids, list) else None
        trigger_strm = (
            bool(payload.get("trigger_strm_after"))
            if "trigger_strm_after" in payload
            else bool(st.get("trigger_strm_after", False))
        )
        try:
            client = self._build_client()
            data = client.share_receive(
                share_url=share_url,
                share_code=share_code,
                target_path=target_path,
                storage=storage,
                receive_code=receive_code,
                file_ids=file_ids,
            )
            post_done: List[str] = []
            if trigger_strm and target_path:
                post_done = self._trigger_cloud_dir_post_actions(
                    client=client,
                    cloud_dir=target_path,
                    storage=storage,
                    trigger_strm=True,
                    trigger_scrape=False,
                    source_label="分享转存",
                )
            note = f"（已联动：{'、'.join(post_done)}）" if post_done else ""
            self._append_log(
                "share_transfer",
                "success",
                f"前端转存 115 分享链接成功{note}",
                f"{share_url or share_code} -> {target_path or '默认目录'}",
            )
            self._invalidate_share_cache()
            return schemas.Response(success=True, message=f"已提交 115 分享转存{note}", data=data)
        except Exception as err:
            self._append_log("share_transfer", "error", "前端转存 115 分享链接失败", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_share_records(
        self,
        page: int = 1,
        page_size: int = 20,
        force: bool = False,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """查询 Muvyo 最近 115 分享转存记录（内置 30 秒短缓存，force=true 时强制拉取）。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=True, data={"items": []})
        cache_key = (int(page or 1), int(page_size or 20))
        now = time.time()
        if not force:
            cached = self._share_records_cache.get(cache_key)
            if cached and (now - cached[0]) < 30.0:
                return schemas.Response(success=True, data=cached[1])
        try:
            data = client.share_records(page=page, page_size=page_size)
            self._share_records_cache[cache_key] = (now, data)
            return schemas.Response(success=True, data=data)
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_share_delete_record(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """删除单条 115 分享转存历史记录。"""
        record_id = payload.get("id")
        if record_id is None or str(record_id).strip() == "":
            return schemas.Response(success=False, message="缺少记录 ID")
        try:
            res = self._build_client().share_delete_record(record_id)
            self._invalidate_share_cache()
            return schemas.Response(success=True, message="已删除该转存记录", data=res)
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    # ── 离线下载 REST API ─────────────────────────────────────────────────────

    def _apply_transfer_records_to_overview(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        """将最新的本地整理状态实时叠加到离线概览任务列表，避免缓存命中时展示旧整理状态。"""
        transfer_records = self._get_offline_transfer_records()
        raw_tasks = payload.get("tasks") if isinstance(payload.get("tasks"), list) else []
        enriched_tasks: List[Dict[str, Any]] = []
        for t in raw_tasks:
            if not isinstance(t, dict):
                continue
            base_task = {k: v for k, v in t.items() if k != "neo_transfer"}
            ih = str(base_task.get("info_hash") or "").strip().lower()
            rec = transfer_records.get(ih) if ih else None
            enriched_tasks.append({**base_task, "neo_transfer": rec} if rec else base_task)
        summary = summarize_offline_tasks(enriched_tasks)
        summary["transfer_failed"] = sum(
            1
            for t in enriched_tasks
            if isinstance(t.get("neo_transfer"), dict) and t["neo_transfer"].get("status") == "failed"
        )
        return {**payload, "tasks": enriched_tasks, "summary": summary}

    def api_offline_overview(
        self,
        storage: str = "",
        page: int = 1,
        force: bool = False,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """聚合指定云盘的离线通道、配额、BT 桥接状态与任务列表（分层短缓存，force=true 实时刷新）。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        target_storage = self._resolve_offline_storage(storage)
        page_num = max(1, int(page or 1))
        cache_key = (target_storage, page_num)
        now = time.time()

        if not force:
            cached_overview = self._offline_overview_cache.get(cache_key)
            if cached_overview and (now - cached_overview[0]) < 20.0:
                return schemas.Response(
                    success=True,
                    data=self._apply_transfer_records_to_overview(cached_overview[1]),
                )

        errors: List[str] = []

        def _safe_call(label: str, fn) -> Tuple[Any, Optional[str]]:
            try:
                return fn(), None
            except Exception as err:
                return {}, f"{label}: {err}"

        def _cached_static(s_key: str, ttl: float, label: str, fn) -> Tuple[Any, Optional[str]]:
            if not force:
                hit = self._offline_static_cache.get(s_key)
                if hit and (now - hit[0]) < ttl:
                    return hit[1], None
            val, err = _safe_call(label, fn)
            if err is None and isinstance(val, dict):
                self._offline_static_cache[s_key] = (now, val)
            return val, err

        with ThreadPoolExecutor(max_workers=4) as pool:
            f_routes = pool.submit(_cached_static, "routes", 180.0, "离线通道", client.offline_routes)
            f_tasks = pool.submit(
                _safe_call,
                "离线任务",
                lambda: client.offline_tasks(storage=target_storage, page=page_num),
            )
            f_quota = pool.submit(
                _cached_static,
                f"quota:{target_storage}",
                45.0,
                "离线配额",
                lambda: client.offline_quota(storage=target_storage),
            )
            f_share_drives = pool.submit(_cached_static, "share_drives", 180.0, "分享网盘", client.share_drives)

            routes_data, err1 = f_routes.result()
            tasks_data, err2 = f_tasks.result()
            quota_data, err3 = f_quota.result()
            share_drives_data, err4 = f_share_drives.result()

        for msg in (err1, err2, err3, err4):
            if msg:
                errors.append(msg)

        route_drives = (
            routes_data.get("drives") if isinstance(routes_data, dict) and isinstance(routes_data.get("drives"), list) else []
        )
        current_drive = next((d for d in route_drives if isinstance(d, dict) and d.get("slug") == target_storage), None)
        if current_drive is None and route_drives:
            current_drive = next((d for d in route_drives if isinstance(d, dict) and d.get("is_default")), route_drives[0])
            if isinstance(current_drive, dict) and current_drive.get("slug") and not storage:
                target_storage = str(current_drive["slug"])

        tasks_list = (
            tasks_data.get("tasks") if isinstance(tasks_data, dict) and isinstance(tasks_data.get("tasks"), list) else []
        )
        base_payload: Dict[str, Any] = {
            "storage": target_storage,
            "route": (current_drive or {}).get("route") or "native",
            "drive_type": (current_drive or {}).get("type") or "115",
            "default_path": (
                (self._config.get("offline_download") or {}).get("default_target_path")
                or (current_drive or {}).get("cloud_download_default_path")
                or ""
            ),
            "routes": route_drives,
            "bt_downloader": routes_data.get("bt_downloader") if isinstance(routes_data, dict) else {},
            "share_drives": (
                share_drives_data.get("drives")
                if isinstance(share_drives_data, dict) and isinstance(share_drives_data.get("drives"), list)
                else []
            ),
            "quota": quota_data if isinstance(quota_data, dict) else {},
            "tasks": tasks_list,
            "total": int(tasks_data.get("total") or len(tasks_list)) if isinstance(tasks_data, dict) else len(tasks_list),
            "page": int(tasks_data.get("page") or page_num) if isinstance(tasks_data, dict) else page_num,
            "page_count": int(tasks_data.get("page_count") or 1) if isinstance(tasks_data, dict) else 1,
            "errors": errors,
        }
        enriched_payload = self._apply_transfer_records_to_overview(base_payload)
        if not errors:
            self._offline_overview_cache[(target_storage, page_num)] = (now, base_payload)
            if (target_storage, page_num) != cache_key:
                self._offline_overview_cache[cache_key] = (now, base_payload)
        return schemas.Response(success=True, data=enriched_payload)

    def api_offline_add(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """从网页端提交离线下载链接（自动提取磁力/电驴/HTTP/FTP/迅雷链接）。"""
        raw_urls = str(payload.get("urls") or "").strip()
        if not raw_urls:
            return schemas.Response(success=False, message="请粘贴至少一条磁力、电驴或直链下载地址")
        try:
            del_after = (
                bool(payload.get("delete_after_upload"))
                if "delete_after_upload" in payload and payload.get("delete_after_upload") is not None
                else None
            )
            info = self._submit_offline_urls(
                raw_text=raw_urls,
                wp_path=str(payload.get("wp_path") or "").strip(),
                storage=str(payload.get("storage") or "").strip(),
                delete_after_upload=del_after,
                source="web",
                include_http=True,
            )
            return schemas.Response(
                success=True,
                message=f"已提交 {info['count']} 条离线下载任务",
                data=info,
            )
        except Exception as err:
            self._append_log("offline_download", "error", "前端提交离线下载失败", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_offline_delete(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """删除单条离线下载任务，可选同步删除已下载源文件。"""
        info_hash = str(payload.get("info_hash") or "").strip()
        if not info_hash:
            return schemas.Response(success=False, message="缺少任务 info_hash")
        storage = self._resolve_offline_storage(str(payload.get("storage") or ""))
        del_source = (
            bool(payload.get("del_source_file"))
            if "del_source_file" in payload and payload.get("del_source_file") is not None
            else (True if info_hash.startswith("bt:") else None)
        )
        try:
            res = self._build_client().offline_delete(
                info_hash=info_hash,
                del_source_file=del_source,
                storage=storage,
            )
            tracker = self._get_offline_tracker()
            if info_hash.lower() in tracker:
                tracker.pop(info_hash.lower(), None)
                self._save_offline_tracker(tracker)
            self._append_log(
                "offline_download",
                "success",
                "删除离线下载任务",
                f"hash={info_hash[:16]} storage={storage} del_source={bool(del_source)}",
            )
            self._invalidate_offline_cache()
            return schemas.Response(success=True, message="已删除离线下载任务", data=res)
        except Exception as err:
            self._append_log("offline_download", "error", "删除离线任务失败", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_offline_clear(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """按清理策略 flag 批量清空离线任务列表。"""
        storage = self._resolve_offline_storage(str(payload.get("storage") or ""))
        try:
            flag = int(payload.get("flag", 0))
        except (TypeError, ValueError):
            return schemas.Response(success=False, message="无效的清理模式 flag")
        flag_labels = {
            0: "已完成",
            1: "全部",
            2: "已失败",
            3: "进行中",
            4: "已完成+删源",
            5: "全部+删源",
        }
        try:
            res = self._build_client().offline_clear(flag=flag, storage=storage)
            if flag in (1, 5):
                self._save_offline_tracker({})
            label = flag_labels.get(flag, f"flag={flag}")
            self._append_log("offline_download", "warning", f"批量清理离线任务（{label}）", f"storage={storage}")
            self._invalidate_offline_cache()
            return schemas.Response(success=True, message=f"已清理离线任务（{label}）", data=res)
        except Exception as err:
            self._append_log("offline_download", "error", "批量清理离线任务失败", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_offline_transfer(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """手动触发单条或批量已完成离线任务的 NEO 115 云端识别整理（支持手动指定 TMDB ID / 类型 / 季数）。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")

        raw_tmdbid = payload.get("tmdbid")
        override_tmdbid: Optional[int] = None
        if raw_tmdbid not in (None, ""):
            try:
                override_tmdbid = int(str(raw_tmdbid).strip())
            except (TypeError, ValueError):
                return schemas.Response(success=False, message="TMDB ID 必须为数字")
        override_mtype = str(payload.get("mtype") or "").strip()
        raw_season = payload.get("season")
        override_season: Optional[int] = None
        if raw_season not in (None, ""):
            try:
                override_season = int(str(raw_season).strip())
            except (TypeError, ValueError):
                return schemas.Response(success=False, message="季数必须为整数")
        target_override = str(payload.get("target_path") or "").strip()
        default_storage = self._resolve_offline_storage(str(payload.get("storage") or ""))
        default_wp_path = str(payload.get("wp_path") or "").strip()

        raw_tasks = payload.get("tasks")
        if isinstance(raw_tasks, list) and raw_tasks:
            od = self._config.get("offline_download") or {}
            notify_flag = bool(payload.get("notify", True))
            run_sync = bool(payload.get("sync", False)) or len(raw_tasks) == 1

            def _exec_batch() -> Dict[str, Any]:
                shared_caches: Dict[str, Dict[Any, Any]] = {}
                ok_count = 0
                fail_count = 0
                media_all: List[Dict[str, Any]] = []
                batch_tasks: List[Dict[str, Any]] = []
                failed_items: List[Dict[str, Any]] = []
                dest_dirs_seen = set()
                dest_dirs_ordered: List[Tuple[str, str]] = []
                results: List[Dict[str, Any]] = []
                for raw_item in raw_tasks:
                    if not isinstance(raw_item, dict):
                        continue
                    ih = str(raw_item.get("info_hash") or "").strip().lower()
                    nm = str(raw_item.get("name") or "").strip()
                    dp = str(raw_item.get("del_path") or "").strip()
                    if not ih and not nm and not dp:
                        continue
                    st_slug = self._resolve_offline_storage(str(raw_item.get("storage") or default_storage))
                    task_item: Dict[str, Any] = {
                        "info_hash": ih,
                        "name": nm or ih,
                        "size": int(raw_item.get("size") or 0),
                        "file_id": str(raw_item.get("file_id") or "").strip(),
                        "pick_code": str(raw_item.get("pick_code") or "").strip(),
                        "del_path": dp,
                        "wp_path": str(raw_item.get("wp_path") or default_wp_path).strip(),
                        "storage": st_slug,
                    }
                    batch_tasks.append(task_item)
                    r = self._trigger_neo_cloud_transfer_for_task(
                        task=task_item,
                        client=client,
                        target_path_override=target_override,
                        source_label="手动批量",
                        override_tmdbid=override_tmdbid,
                        override_mtype=override_mtype,
                        override_season=override_season,
                        shared_caches=shared_caches,
                        defer_strm=True,
                    )
                    results.append(r)
                    if r.get("status") == "ok":
                        ok_count += 1
                        if isinstance(r.get("media_items"), list):
                            media_all.extend(r["media_items"])
                        for sub_err in r.get("failed") or []:
                            sub_text = str(sub_err or "").strip()
                            if not sub_text:
                                continue
                            if ": " in sub_text:
                                s_name, s_reason = sub_text.split(": ", 1)
                            else:
                                s_name, s_reason = task_item["name"], sub_text
                            failed_items.append({"name": s_name.strip(), "reason": s_reason.strip(), "size": 0})
                        for d_dir in r.get("dest_dirs") or []:
                            pair = (st_slug, d_dir)
                            if d_dir and pair not in dest_dirs_seen:
                                dest_dirs_seen.add(pair)
                                dest_dirs_ordered.append(pair)
                    else:
                        fail_count += 1
                        raw_err = str(r.get("message") or "整理失败").strip()
                        short_reason = raw_err.split(": ", 1)[1] if ": " in raw_err else raw_err
                        failed_items.append(
                            {
                                "name": task_item["name"],
                                "reason": short_reason,
                                "size": task_item["size"],
                            }
                        )

                strm_done_dirs = set()
                if ok_count > 0 and bool(od.get("neo_transfer_strm_after", True)):
                    for st_slug, d_dir in dest_dirs_ordered:
                        done = self._trigger_cloud_dir_post_actions(
                            client=client,
                            cloud_dir=d_dir,
                            storage=st_slug,
                            trigger_strm=True,
                            trigger_scrape=False,
                            source_label="手动批量整理",
                        )
                        if done:
                            strm_done_dirs.add(d_dir)
                    if strm_done_dirs:
                        for m_it in media_all:
                            if m_it.get("dest_dir") in strm_done_dirs:
                                m_it["strm_generated"] = True

                if ok_count > 0 and notify_flag and bool(od.get("notify_on_complete", True)):
                    notice = format_offline_complete_notice(
                        completed_tasks=batch_tasks,
                        transferred_media=media_all,
                        failed_items=failed_items,
                    )
                    self._send_notice(
                        notice["title"],
                        notice["text"],
                        image=notice.get("image"),
                        telegram_rich_html=notice.get("telegram_rich_html"),
                    )

                self._invalidate_offline_cache()
                msg = f"批量整理完成：成功 {ok_count} 项" + (f"，失败 {fail_count} 项" if fail_count else "")
                if strm_done_dirs:
                    msg += "，已生成 STRM"
                return {
                    "ok_count": ok_count,
                    "fail_count": fail_count,
                    "dest_dirs": [d for _, d in dest_dirs_ordered],
                    "results": results,
                    "message": msg,
                }

            if not run_sync:
                worker = threading.Thread(target=_exec_batch, daemon=True)
                worker.start()
                return schemas.Response(
                    success=True,
                    message=f"已启动后台批量整理 {len(raw_tasks)} 项，完成后自动生成 STRM 并通知",
                    data={"queued": len(raw_tasks), "async": True},
                )

            batch_res = _exec_batch()
            return schemas.Response(
                success=batch_res["ok_count"] > 0,
                message=batch_res["message"],
                data=batch_res,
            )

        info_hash = str(payload.get("info_hash") or "").strip().lower()
        name = str(payload.get("name") or "").strip()
        del_path = str(payload.get("del_path") or "").strip()
        if not info_hash and not name and not del_path:
            return schemas.Response(success=False, message="缺少离线任务标识或路径信息")

        task: Dict[str, Any] = {
            "info_hash": info_hash,
            "name": name or info_hash,
            "file_id": str(payload.get("file_id") or "").strip(),
            "pick_code": str(payload.get("pick_code") or "").strip(),
            "del_path": del_path,
            "wp_path": default_wp_path,
            "storage": default_storage,
        }
        res = self._trigger_neo_cloud_transfer_for_task(
            task=task,
            client=client,
            target_path_override=target_override,
            source_label="手动触发",
            override_tmdbid=override_tmdbid,
            override_mtype=override_mtype,
            override_season=override_season,
        )
        ok = res.get("status") == "ok"
        self._invalidate_offline_cache()
        return schemas.Response(
            success=ok,
            message=str(res.get("message") or ("整理完成" if ok else "整理失败")),
            data=res,
        )

    # ── CloudGuard 恢复与 Webhook 删片确认 ────────────────────────────────────

    def api_cloud_guard_resume(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """手动解除指定云盘的 CloudGuard 熔断保护。"""
        slug = str(payload.get("slug") or self._config.get("default_storage") or "115-default").strip()
        if not slug:
            return schemas.Response(success=False, message="缺少云盘实例标识")
        try:
            res = self._build_client().cloud_guard_resume(slug=slug)
            self.save_data("cloud_guard_alerted", False)
            self._append_log("cloud_guard", "success", f"手动解除云盘风控熔断（{slug}）", "")
            return schemas.Response(success=True, message=f"已解除 {slug} 的风控熔断", data=res)
        except Exception as err:
            self._append_log("cloud_guard", "error", f"解除风控熔断失败（{slug}）", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_cloud_guard_events(
        self,
        limit: int = 20,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """获取 CloudGuard 最近风控与限流事件。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=True, data={"items": []})
        try:
            data = client.cloud_guard_events(limit=min(100, max(1, int(limit or 20))))
            items = data.get("items") if isinstance(data, dict) else (data if isinstance(data, list) else [])
            return schemas.Response(success=True, data={"items": items or []})
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_browse_dir(
        self,
        mode: str = "cloud",
        path: str = "/",
        storage: str = "",
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """统一代理浏览 MediaVault 云盘目录或容器内本地目录。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        target_path = str(path or "/").strip() or "/"
        target_storage = str(storage or self._config.get("default_storage") or "115-default").strip()
        try:
            if mode == "local":
                raw_items = client.browse_local(target_path)
                dirs = [
                    {
                        "name": str(it.get("name") or ""),
                        "path": str(it.get("path") or ""),
                        "is_dir": bool(it.get("is_dir")),
                    }
                    for it in raw_items
                    if isinstance(it, dict) and it.get("is_dir")
                ]
                dirs.sort(key=lambda x: x["name"].lower())
                return schemas.Response(
                    success=True,
                    data={"mode": "local", "current_path": target_path, "items": dirs},
                )

            resp = client.browse_cloud(path=target_path, storage=target_storage, limit=200)
            raw_items = resp.get("items") if isinstance(resp, dict) else []
            if not isinstance(raw_items, list):
                raw_items = []
            dirs = [
                {
                    "name": str(it.get("name") or it.get("file_name") or ""),
                    "path": str(it.get("path") or ""),
                    "is_dir": bool(it.get("is_dir")),
                }
                for it in raw_items
                if isinstance(it, dict) and it.get("is_dir")
            ]
            dirs.sort(key=lambda x: x["name"].lower())
            return schemas.Response(
                success=True,
                data={
                    "mode": "cloud",
                    "storage": target_storage,
                    "current_path": str(resp.get("current_path") or target_path) if isinstance(resp, dict) else target_path,
                    "items": dirs,
                },
            )
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_import_mappings(
        self,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """从 MediaVault 启用的目录监控规则提取路径映射建议。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        try:
            mc = client.monitor_config()
            rules = extract_monitor_mapping_rules(
                mc,
                default_storage=str(self._config.get("default_storage") or "115-default"),
            )
            return schemas.Response(
                success=True,
                message=f"已从 Muvyo 读取 {len(rules)} 条启用规则",
                data=[r.to_dict() for r in rules],
            )
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_get_queue(
        self,
        limit: int = 100,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """查询 MediaVault 实时上传排队队列、正在上传任务与 CloudGuard 状态。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        try:
            queue = client.monitor_queue(limit=limit)
            status = client.monitor_status()
            guard = {}
            try:
                guard = client.cloud_guard_overview()
            except Exception:
                guard = {}
            return schemas.Response(
                success=True,
                data={
                    "items": queue.get("items") if isinstance(queue, dict) else [],
                    "queued": int(queue.get("queued") or 0) if isinstance(queue, dict) else 0,
                    "processing": int(queue.get("processing") or 0) if isinstance(queue, dict) else 0,
                    "monitor_status": status if isinstance(status, dict) else {},
                    "cloud_guard": {
                        **(guard if isinstance(guard, dict) else {}),
                        "risk": extract_cloud_guard_risk(guard),
                    },
                },
            )
        except Exception as err:
            return schemas.Response(success=False, message=str(err))

    def api_queue_action(
        self,
        payload: Dict[str, Any] = Body(default_factory=dict),
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """执行实时监控队列动作：跳过延迟、取消单条或清空队列。"""
        client = self._build_client()
        if not client.is_configured():
            return schemas.Response(success=False, message="请先配置 Muvyo 地址与 API Key")
        action = str(payload.get("action") or "").strip()
        try:
            if action == "skip_delay":
                file_path = str(payload.get("file_path") or "").strip()
                if not file_path:
                    return schemas.Response(success=False, message="缺少 file_path 参数")
                res = client.monitor_skip_delay(file_path=file_path)
                self._append_log("queue_action", "success", "跳过延迟立即上传", file_path)
                return schemas.Response(success=True, message="已跳过等待延迟，立即排队上传", data=res)
            if action == "cancel":
                item_id = payload.get("id")
                if item_id is None:
                    return schemas.Response(success=False, message="缺少任务 id")
                res = client.monitor_cancel_queue_item(item_id=item_id, source=str(payload.get("source") or ""))
                self._append_log("queue_action", "success", f"取消监控排队项 #{item_id}", "")
                return schemas.Response(success=True, message="已取消该排队任务", data=res)
            if action == "clear":
                res = client.monitor_clear_queue()
                self._append_log("queue_action", "warning", "清空目录监控排队队列", "")
                return schemas.Response(success=True, message="已清空监控等待队列", data=res)
            return schemas.Response(success=False, message=f"未知队列操作: {action}")
        except Exception as err:
            self._append_log("queue_action", "error", f"队列操作失败({action})", str(err))
            return schemas.Response(success=False, message=str(err))

    def api_get_logs(
        self,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """获取联动执行历史日志。"""
        logs = self.get_data("logs") or []
        return schemas.Response(success=True, data=logs if isinstance(logs, list) else [])

    def api_clear_logs(
        self,
        _: User = Depends(get_current_admin),
    ) -> schemas.Response:
        """清空联动执行历史日志。"""
        self.save_data("logs", [])
        return schemas.Response(success=True, message="联动日志已清空")
