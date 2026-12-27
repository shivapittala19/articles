import random
assert build_fail("abcab") == [0, 0, 0, 1, 2] and build_fail("aaaa") == [0, 1, 2, 3]
for _ in range(300):
    t = "".join(random.choice("ab") for _ in range(14)); p = "".join(random.choice("ab") for _ in range(random.randint(1, 4)))
    want = [i for i in range(len(t) - len(p) + 1) if t.startswith(p, i)]
    z = z_function(p + "#" + t)
    assert find_all(t, p) == want == [i - len(p) - 1 for i, v in enumerate(z) if v == len(p) and i]
    assert rabin_karp(t, p) == t.find(p)
