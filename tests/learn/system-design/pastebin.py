t = [0]; p = Pastes(lambda: t[0]); a = p.create("x" * 5000, 60); b = p.create("secret", once=True); c = p.create("ever")
assert len(a) == 16 and len(ALPHABET) == 56 and len(p.texts[a]) < 100 and p.read(a) == "x" * 5000 and p.read(b) == "secret" and p.read(b) is None
t[0] = 60; assert p.read(a) is None and a in p.texts; p.clear_up(); assert set(p.texts) == {c} and p.read(c) == "ever"
assert 56 ** 7 // 60_000_000 in range(28000, 30000), 56 ** 7 // 60_000_000
