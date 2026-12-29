import random
assert [levels(n) for n in (300, 100_000, 2_000_000, 1_000_000_000)] == [1, 2, 3, 4]
assert levels(10**10, 100) == 5
for seed in range(5):
    keys = list(range(500)); random.Random(seed).shuffle(keys)
    t = BPlusTree()
    for k in keys: t.insert(k)
    assert t.between(0, 499) == list(range(500))
    assert t.between(100, 140) == list(range(100, 141))
    depth = set()
    def walk(p, d):
        assert len(p.keys) <= 4
        if p.children is None: depth.add(d)
        else:
            assert len(p.children) == len(p.keys) + 1
            for c in p.children: walk(c, d + 1)
    walk(t.root, 1); assert len(depth) == 1
