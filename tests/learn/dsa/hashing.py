assert first_unique("leetcode") == 0 and first_unique("aabb") == -1
assert sorted(map(sorted, group_anagrams(["eat", "tea", "tan", "ate"]))) == [["ate", "eat", "tea"], ["tan"]]
nums = [1, -1, 2, 3, -2, 2]
for k in range(-3, 6):
    assert count_subarrays(nums, k) == sum(sum(nums[i:j]) == k for i in range(6) for j in range(i + 1, 7))
