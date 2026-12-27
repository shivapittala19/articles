t = Topic(4); [t.send(f"c{i % 5}", i) for i in range(20)]
for log in t.logs:
    for k in {k for k, _ in log}: v = [x for kk, x in log if kk == k]; assert v == sorted(v)
g = Group(t, ["a", "b"]); one = g.poll("a"); [g.commit(p, o) for p, o, *_ in one[:2]]; g.rebalance(["b"])
assert sorted(x[3] for x in g.poll("b")) == sorted(set(range(20)) - {x[3] for x in one[:2]})
