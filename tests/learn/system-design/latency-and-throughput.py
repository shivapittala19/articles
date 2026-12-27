assert .005 < slow_pages(1) < .015 and .3 < slow_pages(40) < .36
assert percentile(list(range(1, 101)), 50) == 51
