l, s = LockService(), Storage(); a = l.take("A", 0); assert l.take("B", 10) is None; b = l.take("B", 31)
assert (a, b) == (33, 34) and s.write(b, "B") and not s.write(a, "A") and s.content == "B"
