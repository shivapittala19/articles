assert eval_rpn("3 4 + 2 *".split()) == 14 and eval_rpn(["7", "-2", "/"]) == -3
assert largest_rectangle([2, 1, 5, 6, 2, 3]) == 10 and largest_rectangle([2, 2]) == 4
