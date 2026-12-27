async def go():
    async def load(k): await asyncio.sleep(.01); return k * 2
    m = Merge(load); r = await asyncio.gather(*(m.get("a") for _ in range(1000))); await m.get("a"); return set(r), m.loads
assert asyncio.run(go()) == ({"aa"}, 2)
s = Split(); [s.add("p") for _ in range(1600)]; assert s.total("p") == 1600 and max(s.rows.values()) < 150
h, R = HotKeys(), random.Random(2); [h.seen("star" if i % 100 == 0 else str(R.randrange(10**6))) for i in range(100_000)]; assert h.hottest(1) == ["star"]
