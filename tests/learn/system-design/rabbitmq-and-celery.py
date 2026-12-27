for p, k, w in [("order.paid.*", "order.paid.in", 1), ("order.#", "order.paid.in", 1), ("order.*.in", "order.paid.in", 1), ("order.paid.*", "order.refunded.de", 0), ("order.#", "order.refunded.de", 1),
                ("order.#", "order", 1), ("order.*", "order", 0), ("#", "a.b", 1), ("*.b", "a.b", 1), ("#.b", "a.x.b", 1), ("a.*", "a.b.c", 0), ("a.#.c", "a.c", 1)]:
    assert matches(p, k) == bool(w), (p, k)
