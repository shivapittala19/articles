assert percentile([10, 20, 30, 40], 50) == 20 and percentile(range(1, 101), 95) == 95
good = dict(times=[100] * 99 + [900], failed=1, total=1000, double_bookings=0)
assert check(good) == []
assert check({**good, "double_bookings": 1}) == ["nobody is booked twice"]
