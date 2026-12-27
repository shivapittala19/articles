x = "x' OR '1'='1"; assert len(find_wrong(x)) == 2 and find_right(x) == [] and find_right("asha") == [("asha", "a1")]
assert clean({"name": "A"}) == {"name": "A"}
for b in ({"is_admin": True}, {"name": 5}, {"name": "x" * 201}):
    try: clean(b); assert False
    except ValueError: pass
