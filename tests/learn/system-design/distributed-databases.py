import string
r = Ranges(); [r.put(c, 1) for c in string.ascii_lowercase]; rows, n = r.scan("c", "h"); assert [k for k, _ in rows] == list("cdefg") and n >= 2
assert sum(map(len, r.data)) == 26 and max(map(len, r.data)) <= 4 and r.starts == sorted(r.starts) and all(r.where(c) == next(i for i, d in enumerate(r.data) if c in d) for c in string.ascii_lowercase)
