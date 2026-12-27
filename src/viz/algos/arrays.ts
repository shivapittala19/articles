import { film, type Viz } from "../types.ts";
import { row, span, tint } from "../help.ts";

export const prefix: Viz = {
  title: "Prefix sums answer any range in one step",
  code: `prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)

def range_sum(l, r):
    return prefix[r + 1] - prefix[l]`,
  inputs: [
    { name: "nums", kind: "ints", value: "3, 1, 4, 1, 5, 9, 2", size: 8 },
    { name: "l", kind: "int", value: "2", min: 0, max: 7 },
    { name: "r", kind: "int", value: "5", min: 0, max: 7 },
  ],
  run(nums: number[], l: number, r: number) {
    r = Math.min(r, nums.length - 1);
    l = Math.min(l, r);
    const { frames, shot } = film(), p = [0], n = nums.length;
    const pad = () => [...p, ...Array(n + 1 - p.length).fill("")];
    shot("Start with a 0 in front. It stands for the sum of nothing, and saves a special case later.", 1, [row(nums, { label: "nums" }), row(pad(), { label: "prefix", tones: { 0: "done" } })]);
    nums.forEach((x, i) => {
      p.push(p[i] + x);
      shot(`${p[i]} + ${x} = ${p[i + 1]}. This cell holds the sum of the first ${i + 1} number${i ? "s" : ""}.`, 3, [row(nums, { label: "nums", tones: { [i]: "look" } }), row(pad(), { label: "prefix", tones: { [i]: "range", [i + 1]: "done" } })]);
    });
    shot(`Now ask for the sum from position ${l} to ${r}. Adding them up one by one would take ${r - l + 1} steps.`, 5, [row(nums, { label: "nums", band: [l, r], tones: tint({}, span(l, r), "range") }), row(p, { label: "prefix" })], { l, r });
    shot(`\`prefix[${r + 1}]\` is everything up to ${r}. \`prefix[${l}]\` is the part we don't want.`, 6, [row(nums, { label: "nums", band: [l, r], tones: tint(tint({}, span(0, l - 1), "clash"), span(l, r), "range") }), row(p, { label: "prefix", tones: { [r + 1]: "look", [l]: "clash" } })], { l, r });
    shot(`${p[r + 1]} − ${p[l]} = **${p[r + 1] - p[l]}**. One subtraction, however long the range is.`, 6, [row(nums, { label: "nums", band: [l, r], tones: tint({}, span(l, r), "done") }), row(p, { label: "prefix", tones: { [r + 1]: "look", [l]: "clash" } })], { l, r, answer: p[r + 1] - p[l] });
    return frames;
  },
};

export const kadane: Viz = {
  title: "Kadane: the best subarray in one pass",
  code: `def max_subarray(nums):
    here = best = nums[0]
    for x in nums[1:]:
        here = max(x, here + x)
        best = max(best, here)
    return best`,
  inputs: [{ name: "nums", kind: "ints", value: "-2, 1, -3, 4, -1, 2, 1, -5, 4", size: 10 }],
  run(nums: number[]) {
    const { frames, shot } = film();
    let here = nums[0], best = nums[0], start = 0, win = [0, 0];
    const scene = (i: number) => [row(nums, { ptr: { x: i }, band: [start, i], tones: tint(tint({}, span(win[0], win[1]), "done"), [i], "look") })];
    shot(`Begin with the first number. The best sum that ends here is ${here}.`, 2, scene(0), { here, best });
    for (let i = 1; i < nums.length; i++) {
      const x = nums[i], fresh = x > here + x;
      const old = here;
      if (fresh) start = i;
      here = Math.max(x, here + x);
      const better = here > best;
      if (better) (best = here), (win = [start, i]);
      shot(`${fresh ? `The running sum ${old} would only drag ${x} down, so **start again** here.` : `Extend: ${old} + ${x} = ${here}.`}${better ? " That is a new best." : ""}`, better ? [4, 5] : 4, scene(i), { here, best });
    }
    shot(`The largest sum is **${best}**, from positions ${win[0]} to ${win[1]}.`, 6, [row(nums, { band: [win[0], win[1]], tones: tint({}, span(win[0], win[1]), "done") })], { best });
    return frames;
  },
};
