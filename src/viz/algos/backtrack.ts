import { film, type Edge, type Node, type Viz } from "../types.ts";
import { chips, grid, row, tint } from "../help.ts";

export const subsets: Viz = {
  title: "Every subset, as a tree of choices",
  code: `def subsets(nums):
    out, path = [], []
    def choose(i):
        if i == len(nums):
            out.append(path[:])
            return
        path.append(nums[i])    # take it
        choose(i + 1)
        path.pop()              # undo
        choose(i + 1)           # leave it
    choose(0)
    return out`,
  run() {
    const { frames, shot } = film(), nums = [1, 2, 3];
    const nodes: Node[] = [], edges: Edge[] = [], path: number[] = [], out: string[] = [];
    const place = (d: number, at: number) => ({ x: ((at + 0.5) / 2 ** d) * 340, y: 24 + d * 62 });
    const name = () => (path.length ? path.join("") : "∅");
    const scene = (now: string) => [{ type: "graph" as const, h: 232, nodes: nodes.map((n) => ({ ...n, tone: n.id === now ? ("look" as const) : n.tone })), edges }, chips(out, { label: "subsets found", empty: "none yet", tones: tint({}, out.keys(), "done") })];
    const go = (i: number, at: number, up?: string, how = "") => {
      const id = `${i}.${at}`;
      nodes.push({ id, ...place(i, at), text: name() });
      if (up) edges.push({ a: up, b: id, tone: how === "take" ? "range" : undefined });
      if (i === nums.length) {
        out.push(path.length ? `{${path.join(", ")}}` : "{ }");
        nodes.at(-1)!.tone = "done";
        shot(`All three numbers decided. Save a copy of the path: ${out.at(-1)}.`, [4, 5], scene(id));
        return;
      }
      shot(i ? `Now decide about ${nums[i]}. The path so far is ${path.length ? path.join(", ") : "empty"}.` : `Three numbers, two choices for each: take it or leave it.`, i ? 3 : 11, scene(id));
      path.push(nums[i]);
      go(i + 1, at * 2, id, "take");
      path.pop();
      if (i < 2) shot(`Back up and **undo**: remove ${nums[i]} from the path, then try leaving it out.`, [9, 10], scene(id));
      go(i + 1, at * 2 + 1, id);
    };
    go(0, 0);
    shot("2 × 2 × 2 = 8 subsets. The tree has 2ⁿ leaves, so this is as fast as listing them can be.", 12, scene(""));
    return frames;
  },
};

export const queens: Viz = {
  title: "N-Queens: place, check, undo",
  code: `def place(row):
    if row == n:
        return True
    for col in range(n):
        if safe(row, col):
            board[row] = col
            if place(row + 1):
                return True
            board[row] = None   # undo
    return False`,
  inputs: [{ name: "board size", kind: "pick", value: "4", options: ["4", "5", "6"] }],
  run(size: string) {
    const n = Number(size), { frames, shot } = film(), q: number[] = [];
    const scene = (r?: number, c?: number, t: any = "look", by?: number) => [
      grid(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (q[i] === j ? "♛" : i === r && j === c ? "♛" : ""))), {
        tones: { ...Object.fromEntries(q.map((j, i) => [`${i},${j}`, "range" as const])), ...(by !== undefined ? { [`${by},${q[by]}`]: "extra" as const } : {}), ...(r !== undefined ? { [`${r},${c}`]: t } : {}) },
      }),
    ];
    let tries = 0;
    shot("Put one queen in each row so that no two share a column or a diagonal.", 1, scene());
    const go = (r: number): boolean => {
      if (r === n) return true;
      for (let c = 0; c < n; c++) {
        tries++;
        const by = q.findIndex((j, i) => j === c || Math.abs(j - c) === r - i);
        if (by >= 0) {
          shot(`Row ${r}, column ${c}: attacked by the queen in row ${by}. Skip it.`, 5, scene(r, c, "clash", by), { tries });
          continue;
        }
        q[r] = c;
        shot(`Row ${r}, column ${c} is safe. Place a queen and move to the next row.`, [5, 6, 7], scene(r, c, "look"), { tries });
        if (go(r + 1)) return true;
        q.length = r;
        shot(`Row ${r + 1} had no safe square, so the choice in row ${r} was wrong. **Undo it** and try the next column.`, [9], scene(r, c, "clash"), { tries });
      }
      return false;
    };
    go(0);
    shot(`Solved after ${tries} tries. Checking all ${(n ** n).toLocaleString("en")} arrangements would have taken far longer.`, [2, 3], [grid(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (q[i] === j ? "♛" : ""))), { tones: Object.fromEntries(q.map((j, i) => [`${i},${j}`, "done" as const])) })], { tries });
    return frames;
  },
};
