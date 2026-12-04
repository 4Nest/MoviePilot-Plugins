# -*- coding: utf-8 -*-
"""P115StrmMaster（基于 DDS P115StrmHelper 魔改）核心单测：无损迁移、整理历史桥接与插件加载。"""

import os
import sys
from pathlib import Path

PLUGINS_ROOT = Path(__file__).resolve().parents[1] / "plugins.v2"
if str(PLUGINS_ROOT) not in sys.path:
    sys.path.insert(0, str(PLUGINS_ROOT))

from p115strmmaster.helper.migrator import (  # noqa: E402
    StrmMigrator,
    parse_existing_strm_url,
    render_strm_url,
)


def test_parse_mediavault_and_render_p115_redirect_url():
    """应准确解析 MediaVault 旧 STRM 并渲染为 P115StrmMaster 原生 redirect_url 格式。"""
    raw = (
        "http://192.168.2.110:7811/redirect?"
        "path=/media/Movie/华语电影/唐探1900 (2025) {tmdb-1357305}/唐探1900.mkv"
        "&pickcode=b5rbrrjoc5egc8w1o"
    )
    cloud_path, pickcode = parse_existing_strm_url(raw)
    assert cloud_path == "/media/Movie/华语电影/唐探1900 (2025) {tmdb-1357305}/唐探1900.mkv"
    assert pickcode == "b5rbrrjoc5egc8w1o"

    rendered_pc = render_strm_url(
        template="{base_url}/api/v1/plugin/P115StrmMaster/redirect_url?pickcode={pickcode}",
        base_url="http://192.168.2.36:3001/",
        pickcode=pickcode,
        cloud_path=cloud_path,
    )
    assert rendered_pc == "http://192.168.2.36:3001/api/v1/plugin/P115StrmMaster/redirect_url?pickcode=b5rbrrjoc5egc8w1o"

    rendered_name = render_strm_url(
        template="{base_url}/api/v1/plugin/P115StrmMaster/redirect_url?pickcode={pickcode}&file_name={file_name}",
        base_url="http://192.168.2.36:3001",
        pickcode=pickcode,
        cloud_path=cloud_path,
    )
    assert rendered_name.endswith("pickcode=b5rbrrjoc5egc8w1o&file_name=唐探1900.mkv")


def test_migrator_preserves_inode_mtime_parent_mtime_and_rolls_back(tmp_path: Path):
    """Emby 零扫库无损迁移必须保持文件 inode、纳秒 mtime 与父目录 mtime 不变，并支持快照一键回滚。"""
    strm_dir = tmp_path / "strm" / "Movie" / "Demo (2025)"
    strm_dir.mkdir(parents=True)
    strm_file = strm_dir / "Demo.2025.strm"
    old_url = "http://192.168.2.110:7811/redirect?path=/media/Movie/Demo (2025)/Demo.2025.mkv&pickcode=abc123xyz"
    strm_file.write_text(old_url, encoding="utf-8")

    fixed_ns = 1_700_000_000_123_456_000
    os.utime(strm_file, ns=(fixed_ns, fixed_ns))
    os.utime(strm_dir, ns=(fixed_ns, fixed_ns))
    before_file_st = os.stat(strm_file)
    before_dir_st = os.stat(strm_dir)

    migrator = StrmMigrator(tmp_path / "snapshots")
    dry = migrator.scan_and_migrate(
        strm_root=str(tmp_path / "strm"),
        target_template="{base_url}/api/v1/plugin/P115StrmMaster/redirect_url?pickcode={pickcode}",
        base_url="http://192.168.2.36:3001",
        dry_run=True,
    )
    assert dry["success"] is True and dry["matched"] == 1 and dry["migrated"] == 0
    assert strm_file.read_text(encoding="utf-8") == old_url

    res = migrator.scan_and_migrate(
        strm_root=str(tmp_path / "strm"),
        target_template="{base_url}/api/v1/plugin/P115StrmMaster/redirect_url?pickcode={pickcode}",
        base_url="http://192.168.2.36:3001",
        dry_run=False,
    )
    assert res["success"] is True and res["migrated"] == 1
    after_file_st = os.stat(strm_file)
    after_dir_st = os.stat(strm_dir)
    assert after_file_st.st_ino == before_file_st.st_ino
    assert after_file_st.st_mtime_ns == before_file_st.st_mtime_ns
    assert after_dir_st.st_mtime_ns == before_dir_st.st_mtime_ns
    assert strm_file.read_text(encoding="utf-8") == "http://192.168.2.36:3001/api/v1/plugin/P115StrmMaster/redirect_url?pickcode=abc123xyz"

    rb = migrator.rollback(Path(res["snapshot_file"]).name)
    assert rb["success"] is True and rb["restored"] == 1
    assert strm_file.read_text(encoding="utf-8") == old_url
    assert os.stat(strm_file).st_mtime_ns == before_file_st.st_mtime_ns


def test_resolve_transfer_strm_paths_bridge(tmp_path: Path, monkeypatch):
    """P115StrmMaster 应能为 MoviePilot 原生整理历史反查本地 .strm 与 115 网盘路径。"""
    import p115strmmaster as mod
    from p115strmmaster.core.config import configer

    strm_root = tmp_path / "strm"
    target = strm_root / "Anime" / "Demo" / "S01E01.strm"
    target.parent.mkdir(parents=True)
    target.write_text("http://127.0.0.1:3001/api/v1/plugin/P115StrmMaster/redirect_url?pickcode=pc1", encoding="utf-8")

    monkeypatch.setattr(configer, "enabled", True)
    monkeypatch.setattr(configer, "full_sync_strm_paths", f"{strm_root}#/media")
    monkeypatch.setattr(configer, "transfer_monitor_paths", "")
    monkeypatch.setattr(configer, "increment_sync_strm_paths", "")
    monkeypatch.setattr(configer, "monitor_life_paths", "")
    monkeypatch.setattr(configer, "directory_upload_path", [{"src": "/media/link", "dest_remote": "/media"}])

    plugin = mod.P115StrmMaster()
    resolved = plugin.resolve_transfer_strm_paths(
        [
            {"id": 101, "src": "/dl/a.mkv", "dest": "/media/link/Anime/Demo/S01E01.mkv"},
            {"id": 102, "src": "/dl/b.mkv", "dest": "/media/Anime/Demo/NotExist.mkv"},
        ]
    )
    assert resolved == {
        "101": {
            "strm_path": str(target),
            "cloud_path": "/media/Anime/Demo/S01E01.mkv",
        }
    }
