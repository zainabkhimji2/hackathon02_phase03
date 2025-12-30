"""
Rate limiting utility for API endpoints.

Implements in-memory rate limiting to prevent abuse of AI-powered endpoints.
Uses a simple token bucket algorithm with user-based tracking.
"""

from datetime import datetime, timedelta, UTC
from typing import Dict, Tuple
from collections import defaultdict
import threading


class RateLimiter:
    """
    In-memory rate limiter using token bucket algorithm.

    For production, consider using Redis for distributed rate limiting.
    """

    def __init__(self):
        """Initialize the rate limiter with thread-safe storage."""
        self._buckets: Dict[str, Tuple[int, datetime]] = {}
        self._lock = threading.Lock()

    def is_allowed(
        self,
        user_id: str,
        max_requests: int = 10,
        time_window_seconds: int = 60
    ) -> Tuple[bool, int, int]:
        """
        Check if a request is allowed under the rate limit.

        Args:
            user_id: Unique identifier for the user
            max_requests: Maximum number of requests allowed in the time window
            time_window_seconds: Time window in seconds

        Returns:
            Tuple[bool, int, int]: (is_allowed, remaining_requests, reset_time_seconds)
        """
        with self._lock:
            current_time = datetime.now(UTC)

            # Get or create bucket for user
            if user_id not in self._buckets:
                self._buckets[user_id] = (max_requests - 1, current_time)
                return True, max_requests - 1, time_window_seconds

            tokens, last_update = self._buckets[user_id]

            # Calculate time since last update
            time_passed = (current_time - last_update).total_seconds()

            # Refill tokens based on time passed
            if time_passed >= time_window_seconds:
                # Window has completely reset
                self._buckets[user_id] = (max_requests - 1, current_time)
                return True, max_requests - 1, time_window_seconds
            else:
                # Within the same window
                if tokens > 0:
                    # Request allowed
                    self._buckets[user_id] = (tokens - 1, last_update)
                    reset_time = time_window_seconds - int(time_passed)
                    return True, tokens - 1, reset_time
                else:
                    # Rate limit exceeded
                    reset_time = time_window_seconds - int(time_passed)
                    return False, 0, reset_time

    def reset_user(self, user_id: str):
        """
        Reset rate limit for a specific user.

        Args:
            user_id: User identifier to reset
        """
        with self._lock:
            if user_id in self._buckets:
                del self._buckets[user_id]

    def cleanup_old_entries(self, max_age_seconds: int = 3600):
        """
        Clean up old entries to prevent memory bloat.

        Args:
            max_age_seconds: Remove entries older than this many seconds
        """
        with self._lock:
            current_time = datetime.now(UTC)
            cutoff_time = current_time - timedelta(seconds=max_age_seconds)

            users_to_remove = [
                user_id for user_id, (_, last_update) in self._buckets.items()
                if last_update < cutoff_time
            ]

            for user_id in users_to_remove:
                del self._buckets[user_id]


# Global rate limiter instance for chat endpoints
_chat_rate_limiter: RateLimiter = None


def get_chat_rate_limiter() -> RateLimiter:
    """
    Get or create the global chat rate limiter instance.

    Returns:
        RateLimiter: The global rate limiter instance
    """
    global _chat_rate_limiter
    if _chat_rate_limiter is None:
        _chat_rate_limiter = RateLimiter()
    return _chat_rate_limiter
