import random
r = random.Random(1)
L = [(r.randrange(30), f"a{i}") for i in range(60)]; R = [(r.randrange(30), f"b{i}") for i in range(200)]
want = sorted(nested_loop(L, R)[0])
ix = {}
for k, v in R: ix.setdefault(k, []).append(v)
assert sorted(nested_loop_index(L, ix)[0]) == want
assert sorted(hash_join(L, R)[0]) == want
assert sorted(merge_join(L, R)[0]) == want
assert nested_loop(L, R)[1] == 12000 and hash_join(L, R)[1] == 260
