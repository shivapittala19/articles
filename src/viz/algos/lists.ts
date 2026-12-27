import { film, type Edge, type Graph, type Node, type Tone, type Viz } from "../types.ts";

const line = (vals: (string | number)[], tone: (i: number) => Tone | undefined, note: (i: number) => string, edges: Edge[]): Graph => {
  const gap = 340 / vals.length;
  const nodes: Node[] = vals.map((v, i) => ({ id: i, text: v, x: gap * (i + 0.5), y: 40, box: true, tone: tone(i), note: note(i) }));
  return { type: "graph", h: 84, nodes, edges };
};

export const reverse: Viz = {
  title: "Reversing a linked list",
  code: `def reverse(head):
    prev, cur = None, head
    while cur:
        nxt = cur.next
        cur.next = prev
        prev = cur
        cur = nxt
    return prev`,
  inputs: [{ name: "list", kind: "ints", value: "1, 2, 3, 4", size: 6 }],
  run(vals: number[]) {
    const { frames, shot } = film(), n = vals.length;
    const flipped = new Set<number>();
    const scene = (prev: number, cur: number, nxt = -1) => {
      const e: Edge[] = [];
      for (let i = 0; i < n - 1; i++) e.push(flipped.has(i + 1) ? { a: i + 1, b: i, arrow: true, tone: "done" } : { a: i, b: i + 1, arrow: true, tone: flipped.has(i) || (i === 0 && flipped.has(0)) ? "out" : undefined });
      // Once a node points backwards, its old forward link is gone.
      const kept = e.filter((x) => !(Number(x.b) > Number(x.a) && flipped.has(Number(x.a))));
      return [line(vals, (i) => (i === cur ? "look" : i <= prev ? "done" : i === nxt ? "range" : undefined), (i) => [i === prev && "prev", i === cur && "cur", i === nxt && "nxt"].filter(Boolean).join(" "), kept)];
    };
    shot("`cur` starts at the head. `prev` is nothing yet, because the head will become the new tail.", 2, scene(-1, 0));
    for (let i = 0; i < n; i++) {
      shot(i < n - 1 ? "Save the next node first. After the flip, we'd have no way to reach it." : "There is no next node this time.", 4, scene(i - 1, i, i + 1));
      flipped.add(i);
      shot(i ? `Flip the arrow: ${vals[i]} now points back at ${vals[i - 1]}.` : `Flip the arrow: ${vals[i]} now points at nothing.`, 5, scene(i - 1, i, i + 1));
      shot("Step both pointers forward.", [6, 7], scene(i, i + 1));
    }
    shot(`\`cur\` ran off the end, so \`prev\` is the new head: **${[...vals].reverse().join(", ")}**. One pass, three pointers, no extra list.`, 8, scene(n - 1, -1));
    return frames;
  },
};

export const cycle: Viz = {
  title: "Fast and slow pointers find a loop",
  code: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
  run() {
    const { frames, shot } = film();
    const pos = [[28, 40], [90, 40], [152, 40], [214, 40], [290, 62], [290, 124], [214, 146], [152, 110]];
    const next = [1, 2, 3, 4, 5, 6, 7, 2];
    const scene = (s: number, f: number, hit = false): Graph[] => [{
      type: "graph", h: 185,
      nodes: pos.map(([x, y], i) => ({ id: i, text: i + 1, x, y, tone: hit && i === s ? "done" : i === s && i === f ? "look" : i === s ? "range" : i === f ? "clash" : undefined, note: [i === s && "slow", i === f && "fast"].filter(Boolean).join(" ") })),
      edges: next.map((b, a) => ({ a, b, arrow: true })),
    }];
    let s = 0, f = 0;
    shot("Both start at the head. The last node points back to node 3, so there is a loop, but the code can't see that yet.", 2, scene(0, 0));
    for (let i = 0; ; i++) {
      s = next[s];
      f = next[next[f]];
      if (s === f) {
        shot(`They met at node ${s + 1}. In a straight list, fast would have reached the end, so **there is a loop**.`, [6, 7], scene(s, f, true));
        return frames;
      }
      shot(i < 2 ? "Slow takes one step, fast takes two." : "Inside the loop, fast gains one node on slow every turn. It can't jump over slow, so they must meet.", [4, 5], scene(s, f));
    }
  },
};
