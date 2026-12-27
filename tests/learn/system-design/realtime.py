r = Room(); a = r.connect("a"); r.send("one"); assert a == [(1, "one")]
r.drop("a"); r.send("two"); r.send("three")
assert a == [(1, "one")] and r.connect("a", 1) == [(2, "two"), (3, "three")]
