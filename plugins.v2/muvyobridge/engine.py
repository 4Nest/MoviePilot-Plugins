"""Muvyo 联动纯逻辑引擎：路径映射、失败上传重试评估、分享链与离线下载解析。"""
from __future__ import annotations

import base64
import html as html_utils
import re
import time
from dataclasses import asdict, dataclass
from pathlib import PurePosixPath
from typing import Any, Dict, List, Optional, Tuple


DEFAULT_LOCK_RETRY_KEYWORDS = "勿重复上传|请先核对云盘文件|已接受上传请求"
DEFAULT_MISSING_SOURCE_KEYWORDS = (
    r"源文件不存在|source file (?:does not|doesn't) exist|no such file or directory"
)
DEFAULT_SKIP_RETRY_KEYWORDS = (
    "源文件不存在|no such file|not found|风控|空间不足|capacity|quota|permission denied"
)

_SHARE_URL_PATTERN = re.compile(
    r"(https?://(?:115\.com|115cdn\.com|anxia\.com)/s/[A-Za-z0-9]+(?:\?[^\s，。,;；]*)?)",
    re.IGNORECASE,
)
_RECEIVE_CODE_PATTERN = re.compile(
    r"(?:访问码|提取码|密码|code)[：:\s]*([A-Za-z0-9]{4})",
    re.IGNORECASE,
)
_OFFLINE_STRICT_PATTERN = re.compile(
    r"(magnet:\?xt=urn:btih:[A-Za-z0-9]{32,40}[^\s\"'<>，。；]*|ed2k://\|file\|[^\s\"'<>]+)",
    re.IGNORECASE,
)
_OFFLINE_ANY_PATTERN = re.compile(
    r"(magnet:\?xt=urn:btih:[A-Za-z0-9]{32,40}[^\s\"'<>，。；]*|"
    r"ed2k://\|file\|[^\s\"'<>]+|"
    r"(?:https?|ftp|thunder)://[^\s\"'<>，。；]+)",
    re.IGNORECASE,
)
_BTIH_PATTERN = re.compile(r"xt=urn:btih:([A-Za-z0-9]{32,40})", re.IGNORECASE)


def normalize_posix_path(path: str) -> str:
    """规范化 POSIX 路径（去除尾斜杠，保留根路径）。"""
    raw = str(path or "").strip().replace("\\", "/")
    if not raw:
        return ""
    while "//" in raw:
        raw = raw.replace("//", "/")
    if len(raw) > 1 and raw.endswith("/"):
        raw = raw.rstrip("/")
    return raw


@dataclass
class PathMappingRule:
    """MoviePilot 路径到 Muvyo 云盘/STRM 目录的映射规则。"""

    mp_prefix: str
    mv_cloud_prefix: str
    mv_strm_prefix: str = ""
    storage: str = "115-default"
    enabled: bool = True

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "PathMappingRule":
        """从配置字典构建路径映射规则。"""
        return cls(
            mp_prefix=normalize_posix_path(data.get("mp_prefix") or ""),
            mv_cloud_prefix=normalize_posix_path(data.get("mv_cloud_prefix") or ""),
            mv_strm_prefix=normalize_posix_path(data.get("mv_strm_prefix") or ""),
            storage=str(data.get("storage") or "115-default").strip() or "115-default",
            enabled=bool(data.get("enabled", True)),
        )

    def to_dict(self) -> Dict[str, Any]:
        """序列化路径映射规则。"""
        return asdict(self)


def map_mp_path_to_mv(
    mp_path: str,
    rules: List[PathMappingRule],
    use_parent_dir: bool = True,
) -> Optional[Dict[str, str]]:
    """按最长前缀将 MoviePilot 目标路径映射为 Muvyo 云盘路径与 STRM 路径。"""
    normalized = normalize_posix_path(mp_path)
    if not normalized:
        return None

    target_dir = normalized
    if use_parent_dir:
        posix = PurePosixPath(normalized)
        if posix.suffix:
            target_dir = normalize_posix_path(str(posix.parent))

    candidates = [r for r in rules if r.enabled and r.mp_prefix and r.mv_cloud_prefix]
    candidates.sort(key=lambda r: len(r.mp_prefix), reverse=True)

    for rule in candidates:
        prefix = rule.mp_prefix
        if target_dir == prefix or target_dir.startswith(f"{prefix}/"):
            rel = target_dir[len(prefix) :].lstrip("/")
            cloud_dir = (
                f"{rule.mv_cloud_prefix}/{rel}" if rel else rule.mv_cloud_prefix
            )
            strm_dir = ""
            if rule.mv_strm_prefix:
                strm_dir = (
                    f"{rule.mv_strm_prefix}/{rel}" if rel else rule.mv_strm_prefix
                )
            return {
                "storage": rule.storage,
                "cloud_dir": normalize_posix_path(cloud_dir),
                "strm_dir": normalize_posix_path(strm_dir),
                "matched_prefix": prefix,
            }
    return None


def _replace_media_ext_with_strm(file_path: str) -> str:
    """将媒体文件扩展名替换为 .strm，已有 .strm 后缀则保持不变。"""
    normalized = normalize_posix_path(file_path)
    if not normalized:
        return ""
    if normalized.lower().endswith(".strm"):
        return normalized
    posix = PurePosixPath(normalized)
    if not posix.suffix:
        return normalized
    return normalize_posix_path(str(posix.with_suffix(".strm")))


def resolve_transfer_file_paths(
    dest_path: str,
    rules: List[PathMappingRule],
) -> Optional[Dict[str, str]]:
    """
    将 MoviePilot 整理目标文件路径换算为 Muvyo 对应的 .strm 路径与 115 云盘路径。

    支持两种常见场景：
    1. MP 整理到本地链接/上传目录（命中 mp_prefix），同时推导出 cloud_path 与 strm_path；
    2. MP 直接整理到云盘目录（命中 mv_cloud_prefix），推导出对应的 strm_path 与 cloud_path。
    """
    normalized = normalize_posix_path(dest_path)
    if not normalized:
        return None

    enabled_rules = [r for r in rules if r.enabled]

    # 1. 优先按最长 mp_prefix 正向换算
    mp_candidates = [r for r in enabled_rules if r.mp_prefix and (r.mv_cloud_prefix or r.mv_strm_prefix)]
    mp_candidates.sort(key=lambda r: len(r.mp_prefix), reverse=True)
    for rule in mp_candidates:
        prefix = rule.mp_prefix
        if normalized == prefix or normalized.startswith(f"{prefix}/"):
            rel = normalized[len(prefix) :].lstrip("/")
            if not rel:
                return None
            cloud_path = (
                normalize_posix_path(f"{rule.mv_cloud_prefix}/{rel}")
                if rule.mv_cloud_prefix
                else ""
            )
            strm_path = (
                _replace_media_ext_with_strm(f"{rule.mv_strm_prefix}/{rel}")
                if rule.mv_strm_prefix
                else ""
            )
            if strm_path or cloud_path:
                return {
                    "strm_path": strm_path,
                    "cloud_path": cloud_path,
                    "storage": rule.storage,
                }

    # 2. 兼容 MP 直接整理到云盘目录（命中 mv_cloud_prefix）
    cloud_candidates = [r for r in enabled_rules if r.mv_cloud_prefix and r.mv_strm_prefix]
    cloud_candidates.sort(key=lambda r: len(r.mv_cloud_prefix), reverse=True)
    for rule in cloud_candidates:
        prefix = rule.mv_cloud_prefix
        if normalized == prefix or normalized.startswith(f"{prefix}/"):
            rel = normalized[len(prefix) :].lstrip("/")
            if not rel:
                return None
            strm_path = _replace_media_ext_with_strm(f"{rule.mv_strm_prefix}/{rel}")
            return {
                "strm_path": strm_path,
                "cloud_path": normalized,
                "storage": rule.storage,
            }

    return None


