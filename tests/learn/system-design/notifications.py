ad, code = ("bulk", "advertising", ["push", "mail"]), ("urgent", "login", ["sms", "push"])
P = lambda h, **k: Person(h, k.pop("allowed", {}), **k)
assert decide(ad, P(23)) == ("wait", 9) and decide(ad, P(7)) == ("wait", 1) and decide(ad, P(8)) == ("send", "push") and decide(code, P(3)) == ("send", "push") and decide(code, P(3, channels=["sms"], today=99)) == ("send", "sms")
assert decide(ad, P(12, allowed={("advertising", "push"): False})) == ("send", "mail") and decide(ad, P(12, today=5)) == ("inbox only", None) and in_quiet(13, (12, 14)) and not in_quiet(14, (12, 14))
v = Provider(["a", "b"]); [v.result("a", False, 0) for _ in range(3)]; assert v.pick(1) == "b" and v.pick(30) == "a"; v.result("a", True, 31); assert v.pick(32) == "a"
