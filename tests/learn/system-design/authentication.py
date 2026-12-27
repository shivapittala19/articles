a, b = hash_password("mango tree", n=2**10), hash_password("mango tree", n=2**10); assert a != b and check_password("mango tree", a) and not check_password("mango", a)
r = Rights(); r.give("folder", "owner", "asha"); r.give("doc", "viewer", "ravi"); r.put_in("doc", "folder")
assert r.may("asha", "editor", "doc") and r.may("ravi", "viewer", "doc") and not r.may("ravi", "editor", "doc") and not r.may("tom", "viewer", "doc")
