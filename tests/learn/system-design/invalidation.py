v = Versions(); n = [0]
def load(): n[0] += 1; return n[0]
assert v.get("k", "p1", load) == 1 == v.get("k", "p1", load); v.forget("k"); assert v.get("k", "p1", load) == 2
c = LeaseCache(); _, t = c.get("price"); c.delete("price"); assert not c.fill("price", 499, t)
_, t = c.get("price"); assert c.fill("price", 399, t) and c.get("price") == (399, None)
