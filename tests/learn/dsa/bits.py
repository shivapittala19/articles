assert get_bit(44, 2) == 1 and set_bit(0, 3) == 8 and clear_bit(15, 1) == 13 and flip_bit(5, 0) == 4
assert [n for n in range(20) if is_power_of_two(n)] == [1, 2, 4, 8, 16]
assert single_number([4, 1, 2, 1, 2]) == 4
assert len(all_subsets([1, 2, 3])) == 8
assert 0b1100 & 0b1010 == 0b1000 and 0b1100 | 0b1010 == 0b1110 and 0b1100 ^ 0b1010 == 0b0110 and ~6 == -7
