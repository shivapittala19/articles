assert choose(10, 100_000) == "nested loop" and choose(50_000, 100_000) == "hash join" and choose(10, 100_000, False) == "hash join"
