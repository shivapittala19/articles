B = lambda n, l, net, up=True: dict(name=n, load=l, networks={net}, up=up, titles={1})
assert steer([B("x", .1, "ix"), B("a", .5, "jio"), B("b", .2, "jio")], 1, "jio") == ["b", "a", "x"] and steer([B("a", .95, "jio"), B("b", .2, "jio", False), B("x", .1, "ix")], 1, "jio") == ["x"] and steer([B("a", .1, "j")], 2, "j") == []
assert plan_fill({"a": 100, "b": 90, "c": 10}, {"a": 10, "b": 5, "c": 5}, 15) == ["b", "a"]
p = Progress(); p.report(1, 1, 5, 100); p.report(1, 1, 4, 90); assert p.resume(1, 1) == 100 and p.resume(2, 1) == 0
