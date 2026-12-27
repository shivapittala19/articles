import random
R = random.Random(3)
a = Cart(); a.set("book", 1, 1, "p"); b = Cart(a.items); a.set("shoes", 1, 5, "p"); b.set("book", 0, 4, "l")
assert a.merge(b).visible() == b.merge(a).visible() == {"shoes": 1}
C = [Cart() for _ in range(3)]
for t in range(300):
    c = R.randrange(3); C[c].set(R.choice("abcd"), R.randrange(3), t + R.randrange(-5, 5), str(c))
    if R.random() < .2: C[c] = C[c].merge(R.choice(C))
x, y, z = C; assert x.merge(y).merge(z).items == z.merge(x.merge(y)).items == y.merge(z).merge(x).items == x.merge(x).merge(y).merge(z).items
j = join_guest(Cart({"s": (1, "p", 1), "k": (1, "p", 3)}), Cart({"s": (9, "g", 1), "n": (9, "g", 2)}), 10); assert j.visible() == {"s": 1, "k": 3, "n": 2} and join_guest(j, Cart({"n": (9, "g", 2)}), 11).items == j.items
