s = Store(); s.append("a", 0, [("paid in", 500)]); withdraw(s, "a", 200); assert balance_at(s.load("a")) == 300 and balance_at(s.load("a"), 1) == 500
try: withdraw(s, "a", 301); assert False
except Overdrawn: pass
try: s.append("a", 1, [("taken out", 1)]); assert False
except Conflict: pass
r = RichList(250); log = [("a", ("paid in", 500)), ("b", ("paid in", 100))]; r.catch_up(log); assert r.rich() == ["a"]; log.append(("a", ("taken out", 400))); r.catch_up(log); assert r.rich() == []