def extract_monitor_mapping_rules(
    monitor_config: Dict[str, Any],
    default_storage: str = "115-default",
) -> List[PathMappingRule]:
    """从 Muvyo /monitor/config 启用的监控规则中提取标准路径映射规则。"""
    if not isinstance(monitor_config, dict):
        return []
    raw_rules = monitor_config.get("rules")
    if not isinstance(raw_rules, list):
        return []

    seen = set()
    extracted: List[PathMappingRule] = []
    for item in raw_rules:
        if not isinstance(item, dict) or not item.get("enabled"):
            continue
        src = normalize_posix_path(item.get("source_dir") or "")
        cloud_dir = normalize_posix_path(item.get("target_dir") or "")
        strm_dir = normalize_posix_path(item.get("strm_dir") or "")
        storage = str(item.get("target_storage") or default_storage).strip() or default_storage
        if not src or not cloud_dir:
            continue
        key = (src, cloud_dir, strm_dir, storage)
        if key in seen:
            continue
        seen.add(key)
        extracted.append(
            PathMappingRule(
                mp_prefix=src,
                mv_cloud_prefix=cloud_dir,
                mv_strm_prefix=strm_dir,
                storage=storage,
                enabled=True,
            )
        )
    return extracted


def extract_cloud_guard_risk(guard_overview: Dict[str, Any]) -> Dict[str, Any]:
    """解析 Muvyo CloudGuard 总览，判定是否存在风控/限流熔断风险。"""
    if not isinstance(guard_overview, dict):
        return {"at_risk": False, "paused_drives": 0, "risk_drives": 0, "reasons": []}

    summary = guard_overview.get("summary") if isinstance(guard_overview.get("summary"), dict) else {}
    paused = int(summary.get("paused_drives") or 0)
    risk = int(summary.get("risk_drives") or 0)
    drives = guard_overview.get("drives") if isinstance(guard_overview.get("drives"), list) else []

    reasons: List[str] = []
    for drv in drives:
        if not isinstance(drv, dict):
            continue
        health = str(drv.get("health") or "").strip().lower()
        name = str(drv.get("name") or drv.get("slug") or "云盘")
        detail = str(drv.get("summary") or "").strip()
        if health in ("paused", "risk", "tripped", "error", "warning", "degraded"):
            reasons.append(f"{name}({health})" + (f": {detail}" if detail else ""))

    at_risk = paused > 0 or risk > 0 or bool(reasons)
    return {
        "at_risk": at_risk,
        "paused_drives": paused,
        "risk_drives": risk,
        "reasons": reasons,
    }


def is_monitor_busy(monitor_status: Dict[str, Any]) -> Tuple[bool, str]:
    """判定 Muvyo 目录监控当前是否有任务正在运行、上传或排队，避免并发清锁或重入同步。"""
    if not isinstance(monitor_status, dict):
        return False, ""
    processing = int(monitor_status.get("processing") or monitor_status.get("processing_count") or 0)
    uploading = int(monitor_status.get("uploading_count") or 0)
    queued = int(monitor_status.get("queued") or monitor_status.get("queue_size") or 0)
    active_uploads = monitor_status.get("active_uploads")
    active_tasks = monitor_status.get("active_tasks")
    active_upload_cnt = len(active_uploads) if isinstance(active_uploads, list) else 0
    active_task_cnt = len(active_tasks) if isinstance(active_tasks, (dict, list)) else 0

    parts: List[str] = []
    if processing > 0:
        parts.append(f"处理中 {processing}")
    if uploading > 0 or active_upload_cnt > 0:
        parts.append(f"上传中 {max(uploading, active_upload_cnt)}")
    if active_task_cnt > 0:
        parts.append(f"活跃任务 {active_task_cnt}")
    if queued > 0:
        parts.append(f"排队 {queued}")
    if parts:
        return True, " / ".join(parts)
    return False, ""


def find_cloud_move_source_rule(
    cloud_dir: str,
    monitor_config: Dict[str, Any],
) -> Optional[Dict[str, Any]]:
    """
    检查指定云盘目录是否命中 Muvyo 启用中的“云盘移动整理源目录”（cloud_source=True 且 mode='move'）。

    这类目录（如 /AnimeBT）属于待 MV 自动识别重命名并移走的中转目录，直接生成 STRM 会产生死链与重复条目。
    """
    norm = normalize_posix_path(cloud_dir)
    if not norm or not isinstance(monitor_config, dict):
        return None
    raw_rules = monitor_config.get("rules")
    if not isinstance(raw_rules, list):
        return None

    for idx, item in enumerate(raw_rules):
        if not isinstance(item, dict) or not item.get("enabled"):
            continue
        if not item.get("cloud_source"):
            continue
        if str(item.get("mode") or "").strip().lower() != "move":
            continue
        src = normalize_posix_path(item.get("source_dir") or "")
        if not src:
            continue
        if norm == src or norm.startswith(f"{src}/"):
            return {
                "rule_idx": idx,
                "source_dir": src,
                "target_dir": normalize_posix_path(item.get("target_dir") or ""),
                "strm_dir": normalize_posix_path(item.get("strm_dir") or ""),
            }
    return None


def classify_failed_event(
    event: Dict[str, Any],
    skip_regex: str = DEFAULT_SKIP_RETRY_KEYWORDS,
    clear_attempts_before_retry: bool = True,
) -> Tuple[str, str]:
    """判定失败上传事件为常规可重试、需清锁后重传或需人工核对（优先尊重用户显式 skip_regex）。"""
    msg = str(
        event.get("error")
        or event.get("message")
        or event.get("error_message")
        or ""
    ).strip()
    if re.search(DEFAULT_MISSING_SOURCE_KEYWORDS, msg, re.IGNORECASE):
        return "manual_confirm", "本地源文件已不存在（可能已被移走或删除），跳过自动重试"
    if skip_regex:
        try:
            if re.search(skip_regex, msg, re.IGNORECASE):
                return "manual_confirm", "命中跳过正则保护规则，交由人工核对后再决定是否强制重试"
        except re.error:
            pass
    if re.search(DEFAULT_LOCK_RETRY_KEYWORDS, msg, re.IGNORECASE):
        if clear_attempts_before_retry:
            return "clear_lock_retry", "命中 115 上传尝试锁提示，空闲时清理 offline115-attempts/*.json 后强制重传"
        return "manual_confirm", "命中防重复保护提示，建议核对云盘或清理 attempts 锁后再重传"
    return "retryable", "常规上传失败，可安全重试"


def evaluate_retry_candidates(
    failed_events: List[Dict[str, Any]],
    retry_tracker: Dict[str, Dict[str, Any]],
    max_retries: int = 3,
    cooldown_minutes: int = 15,
    skip_regex: str = DEFAULT_SKIP_RETRY_KEYWORDS,
    clear_attempts_before_retry: bool = True,
    now_ts: Optional[float] = None,
) -> Dict[str, List[Dict[str, Any]]]:
    """筛选本次可自动重试、需清锁重传、冷却中、超限及需人工核对的失败上传事件。"""
    current_ts = now_ts if now_ts is not None else time.time()
    cooldown_sec = max(0, int(cooldown_minutes)) * 60
    limit = max(1, int(max_retries))

    result: Dict[str, List[Dict[str, Any]]] = {
        "to_retry": [],
        "to_clear_and_retry": [],
        "manual_confirm": [],
        "cooldown": [],
        "exhausted": [],
    }

    for event in failed_events:
        event_id = event.get("id")
        if event_id is None:
            continue
        key = str(event_id)
        category, reason = classify_failed_event(
            event,
            skip_regex=skip_regex,
            clear_attempts_before_retry=clear_attempts_before_retry,
        )
        record = retry_tracker.get(key) or {}
        attempts = int(record.get("attempts") or 0)
        last_ts = float(record.get("last_ts") or 0.0)

        enriched = {
            **event,
            "retry_category": category,
            "retry_reason": reason,
            "auto_attempts": attempts,
            "last_retry_ts": last_ts,
        }

        if category == "manual_confirm":
            result["manual_confirm"].append(enriched)
            continue
        if attempts >= limit:
            result["exhausted"].append(enriched)
            continue
        if last_ts > 0 and (current_ts - last_ts) < cooldown_sec:
            result["cooldown"].append(enriched)
            continue
        if category == "clear_lock_retry":
            result["to_clear_and_retry"].append(enriched)
        else:
            result["to_retry"].append(enriched)

    return result


