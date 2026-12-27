c = Chat({7, 9}); a = c.send(7, "x", "hi"); assert c.send(7, "x", "hi") == a == 1 and c.ticks(1) == "sent" and c.missed(9) == [(1, 7, "hi")]
c.send(7, "y", "there"); c.got(9, 2); assert c.ticks(2) == "delivered" and c.missed(9) == []; c.seen(9, 1); assert c.ticks(2) == "read" or c.read[9] == 2
c.got(9, 1); assert c.delivered[9] == 2
try: c.send(1, "z", "spy"); assert False
except PermissionError: pass
