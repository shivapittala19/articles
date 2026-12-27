d = b"no file may ever be lost"; p = store(d)
for i in range(5):
    q = list(p); q[i] = None; assert rebuild(q) == p
assert b"".join(p[:4]).rstrip(b"\0") == d
