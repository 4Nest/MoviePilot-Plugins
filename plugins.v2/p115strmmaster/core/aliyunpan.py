"""阿里云盘空壳（P115StrmMaster 专注 115 网盘，不引入 aligo 依赖）。"""
from __future__ import annotations

__all__ = ["AliyunPanLogin", "BAligo"]

from pathlib import Path
from typing import Dict, List, Optional


class AliyunPanLogin:
    """已禁用的阿里云盘登录占位类。"""

    @staticmethod
    def qr() -> Dict:
        return {"error": "当前精简版仅支持 115 网盘"}

    @staticmethod
    def ck(_t, _ck) -> Dict:
        return {"error": "当前精简版仅支持 115 网盘"}

    @staticmethod
    def get_token(_path: Path) -> Optional[str]:
        return None


class BAligo:
    """已禁用的阿里云盘客户端占位类。"""

    default_drive_id: str = ""

    def __init__(self, *_args, **_kwargs) -> None:
        pass

    def delete_file(self, _file_id: str, _drive_id: str = None) -> bool:
        return False

    def batch_delete_files(self, _file_id_list: List[str], _drive_id: str = None) -> List:
        return []
