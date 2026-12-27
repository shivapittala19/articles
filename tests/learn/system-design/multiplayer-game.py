from collections import deque
s, c, wire = Server(), Client("a"), deque(); keys = ["right"] * 6 + ["left"] * 4; x = 0
for i in range(20):
    if i < 10: wire.append(c.press(keys[i])); x = step(x, keys[i]); assert c.x == x
    if i >= 4 and wire: s.input("a", *wire.popleft()); s.end_tick(); c.update(s.x["a"], s.last["a"]); assert c.x == x
assert s.x["a"] == c.x == 10 and not c.open; s.input("a", 3, "right"); assert s.x["a"] == 10
s = Server()
for n in range(1, 41): s.input("t", n, "right"); s.end_tick()
assert s.shot("t", 34 * 5, 34) and not s.shot("t", 34 * 5, 40) and not s.shot("t", 10 * 5, 10) and between(10, 20, .5) == 15
w = [(0, 1000 + 10 * i, i) for i in range(5)] + [(0, 2000, 99)]; assert find_match(w, 0, 5) == [0, 1, 2, 3, 4] and find_match(w, 0, 6) is None and len(find_match(w, 120, 6)) == 6
assert new_rating(1000, 1000, 1) == 1016 and new_rating(1000, 1400, 1) == 1029 and new_rating(1400, 1000, 1) == 1403
