import random
s = Server(); a, b = Device(s, "Asha"), Device(s, "Ravi")
a.local["f"] = b"aaaabbbbccccdddd"; a.sync(); b.sync(); assert b.local == a.local and a.sent == 16
a.local["f"] = b"aaaabbbbcXccdddd"; a.sync(); assert a.sent == 20; a.local["f"] = b"!" + a.local["f"]; a.sync(); assert a.sent == 37
b.sync(); a.local["f"] = b"asha"; b.local["f"] = b"ravi"; a.sync(); b.sync(); a.sync(); b.sync()
assert a.local == b.local == {"f": b"asha", "f (Ravi's copy)": b"ravi"}, (a.local, b.local)
R = random.Random(6); D = [Device(s, str(i)) for i in range(3)]; written = set()
for t in range(400):
    d = R.choice(D)
    if R.random() < .5: d.sync()
    p, x = R.choice("xyz"), bytes(R.choices(b"ab", k=9)); d.pull(); d.local[p] = x
for _ in range(4): [d.sync() for d in D]
assert D[0].local == D[1].local == D[2].local
