"""Emby 零扫库无损 STRM 迁移器：原地覆写保 inode + 纳秒级锁 mtime + 快照回滚。"""
from __future__ import annotations

import json
import os
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import parse_qs, quote, unquote, urlsplit


def parse_existing_strm_url(raw_content: str) -> Tuple[str, str]:
    """
    从现有 .strm 内容中解析 (cloud_path, pickcode)。

    兼容 MediaVault (`.../redirect?path=...&pickcode=...`)、P115StrmMaster (`?pickcode=...`)
    及自定义 URL 查询参数格式。
    """
    text = (raw_content or "").strip()
    if not text:
        return "", ""
    first_line = text.splitlines()[0].strip()
    parsed = urlsplit(first_line)
    query = parse_qs(parsed.query, keep_blank_values=False)

    pickcode = ""
    for key in ("pickcode", "pick_code", "pc", "code"):
        vals = query.get(key)
        if vals and vals[0].strip():
            pickcode = vals[0].strip()
            break

    cloud_path = ""
    for key in ("path", "file_path", "filepath"):
        vals = query.get(key)
        if vals and vals[0].strip():
            cloud_path = unquote(vals[0].strip())
            break
    if not cloud_path and parsed.path and not parsed.path.rstrip("/").endswith("/redirect"):
        cloud_path = unquote(parsed.path)

    return cloud_path, pickcode


def render_strm_url(
    *,
    template: str,
    base_url: str,
    pickcode: str,
    cloud_path: str,
    token: str = "",
    encode_path: bool = False,
) -> str:
    """
    按自定义模板渲染目标 302 STRM 地址。

    :param template: URL 模板，支持 {base_url}、{pickcode}、{path}、{token}、{file_name}，
                     兼容 MediaVault 别名 {cloud_file}、{pick_code}
    :param base_url: MoviePilot 或自定义反代基础地址
    :param pickcode: 115 文件 pickcode
    :param cloud_path: 115 网盘路径
    :param token: 可选 302 访问令牌
    :param encode_path: 是否对 path 做 URL 编码
    :return: 渲染后的完整 URL
    """
    clean_base = str(base_url or "http://127.0.0.1:3001").strip().rstrip("/")
    path_val = quote(cloud_path, safe="/") if encode_path else cloud_path
    raw_name = cloud_path.rsplit("/", 1)[-1] if cloud_path else ""
    name_val = quote(raw_name, safe="") if encode_path else raw_name
    url = template.format(
        base_url=clean_base,
        pickcode=pickcode,
        pick_code=pickcode,
        path=path_val,
        cloud_file=path_val,
        file_name=name_val,
        token=quote(token, safe="") if token else "",
    )
    if token and "{token}" not in template:
        sep = "&" if "?" in url else "?"
        url = f"{url}{sep}token={quote(token, safe='')}"
    return url


def _overwrite_in_place_preserve_times(file_path: Path, new_content: str) -> Tuple[int, int]:
    """
    原地截断覆写文件并纳秒级恢复原 atime/mtime，确保 inode 与父目录 mtime 不变。

    :param file_path: 目标 .strm 文件路径
    :param new_content: 新的文本内容
    :return: (原始 st_atime_ns, 原始 st_mtime_ns)
    """
    st = os.stat(file_path)
    atime_ns = st.st_atime_ns
    mtime_ns = st.st_mtime_ns
    encoded = new_content.encode("utf-8")
    with open(file_path, "r+b") as fp:
        fp.seek(0)
        fp.write(encoded)
        fp.truncate()
        fp.flush()
    os.utime(file_path, ns=(atime_ns, mtime_ns))
    return atime_ns, mtime_ns


