assert budget(.999, 10_000_000, 4000) == (10000, .6) and burn_rate(.999, 1000, 20) == 20 and days_left(1, 20) == 1.5 and days_left(.6, 6) == 3
assert should_page((10000, 200), (500, 10)) and not should_page((10000, 200), (500, 0)) and not should_page((10000, 5), (500, 10))
