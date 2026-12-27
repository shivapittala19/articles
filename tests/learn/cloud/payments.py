charged = []
charge = lambda k, a: charged.append((k, a))
assert start("k-81", 49900, charge) == "pending" and start("k-81", 49900, charge) == "pending" and charged == [("k-81", 49900)]
try:
    start("k-81", 100, charge)
    raise AssertionError("should refuse")
except ValueError:
    pass
assert mark_paid("k-81") and not mark_paid("k-81") and start("k-81", 49900, charge) == "paid" and len(charged) == 1
sig = hmac.new(b"s", b"body", hashlib.sha256).hexdigest()
assert genuine(b"body", sig, b"s") and not genuine(b"other", sig, b"s")
