s = sign(b"k", 1000, b'{"a":1}')
assert is_real(b"k", 1000, b'{"a":1}', s, 1010) and not is_real(b"k", 1000, b'{"a":2}', s, 1010)
assert not is_real(b"k", 1001, b'{"a":1}', s, 1010) and not is_real(b"k", 1000, b'{"a":1}', s, 1400)
h = Hooks(); e = dict(id="e2", order=7, state="paid", version=2)
assert h.handle(e) == "updated" and h.handle(e) == "already done"
assert h.handle(dict(id="e1", order=7, state="pending", version=1)).startswith("older") and h.orders[7]["state"] == "paid"
