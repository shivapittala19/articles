t = TenantTable([{"tenant": 1, "x": "a"}, {"tenant": 2, "x": "b"}]); assert t.for_tenant(1).all() == [{"tenant": 1, "x": "a"}]
for f in (lambda: t.for_tenant(None), lambda: t.for_tenant(1).add(tenant=2, x="c")):
    try: f(); assert False
    except Leak: pass
q = FairQueue(); [q.put("A", i) for i in range(100)]; q.put("B", "b"); assert [q.take() for _ in range(3)] == [("A", 0), ("B", "b"), ("A", 1)]
import math; assert math.comb(8, 2) == 28 and 7.5e7 < math.comb(100, 5) < 7.6e7
