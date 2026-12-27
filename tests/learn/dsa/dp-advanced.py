import itertools, random
assert burst([3, 1, 5, 8]) == 167 and max_profit([1, 2, 3, 0, 2]) == 3
for _ in range(10):
    n = 6; d = [[random.randint(1, 30) for _ in range(n)] for _ in range(n)]
    assert tour(d) == min(sum(d[a][b] for a, b in zip((0, *p), (*p, 0))) for p in itertools.permutations(range(1, n)))
class T:
    def __init__(s, v, l=None, r=None): s.val, s.left, s.right = v, l, r
assert rob_tree(T(3, T(2, None, T(3)), T(3, None, T(1)))) == 7
assert best_lead([5, 3, 4, 5]) == 1 and best_lead([1, 5, 2]) == -2
