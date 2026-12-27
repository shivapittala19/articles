o = Orders(); assert [o.apply(e) for e in [(1, 1, "created"), (1, 3, "cancelled"), (1, 2, "paid"), (1, 3, "cancelled")]] == ["applied", "applied"] + ["old or seen already"] * 2
bad, seen = [2], []
def h(m):
    if m.startswith("A1") and bad[0]: bad[0] -= 1; raise ConnectionError
    seen.append(m)
k = KeepOrder(h, 5)
for x in ["A1", "B1", "A2", "B2"]: k.receive(x[0], x)
assert seen == ["B1", "B2"]; k.retry(); k.retry(); assert seen == ["B1", "B2", "A1", "A2"] and not k.dead
bad[0] = 99; k = KeepOrder(h, 2); k.receive("A", "A1"); k.receive("A", "A2"); k.retry(); assert k.dead[0][:2] == ("A", "A1") and seen[-1] == "A2"
