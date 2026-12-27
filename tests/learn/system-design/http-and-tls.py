assert key_exchange(6, 15) == ((8, 19), 2, 2)
assert may_retry("GET", None) and not may_retry("POST", 503) and may_retry("POST", 503, True) and may_retry("POST", 429) and not may_retry("GET", 404)