def extract_115_share_urls(text: str) -> List[Dict[str, str]]:
    """从消息文本中提取 115 分享链接及附带的访问码。"""
    raw = str(text or "").strip()
    if not raw:
        return []
    matches = _SHARE_URL_PATTERN.findall(raw)
    if not matches:
        return []

    code_match = _RECEIVE_CODE_PATTERN.search(raw)
    fallback_code = code_match.group(1) if code_match else ""

    seen = set()
    items: List[Dict[str, str]] = []
    for url in matches:
        clean_url = url.strip().rstrip(".,;，。；)）]】")
        if clean_url in seen:
            continue
        seen.add(clean_url)
        code = ""
        m_param = re.search(r"[?&]password=([A-Za-z0-9]{4})", clean_url, re.IGNORECASE)
        if m_param:
            code = m_param.group(1)
        elif fallback_code:
            code = fallback_code
        items.append({"share_url": clean_url, "receive_code": code})
    return items


def extract_offline_urls(text: str, include_http: bool = True) -> List[str]:
    """
    从自由文本或资源帖中提取离线下载链接（自动排除 115 分享链接并去重保序）。

    include_http=False 用于消息通道自动监听：仅提取 magnet 与 ed2k，防止误抓普通聊天网址。
    """
    raw = str(text or "").strip()
    if not raw:
        return []
    pattern = _OFFLINE_ANY_PATTERN if include_http else _OFFLINE_STRICT_PATTERN
    matches = pattern.findall(raw)
    seen = set()
    urls: List[str] = []
    for item in matches:
        clean = str(item or "").strip().rstrip(".,;，。；)）]】\"'")
        if not clean:
            continue
        # 115 分享链接走分享转存通道，不混入离线下载
        if _SHARE_URL_PATTERN.match(clean):
            continue
        key = clean.lower() if clean.lower().startswith("magnet:") else clean
        if key in seen:
            continue
        seen.add(key)
        urls.append(clean)
    return urls


def extract_info_hash_from_url(url: str) -> str:
    """从磁力链接提取标准化 40 位小写十六进制 info_hash（兼容 32 位 Base32）。"""
    match = _BTIH_PATTERN.search(str(url or ""))
    if not match:
        return ""
    raw_hash = match.group(1).strip()
    if len(raw_hash) == 40 and re.fullmatch(r"[0-9a-fA-F]{40}", raw_hash):
        return raw_hash.lower()
    if len(raw_hash) == 32:
        try:
            decoded = base64.b32decode(raw_hash.upper())
            if len(decoded) == 20:
                return decoded.hex().lower()
        except Exception:
            return raw_hash.lower()
    return raw_hash.lower()


def resolve_cloud_dir_to_strm(
    cloud_dir: str,
    rules: List[PathMappingRule],
    storage: str = "",
) -> Optional[Dict[str, str]]:
    """按最长 mv_cloud_prefix 匹配规则，将云盘目标目录换算为对应 Muvyo STRM 目录。"""
    normalized = normalize_posix_path(cloud_dir)
    if not normalized:
        return None
    enabled_rules = [r for r in rules if r.enabled and r.mv_cloud_prefix and r.mv_strm_prefix]
    if not enabled_rules:
        return None

    # 优先匹配同 storage 且前缀更长的规则
    target_storage = str(storage or "").strip()
    enabled_rules.sort(
        key=lambda r: (1 if (target_storage and r.storage == target_storage) else 0, len(r.mv_cloud_prefix)),
        reverse=True,
    )
    for rule in enabled_rules:
        prefix = rule.mv_cloud_prefix
        if normalized == prefix or normalized.startswith(f"{prefix}/"):
            rel = normalized[len(prefix) :].lstrip("/")
            strm_dir = f"{rule.mv_strm_prefix}/{rel}" if rel else rule.mv_strm_prefix
            return {
                "storage": rule.storage,
                "cloud_dir": normalized,
                "strm_dir": normalize_posix_path(strm_dir),
                "matched_prefix": prefix,
            }
    return None


def summarize_offline_tasks(tasks: List[Dict[str, Any]]) -> Dict[str, int]:
    """汇总离线下载任务数量分布（进行中 / 已完成 / 失败）。"""
    total = 0
    active = 0
    finished = 0
    failed = 0
    for item in tasks or []:
        if not isinstance(item, dict):
            continue
        total += 1
        status = item.get("status")
        display = str(item.get("display_status") or "").strip().lower()
        if status == 2 or display in ("finished", "completed", "done", "success"):
            finished += 1
        elif status == -1 or display in ("failed", "error"):
            failed += 1
        else:
            active += 1
    return {
        "total": total,
        "active": active,
        "finished": finished,
        "failed": failed,
    }


def diff_tracked_offline_tasks(
    tracker: Dict[str, Dict[str, Any]],
    tasks: List[Dict[str, Any]],
    expire_seconds: float = 86400.0 * 7,
    now_ts: Optional[float] = None,
) -> Dict[str, Any]:
    """对比本地追踪中的离线任务与最新 Muvyo 任务列表，识别新完成、新失败及仍在进行的任务。"""
    current_ts = now_ts if now_ts is not None else time.time()
    by_hash: Dict[str, Dict[str, Any]] = {}
    for t in tasks or []:
        if not isinstance(t, dict):
            continue
        ih = str(t.get("info_hash") or "").strip().lower()
        if ih:
            by_hash[ih] = t

    completed: List[Dict[str, Any]] = []
    failed: List[Dict[str, Any]] = []
    remaining: Dict[str, Dict[str, Any]] = {}

    for key, rec in (tracker or {}).items():
        if not isinstance(rec, dict):
            continue
        ih = str(rec.get("info_hash") or key).strip().lower()
        submitted_ts = float(rec.get("submitted_ts") or 0.0)
        matched = by_hash.get(ih)
        if matched is not None:
            status = matched.get("status")
            display = str(matched.get("display_status") or "").strip().lower()
            merged_item = {
                **rec,
                "info_hash": ih,
                "name": str(matched.get("name") or rec.get("name") or ih),
                "size": int(matched.get("size") or 0),
                "status": status,
                "status_text": str(matched.get("status_text") or ""),
                "file_id": str(matched.get("file_id") or rec.get("file_id") or "").strip(),
                "pick_code": str(matched.get("pick_code") or rec.get("pick_code") or "").strip(),
                "del_path": str(matched.get("del_path") or rec.get("del_path") or "").strip(),
            }
            if status == 2 or display in ("finished", "completed", "done", "success"):
                completed.append(merged_item)
                continue
            if status == -1 or display in ("failed", "error"):
                failed.append(merged_item)
                continue
            remaining[ih] = merged_item
        else:
            # 超过追踪有效期自动过期清理，防止追踪表无限堆积
            if submitted_ts > 0 and (current_ts - submitted_ts) > expire_seconds:
                continue
            remaining[ih] = rec

    return {
        "completed": completed,
        "failed": failed,
        "remaining": remaining,
    }


