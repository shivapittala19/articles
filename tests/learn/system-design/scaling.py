assert visit([StatefulServer(), StatefulServer()]) == ["orders of Asha", "please log in"]
store = {}
assert visit([StatelessServer(store), StatelessServer(store)]) == ["orders of Asha"] * 2
assert round(speedup(10, .05), 1) == 6.9 and round(speedup(1000, .05), 1) == 19.6
