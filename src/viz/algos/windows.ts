import { film, type Viz } from "../types.ts";
import { chips, row, span, tint } from "../help.ts";

export const fixed: Viz = {
  title: "A window of fixed size",
  code: `def best_window(nums, k):
    total = sum(nums[:k])
    best = total
    for r in range(k, len(nums)):
        total += nums[r] - nums[r - k]
        best = max(best, total)
    return best`,
  inputs: [
    { name: "nums", kind: "ints", value: "2, 1, 5, 1, 3, 2, 6", size: 10 },
    { name: "k", kind: "int", value: "3", min: 1, max: 10 },
  ],
  run(nums: number[], k: number) {
    k = Math.min(k, nums.length);
    const { frames, shot } = film();
    let total = nums.slice(0, k).reduce((a, b) => a + b, 0), best = total, at = k - 1;
    shot(`Add up the first ${k} numbers once. This is the only full sum we ever do.`, [2, 3], [row(nums, { band: [0, k - 1], tones: tint({}, span(0, k - 1), "range") })], { total, best });
    for (let r = k; r < nums.length; r++) {
      const was = total;
      total += nums[r] - nums[r - k];
      const up = total > best;
      if (up) (best = total), (at = r);
      shot(`Slide right: add ${nums[r]}, drop ${nums[r - k]}. ${was} becomes ${total}${up ? ", a new best." : "."}`, up ? [5, 6] : 5, [row(nums, { band: [r - k + 1, r], tones: { ...tint({}, span(r - k + 1, r - 1), "range"), [r]: "look", [r - k]: "clash" } })], { total, best });
    }
    shot(`Best total: **${best}**. Two operations per slide, whatever the window size.`, 7, [row(nums, { band: [at - k + 1, at], tones: tint({}, span(at - k + 1, at), "done") })], { best });
    return frames;
  },
};

export const unique: Viz = {
  title: "Longest stretch without a repeat",
  code: `def longest_unique(s):
    seen = set()
    left = best = 0
    for right, ch in enumerate(s):
        while ch in seen:
            seen.remove(s[left])
            left += 1
        seen.add(ch)
        best = max(best, right - left + 1)
    return best`,
  inputs: [{ name: "s", kind: "text", value: "abcbdab", size: 11 }],
  run(s: string) {
    const { frames, shot } = film(), a = [...s], seen = new Set<string>();
    let left = 0, best = 0, at = [0, 0];
    const bag = () => chips([...seen], { label: "seen" });
    for (const [right, ch] of a.entries()) {
      while (seen.has(ch)) {
        shot(`\`${ch}\` is already in the window. Drop \`${a[left]}\` from the left.`, [5, 6, 7], [row(a, { band: [left, right], ptr: { left, right }, tones: { ...tint({}, span(left, right - 1), "range"), [left]: "clash", [right]: "look" } }), bag()], { best });
        seen.delete(a[left++]);
      }
      seen.add(ch);
      const up = right - left + 1 > best;
      if (up) (best = right - left + 1), (at = [left, right]);
      shot(`\`${ch}\` is new to the window. It now has ${right - left + 1} letter${right === left ? "" : "s"}${up ? ", the longest yet." : "."}`, up ? [8, 9] : 8, [row(a, { band: [left, right], ptr: { left, right }, tones: { ...tint({}, span(left, right - 1), "range"), [right]: "look" } }), bag()], { best });
    }
    shot(`Longest: **${best}**. Both pointers only ever move right, so the total work is O(n), even with a loop inside a loop.`, 10, [row(a, { band: [at[0], at[1]], tones: tint({}, span(at[0], at[1]), "done") }), bag()], { best });
    return frames;
  },
};
