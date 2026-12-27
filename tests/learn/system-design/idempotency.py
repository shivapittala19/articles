a = pay(7, 2000, "K1"); assert pay(7, 2000, "K1") == a and pay(8, 2000, "K1") != a
try: pay(7, 5, "K1"); assert False
except Conflict: pass
assert db.execute("SELECT count(*) FROM payments").fetchone()[0] == 2
