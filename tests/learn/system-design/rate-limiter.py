import random
def run(rps, supply, rate=200, gates=5):
    R = random.Random(1); c = Central(rate, rate); g = [Gateway(c, supply) for _ in range(gates)]
    return sum(R.choice(g).allow("k", i / rps) for i in range(rps * 20)), c.calls
assert run(100, 1) == (2000, 2000) and run(100, 20) == (2000, 108) and run(5000, 20)[1] == 1807 and 4100 < run(5000, 20)[0] <= 4200, (run(100, 20), run(5000, 20))
class Down:
    def take(self, *a): raise ConnectionError
assert Gateway(Down()).allow("k", 0) and not Gateway(Down(), if_down="refuse").allow("k", 0)
c = Central(1, 5); g = Gateway(c, 5); assert [g.allow("k", 0) for _ in range(50)] == [True] * 5 + [False] * 45 and c.calls == 2
