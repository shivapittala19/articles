c = LRU(2); c.put("a", 1); c.put("b", 2); c.get("a"); c.put("c", 3); assert c.get("b") is None and c.get("a") == 1
R = random.Random(1); reads = [R.randrange(50) if R.random() < .8 else R.randrange(50, 10**6) for _ in range(20000)]
a, b = hit_rate(LRU(60), reads), hit_rate(LFU(60), reads); assert b > a > .4, (a, b)
assert 54 <= ttl(60) <= 66
