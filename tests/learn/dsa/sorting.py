import random
for _ in range(50):
    a = [random.randint(0, 9) for _ in range(12)]
    k = random.randint(1, 12)
    assert kth_smallest(a, k) == sorted(a)[k - 1]
    assert counting_sort(a, 9) == sorted(a)
assert by_age_then_name == [("Asha", 31), ("Meera", 31), ("Ravi", 25)]
