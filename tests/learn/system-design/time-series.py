t = [1000, 1010, 1020, 1030, 1041]; assert pack_times(t) == [1000, 10, 0, 0, 1] and unpack_times(pack_times(t)) == t
assert downsample([(0, 1), (30, 100), (61, 5)], 60) == {0: (1, 100, 50.5), 60: (5, 5, 5)}
