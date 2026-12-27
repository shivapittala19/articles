p = Partition(); p.send("a", "all"); p.send("b", 1); p.lose(0); assert p.logs[p.leader] == ["a"]
p = Partition(); p.send("a", "all"); p.send("b", "all"); p.lose(0); assert p.logs[p.leader] == ["a", "b"]; p.lose(1)
try: p.send("c", "all"); assert False
except NotEnough: pass
p.isr.clear(); p.logs[9] = []; p.lose(p.leader); assert p.leader is None
