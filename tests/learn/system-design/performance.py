import time
assert sum(page.values()) == 1200 and new_total(page, "python", 10) == 1119 and new_total(page, "queries", 2) == 850
async def c(): await asyncio.sleep(.02); return 1
t = time.time(); assert asyncio.run(in_a_row([c] * 10)) == [1] * 10; a = time.time() - t
t = time.time(); assert asyncio.run(side_by_side([c] * 10)) == [1] * 10; assert time.time() - t < a / 3
