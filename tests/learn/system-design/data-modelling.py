add_item(1, 1, 2); add_item(1, 2, 1); assert db.execute("SELECT total FROM orders").fetchone()[0] == 101700 and totals_that_lie() == []
for bad in ((1, 9, 1), (1, 1, 0)):
    try: add_item(*bad); assert False
    except (sqlite3.IntegrityError, TypeError): pass
db.execute("UPDATE orders SET total = 5"); assert totals_that_lie() == [(1,)]
