l = {"mum": 20, "sin": 70, "fra": 130}; h = dict.fromkeys(l, True); o = dict.fromkeys(l, .3)
assert choose_region(l, h, o) == "mum" and choose_region(l, {**h, "mum": False}, {**o, "sin": .9}) == "fra" and choose_region(l, dict.fromkeys(l, False), o) is None
g = Geo({"asha": "mum", "tom": "fra"}); assert g.write("asha", 1, "fra") == "sent on to mum" and g.read("asha", "fra") is None; g.copy(); assert g.read("asha", "fra") == 1
