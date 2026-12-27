import { film, type Tone, type Viz } from "../types.ts";
import { chips, heapTree, row, span, tint } from "../help.ts";

export const segment: Viz = {
  title: "Asking a segment tree for a range sum",
  code: `def query(node, lo, hi, l, r):
    if r < lo or hi < l:          # outside
        return 0
    if l <= lo and hi <= r:       # fully inside
        return tree[node]
    mid = (lo + hi) // 2          # partly inside
    return (query(2*node + 1, lo, mid, l, r) +
            query(2*node + 2, mid + 1, hi, l, r))`,
  inputs: [
    { name: "nums (8 numbers)", kind: "ints", value: "5, 3, 8, 6, 2, 7, 4, 1", size: 8 },
    { name: "l", kind: "int", value: "2", min: 0, max: 7 },
    { name: "r", kind: "int", value: "6", min: 0, max: 7 },
  ],
  run(input: number[], l: number, r: number) {
    const a = [...input, ...Array(8).fill(0)].slice(0, 8), t: number[] = Array(15).fill(0);
    if (l > r) [l, r] = [r, l];
    for (let i = 0; i < 8; i++) t[7 + i] = a[i];
    for (let i = 6; i >= 0; i--) t[i] = t[2 * i + 1] + t[2 * i + 2];
    const { frames, shot } = film(), tone: Record<number, Tone> = {}, used: number[] = [];
    const scene = (now?: number) => [heapTree(t, (i) => ({ tone: i === now ? "look" : tone[i] }), () => ({}), 54), row(a, { label: "nums", band: [l, r] }), chips(used, { label: "pieces we add up", empty: "none yet", tones: tint({}, used.keys(), "done") })];
    shot("Each leaf is a number, and each parent is the sum of its two children. The top is the sum of everything.", undefined, scene(), { l, r });
    const go = (i: number, lo: number, hi: number) => {
      const name = lo === hi ? `position ${lo}` : `positions ${lo} to ${hi}`;
      if (r < lo || hi < l) {
        tone[i] = "out";
        return shot(`This node covers ${name}: completely **outside**. Ignore everything below it.`, [2, 3], scene(), { l, r });
      }
      if (l <= lo && hi <= r) {
        tone[i] = "done";
        used.push(t[i]);
        return shot(`This node covers ${name}: completely **inside**. Take its ${t[i]} and go no deeper.`, [4, 5], scene(), { l, r });
      }
      shot(`This node covers ${name}: only **partly** inside. Ask both children.`, [6, 7, 8], scene(i), { l, r });
      tone[i] = "range";
      const mid = (lo + hi) >> 1;
      go(2 * i + 1, lo, mid);
      go(2 * i + 2, mid + 1, hi);
    };
    go(0, 0, 7);
    shot(`${used.join(" + ")} = **${used.reduce((x, y) => x + y, 0)}**. Any range breaks into at most about 2 log n pieces.`, undefined, scene(), { l, r });
    return frames;
  },
};

export const fenwick: Viz = {
  title: "How a Fenwick tree jumps",
  code: `def add(i, delta):            # positions start at 1
    while i <= n:
        tree[i] += delta
        i += i & -i

def prefix(i):
    total = 0
    while i > 0:
        total += tree[i]
        i -= i & -i
    return total`,
  inputs: [{ name: "prefix up to", kind: "int", value: "7", min: 1, max: 8 }],
  run(q: number) {
    const { frames, shot } = film(), a = [3, 2, 5, 1, 4, 6, 2, 7], n = 8, t = Array(9).fill(0);
    a.forEach((x, k) => { for (let i = k + 1; i <= n; i += i & -i) t[i] += x; });
    const ones = span(1, n);
    const scene = (cover: [number, number] | null, tones: any, seen: number[] = []) => [row(a, { label: "nums", index: ones, band: cover, tones: tint({}, seen, "done") }), row(t.slice(1), { label: "tree", index: ones, tones })];
    shot("Each tree cell stores the sum of a block that ends at its position. The block's length is the **lowest set bit** of the position.", undefined, scene(null, {}));
    for (const i of [6, 8]) shot(`Position ${i} is ${i.toString(2)} in binary. Its lowest set bit is ${i & -i}, so cell ${i} covers ${i & -i} numbers: ${a.slice(i - (i & -i), i).join(" + ")} = ${t[i]}.`, undefined, scene([i - (i & -i), i - 1], { [i - 1]: "look" }));
    let i = q, total = 0;
    const seen: number[] = [], used: Record<number, Tone> = {};
    while (i > 0) {
      const low = i & -i;
      total += t[i];
      seen.push(...span(i - low, i - 1));
      used[i - 1] = "done";
      shot(`Sum of the first ${q}. Take cell ${i} (${t[i]}), then jump back ${low} to ${i - low || "0, so we're finished"}.`, [8, 9, 10], scene([i - low, i - 1], { ...used, [i - 1]: "look" }, seen), { i, total });
      i -= low;
    }
    shot(`The first ${q} numbers add up to **${total}**. Each jump clears one bit, so there are at most log n jumps.`, 11, scene(null, used, seen), { total });
    return frames;
  },
};
