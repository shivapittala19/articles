assert [overhead(z) for z in (2, 3, 4)] == [1, .5, .33] and needed_per_zone(900, 3) == 450
n = []
def bad(): n.append(1); raise TimeoutError
p = Page({"price": lambda: 5}, {"reviews": (1, bad, "–")}); assert p.build() == ({"price": 5, "reviews": "–"}, ["reviews"]); p.level = 1; assert p.build() == ({"price": 5, "reviews": "–"}, []) and len(n) == 1
try: Page({"price": bad}, {}).build(); assert False
except TimeoutError: pass
