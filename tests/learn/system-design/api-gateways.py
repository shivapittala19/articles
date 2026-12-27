g = gateway(login, limit({}, 2), route({"/orders": lambda r: f"orders for {r['user']}"}))
q = {"token": "t-asha", "path": "/orders/1"}
assert g(q) == (200, "orders for asha") and g({"path": "/orders"})[0] == 401
assert g({**q, "path": "/x"})[0] == 404 and g(q)[0] == 429
