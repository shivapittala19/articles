[place_order(i, "mug") for i in (1, 2, 3)]; out, bad = [], [True]
def send(t, k, b):
    if k == "2" and bad[0]: raise ConnectionError
    out.append(k)
try: relay(send); assert False
except ConnectionError: pass
assert out == ["1"]; bad[0] = False; assert relay(send) == 2 and out == ["1", "2", "3"] and relay(send) == 0
try: place_order(1, "x")
except sqlite3.IntegrityError: pass
assert relay(send) == 0
