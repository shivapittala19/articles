a, b = Database(), Database(); assert simple(a, 20) == batched(b, 20) and (a.queries, b.queries) == (21, 2)
assert len(as_json) == 16 and as_proto == bytes([8, 150, 1])
