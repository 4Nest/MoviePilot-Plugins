"""MediaVault (Muvyo) OpenAPI 客户端封装。"""
from __future__ import annotations

from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote, urlencode

from app.utils.http import RequestUtils


class MediaVaultError(RuntimeError):
    """MediaVault 接口调用异常。"""


class MediaVaultClient:
    """基于 MoviePilot RequestUtils 的 MediaVault HTTP 客户端。"""

    def __init__(self, base_url: str, api_key: str, timeout: int = 20) -> None:
        """初始化客户端连接参数。"""
        self.base_url = str(base_url or "").strip().rstrip("/")
        self.api_key = str(api_key or "").strip()
        self.timeout = max(3, int(timeout or 20))

    def is_configured(self) -> bool:
        """检查是否已配置服务地址与 API Key。"""
        return bool(self.base_url and self.api_key)

    def _headers(self) -> Dict[str, str]:
        """构造包含 API Key 的请求头。"""
        return {
            "X-API-Key": self.api_key,
            "Accept": "application/json",
            "Content-Type": "application/json",
        }

    def _build_url(self, path: str, params: Optional[Dict[str, Any]] = None) -> str:
        """拼接完整的 /api/v1 接口 URL。"""
        clean_path = path if path.startswith("/") else f"/{path}"
        if not clean_path.startswith("/api/v1/"):
            clean_path = f"/api/v1{clean_path}"
        url = f"{self.base_url}{clean_path}"
        if params:
            filtered = {k: v for k, v in params.items() if v is not None and v != ""}
            if filtered:
                url = f"{url}?{urlencode(filtered)}"
        return url

    def request(
        self,
        method: str,
        path: str,
        params: Optional[Dict[str, Any]] = None,
        payload: Optional[Dict[str, Any]] = None,
        timeout: Optional[int] = None,
    ) -> Any:
        """发送请求并解包 MediaVault 标准响应体。"""
        if not self.is_configured():
            raise MediaVaultError("请先配置 MediaVault 服务地址与 API Key")
        url = self._build_url(path, params=params)
        req = RequestUtils(
            headers=self._headers(),
            timeout=timeout or self.timeout,
        )
        method_upper = method.upper()
        if method_upper == "GET":
            res = req.get_res(url)
        elif method_upper == "POST":
            res = req.post_res(url, json=payload if payload is not None else {})
        elif method_upper == "PUT":
            res = req.put_res(url, json=payload if payload is not None else {})
        elif method_upper == "DELETE":
            res = req.delete_res(url)
        else:
            raise MediaVaultError(f"不支持的 HTTP 方法: {method}")

        if res is None:
            raise MediaVaultError(f"无法连接 MediaVault（{url}），请检查地址与网络连通性")

        try:
            body = res.json()
        except Exception as err:
            text = (res.text or "").strip()[:200]
            raise MediaVaultError(
                f"MediaVault 返回非 JSON 响应（HTTP {res.status_code}）: {text}"
            ) from err

        if res.status_code >= 400:
            msg = ""
            if isinstance(body, dict):
                msg = str(body.get("message") or body.get("detail") or "").strip()
            raise MediaVaultError(msg or f"MediaVault 请求失败（HTTP {res.status_code}）")

        if isinstance(body, dict) and body.get("success") is False:
            raise MediaVaultError(str(body.get("message") or "MediaVault 操作失败"))

        if isinstance(body, dict) and "data" in body:
            return body["data"]
        return body

    # ── 系统与状态 ─────────────────────────────────────────────────────────────

    def health(self) -> Dict[str, Any]:
        """获取 MediaVault 健康状态与版本号。"""
        return self.request("GET", "/system/health") or {}

    def system_info(self) -> Dict[str, Any]:
        """获取 MediaVault 系统运行信息。"""
        return self.request("GET", "/system/info") or {}

    def dashboard_resources(self) -> Dict[str, Any]:
        """获取 MediaVault 资源占用统计。"""
        return self.request("GET", "/dashboard/resources") or {}

    def cloud_drives(self) -> Dict[str, Any]:
        """获取已配置的云盘实例列表。"""
        return self.request("GET", "/cloud-drive/instances") or {}

    # ── 115 上传监控与失败重试 ────────────────────────────────────────────────

    def today_upload(self) -> Dict[str, Any]:
        """获取今日 115 上传统计。"""
        return self.request("GET", "/monitor/events/today-upload") or {}

    def monitor_status(self) -> Dict[str, Any]:
        """获取目录监控实时运行状态。"""
        return self.request("GET", "/monitor/status") or {}

    def monitor_config(self) -> Dict[str, Any]:
        """获取目录监控规则配置（用于自动发现常用云盘/STRM 路径对）。"""
        return self.request("GET", "/monitor/config") or {}

    def monitor_queue(self, limit: int = 100) -> Dict[str, Any]:
        """查询目录监控实时排队队列。"""
        return self.request("GET", "/monitor/queue", params={"limit": limit}) or {}

    def monitor_skip_delay(self, file_path: str) -> Any:
        """跳过指定排队文件的等待延迟，立即触发上传处理。"""
        return self.request("POST", "/monitor/skip-delay", payload={"file_path": file_path})

    def monitor_cancel_queue_item(self, item_id: Any, source: str = "") -> Any:
        """取消单条监控排队任务。"""
        payload: Dict[str, Any] = {"id": item_id}
        if source:
            payload["source"] = source
        return self.request("POST", "/monitor/queue/cancel", payload=payload)

    def monitor_clear_queue(self) -> Any:
        """清空目录监控待处理队列。"""
        return self.request("POST", "/monitor/queue/clear")

    def cloud_guard_overview(self) -> Dict[str, Any]:
        """获取 CloudGuard 115 风控护盾与云盘健康总览。"""
        return self.request("GET", "/cloud-guard/overview") or {}

    def cloud_guard_events(self, limit: int = 30) -> Any:
        """获取 CloudGuard 最近风控/限流事件。"""
        return self.request("GET", "/cloud-guard/events", params={"limit": limit})

    def cloud_guard_resume(self, slug: str) -> Any:
        """手动解除指定云盘实例的 CloudGuard 熔断状态。"""
        clean_slug = quote(str(slug or "").strip(), safe="")
        return self.request("POST", f"/cloud-guard/breaker/{clean_slug}/resume", payload={})

    # ── 115 / 云盘离线下载 ───────────────────────────────────────────────────

    def offline_routes(self) -> Dict[str, Any]:
        """获取各云盘实例的离线下载通道（原生 115 / BT 桥接）与默认路径。"""
        return self.request("GET", "/files/115/offline/routes") or {}

    def offline_quota(self, storage: str = "115-default") -> Dict[str, Any]:
        """获取指定 115 实例的离线下载配额信息。"""
        return self.request("GET", "/files/115/offline/quota", params={"storage": storage}) or {}

    def offline_tasks(
        self,
        storage: str = "115-default",
        page: int = 1,
    ) -> Dict[str, Any]:
        """分页查询离线下载任务列表。"""
        params: Dict[str, Any] = {"page": max(1, int(page or 1))}
        if storage:
            params["storage"] = storage
        return self.request("GET", "/files/115/offline/tasks", params=params) or {}

    def offline_add(
        self,
        urls: str,
        wp_path: str = "",
        storage: str = "115-default",
        delete_after_upload: Optional[bool] = None,
    ) -> Any:
        """添加磁力/电驴/HTTP/FTP 离线下载任务。"""
        payload: Dict[str, Any] = {"urls": urls}
        if wp_path:
            payload["wp_path"] = wp_path
        if storage:
            payload["storage"] = storage
        if delete_after_upload is not None:
            payload["delete_after_upload"] = bool(delete_after_upload)
        return self.request("POST", "/files/115/offline/add", payload=payload, timeout=45)

    def offline_delete(
        self,
        info_hash: str,
        del_source_file: Optional[bool] = None,
        storage: str = "115-default",
    ) -> Any:
        """删除指定离线下载任务（可选同时删除云盘/本地源文件）。"""
        payload: Dict[str, Any] = {"info_hash": info_hash}
        if del_source_file is not None:
            payload["del_source_file"] = bool(del_source_file)
        if storage:
            payload["storage"] = storage
        return self.request("POST", "/files/115/offline/delete", payload=payload, timeout=30)

    def offline_clear(
        self,
        flag: int = 0,
        storage: str = "115-default",
    ) -> Any:
        """按清理策略 flag 批量清空离线任务。"""
        payload: Dict[str, Any] = {"flag": int(flag)}
        if storage:
            payload["storage"] = storage
        return self.request("POST", "/files/115/offline/clear", payload=payload, timeout=30)

    def bt_downloader_status(self) -> Dict[str, Any]:
        """获取 MediaVault BT 下载器桥接状态。"""
        return self.request("GET", "/bt-downloader/status") or {}

    # ── Webhook 删片二次确认 ─────────────────────────────────────────────────

    def webhook_delete_confirms(self) -> Dict[str, Any]:
        """获取 Emby Webhook 待确认删片列表。"""
        return self.request("GET", "/webhook/delete-confirms") or {}

    def webhook_delete_confirm(self, token: str, file_id: str = "") -> Any:
        """确认执行 Emby Webhook 删片任务。"""
        payload: Dict[str, Any] = {"token": token}
        if file_id:
            payload["file_id"] = file_id
        return self.request("POST", "/webhook/delete-confirms/confirm", payload=payload, timeout=30)

    def webhook_delete_reject(self, token: str) -> Any:
        """拒绝并取消 Emby Webhook 删片任务。"""
        return self.request("POST", "/webhook/delete-confirms/reject", payload={"token": token})

    def browse_cloud(
        self,
        path: str = "/",
        storage: str = "115-default",
        limit: int = 200,
    ) -> Dict[str, Any]:
        """浏览 MediaVault 已接入的云盘目录。"""
        return (
            self.request(
                "GET",
                "/files/cloud/browse",
                params={"storage": storage, "path": path or "/", "limit": limit},
            )
            or {}
        )

    def create_folder_115(
        self,
        parent_id: str,
        name: str,
        storage: str = "115-default",
    ) -> Dict[str, Any]:
        """在指定 115 父目录 CID 下创建子文件夹。"""
        res = self.request(
            "POST",
            "/files/115/folder",
            payload={
                "parent_id": str(parent_id or "0"),
                "name": str(name or "").strip(),
                "storage": storage,
            },
            timeout=30,
        )
        return res if isinstance(res, dict) else {}

    def move_115(
        self,
        file_ids: List[str],
        target_cid: str,
        storage: str = "115-default",
    ) -> Any:
        """将 115 文件/文件夹云端秒移至目标目录 CID。"""
        clean_ids = [str(fid).strip() for fid in (file_ids or []) if str(fid).strip()]
        if not clean_ids:
            return {"moved": 0}
        return self.request(
            "POST",
            "/files/115/move",
            payload={
                "file_ids": clean_ids,
                "target_cid": str(target_cid),
                "storage": storage,
            },
            timeout=45,
        )

    def copy_115(
        self,
        file_ids: List[str],
        target_cid: str,
        storage: str = "115-default",
    ) -> Any:
        """将 115 文件/文件夹云端复制到目标目录 CID。"""
        clean_ids = [str(fid).strip() for fid in (file_ids or []) if str(fid).strip()]
        if not clean_ids:
            return {"copied": 0}
        return self.request(
            "POST",
            "/files/115/copy",
            payload={
                "file_ids": clean_ids,
                "target_cid": str(target_cid),
                "storage": storage,
            },
            timeout=45,
        )

    def rename_115(
        self,
        file_id: str,
        new_name: str,
        storage: str = "115-default",
    ) -> Any:
        """在 115 云端重命名指定文件或文件夹。"""
        return self.request(
            "POST",
            "/files/115/rename",
            payload={
                "file_id": str(file_id).strip(),
                "new_name": str(new_name).strip(),
                "storage": storage,
            },
            timeout=30,
        )

    def delete_115(
        self,
        file_ids: List[str],
        storage: str = "115-default",
        delete_strm: bool = False,
    ) -> Any:
        """在 115 云端删除指定文件或空目录（默认不联动删 STRM）。"""
        clean_ids = [str(fid).strip() for fid in (file_ids or []) if str(fid).strip()]
        if not clean_ids:
            return {"deleted": 0}
        return self.request(
            "POST",
            "/files/115/delete",
            payload={
                "file_ids": clean_ids,
                "storage": storage,
                "delete_strm": bool(delete_strm),
                "items": [],
            },
            timeout=30,
        )

    def ensure_cloud_dir(
        self,
        path: str,
        storage: str = "115-default",
        cid_cache: Optional[Dict[str, str]] = None,
    ) -> str:
        """逐级确保 115 目标目录存在并返回最终目录 CID（支持本地缓存减少重复查询）。"""
        raw = str(path or "").strip().replace("\\", "/")
        while "//" in raw:
            raw = raw.replace("//", "/")
        if not raw or raw == "/":
            return "0"
        norm = raw.rstrip("/")
        if not norm.startswith("/"):
            norm = f"/{norm}"

        cache = cid_cache if cid_cache is not None else {}
        if norm in cache:
            return cache[norm]

        try:
            browsed = self.browse_cloud(path=norm, storage=storage, limit=1)
            cid = str((browsed.get("cid") if isinstance(browsed, dict) else "") or "").strip()
            if cid:
                cache[norm] = cid
                return cid
        except Exception:
            pass

        segments = [seg for seg in norm.split("/") if seg]
        cur_cid = "0"
        cur_path = ""
        for seg in segments:
            next_path = f"{cur_path}/{seg}"
            if next_path in cache:
                cur_cid = cache[next_path]
                cur_path = next_path
                continue
            found_cid = ""
            try:
                browsed = self.browse_cloud(path=next_path, storage=storage, limit=1)
                found_cid = str((browsed.get("cid") if isinstance(browsed, dict) else "") or "").strip()
            except Exception:
                found_cid = ""
            if not found_cid:
                created = self.create_folder_115(parent_id=cur_cid, name=seg, storage=storage)
                found_cid = str(
                    (created.get("cid") if isinstance(created, dict) else "")
                    or (created.get("file_id") if isinstance(created, dict) else "")
                    or ""
                ).strip()
            if not found_cid:
                browsed_after = self.browse_cloud(path=next_path, storage=storage, limit=1)
                found_cid = str(
                    (browsed_after.get("cid") if isinstance(browsed_after, dict) else "") or ""
                ).strip()
            if not found_cid:
                raise MediaVaultError(f"无法在 {storage} 创建或定位目录：{next_path}")
            cache[next_path] = found_cid
            cur_cid = found_cid
            cur_path = next_path
        return cur_cid

    def monitor_events(
        self,
        status: Optional[str] = None,
        page: int = 1,
        page_size: int = 50,
    ) -> Dict[str, Any]:
        """分页查询目录监控事件列表。"""
        return (
            self.request(
                "GET",
                "/monitor/events",
                params={"status": status, "page": page, "page_size": page_size},
            )
            or {}
        )

    def retry_monitor_event(self, event_id: int, force: bool = False) -> Any:
        """重试单条监控上传事件。"""
        params = {"force": "true"} if force else None
        return self.request("POST", f"/monitor/events/{int(event_id)}/retry", params=params)

    def batch_retry_monitor_events(
        self,
        event_ids: List[int],
        force: bool = False,
    ) -> Any:
        """批量重试监控上传事件。"""
        payload: Dict[str, Any] = {"event_ids": [int(i) for i in event_ids]}
        if force:
            payload["force"] = True
        return self.request("POST", "/monitor/events/batch-retry", payload=payload)

    def upload_records(
        self,
        status: Optional[str] = None,
        page: int = 1,
        page_size: int = 50,
    ) -> Dict[str, Any]:
        """查询 115 上传记录。"""
        return (
            self.request(
                "GET",
                "/files/115/upload/records",
                params={"status": status, "page": page, "page_size": page_size},
            )
            or {}
        )

    def browse_local(self, path: str) -> List[Dict[str, Any]]:
        """浏览 MediaVault 容器内指定本地目录。"""
        data = self.request("GET", "/files/local/browse", params={"path": path})
        return data if isinstance(data, list) else []

    def delete_local(self, file_paths: List[str]) -> Dict[str, Any]:
        """删除 MediaVault 容器内指定本地文件列表。"""
        if not file_paths:
            return {"deleted": 0, "failed": 0}
        res = self.request("POST", "/files/local/delete", payload={"file_ids": file_paths})
        return res if isinstance(res, dict) else {"deleted": len(file_paths), "failed": 0}

    def clear_offline115_attempts(
        self,
        attempts_dir: str = "/opt/config/offline115-attempts",
    ) -> Dict[str, Any]:
        """清理 MediaVault offline115-attempts 目录下的 JSON 锁文件（保留子目录）。"""
        target_dir = str(attempts_dir or "/opt/config/offline115-attempts").strip() or "/opt/config/offline115-attempts"
        entries = self.browse_local(target_dir)
        json_paths = [
            str(item.get("path"))
            for item in entries
            if isinstance(item, dict)
            and not item.get("is_dir")
            and str(item.get("name") or "").lower().endswith(".json")
            and item.get("path")
        ]
        if not json_paths:
            return {"dir": target_dir, "found": 0, "deleted": 0, "files": []}
        res = self.delete_local(json_paths)
        return {
            "dir": target_dir,
            "found": len(json_paths),
            "deleted": int(res.get("deleted", len(json_paths))),
            "failed": int(res.get("failed", 0)),
            "files": [p.rsplit("/", 1)[-1] for p in json_paths],
        }

    # ── STRM 与刮削 ───────────────────────────────────────────────────────────

    def strm_stats(self) -> Dict[str, Any]:
        """获取 STRM 索引统计信息。"""
        return self.request("GET", "/strm/records/stats") or {}

    def strm_records(
        self,
        keyword: str = "",
        page: int = 1,
        page_size: int = 20,
        storage: str = "",
    ) -> Dict[str, Any]:
        """分页检索 MediaVault STRM 索引记录。"""
        params: Dict[str, Any] = {"page": page, "page_size": page_size}
        if keyword:
            params["keyword"] = keyword
        if storage:
            params["storage"] = storage
        return self.request("GET", "/strm/records", params=params, timeout=8) or {}

    def strm_audit_scan(self, payload: Optional[Dict[str, Any]] = None) -> Any:
        """触发 STRM 健康审计扫描。"""
        return self.request("POST", "/strm-audit/scan", payload=payload or {}, timeout=30)

    def strm_audit_issues(self, unresolved_only: bool = True) -> Dict[str, Any]:
        """查询 STRM 审计发现的异常问题列表。"""
        params = {"unresolved_only": "true"} if unresolved_only else None
        return self.request("GET", "/strm-audit/issues", params=params) or {}

    def strm_audit_resolve(self, issue_id: str) -> Any:
        """将单条 STRM 审计问题标记为已解决。"""
        return self.request("POST", f"/strm-audit/issues/{issue_id}/resolve", payload={})

    def strm_play_health(self, days: int = 7) -> Dict[str, Any]:
        """获取近期 STRM 播放健康异常列表与汇总。"""
        return self.request("GET", "/strm-play-health", params={"days": days}) or {}

    def strm_play_health_regenerate(self, keys: List[str]) -> Any:
        """重建指定播放异常条目对应的 STRM 文件。"""
        return self.request("POST", "/strm-play-health/regenerate", payload={"keys": keys}, timeout=30)

    def strm_play_health_set_state(self, keys: List[str], action: str = "handle") -> Any:
        """标记播放异常条目的处理状态（handle / ignore / reopen）。"""
        return self.request(
            "POST",
            "/strm-play-health/state",
            payload={"keys": keys, "action": action},
        )

    def strm_generate_status(self) -> Dict[str, Any]:
        """获取 STRM 生成任务当前状态。"""
        return self.request("GET", "/strm/generate/status") or {}

    def strm_generate(
        self,
        source_dir: str,
        target_dir: str,
        cloud: str = "115-default",
        overwrite: bool = False,
        template: Optional[str] = None,
    ) -> Any:
        """触发指定网盘目录的增量 STRM 生成（适配 MediaVault 4.2.x cloud=True + storage 契约）。"""
        storage_slug = str(cloud or "115-default").strip() or "115-default"
        payload: Dict[str, Any] = {
            "source_dir": source_dir,
            "target_dir": target_dir,
            "cloud": True,
            "storage": storage_slug,
            "overwrite": bool(overwrite),
        }
        if template:
            payload["template"] = template
        return self.request("POST", "/strm/generate", payload=payload, timeout=30)

    def scrape_directory(self, target_dir: str, overwrite: bool = False) -> Any:
        """触发指定 STRM 目录刮削。"""
        return self.request(
            "POST",
            "/scrape/directory",
            payload={"directory": target_dir, "strm_dir": target_dir, "overwrite": bool(overwrite)},
            timeout=30,
        )

    # ── STRM 清理与孤立索引 ───────────────────────────────────────────────────

    def strm_cleanup_scan(
        self,
        strm_dir: str = "",
        cloud_dir: str = "",
        storage: str = "115-default",
    ) -> Any:
        """触发失效 STRM 清理扫描。"""
        payload: Dict[str, Any] = {"storage": storage}
        if strm_dir:
            payload["strm_dir"] = strm_dir
        if cloud_dir:
            payload["cloud_dir"] = cloud_dir
        return self.request("POST", "/strm/records/cleanup/scan", payload=payload, timeout=30)

    def strm_cleanup_scan_status(self) -> Dict[str, Any]:
        """查询 STRM 清理扫描进度与结果。"""
        return self.request("GET", "/strm/records/cleanup/scan/status") or {}

    def strm_cleanup_execute(self, items: List[Dict[str, Any]]) -> Any:
        """执行失效 STRM 清理。"""
        return self.request("POST", "/strm/records/cleanup/execute", payload={"items": items})

    def orphan_index_scan(self, storage: str = "115-default", path: str = "") -> Any:
        """触发网盘孤立索引扫描。"""
        payload: Dict[str, Any] = {"storage": storage}
        if path:
            payload["path"] = path
        return self.request("POST", "/orphan-index/scan", payload=payload, timeout=30)

    def orphan_index_status(self, storage: str = "115-default") -> Dict[str, Any]:
        """查询网盘孤立索引扫描状态。"""
        return self.request("GET", "/orphan-index/status", params={"storage": storage}) or {}

    # ── 115 分享链转存 ────────────────────────────────────────────────────────

    def share_drives(self) -> Dict[str, Any]:
        """获取支持分享链转存的网盘列表。"""
        return self.request("GET", "/share-transfer/drives") or {}

    def share_parse(self, share_url: str) -> Dict[str, Any]:
        """解析 115 分享链接信息。"""
        return self.request("POST", "/share-transfer/parse", payload={"share_url": share_url}) or {}

    def share_browse(
        self,
        share_code: str,
        receive_code: str = "",
        cid: str = "",
        storage: str = "115-default",
        offset: int = 0,
        limit: int = 500,
    ) -> Dict[str, Any]:
        """浏览 115 分享链接内的文件目录。"""
        payload: Dict[str, Any] = {
            "share_code": share_code,
            "receive_code": receive_code,
            "cid": cid,
            "offset": offset,
            "limit": limit,
            "storage": storage,
        }
        return self.request("POST", "/share-transfer/browse", payload=payload, timeout=30) or {}

    def share_receive(
        self,
        share_url: str = "",
        target_path: str = "",
        storage: str = "115-default",
        receive_code: str = "",
        share_code: str = "",
        file_ids: Optional[List[str]] = None,
    ) -> Any:
        """执行 115 分享链接转存到指定目录（支持整链或指定 file_ids）。"""
        payload: Dict[str, Any] = {"storage": storage}
        if share_url:
            payload["share_url"] = share_url
        if share_code:
            payload["share_code"] = share_code
        if target_path:
            payload["target_path"] = target_path
        if receive_code:
            payload["receive_code"] = receive_code
        if file_ids:
            payload["file_ids"] = [str(fid) for fid in file_ids if fid]
        return self.request("POST", "/share-transfer/receive", payload=payload, timeout=45)

    def share_records(self, page: int = 1, page_size: int = 20) -> Dict[str, Any]:
        """查询最近 115 分享转存记录。"""
        return (
            self.request(
                "GET",
                "/share-transfer/records",
                params={"page": page, "page_size": page_size},
            )
            or {}
        )

    def share_delete_record(self, record_id: Any) -> Any:
        """删除单条 115 分享转存历史记录。"""
        return self.request("DELETE", f"/share-transfer/records/{record_id}")

    def test_connection(self) -> Tuple[bool, str, Dict[str, Any]]:
        """测试 MediaVault 连通性与 API Key 有效性。"""
        try:
            health_data = self.health()
            version = health_data.get("version") or "unknown"
            return True, f"连接成功（MediaVault {version}）", health_data
        except Exception as err:
            return False, str(err), {}
