o = Order(45000); assert not o.move("picked up", "kitchen") and not o.move("accepted", "rider") and o.move("accepted", "kitchen") and o.move("accepted", "kitchen") and o.move("ready", "kitchen") and o.move("picked up", "rider") and o.move("delivered", "rider") and o.refund == 0 and not o.move("ready", "kitchen")
o = Order(100); o.move("timed out", "clock"); assert o.refund == 100
assert call_rider_at(0, 18, 7, 5) == 12.5 and call_rider_at(0, 18, 25, 5) == 0 and kitchen_minutes(["a", "b"], 2, {"a": 5, "b": 12}) == 17 and not may_order(9, 9, 0)
