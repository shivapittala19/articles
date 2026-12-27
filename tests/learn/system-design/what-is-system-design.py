s = Shortener(MemoryStore())
c = s.shorten("https://a.example")
assert s.resolve(c) == "https://a.example" and s.resolve("zz") is None
assert to_code(0) == "0" and to_code(61) == "Z" and to_code(62) == "10" and len(c) == 4
m = MemoryStore(); Shortener(m).shorten("x")
try: Shortener(m).shorten("y"); assert False
except KeyError: pass