def validate_neo_cloud_transfer_paths(source_path: str, target_dir: str) -> Tuple[bool, str]:
    """校验 NEO 115 云端整理的源路径与目标中转目录合法性，防止误删根目录或死循环嵌套。"""
    src = normalize_posix_path(source_path)
    dst = normalize_posix_path(target_dir)
    if not src or not src.startswith("/") or src == "/":
        return False, "源云盘路径无效（必须为非根目录的绝对路径）"
    if not dst or not dst.startswith("/") or dst == "/":
        return False, "NEO 整理输出中转目录无效（请填写非根目录的 115 绝对路径）"
    if src == dst:
        return False, f"源路径与目标中转目录不能相同（{src}）"
    if dst.startswith(f"{src}/"):
        return False, f"目标中转目录 {dst} 不能位于源路径 {src} 内部"
    if src.startswith(f"{dst}/"):
        return False, f"源路径 {src} 不能位于目标中转目录 {dst} 内部"
    return True, ""


def build_offline_task_candidate_paths(
    task: Dict[str, Any],
    default_wp_path: str = "",
) -> Tuple[str, List[str]]:
    """
    从离线任务元数据推导其在 115 云盘的父目录与精确候选路径列表（按优先级去重保序）。

    返回 ``(parent_dir, candidate_exact_paths)``。
    """
    if not isinstance(task, dict):
        return normalize_posix_path(default_wp_path), []

    candidates: List[str] = []
    seen = set()

    def _add(raw_path: str) -> None:
        norm = normalize_posix_path(raw_path)
        if not norm or not norm.startswith("/") or norm == "/":
            return
        if norm not in seen:
            seen.add(norm)
            candidates.append(norm)

    del_path = normalize_posix_path(str(task.get("del_path") or ""))
    parent_from_del = ""
    if del_path and del_path.startswith("/") and del_path != "/":
        _add(del_path)
        parent_from_del = normalize_posix_path(str(PurePosixPath(del_path).parent))

    wp_dir = normalize_posix_path(str(task.get("wp_path") or default_wp_path or ""))
    if not wp_dir and parent_from_del:
        wp_dir = parent_from_del

    task_name = str(task.get("name") or "").strip().strip("/")
    if wp_dir and task_name and ".." not in PurePosixPath(task_name).parts:
        prefix = "" if wp_dir == "/" else wp_dir
        _add(f"{prefix}/{task_name}")

    return wp_dir, candidates


def diff_external_offline_tasks(
    tasks: List[Dict[str, Any]],
    seen_hashes: Dict[str, float],
    initialized: bool,
    tracked_hashes: Optional[set] = None,
    default_wp_path: str = "",
    storage: str = "115-default",
    max_seen: int = 1000,
    now_ts: Optional[float] = None,
    allowed_wp_path_ids: Optional[set] = None,
) -> Dict[str, Any]:
    """
    识别非插件提交（如直接通过 Muvyo UI 提交）的新完成离线任务。

    首次执行（``initialized=False``）仅建立基线，将历史已完成/失败任务写入 ``next_seen`` 而不触发联动，
    彻底防止回溯误整理历史旧文件。当提供 ``allowed_wp_path_ids``（如 ``/BT`` 目录 CID）时，
    携带非空 ``wp_path_id`` 且不在允许集合中的外部任务将静默记入 ``next_seen`` 并跳过，避免误整理其他目录或产生误报。
    """
    current_ts = now_ts if now_ts is not None else time.time()
    tracked = {str(h).strip().lower() for h in (tracked_hashes or set()) if str(h).strip()}
    allowed_cids = {str(c).strip() for c in (allowed_wp_path_ids or set()) if str(c).strip()}
    next_seen: Dict[str, float] = {
        str(k).strip().lower(): float(v or 0.0)
        for k, v in (seen_hashes or {}).items()
        if str(k).strip()
    }
    completed: List[Dict[str, Any]] = []
    baseline_seeded = 0
    skipped_other_dir = 0

    for item in tasks or []:
        if not isinstance(item, dict):
            continue
        ih = str(item.get("info_hash") or "").strip().lower()
        if not ih or ih in tracked:
            continue
        status = item.get("status")
        display = str(item.get("display_status") or "").strip().lower()
        is_finished = status == 2 or display in ("finished", "completed", "done", "success")
        is_failed = status == -1 or display in ("failed", "error")
        if not is_finished and not is_failed:
            continue
        if ih in next_seen:
            continue

        if not initialized:
            next_seen[ih] = current_ts
            baseline_seeded += 1
            continue

        if is_failed:
            next_seen[ih] = current_ts
            continue

        wp_path_id = str(item.get("wp_path_id") or "").strip()
        if allowed_cids and wp_path_id and wp_path_id not in allowed_cids:
            next_seen[ih] = current_ts
            skipped_other_dir += 1
            continue

        del_path = normalize_posix_path(str(item.get("del_path") or ""))
        inferred_wp = normalize_posix_path(default_wp_path)
        if not inferred_wp and del_path and del_path.startswith("/") and del_path != "/":
            inferred_wp = normalize_posix_path(str(PurePosixPath(del_path).parent))

        completed.append(
            {
                "info_hash": ih,
                "name": str(item.get("name") or ih),
                "size": int(item.get("size") or 0),
                "status": status,
                "status_text": str(item.get("status_text") or "已完成"),
                "file_id": str(item.get("file_id") or "").strip(),
                "pick_code": str(item.get("pick_code") or "").strip(),
                "wp_path_id": wp_path_id,
                "del_path": del_path,
                "wp_path": inferred_wp,
                "storage": storage,
                "source": "external_mv",
            }
        )
        next_seen[ih] = current_ts

    if len(next_seen) > max_seen:
        ordered = sorted(next_seen.items(), key=lambda kv: kv[1], reverse=True)
        next_seen = dict(ordered[:max_seen])

    return {
        "completed": completed,
        "next_seen": next_seen,
        "baseline_seeded": baseline_seeded,
        "skipped_other_dir": skipped_other_dir,
    }


def resolve_cloud_library_base_from_mp_dir(
    mp_library_path: str,
    mapping_rules: List[PathMappingRule],
    fallback_cloud_base: str = "",
    storage: str = "",
) -> str:
    """
    将 MoviePilot 目录规则计算出的目标媒体库目录映射为 115 云盘目标分类目录。

    例：`/media/link/Anime/日番` 命中 `mp_prefix=/media/link -> mv_cloud_prefix=/media`
    后返回 `/media/Anime/日番`；若本身已是云盘前缀路径则直接返回。
    """
    norm_mp = normalize_posix_path(mp_library_path)
    if norm_mp:
        mapped = map_mp_path_to_mv(norm_mp, mapping_rules, use_parent_dir=False)
        if mapped and mapped.get("cloud_dir"):
            return normalize_posix_path(mapped["cloud_dir"])
        target_storage = str(storage or "").strip()
        for rule in sorted(
            [r for r in mapping_rules if r.enabled and r.mv_cloud_prefix],
            key=lambda r: (
                1 if (target_storage and r.storage == target_storage) else 0,
                len(r.mv_cloud_prefix),
            ),
            reverse=True,
        ):
            if norm_mp == rule.mv_cloud_prefix or norm_mp.startswith(f"{rule.mv_cloud_prefix}/"):
                return norm_mp
    return normalize_posix_path(fallback_cloud_base)


