import { film, type Tone, type Viz } from "../types.ts";

export const meetings: Viz = {
  title: "The most meetings one room can hold",
  code: `def max_meetings(meetings):
    meetings.sort(key=lambda m: m[1])   # by end time
    count, free_at = 0, 0
    for start, end in meetings:
        if start >= free_at:
            count += 1
            free_at = end
    return count`,
  run() {
    const { frames, shot } = film(), m = [[1, 4], [3, 5], [0, 6], [5, 7], [3, 9], [6, 10], [8, 11]];
    const t: (Tone | undefined)[] = m.map(() => undefined);
    let free = 0, count = 0;
    const scene = (now?: number, line = true) => [{ type: "spans" as const, max: 11, at: line ? free : undefined, items: m.map(([from, to], i) => ({ from, to, tone: i === now ? ("look" as Tone) : t[i] })) }];
    shot("Sort by when each meeting **ends**. Finishing early leaves the most room for everything else.", 2, scene(undefined, false), { count });
    for (const [i, [s, e]] of m.entries()) {
      const ok = s >= free;
      shot(ok ? `${s}–${e} starts after the room is free at ${free}. **Take it.** The room is now free at ${e}.` : `${s}–${e} starts at ${s}, but the room is busy until ${free}. Skip it.`, ok ? [5, 6, 7] : 5, scene(i), { count: ok ? count + 1 : count, free_at: free });
      if (ok) (count++, (free = e), (t[i] = "done"));
      else t[i] = "out";
    }
    shot(`**${count} meetings.** We never went back on a choice, so after sorting this is one pass.`, 8, scene(), { count });
    return frames;
  },
};

export const mergeSpans: Viz = {
  title: "Merging overlapping intervals",
  code: `def merge(intervals):
    intervals.sort()                    # by start
    out = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= out[-1][1]:
            out[-1][1] = max(out[-1][1], end)
        else:
            out.append([start, end])
    return out`,
  run() {
    const { frames, shot } = film(), a = [[1, 3], [2, 6], [5, 7], [9, 11], [10, 14], [15, 18]];
    const out = [[...a[0]]], tones: (Tone | undefined)[] = a.map(() => undefined);
    const scene = (now?: number) => [
      { type: "spans" as const, label: "sorted by start", max: 18, items: a.map(([from, to], i) => ({ from, to, tone: i === now ? ("look" as Tone) : tones[i] })) },
      { type: "spans" as const, label: "merged", max: 18, items: out.map(([from, to], i) => ({ from, to, tone: (i === out.length - 1 && now !== undefined ? "range" : "done") as Tone })) },
    ];
    tones[0] = "out";
    shot("After sorting by start, an interval can only overlap the **last** one we kept.", [2, 3], scene());
    for (let i = 1; i < a.length; i++) {
      const [s, e] = a[i], last = out.at(-1)!;
      if (s <= last[1]) {
        const old = last[1];
        last[1] = Math.max(old, e);
        shot(`${s}–${e} starts before ${old}, so it overlaps. Stretch the last interval to end at ${last[1]}.`, [5, 6], scene(i));
      } else {
        out.push([s, e]);
        shot(`${s}–${e} starts after ${last[1]}. There is a gap, so begin a new interval.`, [7, 8], scene(i));
      }
      tones[i] = "out";
    }
    shot(`${a.length} intervals became **${out.length}**. Sorting costs O(n log n) and the sweep is O(n).`, 9, scene());
    return frames;
  },
};
