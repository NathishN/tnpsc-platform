"""
Thread-safe in-memory sliding-window rate limiter and failed-login lockout tracker.
Protects authentication endpoints from brute-force and credential stuffing attacks.
"""
import threading
import time
from collections import deque
from typing import Deque, Dict, Tuple


class SlidingWindowRateLimiter:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._events: Dict[str, Deque[float]] = {}

    def check_and_record(self, key: str, max_events: int, window_seconds: int) -> Tuple[bool, int]:
        """
        Check if key is within rate limit and record the current attempt.
        Returns (allowed, retry_after_seconds).
        """
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            dq = self._events.setdefault(key, deque())
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= max_events:
                retry_after = max(1, int(dq[0] + window_seconds - now))
                return False, retry_after
            dq.append(now)
            return True, 0

    def is_blocked(self, key: str, max_events: int, window_seconds: int) -> Tuple[bool, int]:
        """Check if key has reached max_events within window without recording a new event."""
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            dq = self._events.get(key)
            if not dq:
                return False, 0
            while dq and dq[0] <= cutoff:
                dq.popleft()
            if len(dq) >= max_events:
                retry_after = max(1, int(dq[0] + window_seconds - now))
                return True, retry_after
            return False, 0

    def record(self, key: str, window_seconds: int) -> int:
        """Record an event (e.g., a failed login) and return current count in window."""
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            dq = self._events.setdefault(key, deque())
            while dq and dq[0] <= cutoff:
                dq.popleft()
            dq.append(now)
            return len(dq)

    def clear_key(self, key: str) -> None:
        with self._lock:
            self._events.pop(key, None)

    def reset_all(self) -> None:
        with self._lock:
            self._events.clear()


failed_login_tracker = SlidingWindowRateLimiter()
auth_request_limiter = SlidingWindowRateLimiter()
ai_usage_limiter = SlidingWindowRateLimiter()


def reset_rate_limiters() -> None:
    """Clear all rate limiter state (intended for test isolation)."""
    failed_login_tracker.reset_all()
    auth_request_limiter.reset_all()
    ai_usage_limiter.reset_all()
