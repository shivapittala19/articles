p, q = Phi(), Phi(); [p.heartbeat(i) for i in range(50)]; t = 0
for i in range(50): t += 1 + (i % 2) * .8; q.heartbeat(t)
assert p.suspicion(49 + 1.0) < 1 < 5 < p.suspicion(49 + 1.6) and q.suspicion(t + 1.6) < 1
assert rounds_until_all_know(1000) in (5, 6, 7) and rounds_until_all_know(100_000) in (9, 10, 11), (rounds_until_all_know(1000), rounds_until_all_know(100_000))
