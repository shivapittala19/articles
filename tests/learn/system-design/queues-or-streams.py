q = Queue(); [q.put(i) for i in range(3)]; a, b = q.take(), q.take(); q.failed(a[0]); q.done(b[0]); assert [q.take()[1], q.take()[1]] == [2, 0] and q.take() is None
s = Stream(); [s.put(i) for i in range(3)]; assert s.read("x") == [0, 1, 2]; s.commit("x", 2); assert s.read("x") == [2] and s.read("y") == [0, 1, 2]; s.rewind("x"); assert len(s.read("x")) == 3
