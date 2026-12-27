assert servers(20_000, .1, 100) == 30 and cache_memory(1_000_000, 1000) == 2e8
assert years_until_full(10e12, 0, 5e9) == 5.5, years_until_full(10e12, 0, 5e9)
assert years_until_full(10e12, 0, 5e9, 2) == 2.3, years_until_full(10e12, 0, 5e9, 2)
