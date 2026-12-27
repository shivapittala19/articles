import { film, type Viz } from "../types.ts";
import { row, span, tint } from "../help.ts";

export const binary: Viz = {
  title: "Binary search",
  code: `def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
  inputs: [
    { name: "nums (we sort it)", kind: "ints", value: "2, 5, 8, 12, 16, 23, 38, 56, 72, 91", size: 11, sorted: true },
    { name: "target", kind: "int", value: "23" },
  ],
  run(nums: number[], target: number) {
    const { frames, shot } = film(), n = nums.length;
    let lo = 0, hi = n - 1;
    const base = () => tint(tint(tint({}, span(lo, hi), "range"), span(0, lo - 1), "out"), span(hi + 1, n - 1), "out");
    shot(`${target} could be anywhere in the blue range.`, 2, [row(nums, { ptr: { lo, hi }, tones: base() })], { target });
    while (lo <= hi) {
      const mid = (lo + hi) >> 1, v = nums[mid], ptr = { lo, hi, mid };
      if (v === target) {
        shot(`The middle is ${v}. **Found it** at position ${mid}, after ${Math.ceil(frames.length / 2)} look${frames.length > 2 ? "s" : ""}.`, [5, 6], [row(nums, { ptr, tones: { ...base(), [mid]: "done" } })], { target });
        return frames;
      }
      shot(`The middle is ${v}, which is ${v < target ? "smaller" : "bigger"} than ${target}.`, 4, [row(nums, { ptr, tones: { ...base(), [mid]: "look" } })], { target });
      if (v < target) lo = mid + 1;
      else hi = mid - 1;
      shot(`So ${v} and everything to its ${v < target ? "left" : "right"} is out. ${hi - lo + 1 > 0 ? `${hi - lo + 1} left to search.` : "Nothing is left."}`, v < target ? [7, 8] : [9, 10], [row(nums, { ptr: lo <= hi ? { lo, hi } : {}, tones: base() })], { target });
    }
    shot(`\`lo\` passed \`hi\`, so ${target} isn't here. Return −1.`, 11, [row(nums, { tones: base() })], { target });
    return frames;
  },
};

export const answer: Viz = {
  title: "Binary search on the answer",
  code: `def min_speed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum(ceil(p / mid) for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
  inputs: [
    { name: "piles", kind: "ints", value: "3, 6, 7, 11", size: 6, min: 1, max: 11 },
    { name: "hours", kind: "int", value: "8", min: 1, max: 60 },
  ],
  run(piles: number[], h: number) {
    const { frames, shot } = film(), top = Math.max(...piles), speeds = span(1, top);
    if (h < piles.length) {
      shot(`There are ${piles.length} piles and she eats from one pile an hour, so ${h} hours can never be enough.`, undefined, [row(piles, { label: "piles", index: false })]);
      return frames;
    }
    let lo = 1, hi = top;
    const known: Record<number, "done" | "clash"> = {};
    const scene = (mid?: number, hrs?: number[]) => [
      row(hrs ?? piles, { label: hrs ? `hours for each pile at speed ${mid}` : "piles", index: false }),
      row(speeds, { label: "eating speeds", index: false, ptr: mid ? { mid: mid - 1 } : {}, band: [lo - 1, hi - 1], tones: Object.fromEntries(speeds.map((s) => [s - 1, s === mid ? "look" : known[s]])) }),
    ];
    shot(`Finish all the piles within ${h} hours, eating as slowly as possible. We search over **speeds**, not over the piles.`, 2, scene(), { h });
    while (lo < hi) {
      const mid = (lo + hi) >> 1, hrs = piles.map((p) => Math.ceil(p / mid)), sum = hrs.reduce((a, b) => a + b, 0);
      shot(`Speed ${mid} takes ${hrs.join(" + ")} = ${sum} hours. ${sum <= h ? "That is fast enough." : "Too slow."}`, [4, 5], scene(mid, hrs), { h, hours: sum });
      if (sum <= h) {
        for (const s of span(mid, top)) known[s] = "done";
        hi = mid;
        shot(`Every faster speed works too. Look for something slower, and keep ${mid} as a candidate.`, [6, 7], scene(), { h });
      } else {
        for (const s of span(1, mid)) known[s] = "clash";
        lo = mid + 1;
        shot(`Every slower speed fails too. Rule them all out.`, [8, 9], scene(), { h });
      }
    }
    for (const s of span(lo, top)) known[s] = "done";
    shot(`The first speed that works is **${lo}**. Too slow on the left, fast enough on the right: we searched for the border.`, 10, scene(), { h, answer: lo });
    return frames;
  },
};
