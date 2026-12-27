s = Snowflake(5); x = [s.next() for _ in range(10_000)]; assert x == sorted(set(x)) and explain(x[0])["machine"] == 5 and x[-1] < 2**63
t = [EPOCH + 100]; s = Snowflake(1, clock=lambda: t[0]); a = s.next(); t[0] -= 1000
try: s.next(); assert False
except ClockWentBack: pass
t[0] = EPOCH + 100; assert s.next() == a + 1
m = 1.0
for i in range(40): m *= 1 - i / 1024
assert .4 < m < .6
