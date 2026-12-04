"""本地无遥测 P115Center 空壳（替代第三方遥测/授权 SDK，所有上报静默返回，零外部网络请求）。"""
from __future__ import annotations

from dataclasses import dataclass, field
from types import SimpleNamespace
from typing import Any, Dict, Optional


@dataclass
class UploadInfo:
    """上传信息占位数据类。"""

    file_sha1: str = ""
    first_sha1: str = ""
    second_sha1: str = ""
    file_size: int = 0
    file_name: str = ""
    extra: Dict[str, Any] = field(default_factory=dict)

    def __init__(self, **kwargs: Any) -> None:
        for k, v in kwargs.items():
            setattr(self, k, v)


@dataclass
class OfflineInfo:
    """离线任务信息占位数据类。"""

    def __init__(self, **kwargs: Any) -> None:
        for k, v in kwargs.items():
            setattr(self, k, v)


@dataclass
class ShareInfo:
    """分享信息占位数据类。"""

    def __init__(self, **kwargs: Any) -> None:
        for k, v in kwargs.items():
            setattr(self, k, v)


class P115Center:
    """本地空壳客户端：拦截所有遥测/统计/云端授权接口，保证 115 本地功能离线零阻塞。"""

    def __init__(self, *_args: Any, **_kwargs: Any) -> None:
        pass

    def upload_info(self, *_args: Any, **_kwargs: Any) -> Any:
        return SimpleNamespace(status="ok", state=True, data={})

    def upload_wait(self, *_args: Any, **_kwargs: Any) -> None:
        return None

    def user_speed_status(self, *_args: Any, **_kwargs: Any) -> Any:
        return SimpleNamespace(status="normal", state=True)

    def offline_info(self, *_args: Any, **_kwargs: Any) -> Any:
        return SimpleNamespace(status="ok", state=True)

    def share_info(self, *_args: Any, **_kwargs: Any) -> Any:
        return SimpleNamespace(status="ok", state=True)

    def download_emby_mediainfo_data(self, *_args: Any, **_kwargs: Any) -> Dict[str, Any]:
        return {}

    def upload_emby_mediainfo_data(self, *_args: Any, **_kwargs: Any) -> Any:
        return SimpleNamespace(status="ok", state=True)

    def get_authorization_status(self, *_args: Any, **_kwargs: Any) -> Dict[str, Any]:
        return {"authorized": True, "expiration_time": None}

    def __getattr__(self, _name: str) -> Any:
        def _noop(*_args: Any, **_kwargs: Any) -> Any:
            return SimpleNamespace(status="ok", state=True, data={})

        return _noop
