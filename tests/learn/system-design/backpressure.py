async def z(i): await asyncio.sleep(0)
d, m = asyncio.run(pipeline(range(1000), z)); assert d == list(range(1000)) and m <= 10
s = Shedder(2, 5); assert s.offer(0, 2, "ad") and s.offer(0, 1, "search") and not s.offer(1, 3, "bot") and s.offer(1, 0, "pay")
assert s.take(2) == "search" and s.take(9) is None and s.refused == 3 and hours_to_catch_up(2_000_000, 1000, 800) == 2.8