class StrmMigrator:
    """面向 Emby 零扫库的 .strm 批量无损迁移与快照回滚器。"""

    def __init__(self, snapshot_dir: Path) -> None:
        """初始化快照保存目录。"""
        self.snapshot_dir = Path(snapshot_dir)
        self.snapshot_dir.mkdir(parents=True, exist_ok=True)

    def scan_and_migrate(
        self,
        *,
        strm_root: str,
        target_template: str,
        base_url: str,
        token: str = "",
        encode_path: bool = False,
        only_match_prefix: str = "",
        dry_run: bool = True,
        preview_limit: int = 20,
    ) -> Dict[str, Any]:
        """
        扫描指定 STRM 目录，支持 Dry-Run 预览或执行原地无损迁移（自动生成快照）。

        :param strm_root: 本地 STRM 根目录（如 /Volumes/Media/strm）
        :param target_template: 目标 302 URL 模板
        :param base_url: 目标 302 基础地址
        :param token: 可选 302 访问令牌
        :param encode_path: 是否对 path 进行 URL 编码
        :param only_match_prefix: 仅迁移原内容以该前缀开头的文件（留空表示全部）
        :param dry_run: True 时只统计预览不写入磁盘
        :param preview_limit: 预览返回样本条数上限
        :return: 迁移统计、预览样本、快照路径及索引导入条目
        """
        root = Path(strm_root)
        if not root.exists() or not root.is_dir():
            return {
                "success": False,
                "message": f"STRM 目录不存在：{strm_root}",
                "total": 0,
                "matched": 0,
                "migrated": 0,
                "skipped": 0,
                "unparsed": 0,
                "preview": [],
                "index_rows": [],
            }

        total = 0
        matched = 0
        migrated = 0
        skipped = 0
        unparsed = 0
        already_target = 0
        preview: List[Dict[str, str]] = []
        snapshot_entries: List[Dict[str, Any]] = []
        index_rows: List[Dict[str, Any]] = []
        errors: List[str] = []

        prefix_filter = str(only_match_prefix or "").strip()

        for dirpath, _dirnames, filenames in os.walk(root):
            for fname in filenames:
                if not fname.lower().endswith(".strm"):
                    continue
                total += 1
                fpath = Path(dirpath) / fname
                try:
                    raw = fpath.read_text(encoding="utf-8", errors="replace").strip()
                except OSError as err:
                    errors.append(f"{fpath}: {err}")
                    continue

                if prefix_filter and not raw.startswith(prefix_filter):
                    skipped += 1
                    continue

                cloud_path, pickcode = parse_existing_strm_url(raw)
                if not pickcode and not cloud_path:
                    unparsed += 1
                    continue

                new_url = render_strm_url(
                    template=target_template,
                    base_url=base_url,
                    pickcode=pickcode,
                    cloud_path=cloud_path,
                    token=token,
                    encode_path=encode_path,
                )
                index_rows.append(
                    {
                        "pickcode": pickcode,
                        "cloud_path": cloud_path,
                        "strm_path": str(fpath),
                        "source": "migrate",
                    }
                )
                if raw == new_url:
                    already_target += 1
                    continue

                matched += 1
                if len(preview) < preview_limit:
                    preview.append(
                        {
                            "strm_path": str(fpath),
                            "cloud_path": cloud_path,
                            "pickcode": pickcode,
                            "old_url": raw,
                            "new_url": new_url,
                        }
                    )

                if not dry_run:
                    try:
                        atime_ns, mtime_ns = _overwrite_in_place_preserve_times(fpath, new_url)
                        snapshot_entries.append(
                            {
                                "path": str(fpath),
                                "old_content": raw,
                                "atime_ns": atime_ns,
                                "mtime_ns": mtime_ns,
                            }
                        )
                        migrated += 1
                    except OSError as err:
                        errors.append(f"{fpath}: {err}")

        snapshot_file = ""
        if not dry_run and snapshot_entries:
            ts = datetime.now().strftime("%Y%m%d_%H%M%S")
            snap_path = self.snapshot_dir / f"strm_migrate_{ts}.json"
            snap_path.write_text(
                json.dumps(
                    {
                        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                        "strm_root": str(root),
                        "count": len(snapshot_entries),
                        "entries": snapshot_entries,
                    },
                    ensure_ascii=False,
                ),
                encoding="utf-8",
            )
            snapshot_file = str(snap_path)

        return {
            "success": True,
            "dry_run": dry_run,
            "strm_root": str(root),
            "total": total,
            "matched": matched,
            "migrated": migrated,
            "already_target": already_target,
            "skipped": skipped,
            "unparsed": unparsed,
            "errors": errors[:50],
            "snapshot_file": snapshot_file,
            "preview": preview,
            "index_rows": index_rows,
        }

    def list_snapshots(self) -> List[Dict[str, Any]]:
        """列出可用的迁移快照文件。"""
        items: List[Dict[str, Any]] = []
        for path in sorted(self.snapshot_dir.glob("strm_migrate_*.json"), reverse=True):
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                items.append(
                    {
                        "name": path.name,
                        "path": str(path),
                        "created_at": data.get("created_at") or "",
                        "strm_root": data.get("strm_root") or "",
                        "count": int(data.get("count") or len(data.get("entries") or [])),
                    }
                )
            except (OSError, ValueError):
                continue
        return items

    def rollback(self, snapshot_name: str) -> Dict[str, Any]:
        """按指定快照一键原地回滚 .strm 内容并还原原时间戳。"""
        safe_name = Path(snapshot_name).name
        snap_path = self.snapshot_dir / safe_name
        if not snap_path.is_file():
            return {"success": False, "message": f"快照不存在：{safe_name}", "restored": 0}
        try:
            payload = json.loads(snap_path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as err:
            return {"success": False, "message": f"读取快照失败：{err}", "restored": 0}

        restored = 0
        errors: List[str] = []
        for entry in payload.get("entries") or []:
            fpath = Path(str(entry.get("path") or ""))
            if not fpath.is_file():
                continue
            try:
                encoded = str(entry.get("old_content") or "").encode("utf-8")
                with open(fpath, "r+b") as fp:
                    fp.seek(0)
                    fp.write(encoded)
                    fp.truncate()
                    fp.flush()
                atime_ns = int(entry.get("atime_ns") or 0)
                mtime_ns = int(entry.get("mtime_ns") or 0)
                if atime_ns > 0 and mtime_ns > 0:
                    os.utime(fpath, ns=(atime_ns, mtime_ns))
                restored += 1
            except OSError as err:
                errors.append(f"{fpath}: {err}")

        return {
            "success": True,
            "snapshot": safe_name,
            "restored": restored,
            "errors": errors[:50],
        }
