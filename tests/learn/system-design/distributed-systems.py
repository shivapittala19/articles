R = random.Random(7); a = Bank(); [keep_trying(lambda: a.add(1), R) for _ in range(1000)]; assert 1150 < a.balance < 1350, a.balance
b = Bank(); [keep_trying(lambda: b.add(1, i), R) for i in range(1000)]; assert b.balance == 1000
c = Bank()
for _ in range(1000):
    try: over_network(lambda: c.add(1), R)
    except Unknown: pass
assert 750 < c.balance < 850
