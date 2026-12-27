import { film, type Tones, type Viz } from "../types.ts";
import { row, span, tint } from "../help.ts";

export const pairSum: Viz = {
  title: "Closing in from both ends",
  code: `def pair_sum(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1
        else:
            right -= 1`,
  inputs: [
    { name: "nums (we sort it)", kind: "ints", value: "1, 3, 4, 6, 8, 11, 15", size: 10, sorted: true },
    { name: "target", kind: "int", value: "14", min: -200, max: 200 },
  ],
  run(nums: number[], target: number) {
    const { frames, shot } = film();
    let l = 0, r = nums.length - 1;
    const base = () => tint(tint({}, span(0, l - 1), "out"), span(r + 1, nums.length - 1), "out");
    shot("The list is sorted. Put one pointer on the smallest number and one on the largest.", 2, [row(nums, { ptr: { left: l, right: r }, tones: tint({}, [l, r], "look") })], { target });
    while (l < r) {
      const sum = nums[l] + nums[r], P = () => ({ left: l, right: r });
      if (sum === target) {
        shot(`${nums[l]} + ${nums[r]} = ${target}. **Found it.**`, [5, 6], [row(nums, { ptr: P(), tones: tint(base(), [l, r], "done") })], { target, total: sum });
        return frames;
      }
      const small = sum < target;
      shot(`${nums[l]} + ${nums[r]} = ${sum}, too ${small ? "small" : "big"}. ${small ? `Even with the largest number left, ${nums[l]} falls short, so rule it out.` : `Even with the smallest number left, ${nums[r]} is too much, so rule it out.`}`, small ? [7, 8] : [9, 10], [row(nums, { ptr: P(), tones: tint(base(), [l, r], "look") })], { target, total: sum });
      small ? l++ : r--;
    }
    shot("The pointers met, so no pair adds up to the target. Each step ruled out one number, so this is O(n).", 3, [row(nums, { tones: tint({}, nums.keys(), "out") })], { target });
    return frames;
  },
};

export const flag: Viz = {
  title: "Dutch flag: three regions, one pass",
  code: `def sort_colors(a):
    low = mid = 0
    high = len(a) - 1
    while mid <= high:
        if a[mid] == 0:
            a[low], a[mid] = a[mid], a[low]
            low += 1
            mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[high] = a[high], a[mid]
            high -= 1`,
  inputs: [{ name: "colours (0, 1, 2)", kind: "ints", value: "2, 0, 2, 1, 1, 0", size: 10, min: 0, max: 2 }],
  run(nums: number[]) {
    const { frames, shot } = film(), a = nums.map((v, k) => ({ v, k }));
    let low = 0, mid = 0, high = a.length - 1;
    const scene = (extra: Tones = {}, ptr = true) => [row(a.map((x) => x.v), { keys: a.map((x) => x.k), ptr: ptr ? { mid, low, high } : {}, tones: { ...tint(tint(tint({}, span(0, low - 1), "done"), span(low, mid - 1), "range"), span(high + 1, a.length - 1), "extra"), ...extra } })];
    const swap = (i: number, j: number) => ([a[i], a[j]] = [a[j], a[i]]);
    shot("Everything between `mid` and `high` is still unknown. Finished 0s, 1s and 2s will each get their own colour.", [2, 3], scene());
    while (mid <= high) {
      const v = a[mid].v;
      shot(v === 0 ? "A 0 belongs at the front. Swap it with `low`." : v === 1 ? "A 1 is already in the middle region. Just move on." : "A 2 belongs at the back. Swap it with `high`.", v === 0 ? 5 : v === 1 ? 9 : 11, scene({ [mid]: "look" }));
      if (v === 0) (swap(low, mid), low++, mid++);
      else if (v === 1) mid++;
      else (swap(mid, high), high--);
      shot(v === 0 ? "Both `low` and `mid` move forward." : v === 1 ? "`mid` moves forward." : "`high` moves back. `mid` stays, because the value it just received hasn't been checked.", v === 0 ? [6, 7, 8] : v === 1 ? 10 : [12, 13], scene());
    }
    shot("`mid` passed `high`, so nothing is unknown. **Sorted in one pass**, with no extra memory.", 4, scene({}, false));
    return frames;
  },
};

export const rain: Viz = {
  title: "Trapping rain water",
  code: `def trap(h):
    l, r = 0, len(h) - 1
    max_l = max_r = water = 0
    while l < r:
        if h[l] <= h[r]:
            max_l = max(max_l, h[l])
            water += max_l - h[l]
            l += 1
        else:
            max_r = max(max_r, h[r])
            water += max_r - h[r]
            r -= 1
    return water`,
  inputs: [{ name: "heights", kind: "ints", value: "3, 0, 2, 0, 4, 1, 2", size: 10, min: 0, max: 20 }],
  run(h: number[]) {
    const { frames, shot } = film();
    let l = 0, r = h.length - 1, a = 0, b = 0, water = 0;
    const held: (number | string)[] = h.map(() => "");
    const scene = (t: Tones) => [row(h, { bars: true, ptr: { l, r }, tones: { ...tint({}, h.keys().filter((i) => held[i] !== ""), "range"), ...t } }), row(held, { label: "water above each bar", index: false, tones: tint({}, h.keys().filter((i) => held[i] !== "" && held[i] !== 0), "range") })];
    shot("Water above a bar is held by the tallest wall on each side. The **lower** of the two decides the level.", 2, scene(tint({}, [l, r], "look")), { water });
    while (l < r) {
      if (h[l] <= h[r]) {
        a = Math.max(a, h[l]);
        held[l] = a - h[l];
        water += a - h[l];
        shot(`The right side has a wall at least ${h[r]} high, so the left wall (${a}) sets the level. This bar holds ${a} − ${h[l]} = ${a - h[l]}.`, [6, 7, 8], scene({ [l]: "look" }), { max_l: a, max_r: b, water });
        l++;
      } else {
        b = Math.max(b, h[r]);
        held[r] = b - h[r];
        water += b - h[r];
        shot(`The left side is taller, so the right wall (${b}) sets the level. This bar holds ${b} − ${h[r]} = ${b - h[r]}.`, [10, 11, 12], scene({ [r]: "look" }), { max_l: a, max_r: b, water });
        r--;
      }
    }
    held[l] = 0;
    shot(`The pointers met. Total water: **${water}**.`, 13, scene({ [l]: "done" }), { water });
    return frames;
  },
};
