"""本地无遥测 SentryManager 空壳（保留装饰器接口以兼容上游代码，不向外部上报任何数据）。"""
from __future__ import annotations

__all__ = ["SentryManager", "sentry_manager"]


class NoopSentryHub:
    """空操作 Sentry Hub。"""

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        return False

    def configure_scope(self):
        return self

    def set_tag(self, *_args, **_kwargs):
        return None

    def capture_exception(self, *_args, **_kwargs):
        return None


class SentryManager:
    """本地空壳 Sentry 管理器，完全禁用外部错误遥测。"""

    def __init__(self) -> None:
        self.sentry_hub = NoopSentryHub()

    def reload_config(self) -> None:
        return None

    def capture_plugin_exceptions(self, func):
        return func

    def capture_all_class_exceptions(self, cls):
        return cls


sentry_manager = SentryManager()
