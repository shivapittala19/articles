assert round(equals("open", {"done": 0.98, "open": 0.02}, 400_000, 2)) == 8000
assert equals("x", {"a": 0.5}, 100, 6) == 10
assert below(0, [0, 10], 5) == 0 and below(10, [0, 10], 5) == 5 and below(5, [0, 10], 100) == 50
assert orders_possible(4) == 120 and orders_possible(10) == 17643225600
assert round(cost) == 600 and tree in ((("customers", "orders"), "items"), ("items", ("customers", "orders")), (("orders", "customers"), "items"), ("items", ("orders", "customers")))
