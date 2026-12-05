from app.core.rate_limit import InMemoryRateLimiter


def test_limiter_allows_requests_then_returns_remaining_wait():
    now = [100.0]
    limiter = InMemoryRateLimiter(clock=lambda: now[0])

    assert limiter.check("user-a", limit=2, window_seconds=10) is None
    assert limiter.check("user-a", limit=2, window_seconds=10) is None
    assert limiter.check("user-a", limit=2, window_seconds=10) == 10

    now[0] += 10
    assert limiter.check("user-a", limit=2, window_seconds=10) is None


def test_limiter_isolates_actions_and_bounds_key_storage():
    now = [100.0]
    limiter = InMemoryRateLimiter(clock=lambda: now[0], max_keys=2)

    assert limiter.check("user-a:upload", limit=1, window_seconds=30) is None
    assert limiter.check("user-a:analysis", limit=1, window_seconds=30) is None
    assert limiter.key_count == 2

    # Expired buckets are removed before a new key is rejected for capacity.
    now[0] += 30
    assert limiter.check("user-b:upload", limit=1, window_seconds=30) is None
    assert limiter.key_count == 1
