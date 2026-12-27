f = {"orders/x.py": "from catalogue._prices import p\nimport json\nfrom catalogue.api import q", "catalogue/y.py": "import orders.api"}
r = broken_walls(f, {"orders": {"catalogue"}, "catalogue": set()}); assert r == ["orders/x.py: use catalogue.api, not catalogue._prices", "catalogue/y.py: catalogue may not use orders"]
t = Router(); t.share["/orders"] = 10; a = {u for u in range(1000) if t.target("/orders/1", u) == "new"}; t.share["/orders"] = 20; b = {u for u in range(1000) if t.target("/orders/1", u) == "new"}
assert a < b and 70 < len(a) < 130 and t.target("/x", 1) == "old"
