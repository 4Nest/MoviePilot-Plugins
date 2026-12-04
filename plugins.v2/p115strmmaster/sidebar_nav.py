"""侧边栏导航定义：在 MoviePilot「整理」分组注册 115 STRM 快捷入口。"""
from typing import Any, Dict, List


SIDEBAR_NAV_ITEMS: Dict[str, Dict[str, Any]] = {
    "start": {
        "plugin_id": "P115StrmMaster",
        "nav_key": "start",
        "title": "115 STRM",
        "icon": "mdi-cloud-braces",
        "section": "organize",
        "permission": "manage",
        "order": 26,
    },
}


def sidebar_nav_keys_known() -> frozenset[str]:
    """已注册的 nav_key 集合。"""
    return frozenset(SIDEBAR_NAV_ITEMS.keys())


def build_sidebar_nav(keys: List[str]) -> List[Dict[str, Any]]:
    """按 keys 顺序返回导航项（每项为独立副本）。"""
    out: List[Dict[str, Any]] = []
    for k in keys:
        item = SIDEBAR_NAV_ITEMS.get(k)
        if item:
            out.append(dict(item))
    return out
