o, b = OrdersInMemory({1: Order(1, 20_000)}), BankThatRemembers(); r = RefundOrder(o, b); r(1, 5000); r(1, 9000, True)
for a, m in ((6000, False), (6001, True), (0, True)):
    try: r(1, a, m); assert False
    except NotAllowed: pass
assert o.data[1].refunded == 14_000 and b.sent == [(1, 5000), (1, 9000)]
