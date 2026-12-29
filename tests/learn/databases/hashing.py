assert (table.bits, len({id(b) for b in table.directory})) == (2, 3)
t = ExtendibleHash(room=4, hash_fn=lambda n: (n * 2654435761) & 0xffffffff)
for i in range(2000): t.put(i, i * 2)
assert all(t.get(i) == i * 2 for i in range(2000)) and t.get(5000) is None
t.put(7, "new"); assert t.get(7) == "new"
