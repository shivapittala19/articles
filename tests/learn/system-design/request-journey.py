rec = {"shop": ("1.1.1.1", 300)}; r = Resolver(rec)
assert r.lookup("shop", 0) == "1.1.1.1"; rec["shop"] = ("2.2.2.2", 60)
assert r.lookup("shop", 299) == "1.1.1.1" and r.asked == 1 and r.lookup("shop", 300) == "2.2.2.2"
