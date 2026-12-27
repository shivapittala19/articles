def mk(n): return (n, lambda s: s.add(n), lambda s: s.discard(n))
def no(s): raise ValueError("no car")
st, log = set(), []
try: run_saga([mk("flight"), mk("hotel"), ("car", no, None)], st, log); assert False
except SagaFailed: pass
assert st == set() and log[-2:] == [("hotel", "undone"), ("flight", "undone")]
st, log = {"flight"}, [("flight", "done")]; run_saga([mk("flight"), mk("hotel")], st, log); assert st == {"flight", "hotel"} and len(log) == 2
