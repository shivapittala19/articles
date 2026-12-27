assert hold_wrong("A7", "asha") and not hold_wrong("A7", "ravi")
assert sell("A7", "asha") and not sell("A7", "ravi") and sell("A8", "ravi")
