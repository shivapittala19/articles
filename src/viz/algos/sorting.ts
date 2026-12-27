import { film, type Tones, type Viz } from "../types.ts";
import { row, span, tint } from "../help.ts";

const nums = (value: string, size = 8) => [{ name: "nums", kind: "ints" as const, value, size, min: 0 }];

export const insertion: Viz = {
  title: "Insertion sort",
  code: `def insertion_sort(a):
    for i in range(1, len(a)):
        j = i
        while j > 0 and a[j - 1] > a[j]:
            a[j - 1], a[j] = a[j], a[j - 1]
            j -= 1`,
  inputs: nums("5, 2, 4, 6, 1, 3", 7),
  run(input: number[]) {
    const { frames, shot } = film(), a = input.map((v, k) => ({ v, k }));
    const scene = (t: Tones, more = {}) => [row(a.map((x) => x.v), { bars: true, keys: a.map((x) => x.k), tones: t, ...more })];
    shot(`One number alone is already sorted. Everything to the right still has to be placed.`, 1, scene({ 0: "done" }));
    for (let i = 1; i < a.length; i++) {
      let j = i;
      shot(`Take ${a[i].v}. Slide it left until the number before it is no longer bigger.`, [2, 3], scene({ ...tint({}, span(0, i - 1), "done"), [i]: "look" }));
      while (j > 0 && a[j - 1].v > a[j].v) {
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        j--;
        shot(`${a[j + 1].v} is bigger than ${a[j].v}, so they swap.`, [4, 5, 6], scene({ ...tint({}, span(0, i), "done"), [j]: "look", [j + 1]: "clash" }));
      }
    }
    shot("Sorted. Nearly sorted input takes almost no work, but reversed input takes about n²/2 swaps.", undefined, scene(tint({}, a.keys(), "done")));
    return frames;
  },
};

export const merge: Viz = {
  title: "Merge sort",
  code: `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left = merge_sort(a[:mid])
    right = merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,
  inputs: nums("6, 3, 8, 1, 7, 2, 5, 4", 8),
  run(input: number[]) {
    const { frames, shot } = film(), a = input.map((v, k) => ({ v, k }));
    const levels: { from: number; to: number; list: typeof a }[] = [];
    const scene = (now: [number, number], t: Tones, below?: { list: (number | string)[]; tones: Tones; label: string }) => {
      const s = [row(a.map((x) => x.v), { keys: a.map((x) => x.k), band: now, tones: t })];
      s.push(row(below?.list ?? a.map(() => ""), { label: below?.label ?? "merged", index: false, tones: below?.tones ?? {} }));
      return s;
    };
    const go = (from: number, to: number) => {
      if (from === to) return;
      const mid = (from + to) >> 1;
      shot(`Split positions ${from} to ${to} into two halves. Sort each half first.`, [4, 5, 6], scene([from, to], { ...tint({}, span(from, mid), "range"), ...tint({}, span(mid + 1, to), "extra") }));
      go(from, mid);
      go(mid + 1, to);
      const L = a.slice(from, mid + 1), Rr = a.slice(mid + 1, to + 1), out: typeof a = [];
      let i = 0, j = 0;
      while (i < L.length || j < Rr.length) {
        const left = j >= Rr.length || (i < L.length && L[i].v <= Rr[j].v), x = left ? L[i] : Rr[j];
        const both = i < L.length && j < Rr.length;
        const t: Tones = { ...tint({}, span(from + i, mid), "range"), ...tint({}, span(mid + 1 + j, to), "extra"), ...tint(tint({}, span(from, from + i - 1), "out"), span(mid + 1, mid + j), "out") };
        const msg = both ? `Compare the two fronts, ${L[i].v} and ${Rr[j].v}. Take the smaller, ${x.v}.` : `One half is used up, so ${x.v} just follows.`;
        t[left ? from + i : mid + 1 + j] = "look";
        left ? i++ : j++;
        out.push(x);
        const list = a.map((_, p) => (p >= from && p < from + out.length ? out[p - from].v : ""));
        shot(msg, both ? (left ? [9, 10] : [11, 12]) : 13, scene([from, to], t, { list, label: "merged", tones: tint({}, span(from, from + out.length - 1), "done") }));
      }
      out.forEach((x, p) => (a[from + p] = x));
    };
    go(0, a.length - 1);
    shot("Halving gives log n levels, and each level merges all n numbers once. Always **O(n log n)**.", undefined, scene([0, a.length - 1], tint({}, a.keys(), "done")));
    return frames;
  },
};

export const quick: Viz = {
  title: "Quicksort: partition around a pivot",
  code: `def quick_sort(a, lo, hi):
    if lo >= hi:
        return
    pivot, wall = a[hi], lo
    for i in range(lo, hi):
        if a[i] < pivot:
            a[i], a[wall] = a[wall], a[i]
            wall += 1
    a[wall], a[hi] = a[hi], a[wall]
    quick_sort(a, lo, wall - 1)
    quick_sort(a, wall + 1, hi)`,
  inputs: nums("7, 2, 8, 1, 6, 3, 5", 8),
  run(input: number[]) {
    const { frames, shot } = film(), a = input.map((v, k) => ({ v, k })), fixed = new Set<number>();
    const scene = (t: Tones, ptr = {}, band?: [number, number]) => [row(a.map((x) => x.v), { bars: true, keys: a.map((x) => x.k), tones: { ...tint({}, fixed, "done"), ...t }, ptr, band })];
    const go = (lo: number, hi: number) => {
      if (lo > hi) return;
      if (lo === hi) {
        fixed.add(lo);
        shot(`${a[lo].v} is alone, so it is already in place.`, [2, 3], scene({}));
        return;
      }
      const p = a[hi].v;
      let wall = lo;
      shot(`Pick the last number, ${p}, as the pivot. Everything smaller must end up left of the wall.`, 4, scene({ [hi]: "extra" }, { wall }, [lo, hi]));
      for (let i = lo; i < hi; i++) {
        const small = a[i].v < p;
        if (small) {
          [a[i], a[wall]] = [a[wall], a[i]];
          wall++;
        }
        shot(small ? `${a[wall - 1].v} is smaller than ${p}. Move it behind the wall.` : `${a[i].v} is not smaller than ${p}. Leave it.`, small ? [6, 7, 8] : [5, 6], scene({ ...tint({}, span(lo, wall - 1), "range"), [hi]: "extra", [small ? wall - 1 : i]: "look" }, { wall }, [lo, hi]));
      }
      [a[wall], a[hi]] = [a[hi], a[wall]];
      fixed.add(wall);
      shot(`Put the pivot at the wall. ${p} is now in its **final place** and never moves again.`, 9, scene({}, {}, [lo, hi]));
      go(lo, wall - 1);
      go(wall + 1, hi);
    };
    go(0, a.length - 1);
    shot("Sorted in place. A good pivot halves the work each time, giving O(n log n) on average.", undefined, scene({}));
    return frames;
  },
};
