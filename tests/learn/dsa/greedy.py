assert rooms_needed([(0, 30), (5, 10), (15, 20)]) == 2 and rooms_needed([(1, 4), (4, 6)]) == 1
assert can_reach_end([2, 3, 1, 1, 4]) and not can_reach_end([3, 2, 1, 0, 4])
