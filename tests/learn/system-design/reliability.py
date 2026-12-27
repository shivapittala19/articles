assert round(in_a_row(.999, .999, .999), 3) == .997 and round(in_a_row(*[.999] * 5), 3) == .995
assert round(copies(.99, 2), 6) == .9999 and round(minutes_down(.999)) == 43
assert round(1 - in_a_row(*[.999] * 30), 2) == .03 and copies(.99, 3) > .99999
