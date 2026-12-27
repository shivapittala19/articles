clock, calls = [0], []
def load():
    calls.append(1)
    return len(calls)
now = lambda: clock[0]
assert get("k", load, now=now) == 1 and get("k", load, now=now) == 1
clock[0] = 61
assert get("k", load, now=now) == 2
forget("k")
assert get("k", load, now=now) == 3 and len(calls) == 3