def match_companion_subtitle_rename(
    video_orig_name: str,
    video_new_name: str,
    sub_orig_name: str,
    allow_single_fallback: bool = False,
) -> Optional[str]:
    """
    按主视频重命名前后主干，为同目录伴随字幕计算同步改名后的目标文件名（保留语言后缀）。

    例：video `Ep01.mkv` -> `剧名 - S01E01.mkv`，sub `Ep01.sc.ass` -> `剧名 - S01E01.sc.ass`。
    """
    v_orig = PurePosixPath(str(video_orig_name or "").strip())
    v_new = PurePosixPath(str(video_new_name or "").strip())
    s_orig = PurePosixPath(str(sub_orig_name or "").strip())
    if not v_orig.stem or not v_new.stem or not s_orig.suffix:
        return None

    v_stem_lower = v_orig.stem.lower()
    s_name = s_orig.name
    s_name_lower = s_name.lower()
    if s_name_lower.startswith(v_stem_lower):
        tail = s_name[len(v_orig.stem) :]
        if tail.startswith((".", "_", "-", " ")):
            return f"{v_new.stem}{tail}"
    if allow_single_fallback:
        # 仅同目录唯一视频时允许保留字幕语言段（如 .zh-cn.ass / .sc.ass）
        suffixes = s_orig.suffixes[-2:] if len(s_orig.suffixes) >= 2 and len(s_orig.suffixes[-2]) <= 10 else s_orig.suffixes[-1:]
        return f"{v_new.stem}{''.join(suffixes)}"
    return None


def _format_size_human(size_bytes: int) -> str:
    """将字节数格式化为紧凑人类可读体积文本。"""
    val = int(size_bytes or 0)
    if val <= 0:
        return ""
    if val >= 1024**3:
        return f"{val / (1024**3):.2f} GB"
    if val >= 1024**2:
        return f"{val / (1024**2):.1f} MB"
    if val >= 1024:
        return f"{val / 1024:.1f} KB"
    return f"{val} B"


def _visual_width(text: str) -> int:
    """估算字符串视觉宽度（东亚宽字符与 Emoji 计 2，ASCII 计 1），用于 4 列网格对齐判定。"""
    return sum(2 if ord(ch) > 0x7F else 1 for ch in str(text or ""))


def _natural_sort_key(text: str) -> List[Any]:
    """数字感知自然排序键，使 01..08..10 顺序整齐排列。"""
    parts = re.split(r"(\d+)", str(text or "").strip().lower())
    return [int(p) if p.isdigit() else p for p in parts]


def _short_task_label(raw_name: str) -> str:
    """提取干净的任务展示名（去除前导目录，保留原始文件名不截断乱码）。"""
    cleaned = str(raw_name or "").strip().replace("\\", "/")
    if not cleaned:
        return "-"
    if "/" in cleaned:
        leaf = cleaned.rstrip("/").rsplit("/", 1)[-1].strip()
        if leaf:
            return leaf
    return cleaned


def _clean_failure_reason(raw_reason: str, task_name: str = "") -> str:
    """清洗并精简失败原因（去除重复前置文件名与冗长异常堆栈）。"""
    text = str(raw_reason or "").strip()
    if not text:
        return "整理失败"
    # 去除 "文件名: 原因" 或 "文件名：原因" 中的前置文件名
    for sep in (": ", "："):
        if sep in text:
            head, tail = text.split(sep, 1)
            head_clean = head.strip()
            tail_clean = tail.strip()
            if tail_clean and (
                (task_name and head_clean.lower() == _short_task_label(task_name).lower())
                or head_clean.lower().endswith((".mkv", ".mp4", ".avi", ".ts", ".mov", ".wmv", ".iso"))
                or head_clean.startswith("[")
            ):
                text = tail_clean
                break
    # 去掉内嵌的提示后缀，避免与底部 footer 重复
    text = re.sub(r"（可在插件.*?重试）$", "", text).strip()
    lowered = text.lower()
    if "read timed out" in lowered or "timed out" in lowered or "timeout" in lowered:
        if "浏览" in text or "browse" in lowered or "目录" in text:
            return "目录读取超时"
        return "请求超时"
    if "未识别" in text:
        return "未识别媒体信息"
    if "未定位" in text or "未在 115" in text:
        return "未在 115 目录定位"
    if len(text) > 42:
        return text[:40].rstrip(" ，,;；:：") + "…"
    return text


def _summarize_failure_reasons(failed_items: List[Dict[str, Any]]) -> Tuple[str, bool]:
    """
    聚合失败原因，返回 ``(summary_text, all_same_reason)``。

    同批失败原因相同时去重汇总为紧凑短语（如 ``8 项未识别媒体信息``），避免重复刷屏。
    """
    counts: Dict[str, int] = {}
    order: List[str] = []
    for item in failed_items:
        reason = _clean_failure_reason(str(item.get("reason") or ""), str(item.get("name") or ""))
        if reason not in counts:
            counts[reason] = 0
            order.append(reason)
        counts[reason] += 1
    if not order:
        return "", True
    parts = [f"{counts[r]} 项{r}" if counts[r] > 1 else r for r in order[:2]]
    if len(order) > 2:
        parts.append(f"等 {len(order)} 类原因")
    return "；".join(parts), len(order) == 1


def _format_season_episode_summary(
    items: List[Dict[str, Any]],
    include_count: bool = True,
) -> str:
    """将多集 (season, episode) 列表压缩为紧凑范围描述（如 S01E05–E07（共 3 集））。"""
    by_season: Dict[int, List[int]] = {}
    for it in items:
        ep = it.get("episode")
        if ep is None:
            continue
        try:
            ep_num = int(ep)
            se_num = int(it.get("season") if it.get("season") is not None else 1)
        except (TypeError, ValueError):
            continue
        by_season.setdefault(se_num, []).append(ep_num)

    if not by_season:
        return ""

    parts: List[str] = []
    total_eps = 0
    for se_num in sorted(by_season.keys()):
        eps = sorted(set(by_season[se_num]))
        total_eps += len(eps)
        ranges: List[str] = []
        start = prev = eps[0]
        for cur in eps[1:]:
            if cur == prev + 1:
                prev = cur
            else:
                ranges.append(f"E{start:02d}" if start == prev else f"E{start:02d}–E{prev:02d}")
                start = prev = cur
        ranges.append(f"E{start:02d}" if start == prev else f"E{start:02d}–E{prev:02d}")
        parts.append(f"S{se_num:02d}" + "、".join(ranges))

    joined = " / ".join(parts)
    if include_count and total_eps > 1:
        return f"{joined}（共 {total_eps} 集）"
    return joined


def _format_single_ep_badge(item: Dict[str, Any]) -> str:
    """将单条媒体的季集信息格式化为紧凑等宽徽章（如 S01E01）。"""
    ep = item.get("episode")
    if ep is None:
        return ""
    try:
        ep_num = int(ep)
        se_num = int(item.get("season") if item.get("season") is not None else 1)
    except (TypeError, ValueError):
        return ""
    return f"S{se_num:02d}E{ep_num:02d}"


def _esc(text: Any) -> str:
    """HTML 安全转义辅助函数。"""
    return html_utils.escape(str(text if text is not None else ""), quote=True)


def _format_dirs_code_html(dirs: List[str]) -> str:
    """将目录列表格式化为等宽 <code> 块，防止 Telegram 将 /BT 或 /Season 高亮为斜杠命令。"""
    clean_dirs = [str(d).strip() for d in dirs if str(d).strip()]
    if not clean_dirs:
        return ""
    if len(clean_dirs) == 1:
        return f"<code>{_esc(clean_dirs[0])}</code>"
    shown = [f"<code>{_esc(d)}</code>" for d in clean_dirs[:2]]
    if len(clean_dirs) > 2:
        shown.append(f"等共 {len(clean_dirs)} 个目录")
    return "<br>".join(shown)


