t = [0]; b = Breaker(clock=lambda: t[0]); n = [0]
def bad(): n[0] += 1; raise ConnectionError
for _ in range(9):
    try: b.call(bad)
    except (ConnectionError, OpenCircuit): pass
assert n[0] == 5 and b.state == "open"; t[0] = 30; assert b.state == "half open"
try: b.call(bad)
except ConnectionError: pass
assert b.state == "open"; t[0] = 60; assert b.call(lambda: 1) == 1 and b.state == "closed"
h = Bulkhead(1)
def inner():
    try: h.call(lambda: 0); return "in"
    except Full: return "full"
assert h.call(inner) == "full" and h.call(lambda: 2) == 2
