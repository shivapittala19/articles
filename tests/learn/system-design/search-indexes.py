s = Search()
for i, t in enumerate(["Red running shoes", "Blue shoes", "Red shirt", "A long story about a shoe that was red once, long ago, in a far away land", "tired socks"]): s.add(i, t)
r = s.find("RED shoe"); assert r[0] == 0 and set(r) == {0, 1, 2, 3} and 4 not in r and s.find("nothing") == []
