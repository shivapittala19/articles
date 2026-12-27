import type { Chips, Edge, Graph, Grid, Node, Row, Stack, Tone, Tones, Val } from "./types.ts";

export const row = (values: Val[], more: Partial<Row> = {}): Row => ({ type: "row", values: [...values], ...more });
export const grid = (rows: Val[][], more: Partial<Grid> = {}): Grid => ({ type: "grid", rows, ...more });
export const stack = (items: Val[], more: Partial<Stack> = {}): Stack => ({ type: "stack", items: [...items], ...more });
export const chips = (items: Chips["items"], more: Partial<Chips> = {}): Chips => ({ type: "chips", items: [...items], ...more });

/** Paint many positions with one colour: tint({}, [0, 1], "done"). */
export const tint = (base: Tones, at: Iterable<number | string>, tone: Tone): Tones => {
  const out = { ...base };
  for (const i of at) out[i] = tone;
  return out;
};
export const span = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** Lays out a tree given level by level, with null for gaps. Ids are positions in that list. */
export function heapTree(vals: (Val | null)[], look: (i: number) => Partial<Node> = () => ({}), edge: (child: number) => Partial<Edge> = () => ({}), gap = 62): Graph {
  const nodes: Node[] = [], edges: Edge[] = [];
  let depth = 0;
  vals.forEach((v, i) => {
    if (v === null) return;
    const d = Math.floor(Math.log2(i + 1)), at = i + 1 - 2 ** d;
    depth = Math.max(depth, d);
    nodes.push({ id: i, text: v, x: ((at + 0.5) / 2 ** d) * 340, y: 22 + d * gap, ...look(i) });
    if (i) edges.push({ a: (i - 1) >> 1, b: i, ...edge(i) });
  });
  return { type: "graph", h: 22 + depth * gap + 36, nodes, edges };
}
