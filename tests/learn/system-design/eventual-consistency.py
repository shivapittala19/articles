a, b = Counter("a"), Counter("b"); a.add(5); b.add(6); b.add(-2); a.merge(b); a.merge(b); b.merge(a); assert a.value() == b.value() == 9
x, y = Basket("x"), Basket("y"); x.add("milk"); x.add("eggs"); y.merge(x)
x.remove("milk"); y.add("bread"); y.add("milk"); x.merge(y); y.merge(x); y.merge(x)
assert x.items() == y.items() == {"eggs", "bread", "milk"}
