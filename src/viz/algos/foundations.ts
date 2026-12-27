import { film, type Viz } from "../types.ts";
import { chips, grid, row, span, stack, tint } from "../help.ts";

const short = (n: number) => (n < 1e6 ? n.toLocaleString("en") : n < 1e9 ? `${Math.round(n / 1e6)}M` : n < 1e12 ? `${Math.round(n / 1e9)}B` : "huge");

export const growth: Viz = {
  title: "How the work grows with the input",
  code: `def steps(n):
    return {
        "log n":   log2(n),
        "n":       n,
        "n log n": n * log2(n),
        "n²":      n * n,
        "2ⁿ":      2 ** n,
    }`,
  run() {
    const { frames, shot } = film();
    const say: Record<number, string> = {
      1: "With one item, every approach costs about the same. Small inputs hide bad algorithms.",
      8: "At 8 items, 2ⁿ has already pulled ahead of n².",
      64: "At 64 items, 2ⁿ is hopeless. Red means more than about 100 million steps, too slow for one second.",
      1024: "Doubling n adds **one** step to log n, doubles n, and makes n² **four times** bigger.",
      32768: "At 32 thousand, n² crosses the line too. This is why n² solutions time out.",
      1048576: "At a million items, log n is still just 20. Only log n, n and n log n survive.",
    };
    for (const n of [1, 8, 64, 1024, 32768, 1048576]) {
      const l = Math.log2(n), v = [l, n, Math.round(n * l), n * n, n > 40 ? 1e15 : 2 ** n];
      const names = ["log n", "n", "n log n", "n²", "2ⁿ"];
      const tones: any = {};
      v.forEach((x, i) => (tones[`${i},0`] = x > 1e8 ? "clash" : x > 1e6 ? "look" : "done"));
      shot(say[n], [3, 4, 5, 6, 7], [grid(v.map((x) => [short(x)]), { side: names, tones, top: ["steps"] })], { n: n.toLocaleString("en") });
    }
    return frames;
  },
};

export const callstack: Viz = {
  title: "The call stack during recursion",
  code: `def total(nums, i=0):
    if i == len(nums):
        return 0
    rest = total(nums, i + 1)
    return nums[i] + rest`,
  inputs: [{ name: "nums", kind: "ints", value: "4, 2, 7", size: 5 }],
  run(nums: number[]) {
    const { frames, shot } = film();
    const calls: string[] = [];
    const go = (i: number): number => {
      calls.push(`total(i=${i})`);
      const top = calls.length - 1;
      const scene = (t: any = "look", s: any = {}) => [row(nums, { label: "nums", ptr: i < nums.length ? { i } : {}, tones: { [i]: t } }), stack(calls, { label: "Call stack", tones: { ...s, [top]: t } })];
      if (i === nums.length) {
        shot("We ran past the end. This is the **base case**: it returns 0 without calling itself.", [2, 3], scene("done"));
        calls.pop();
        return 0;
      }
      shot(`\`total(i=${i})\` needs the sum of everything after position ${i}, so it calls itself and waits.`, 4, scene());
      const rest = go(i + 1), sum = nums[i] + rest;
      shot(`The call below came back with ${rest}. Add ${nums[i]} and return **${sum}**.`, 5, scene("done"), { rest, "returns": sum });
      calls.pop();
      return sum;
    };
    const ans = go(0);
    shot(`The stack is empty again and the answer is **${ans}**. It grew to ${nums.length + 1} calls, so this uses O(n) memory.`, undefined, [row(nums, { label: "nums", tones: tint({}, nums.keys(), "done") }), stack(calls, { label: "Call stack" })], { answer: ans });
    return frames;
  },
};

export const fibTree: Viz = {
  title: "Why plain Fibonacci repeats itself",
  code: `def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)`,
  run() {
    const { frames, shot } = film();
    type T = { n: number; x: number; y: number; id: number; kids: T[]; up?: number };
    let id = 0;
    const make = (n: number, x: number, y: number, w: number, up?: number): T => {
      const t: T = { n, x, y, id: id++, kids: [], up };
      if (n > 1) t.kids = [make(n - 1, x - w * 0.42, y + 56, w * 0.58, t.id), make(n - 2, x + w * 0.58, y + 56, w * 0.42, t.id)];
      return t;
    };
    const all: T[] = [];
    const walk = (t: T) => (all.push(t), t.kids.forEach(walk));
    walk(make(5, 176, 22, 172));
    const seen = new Set<number>(), tone: any = {};
    let repeats = 0;
    for (const [i, t] of all.entries()) {
      const again = seen.has(t.n);
      seen.add(t.n);
      if (again) repeats++;
      tone[t.id] = again ? "clash" : "done";
      const vis = all.slice(0, i + 1);
      shot(again ? `\`fib(${t.n})\` again. We already worked this out, but plain recursion has no memory.` : `\`fib(${t.n})\` is new, so this work is needed.`, t.n < 2 ? [2, 3] : 4,
        [{ type: "graph", h: 285, nodes: vis.map((v) => ({ id: v.id, text: v.n, x: v.x, y: v.y, tone: v === t && !again ? "look" : tone[v.id] })), edges: vis.filter((v) => v.up !== undefined).map((v) => ({ a: v.up!, b: v.id })) }],
        { calls: i + 1, repeated: repeats });
    }
    shot("**9 of 15 calls were repeats.** Remembering each answer turns O(2ⁿ) into O(n). That idea is dynamic programming.", undefined, frames.at(-1)!.scene, { calls: 15, repeated: repeats });
    return frames;
  },
};

export const dropBit: Viz = {
  title: "Counting set bits with n & (n − 1)",
  code: `def count_bits(n):
    count = 0
    while n:
        n = n & (n - 1)
        count += 1
    return count`,
  inputs: [{ name: "n", kind: "int", value: "44", min: 0, max: 255 }],
  run(n: number) {
    const { frames, shot } = film();
    const bits = (x: number) => x.toString(2).padStart(8, "0").split("");
    const places = [128, 64, 32, 16, 8, 4, 2, 1];
    const on = (x: number) => Object.fromEntries(bits(x).map((b, i) => [i, b === "1" ? ("range" as const) : undefined]));
    let count = 0;
    shot(`${n} in binary. Each blue cell is a bit that is switched on.`, 2, [row(bits(n), { label: "n", index: places, tones: on(n) })], { n, count });
    while (n) {
      const low = 7 - Math.log2(n & -n), m = n - 1;
      shot(`Subtracting 1 switches off the lowest 1 bit and switches on everything to its right.`, 4, [row(bits(n), { label: `n = ${n}`, index: places, tones: { ...on(n), [low]: "look" } }), row(bits(m), { label: `n − 1 = ${m}`, index: places, tones: tint(on(m), span(low, 7), "clash") })], { n, count });
      n &= m;
      count++;
      shot(`AND keeps only the bits both share, so that one bit disappears. Count is now ${count}.`, [4, 5], [row(bits(n), { label: `n & (n − 1) = ${n}`, index: places, tones: { ...on(n), [low]: "done" } })], { n, count });
    }
    shot(`No bits left. The answer is **${count}**, and the loop ran once per set bit, not once per position.`, 6, [row(bits(0), { label: "n", index: places })], { count });
    return frames;
  },
};
