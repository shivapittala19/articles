import random
R = random.Random(2); s = Stock({"a": 30, "b": 20}); 
for t in range(2000):
    o = R.randrange(60); k = R.random()
    if k < .5: s.reserve(o, {"a": R.randrange(1, 4), "b": 1}, t + 20)
    elif k < .52: s.confirm(o)
    elif k < .6: s.release(o)
    else: s.sweep(t)
    held = {i: sum(l.get(i, 0) for l, _ in s.holds.values()) for i in "ab"}
    assert all(s.free[i] >= 0 and s.free[i] + held[i] + s.sold.get(i, 0) == {"a": 30, "b": 20}[i] for i in "ab")
s = Stock({"x": 1}); assert s.reserve(1, {"x": 1}, 9) == [] and s.reserve(1, {"x": 1}, 9) == [] and s.reserve(2, {"x": 1}, 9) == ["x"]; s.sweep(9); assert not s.confirm(1) and s.reserve(2, {"x": 1}, 19) == [] and s.confirm(2)
