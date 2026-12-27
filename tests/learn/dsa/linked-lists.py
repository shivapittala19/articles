def make(xs):
    head = None
    for x in reversed(xs):
        head = ListNode(x, head)
    return head
def out(h):
    r = []
    while h:
        r.append(h.val); h = h.next
    return r
assert out(remove_value(make([6, 1, 6, 6, 2]), 6)) == [1, 2]
assert out(merge(make([1, 3, 5]), make([2, 3, 9, 10]))) == [1, 2, 3, 3, 5, 9, 10]
assert middle(make([1, 2, 3, 4, 5])).val == 3 and middle(make([1, 2, 3, 4])).val == 3
for size in range(1, 9):
    for at in range(size):
        ns = [ListNode(i) for i in range(size)]
        for x, y in zip(ns, ns[1:]):
            x.next = y
        ns[-1].next = ns[at]
        assert cycle_start(ns[0]) is ns[at]
assert cycle_start(make([1, 2, 3])) is None
