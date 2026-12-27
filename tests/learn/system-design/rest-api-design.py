assert by_offset(3, 3) == [97, 96, 95]
a, c = by_cursor(3); assert a == [100, 99, 98]
db.execute("INSERT INTO orders VALUES (101, 'x')")
assert by_cursor(3, c)[0] == [97, 96, 95] and by_offset(3, 3)[0] == 98
seen, c = [], None
while True:
    ids, c = by_cursor(7, c); seen += ids
    if not c: break
assert seen == list(range(101, 0, -1))
