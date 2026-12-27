o = Order("1", "c"); o.add("mug", Money(49900)); o.add("mug", Money(49900)); o.add("pen", Money(1900)); assert o.total == Money(101700); o.place(); assert o.events == [("OrderPlaced", "1", 101700)]
for f in (lambda: o.add("x", Money(1)), Order("2", "c").place):
    try: f(); assert False
    except Broken: pass
assert from_old_erp({"KUNNR": "0000471", "LOEVM": "", "NAME1": "ASHA RAO "}) == {"customer_id": "471", "active": True, "name": "Asha Rao"}
