import math
assert lcm(4, 6) == 12 and [n for n in range(30) if is_prime(n)] == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
assert factorize(40) == {2: 3, 5: 1} and factorize(97) == {97: 1} and fast_power(3, 200) == pow(3, 200, MOD)
c = make_choose(60)
assert all(c(n, k) == math.comb(n, k) % MOD for n in range(61) for k in range(-1, 62) if k >= 0) and c(5, 9) == 0
