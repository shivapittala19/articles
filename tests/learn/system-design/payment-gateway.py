import random
R = random.Random(4)
class Bank:
    def __init__(self): self.done = {}
    def charge(self, ref, p):
        if R.random() < .1: raise TimeoutError
        assert ref not in self.done or self.done[ref] == p
        self.done[ref] = p
        if R.random() < .3: raise TimeoutError
        return "paid"
    def lookup(self, ref):
        if R.random() < .3: raise TimeoutError
        return "paid" if ref in self.done else "unheard"
k, b = Bank(), Books(); p = Payments(k, b)
for _ in range(3):
    for i in range(200): p.pay(i, "shop", 249900 if i == 0 else i * 7 + 1)
for _ in range(20): p.resolve()
paid = {i for i, r in p.rows.items() if r["state"] == "paid"}; assert paid == set(k.done) and 150 < len(paid) < 200 and b.balance("bank") == sum(k.done.values()) and sum(x for *_, x in b.entries) == 0
c = Books(); q = Payments(Bank(), c)
while q.pay("z", "s", 249900) != "paid": q.resolve(); q.rows["z"]["state"] == "unknown" and q.rows.pop("z")
assert c.balance("s") == -244902 and c.balance("fees") == -4998
try: b.transfer("n", [("a", 1.5), ("b", -1.5)]); assert 0
except ValueError: pass
try: p.pay(1, "shop", 1); assert 0
except ValueError: pass
assert compare({"a": 1, "b": 2, "c": 3}, {"b": 2, "c": 4, "d": 5}) == {"a": (1, None), "c": (3, 4), "d": (None, 5)}
