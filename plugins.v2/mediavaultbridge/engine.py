"""MediaVault 联动纯逻辑引擎：路径映射、失败上传重试评估与分享链提取。"""
from __future__ import annotations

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
    """MoviePilot 路径到 MediaVault 云盘/STRM 目录的映射规则。"""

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
    """按最长前缀将 MoviePilot 目标路径映射为 MediaVault 云盘路径与 STRM 路径。"""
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
    将 MoviePilot 整理目标文件路径换算为 MediaVault 对应的 .strm 路径与 115 云盘路径。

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
    """从 MediaVault /monitor/config 启用的监控规则中提取标准路径映射规则。"""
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


def select_monitor_sync_rule_indices(
    paths: List[str],
    monitor_config: Dict[str, Any],
    skip_realtime: bool = True,
) -> Dict[str, Any]:
    """
    按入库路径匹配 MediaVault 启用的监控规则索引，跳过实时监控规则以避免与写入稳定期竞态重复整理。

    返回:
        - rule_indices: 需要触发单规则同步的规则下标列表（去重保序）
        - skipped_realtime: 因命中实时监控（realtime*）而安全跳过的规则详情列表
        - unmatched_paths: 未命中任何启用监控规则的路径列表
    """
    raw_rules = monitor_config.get("rules") if isinstance(monitor_config, dict) else None
    if not isinstance(raw_rules, list) or not raw_rules:
        valid_paths = [
            normalize_posix_path(p)
            for p in paths
            if p and str(p).strip() and str(p).strip() != "(unknown)"
        ]
        return {
            "rule_indices": [],
            "skipped_realtime": [],
            "unmatched_paths": valid_paths,
        }

    indexed_rules: List[Tuple[int, str, str]] = []
    for idx, item in enumerate(raw_rules):
        if not isinstance(item, dict) or not item.get("enabled"):
            continue
        src = normalize_posix_path(item.get("source_dir") or "")
        if not src:
            continue
        watch_mode = str(item.get("watch_mode") or "").strip().lower()
        indexed_rules.append((idx, src, watch_mode))

    # 最长前缀优先匹配
    indexed_rules.sort(key=lambda r: len(r[1]), reverse=True)

    rule_indices: List[int] = []
    seen_sync_idx = set()
    skipped_realtime: List[Dict[str, Any]] = []
    seen_skipped_idx = set()
    unmatched_paths: List[str] = []

    for raw_path in paths:
        if not raw_path or str(raw_path).strip() == "(unknown)":
            continue
        norm = normalize_posix_path(raw_path)
        if not norm:
            continue
        matched: Optional[Tuple[int, str, str]] = None
        for entry in indexed_rules:
            prefix = entry[1]
            if norm == prefix or norm.startswith(f"{prefix}/"):
                matched = entry
                break
        if matched is None:
            unmatched_paths.append(norm)
            continue

        rule_idx, src_dir, watch_mode = matched
        if skip_realtime and watch_mode.startswith("realtime"):
            if rule_idx not in seen_skipped_idx:
                seen_skipped_idx.add(rule_idx)
                skipped_realtime.append(
                    {
                        "rule_idx": rule_idx,
                        "source_dir": src_dir,
                        "watch_mode": watch_mode,
                    }
                )
            continue

        if rule_idx not in seen_sync_idx:
            seen_sync_idx.add(rule_idx)
            rule_indices.append(rule_idx)

    return {
        "rule_indices": rule_indices,
        "skipped_realtime": skipped_realtime,
        "unmatched_paths": unmatched_paths,
    }


def extract_cloud_guard_risk(guard_overview: Dict[str, Any]) -> Dict[str, Any]:
    """解析 MediaVault CloudGuard 总览，判定是否存在风控/限流熔断风险。"""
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


def classify_failed_event(
    event: Dict[str, Any],
    skip_regex: str = DEFAULT_SKIP_RETRY_KEYWORDS,
    clear_attempts_before_retry: bool = True,
) -> Tuple[str, str]:
    """判定失败上传事件为常规可重试、需清锁后重传或需人工核对。"""
    msg = str(
        event.get("error")
        or event.get("message")
        or event.get("error_message")
        or ""
    ).strip()
    if re.search(DEFAULT_MISSING_SOURCE_KEYWORDS, msg, re.IGNORECASE):
        return "manual_confirm", "本地源文件已不存在（可能已被移走或删除），跳过自动重试"
    if re.search(DEFAULT_LOCK_RETRY_KEYWORDS, msg, re.IGNORECASE):
        if clear_attempts_before_retry:
            return "clear_lock_retry", "命中 115 上传尝试锁提示，清理 offline115-attempts/*.json 后强制重传"
        return "manual_confirm", "命中防重复保护提示，建议核对云盘或清理 attempts 锁后再重传"
    if skip_regex:
        try:
            if re.search(skip_regex, msg, re.IGNORECASE):
                return "manual_confirm", "命中风控/配额保护关键词，建议人工核对后再决定是否强制重试"
        except re.error:
            pass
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