def _render_meta_grid_html(
    short_cells: List[Tuple[str, str]],
    wide_rows: List[Tuple[str, str]],
) -> str:
    """
    将元信息字段渲染为严格对齐的 Telegram Rich HTML 紧凑表格：
    - 当具备至少 2 个短字段时采用 4 列双对对称布局，宽字段以 ``colspan="3"`` 跨整行；
    - 字段较少时自动降为清爽 2 列斑马纹表，确保绝无错列或空白列。
    """
    use_four_col = len(short_cells) >= 2 and (len(short_cells) + len(wide_rows)) >= 3
    rows_html: List[str] = []
    if use_four_col:
        pair_end = (len(short_cells) // 2) * 2
        for idx in range(0, pair_end, 2):
            k1, v1 = short_cells[idx]
            k2, v2 = short_cells[idx + 1]
            rows_html.append(
                f"<tr><td>{_esc(k1)}</td><td>{v1}</td>"
                f"<td>{_esc(k2)}</td><td>{v2}</td></tr>"
            )
        if pair_end < len(short_cells):
            rk, rv = short_cells[-1]
            rows_html.append(f'<tr><td>{_esc(rk)}</td><td colspan="3">{rv}</td></tr>')
        for wk, wv in wide_rows:
            rows_html.append(f'<tr><td>{_esc(wk)}</td><td colspan="3">{wv}</td></tr>')
    else:
        for k, v in list(short_cells) + list(wide_rows):
            rows_html.append(f"<tr><td>{_esc(k)}</td><td>{v}</td></tr>")
    return f'<table bordered striped compact>{"".join(rows_html)}</table>'


def _render_task_table_html(
    rows: List[Tuple[str, str]],
    *,
    col1_header: str = "#",
    col2_header: str = "任务",
    title_label: str = "任务明细",
    total_count: Optional[int] = None,
    max_rows: int = 12,
    collapsible: bool = True,
) -> Tuple[str, int]:
    """渲染斑马纹任务明细表（默认折叠在 <details> 内保持主卡片紧凑），返回 ``(html_block, omitted_count)``。"""
    if not rows:
        return "", 0
    total = total_count if total_count is not None else len(rows)
    shown = rows[:max_rows]
    omitted = max(0, total - len(shown))
    summary_text = f"{title_label}（{total} 项）" if total > 1 else (title_label or col2_header)
    body_rows = [
        f'<tr><td align="center">{badge_html}</td><td align="left">{desc_html}</td></tr>'
        for badge_html, desc_html in shown
    ]
    table_html = (
        "<table bordered striped compact>"
        f'<tr><th align="center">{_esc(col1_header)}</th><th align="left">{_esc(col2_header)}</th></tr>'
        f'{"".join(body_rows)}'
        "</table>"
    )
    if collapsible:
        return f"<details><summary>{_esc(summary_text)}</summary>{table_html}</details>", omitted
    return table_html, omitted


def _normalize_failed_items(failed_items: Optional[List[Dict[str, Any]]]) -> List[Dict[str, Any]]:
    """规范化并按自然序排列失败任务列表。"""
    normalized: List[Dict[str, Any]] = []
    for raw in failed_items or []:
        if not isinstance(raw, dict):
            continue
        name = _short_task_label(str(raw.get("name") or raw.get("info_hash") or ""))
        if not name or name == "-":
            continue
        reason = _clean_failure_reason(str(raw.get("reason") or raw.get("status_text") or ""), name)
        normalized.append(
            {
                "name": name,
                "reason": reason,
                "size": int(raw.get("size") or 0),
            }
        )
    normalized.sort(key=lambda x: _natural_sort_key(x["name"]))
    return normalized


def format_offline_complete_notice(
    completed_tasks: List[Dict[str, Any]],
    transferred_media: Optional[List[Dict[str, Any]]] = None,
    extra_notes: Optional[List[str]] = None,
    failed_items: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """
    组装离线完成 / 入库完成通知（同步输出通用纯文本 ``text`` 与 Telegram Rich HTML ``telegram_rich_html``）。

    设计原则：
    - 目录统一以等宽 ``<code>`` 嵌在顶部主信息表最末行（绝不单独折叠成割裂块，绝不触发 ``/BT``、``/Season`` 蓝字斜杠命令）；
    - 任务清单默认以紧凑斑马纹表格直接展开展示，按季集/自然序排列，清晰标出成功集号与失败项具体原因。
    """
    media_list = [m for m in (transferred_media or []) if isinstance(m, dict) and m.get("title")]
    notes = [str(n).strip() for n in (extra_notes or []) if str(n).strip()]
    norm_failed = _normalize_failed_items(failed_items)
    max_task_rows = 12

    if media_list:
        groups: Dict[Tuple[str, str], List[Dict[str, Any]]] = {}
        group_order: List[Tuple[str, str]] = []
        for m in media_list:
            key = (str(m.get("title") or "").strip(), str(m.get("year") or "").strip())
            if key not in groups:
                groups[key] = []
                group_order.append(key)
            groups[key].append(m)

        first_image = next((str(m.get("image") or "").strip() for m in media_list if m.get("image")), "")
        total_size = sum(int(m.get("size") or 0) for m in media_list)
        if total_size <= 0:
            total_size = sum(int(t.get("size") or 0) for t in (completed_tasks or []) if isinstance(t, dict))
        any_strm = any(bool(m.get("strm_generated")) for m in media_list)
        strm_label = "已生成" if any_strm else "未触发"

        if len(group_order) == 1:
            show_title, show_year = group_order[0]
            display_title = f"{show_title} ({show_year})" if show_year else show_title
            title = f"{display_title} 离线入库完成"
            first = media_list[0]
            mtype = str(first.get("media_type") or "").strip()
            mcat = str(first.get("category") or "").strip()
            cat_text = " / ".join(p for p in (mtype, mcat) if p) or "媒体库"
            ep_compact = _format_season_episode_summary(media_list, include_count=False)
            ep_full = _format_season_episode_summary(media_list, include_count=True)
            size_text = _format_size_human(total_size)
            dest_dirs = list(
                dict.fromkeys(str(m.get("dest_dir") or "").strip() for m in media_list if m.get("dest_dir"))
            )

            # 1) 顶部主信息表（短字段成对对称，目录工整收尾在末行）
            short_cells: List[Tuple[str, str]] = [("分类", _esc(cat_text))]
            if size_text:
                short_cells.append(("大小", f"<b>{_esc(size_text)}</b>"))
            wide_rows: List[Tuple[str, str]] = []

            if norm_failed:
                short_cells.append(("进度", f"<b>{len(media_list)} 成功 · {len(norm_failed)} 失败</b>"))
                short_cells.append(("STRM", f"<b>{strm_label}</b>"))
                if ep_compact:
                    wide_rows.append(("集数", f"<code>{_esc(ep_compact)}</code>"))
            elif ep_compact and _visual_width(ep_compact) <= 14:
                short_cells.append(("集数", f"<code>{_esc(ep_compact)}</code>"))
                short_cells.append(("STRM", f"<b>{strm_label}</b>"))
            else:
                unit = "集" if ep_compact else "项"
                short_cells.append(("数量", f"<b>{len(media_list)} {unit}</b>"))
                short_cells.append(("STRM", f"<b>{strm_label}</b>"))
                if ep_compact:
                    wide_rows.append(("集数", f"<code>{_esc(ep_compact)}</code>"))

            if dest_dirs:
                wide_rows.append(("目录", _format_dirs_code_html(dest_dirs)))
            if notes:
                wide_rows.append(("备注", _esc("；".join(notes[:2]))))

            # 2) 任务明细行（按季集升序排成功项，失败项醒目标注具体任务与原因）
            sorted_media = sorted(
                media_list,
                key=lambda x: (
                    int(x.get("season")) if x.get("season") is not None else 9999,
                    int(x.get("episode")) if x.get("episode") is not None else 9999,
                    _natural_sort_key(str(x.get("orig_name") or x.get("dest_name") or "")),
                ),
            )
            has_ep_badge = any(bool(_format_single_ep_badge(m)) for m in sorted_media)
            ok_rows: List[Tuple[str, str]] = []
            plain_task_lines: List[str] = []
            for m in sorted_media:
                badge = _format_single_ep_badge(m)
                task_name = _short_task_label(str(m.get("orig_name") or m.get("dest_name") or show_title))
                m_size = _format_size_human(int(m.get("size") or 0))
                badge_html = f"<code>{_esc(badge)}</code>" if badge else "✅"
                desc_html = _esc(task_name) + (f" · {_esc(m_size)}" if m_size else "")
                ok_rows.append((badge_html, desc_html))
                plain_prefix = f"✅ {badge} " if badge else "✅ "
                plain_task_lines.append(f"{plain_prefix}{task_name}" + (f" ({m_size})" if m_size else ""))

            fail_rows: List[Tuple[str, str]] = []
            for f_item in norm_failed:
                f_name = f_item["name"]
                f_reason = f_item["reason"]
                fail_rows.append(("❌", f"{_esc(f_name)} · {_esc(f_reason)}"))
                plain_task_lines.append(f"❌ {f_name}（{f_reason}）")

            total_tasks = len(ok_rows) + len(fail_rows)
            if total_tasks > max_task_rows and fail_rows:
                # 优先完整保留失败项，剩余配额分配给成功项
                keep_ok = max(0, max_task_rows - len(fail_rows))
                display_rows = ok_rows[:keep_ok] + fail_rows[:max_task_rows]
            else:
                display_rows = ok_rows + fail_rows

            task_html, omitted = _render_task_table_html(
                display_rows,
                col1_header="集数" if has_ep_badge else "状态",
                col2_header="任务",
                title_label="任务明细",
                total_count=total_tasks,
                max_rows=max_task_rows,
            )

            html_blocks = [
                f"<p><b>🎬 {_esc(display_title)}</b> · 离线入库完成</p>",
                _render_meta_grid_html(short_cells, wide_rows),
            ]
            if task_html:
                html_blocks.append(task_html)
            footer_parts: List[str] = []
            if omitted > 0:
                footer_parts.append(f"其余 {omitted} 项已省略（共 {total_tasks} 项）")
            if norm_failed:
                footer_parts.append("失败项可在 Muvyo 面板「离线与转存」指定 TMDB ID 重试")
            if footer_parts:
                html_blocks.append(f"<footer>{_esc(' · '.join(footer_parts))}</footer>")

            # 通用纯文本通道（企业微信 / Bark / 通知中心）
            plain_lines = [f"分类：{cat_text}"]
            if ep_full:
                plain_lines.append(f"集数：{ep_full}")
            elif len(media_list) > 1:
                plain_lines.append(f"数量：{len(media_list)} 个视频")
            if size_text:
                plain_lines.append(f"大小：{size_text}")
            if norm_failed:
                plain_lines.append(f"进度：{len(media_list)} 成功 / {len(norm_failed)} 失败")
            plain_lines.append(f"STRM：{strm_label}")
            if dest_dirs:
                dir_display = dest_dirs[0] if len(dest_dirs) == 1 else "、".join(dest_dirs[:2])
                plain_lines.append(f"目录：{dir_display}")
            if notes:
                plain_lines.append(f"备注：{'；'.join(notes[:2])}")
            if plain_task_lines:
                shown_plain = plain_task_lines[:max_task_rows]
                if len(plain_task_lines) > max_task_rows:
                    shown_plain.append(f"… 等共 {len(plain_task_lines)} 项")
                plain_lines.append("任务：\n" + "\n".join(shown_plain))

            return {
                "title": title,
                "text": "\n".join(plain_lines),
                "image": first_image or None,
                "telegram_rich_html": "\n".join(html_blocks),
            }

        # 多部不同作品汇总
        title = f"Muvyo 离线入库完成（{len(group_order)} 部 · {len(media_list)} 项）"
        size_text = _format_size_human(total_size)
        short_cells = [
            ("作品", f"<b>{len(group_order)} 部</b>"),
            ("入库", f"<b>{len(media_list)} 项</b>"),
        ]
        if size_text:
            short_cells.append(("大小", f"<b>{_esc(size_text)}</b>"))
        short_cells.append(("STRM", f"<b>{strm_label}</b>"))
        wide_rows = []
        if norm_failed:
            fail_summary, _ = _summarize_failure_reasons(norm_failed)
            wide_rows.append(("失败", f"<b>{len(norm_failed)} 项</b>（{_esc(fail_summary)}）"))
        all_dest_dirs = list(
            dict.fromkeys(str(m.get("dest_dir") or "").strip() for m in media_list if m.get("dest_dir"))
        )
        if all_dest_dirs:
            wide_rows.append(("目录", _format_dirs_code_html(all_dest_dirs)))
        if notes:
            wide_rows.append(("备注", _esc("；".join(notes[:2]))))

        group_rows: List[Tuple[str, str]] = []
        plain_detail_lines: List[str] = []
        for idx, (g_title, g_year) in enumerate(group_order, start=1):
            g_items = groups[(g_title, g_year)]
            g_label = f"{g_title} ({g_year})" if g_year else g_title
            g_ep = _format_season_episode_summary(g_items, include_count=False)
            g_size = _format_size_human(sum(int(x.get("size") or 0) for x in g_items))
            meta_parts = [p for p in (g_ep or (f"{len(g_items)} 项" if len(g_items) > 1 else ""), g_size) if p]
            desc = f"<b>{_esc(g_label)}</b>" + (f" · {_esc(' · '.join(meta_parts))}" if meta_parts else "")
            group_rows.append((f"<code>{idx:02d}</code>", desc))
            plain_detail_lines.append(f"✅ {g_label}" + (f" · {' · '.join(meta_parts)}" if meta_parts else ""))
        for f_item in norm_failed:
            group_rows.append(("❌", f"{_esc(f_item['name'])} · {_esc(f_item['reason'])}"))
            plain_detail_lines.append(f"❌ {f_item['name']}（{f_item['reason']}）")

        task_html, omitted = _render_task_table_html(
            group_rows,
            col1_header="#",
            col2_header="作品 / 任务",
            title_label="入库明细",
            total_count=len(group_rows),
            max_rows=max_task_rows,
        )
        html_blocks = [
            f"<p><b>🎬 Muvyo 离线入库完成</b> · {len(group_order)} 部共 {len(media_list)} 项</p>",
            _render_meta_grid_html(short_cells, wide_rows),
        ]
        if task_html:
            html_blocks.append(task_html)
        footer_parts = []
        if omitted > 0:
            footer_parts.append(f"其余 {omitted} 项已省略")
        if norm_failed:
            footer_parts.append("失败项可在 Muvyo 面板「离线与转存」指定 TMDB ID 重试")
        if footer_parts:
            html_blocks.append(f"<footer>{_esc(' · '.join(footer_parts))}</footer>")

        plain_lines = [
            f"入库：{len(group_order)} 部 / {len(media_list)} 个视频",
            f"STRM：{strm_label}",
        ]
        if size_text:
            plain_lines.append(f"大小：{size_text}")
        if norm_failed:
            plain_lines.append(f"失败：{len(norm_failed)} 项")
        if notes:
            plain_lines.append(f"备注：{'；'.join(notes[:2])}")
        if plain_detail_lines:
            plain_lines.append("清单：\n" + "\n".join(plain_detail_lines[:max_task_rows]))
        return {
            "title": title,
            "text": "\n".join(plain_lines),
            "image": first_image or None,
            "telegram_rich_html": "\n".join(html_blocks),
        }

    # 未启用自动整理或全部整理失败的离线完成卡片
    valid_tasks = [t for t in (completed_tasks or []) if isinstance(t, dict)]
    sorted_tasks = sorted(
        valid_tasks,
        key=lambda t: _natural_sort_key(str(t.get("name") or t.get("info_hash") or "")),
    )
    count = len(sorted_tasks) or len(norm_failed)
    total_size = sum(int(t.get("size") or 0) for t in sorted_tasks)
    if total_size <= 0 and norm_failed:
        total_size = sum(int(f.get("size") or 0) for f in norm_failed)
    size_text = _format_size_human(total_size)
    storages = list(dict.fromkeys(str(t.get("storage") or "").strip() for t in sorted_tasks if t.get("storage")))
    wp_dirs = list(dict.fromkeys(str(t.get("wp_path") or "").strip() for t in sorted_tasks if t.get("wp_path")))
    title = f"Muvyo 离线下载完成（{count} 项）" if count > 1 else "Muvyo 离线下载完成"

    fail_summary, all_same_fail = _summarize_failure_reasons(norm_failed)
    fail_by_name = {f["name"].lower(): f["reason"] for f in norm_failed}

    short_cells = [("数量", f"<b>{count} 项</b>")]
    if size_text:
        short_cells.append(("大小", f"<b>{_esc(size_text)}</b>"))
    if storages:
        short_cells.append(("存储", _esc(storages[0])))
    wide_rows = []
    if wp_dirs:
        if len(wp_dirs) == 1 and _visual_width(wp_dirs[0]) <= 14:
            short_cells.append(("目录", f"<code>{_esc(wp_dirs[0])}</code>"))
        else:
            wide_rows.append(("目录", _format_dirs_code_html(wp_dirs)))
    if fail_summary:
        wide_rows.append(("状态", f"<b>{_esc(fail_summary)}</b>"))
    elif notes:
        wide_rows.append(("联动", _esc("；".join(notes[:2]))))

    task_rows: List[Tuple[str, str]] = []
    plain_task_lines = []
    display_source = sorted_tasks if sorted_tasks else norm_failed
    for idx, t in enumerate(display_source, start=1):
        t_name = _short_task_label(str(t.get("name") or t.get("info_hash") or "-"))
        t_size = _format_size_human(int(t.get("size") or 0))
        t_reason = fail_by_name.get(t_name.lower()) or (str(t.get("reason") or "") if not sorted_tasks else "")
        badge_html = f"<code>{idx:02d}</code>"
        tail_parts: List[str] = []
        if t_size:
            tail_parts.append(t_size)
        # 所有失败原因相同时已在主表「状态」汇总，单行不再重复刷屏；不同原因时逐条注明
        if t_reason and not all_same_fail:
            tail_parts.append(t_reason)
        desc_html = _esc(t_name) + (f" · {_esc(' · '.join(tail_parts))}" if tail_parts else "")
        task_rows.append((badge_html, desc_html))
        plain_prefix = "❌ " if t_reason else "✅ "
        plain_task_lines.append(
            f"{plain_prefix}{t_name}" + (f" ({' · '.join(tail_parts)})" if tail_parts else "")
        )

    task_html, omitted = _render_task_table_html(
        task_rows,
        col1_header="#",
        col2_header="任务",
        title_label="任务明细",
        total_count=len(task_rows),
        max_rows=max_task_rows,
    )
    icon = "⚠️" if norm_failed else "📦"
    title_html = (
        f"<p><b>{icon} Muvyo 离线下载完成</b> · {count} 项</p>"
        if count > 1
        else f"<p><b>{icon} Muvyo 离线下载完成</b></p>"
    )
    html_blocks = [title_html, _render_meta_grid_html(short_cells, wide_rows)]
    if task_html:
        html_blocks.append(task_html)
    footer_parts = []
    if omitted > 0:
        footer_parts.append(f"其余 {omitted} 项已省略（共 {len(task_rows)} 项）")
    if norm_failed:
        footer_parts.append("可在 Muvyo 面板「离线与转存」指定 TMDB ID 批量重试")
    if footer_parts:
        html_blocks.append(f"<footer>{_esc(' · '.join(footer_parts))}</footer>")

    plain_lines = [f"数量：{count} 项"]
    if size_text:
        plain_lines.append(f"大小：{size_text}")
    if storages:
        plain_lines.append(f"存储：{storages[0]}")
    if wp_dirs:
        plain_lines.append(f"目录：{wp_dirs[0]}")
    if fail_summary:
        plain_lines.append(f"状态：{fail_summary}")
    elif notes:
        plain_lines.append(f"联动：{'；'.join(notes[:2])}")
    if plain_task_lines:
        shown_plain = plain_task_lines[:max_task_rows]
        if len(plain_task_lines) > max_task_rows:
            shown_plain.append(f"… 等共 {len(plain_task_lines)} 项")
        plain_lines.append("任务：\n" + "\n".join(shown_plain))
    return {
        "title": title,
        "text": "\n".join(plain_lines),
        "image": None,
        "telegram_rich_html": "\n".join(html_blocks),
    }


def format_offline_failed_notice(failed_tasks: List[Dict[str, Any]]) -> Dict[str, Any]:
    """组装简洁结构化的离线下载失败通知卡片（含通用纯文本与 Telegram Rich HTML）。"""
    valid_tasks = [t for t in (failed_tasks or []) if isinstance(t, dict)]
    sorted_tasks = sorted(
        valid_tasks,
        key=lambda t: _natural_sort_key(str(t.get("name") or t.get("info_hash") or "")),
    )
    count = len(sorted_tasks)
    title = f"Muvyo 离线下载失败（{count} 项）" if count > 1 else "Muvyo 离线下载失败"
    storages = list(dict.fromkeys(str(t.get("storage") or "").strip() for t in sorted_tasks if t.get("storage")))
    wp_dirs = list(dict.fromkeys(str(t.get("wp_path") or "").strip() for t in sorted_tasks if t.get("wp_path")))

    short_cells: List[Tuple[str, str]] = [("失败", f"<b>{count} 项</b>")]
    if storages:
        short_cells.append(("存储", _esc(storages[0])))
    wide_rows: List[Tuple[str, str]] = []
    if wp_dirs:
        if len(wp_dirs) == 1 and _visual_width(wp_dirs[0]) <= 14:
            short_cells.append(("目录", f"<code>{_esc(wp_dirs[0])}</code>"))
        else:
            wide_rows.append(("目录", _format_dirs_code_html(wp_dirs)))

    rows_html: List[Tuple[str, str]] = []
    plain_detail_lines: List[str] = []
    for t in sorted_tasks:
        name = _short_task_label(str(t.get("name") or t.get("info_hash") or "-"))
        reason = _clean_failure_reason(str(t.get("status_text") or "下载失败"), name)
        rows_html.append(("❌", f"{_esc(name)} · {_esc(reason)}"))
        plain_detail_lines.append(f"❌ {name}（{reason}）")

    task_html, omitted = _render_task_table_html(
        rows_html,
        col1_header="状态",
        col2_header="任务",
        title_label="失败明细",
        total_count=count,
        max_rows=12,
    )
    title_html = (
        f"<p><b>⚠️ Muvyo 离线下载失败</b> · {count} 项</p>"
        if count > 1
        else "<p><b>⚠️ Muvyo 离线下载失败</b></p>"
    )
    html_blocks = [title_html, _render_meta_grid_html(short_cells, wide_rows)]
    if task_html:
        html_blocks.append(task_html)
    if omitted > 0:
        html_blocks.append(f"<footer>其余 {omitted} 项已省略（共 {count} 项）</footer>")

    plain_lines = [f"失败：{count} 项"]
    if storages:
        plain_lines.append(f"存储：{storages[0]}")
    if wp_dirs:
        plain_lines.append(f"目录：{wp_dirs[0]}")
    if plain_detail_lines:
        shown_plain = plain_detail_lines[:12]
        if len(plain_detail_lines) > 12:
            shown_plain.append(f"… 等共 {count} 项")
        plain_lines.append("明细：\n" + "\n".join(shown_plain))
    return {
        "title": title,
        "text": "\n".join(plain_lines),
        "image": None,
        "telegram_rich_html": "\n".join(html_blocks),
    }
