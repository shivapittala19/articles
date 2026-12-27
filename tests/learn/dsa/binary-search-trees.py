import random
class N:
    def __init__(s, v): s.val, s.left, s.right = v, None, None
def put(n, x):
    if not n: return N(x)
    if x < n.val: n.left = put(n.left, x)
    elif x > n.val: n.right = put(n.right, x)
    return n
def walk(n): return walk(n.left) + [n.val] + walk(n.right) if n else []
for _ in range(40):
    xs = random.sample(range(50), 15); r = None
    for x in xs: r = put(r, x)
    assert is_valid(r) and [kth_smallest(r, k) for k in range(1, 16)] == sorted(xs)
    for x in random.sample(xs, 7):
        r = delete(r, x); xs.remove(x)
        assert walk(r) == sorted(xs) and is_valid(r)
bad = N(5); bad.right = N(8); bad.right.left = N(4)
assert not is_valid(bad)
