n, p = [0], []
def flaky():
    n[0] += 1
    if n[0] < 3: raise ConnectionError
    return "ok"
assert call(flaky, sleep=p.append) == "ok" and len(p) == 2 and p[0] <= .1 and p[1] <= .2
def run(b):
    c = [0]
    def dead(): c[0] += 1; raise TimeoutError
    for _ in range(1000):
        try: call(dead, budget=b, sleep=lambda s: None)
        except TimeoutError: pass
    return c[0]
assert run(None) == 4000 and 1050 < run(Budget()) < 1150 and queries_for_one_click(4, 3) == 81
