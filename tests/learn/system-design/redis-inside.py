s = SkipList(); xs = list(range(0, 20000, 2)); random.Random(3).shuffle(xs); [s.add(x) for x in xs]
r = [s.find(x) for x in range(0, 20000, 400)]; assert all(a for a, _ in r) and not s.find(7)[0] and max(b for _, b in r) < 60, max(b for _, b in r)
