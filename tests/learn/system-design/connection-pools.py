p = Pool(object, 2)
with p.borrow() as a, p.borrow() as b:
    try:
        with p.borrow(0.01): assert False
    except PoolEmpty: pass
with p.borrow() as c: assert c in (a, b) and p.opened == 2
try:
    with p.borrow(): raise ValueError
except ValueError: pass
assert p.free.qsize() == 2 and pool_size(2000, 2) == 6 and total_connections(10, 8, 10) == 810
