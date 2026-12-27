import time
f, n = SingleFlight(), []
def slow(): n.append(1); time.sleep(.15); return 42
out = []; ts = [threading.Thread(target=lambda: out.append(f.do("k", slow))) for _ in range(50)]
[t.start() for t in ts]; [t.join() for t in ts]; assert len(n) == 1 and out == [42] * 50
b = Bloom(); [b.add(i) for i in range(1000)]; assert all(b.maybe(i) for i in range(1000))
assert sum(b.maybe(i) for i in range(5000, 15000)) < 200
