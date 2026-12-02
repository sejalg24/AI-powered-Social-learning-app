import json
import os
from typing import Any, Optional
import redis

_redis_url = os.getenv("REDIS_URL")

redis_client: Optional[redis.Redis] = (
    redis.from_url(
        _redis_url,
        decode_responses=True,
        socket_connect_timeout=1.5,
        socket_timeout=1.5,
    )
    if _redis_url
    else None
)


def cache_get(key: str) -> Optional[Any]:
    if not redis_client:
        return None
    try:
        raw = redis_client.get(key)
        return json.loads(raw) if raw else None
    except Exception:
        return None


def cache_set(key: str, value: Any, ttl_seconds: int = 30) -> None:
    if not redis_client:
        return
    try:
        redis_client.setex(key, ttl_seconds, json.dumps(value))
    except Exception:
        pass


def cache_invalidate_prefix(prefix: str = "feed:") -> None:
    if not redis_client:
        return
    try:
        keys = list(redis_client.scan_iter(match=f"{prefix}*", count=100))
        if keys:
            redis_client.delete(*keys)
    except Exception:
        pass
