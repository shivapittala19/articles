a, b = Lamport(), Lamport(); a.event(); s = a.send(); assert s == 2 and b.receive(s) == 3 and b.send() == 4
p = bump({}, "p"); l = merge({}, p); p2, l2 = bump(p, "p"), bump(l, "l")
assert compare(p, p2) == "older" and compare(p2, l2) == "conflict" and compare(merge(p2, l2), l2) == "newer" and compare(p, l) == "same"
