import { film, type Viz } from "../types.ts";
import { chips, grid, row, span, tint } from "../help.ts";

export const twoSum: Viz = {
  title: "Two Sum: remember what you have passed",
  code: `def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i`,
  inputs: [
    { name: "nums", kind: "ints", value: "8, 3, 11, 2, 7, 15", size: 8 },
    { name: "target", kind: "int", value: "9", min: -200, max: 200 },
  ],
  run(nums: number[], target: number) {
    const { frames, shot } = film(), seen = new Map<number, number>();
    const map = (k?: number, tone: any = "done") => chips([...seen], { label: "seen (value and where it was)", tones: k === undefined ? {} : { [k]: tone } });
    shot("Start with an empty map. It will remember each number we pass, and where it was.", 2, [row(nums), map()], { target });
    for (const [i, x] of nums.entries()) {
      const need = target - x;
      if (seen.has(need)) {
        shot(`At ${x} we need ${need}, and the map says it was at position ${seen.get(need)}. **Found it** in one pass.`, [5, 6], [row(nums, { ptr: { i }, tones: { [i]: "done", [seen.get(need)!]: "done" } }), map(need)], { target, need });
        return frames;
      }
      shot(`At ${x} we need ${need}. Is it in the map? No.`, [4, 5], [row(nums, { ptr: { i }, tones: tint({ [i]: "look" }, span(0, i - 1), "range") }), map()], { target, need });
      seen.set(x, i);
      shot(`Store ${x} so that a later number can find it.`, 7, [row(nums, { ptr: { i }, tones: tint({}, span(0, i), "range") }), map(x, "look")], { target });
    }
    shot("We reached the end, so no two numbers add up to the target.", undefined, [row(nums, { tones: tint({}, nums.keys(), "out") }), map()], { target });
    return frames;
  },
};

export const buckets: Viz = {
  title: "Inside a hash table",
  code: `def put(key):
    slot = key % len(table)
    if key not in table[slot]:
        table[slot].append(key)

def has(key):
    slot = key % len(table)
    return key in table[slot]`,
  inputs: [
    { name: "keys", kind: "ints", value: "14, 8, 21, 15, 10, 3", size: 9, min: 0 },
    { name: "find", kind: "int", value: "15", min: 0 },
  ],
  run(keys: number[], find: number) {
    const { frames, shot } = film(), t: number[][] = Array.from({ length: 7 }, () => []);
    const depth = Math.max(2, ...span(0, 6).map((s) => new Set(keys.filter((k) => k % 7 === s)).size));
    const scene = (slot = -1, k?: number, tone: any = "look") => [
      grid(t.map((b) => Array.from({ length: depth }, (_, j) => b[j] ?? "")), { side: span(0, 6), label: "table: slot, then the keys inside it", tones: slot < 0 ? {} : { ...tint({}, t[slot].map((_, j) => `${slot},${j}`), "range"), ...(k !== undefined && t[slot].includes(k) ? { [`${slot},${t[slot].indexOf(k)}`]: tone } : {}) } }),
    ];
    shot("A hash table is an array of slots. The key itself tells us which slot to use.", undefined, scene());
    for (const k of keys) {
      const s = k % 7, crash = t[s].length > 0 && !t[s].includes(k);
      if (!t[s].includes(k)) t[s].push(k);
      shot(`${k} % 7 = ${s}, so ${k} goes in slot ${s}.${crash ? " That slot is taken: a **collision**. We keep both in a short list." : ""}`, [2, 4], scene(s, k, crash ? "clash" : "look"), { key: k, slot: s });
    }
    const s = find % 7, hit = t[s].includes(find);
    shot(`To find ${find}, work out the slot again: ${find} % 7 = ${s}. Every other slot is ignored.`, 7, scene(s), { find, slot: s });
    shot(hit ? `**${find} is there.** We looked at ${t[s].indexOf(find) + 1} key${t[s].indexOf(find) ? "s" : ""}, not ${new Set(keys).size}.` : `**${find} is not in slot ${s}**, so it isn't anywhere in the table.`, 8, scene(s, find, "done"), { find, slot: s });
    return frames;
  },
};
