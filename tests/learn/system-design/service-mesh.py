r = Registry(); r.heartbeat("s", "a", 0); r.heartbeat("s", "b", 0); r.heartbeat("s", "a", 12); c = Client(r)
assert r.find("s", 10) == ["a", "b"] and r.find("s", 20) == ["a"] and c.pick("s", 20) == "a"
def gone(*_): raise ConnectionError
r.find = gone; assert c.pick("s", 99) == "a"
try: c.pick("x", 0); assert False
except LookupError: pass
