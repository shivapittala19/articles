assert crc16(b"123456789") == 0x31C3 and slot("foo") == 12182 and slot("user:{7}") == slot("cart:{7}")
assert (database_share(.98, 5), database_share(.98, 5, 1), database_share(.98, 20, 1)) == (.02, .216, .069)
t = [0]; c = TwoLevel({"a": 1}, clock=lambda: t[0])
for s in range(10):
    t[0] = s
    for _ in range(1000): assert c.get("a") == 1
assert c.shared_reads == 10
