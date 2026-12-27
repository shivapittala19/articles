import { film, type Edge, type Graph, type Node, type Tone, type Viz } from "../types.ts";
import { chips, grid, row, span, stack, tint } from "../help.ts";

// One small undirected graph shared by the traversal lessons.
const P: Record<string, [number, number]> = { A: [170, 24], B: [80, 84], C: [260, 84], D: [36, 160], E: [130, 160], F: [260, 160] };
const L: [string, string][] = [["A", "B"], ["A", "C"], ["B", "D"], ["B", "E"], ["C", "F"], ["E", "F"]];
const near = (n: string) => L.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : [])).sort();
const pic = (tone: (n: string) => Tone | undefined, note: (n: string) => string | number, tree: string[] = []): Graph => ({
  type: "graph", h: 200,
  nodes: Object.entries(P).map(([id, [x, y]]) => ({ id, x, y, tone: tone(id), note: note(id), nx: x > 170 ? 25 : -25, ny: -8 })),
  edges: L.map(([a, b]) => ({ a, b, tone: tree.includes(a + b) || tree.includes(b + a) ? "range" : undefined })),
});

export const bfs: Viz = {
  title: "Breadth-first search",
  code: `def bfs(graph, start):
    dist = {start: 0}
    queue = deque([start])
    while queue:
        node = queue.popleft()
        for nxt in graph[node]:
            if nxt not in dist:
                dist[nxt] = dist[node] + 1
                queue.append(nxt)
    return dist`,
  inputs: [{ name: "start", kind: "pick", value: "A", options: Object.keys(P) }],
  run(start: string) {
    const { frames, shot } = film(), dist: Record<string, number> = { [start]: 0 }, q = [start], done = new Set<string>(), tree: string[] = [];
    const scene = (now?: string) => [pic((n) => (n === now ? "look" : done.has(n) ? "done" : n in dist ? "range" : undefined), (n) => (n in dist ? dist[n] : ""), tree), chips(q, { label: "queue, front first" })];
    shot(`Start at ${start} with distance 0. The number under each node is its distance.`, [2, 3], scene());
    while (q.length) {
      const n = q.shift()!, fresh = near(n).filter((m) => !(m in dist));
      for (const m of fresh) (dist[m] = dist[n] + 1), q.push(m), tree.push(n + m);
      shot(`Take ${n} from the front. ${fresh.length ? `${fresh.join(" and ")} ${fresh.length > 1 ? "are" : "is"} new, so mark ${fresh.length > 1 ? "them" : "it"} ${dist[n] + 1} step${dist[n] ? "s" : ""} away and add to the back.` : "All its neighbours were already seen."}`, fresh.length ? [5, 6, 7, 8, 9] : [5, 6, 7], scene(n));
      done.add(n);
    }
    shot("Everything 1 step away was handled before anything 2 steps away. So the first time BFS reaches a node is by a **shortest path**.", 10, scene());
    return frames;
  },
};

export const dfs: Viz = {
  title: "Depth-first search",
  code: `def dfs(node):
    seen.add(node)
    order.append(node)
    for nxt in graph[node]:
        if nxt not in seen:
            dfs(nxt)`,
  inputs: [{ name: "start", kind: "pick", value: "A", options: Object.keys(P) }],
  run(start: string) {
    const { frames, shot } = film(), order: string[] = [], path: string[] = [], tree: string[] = [], done = new Set<string>();
    const scene = (now?: string) => [pic((n) => (n === now ? "look" : done.has(n) ? "done" : path.includes(n) ? "range" : undefined), (n) => (order.includes(n) ? order.indexOf(n) + 1 : ""), tree), chips(path, { label: "path we are on (the call stack)" })];
    const go = (n: string) => {
      order.push(n);
      path.push(n);
      shot(path.length > 1 ? `Go deeper, into ${n}. Mark it as seen straight away.` : `Start at ${n} and mark it as seen.`, [1, 2, 3], scene(n));
      for (const m of near(n)) if (!order.includes(m)) {
        tree.push(n + m);
        go(m);
        shot(`Back at ${n}. Check whether it has another neighbour we haven't seen.`, [4, 5], scene(n));
      }
      path.pop();
      done.add(n);
      if (!near(n).some((m) => tree.includes(n + m))) shot(`${n} has nowhere new to go. It's finished, so **step back**.`, 5, scene(n));
    };
    go(start);
    shot(`Visit order: ${order.join(", ")}. DFS follows one path to its end before trying another.`, undefined, scene());
    return frames;
  },
};

export const islands: Viz = {
  title: "Counting islands with flood fill",
  code: `def num_islands(grid):
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                count += 1
                sink(r, c)
    return count

def sink(r, c):
    if inside(r, c) and grid[r][c] == 1:
        grid[r][c] = 0
        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):
            sink(r + dr, c + dc)`,
  run() {
    const { frames, shot } = film();
    const g = [[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 0, 0, 0], [0, 1, 1, 0, 1]];
    const own: Record<string, Tone> = {}, tones: Tone[] = ["range", "extra", "done", "clash"];
    let count = 0;
    const scene = (now?: string) => [grid(g.map((r) => r.map((v) => (v ? 1 : 0))), { tones: { ...Object.fromEntries(g.flatMap((r, i) => r.map((v, j) => [`${i},${j}`, v ? undefined : ("out" as Tone)]))), ...own, ...(now ? { [now]: "look" as Tone } : {}) } })];
    shot("1 is land and 0 is water. Cells joined up, down, left or right form one island.", [3, 4], scene());
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
      if (!g[r][c] || own[`${r},${c}`]) continue;
      const t = tones[count++];
      shot(`Land we haven't visited, at row ${r}, column ${c}. That is island number **${count}**.`, [5, 6], scene(`${r},${c}`), { count });
      const fill = (i: number, j: number) => {
        const k = `${i},${j}`;
        if (!g[i]?.[j] || own[k]) return;
        own[k] = t;
        if (i !== r || j !== c) shot("Spread to every piece of land that touches it, so we never count it again.", [11, 12, 13, 14], scene(k), { count });
        fill(i + 1, j); fill(i - 1, j); fill(i, j + 1); fill(i, j - 1);
      };
      fill(r, c);
    }
    shot(`**${count} islands.** Each cell is filled at most once, so the cost is O(rows × columns).`, 8, scene(), { count });
    return frames;
  },
};

export const topo: Viz = {
  title: "Topological sort (Kahn's algorithm)",
  code: `def topo_sort(graph, needs):
    queue = deque(n for n in graph if needs[n] == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            needs[nxt] -= 1
            if needs[nxt] == 0:
                queue.append(nxt)
    return order if len(order) == len(graph) else None`,
  run() {
    const { frames, shot } = film();
    const at: Record<string, [number, number, string]> = { A: [40, 40, "A"], B: [40, 130, "B"], C: [130, 85, "C"], D: [215, 40, "D"], E: [215, 130, "E"], F: [300, 85, "F"] };
    const E: [string, string][] = [["A", "C"], ["B", "C"], ["C", "D"], ["C", "E"], ["D", "F"], ["E", "F"], ["A", "D"]];
    const needs: Record<string, number> = Object.fromEntries(Object.keys(at).map((n) => [n, E.filter((e) => e[1] === n).length]));
    const q = Object.keys(at).filter((n) => !needs[n]), order: string[] = [];
    const scene = (now?: string) => [
      { type: "graph" as const, h: 175, nodes: Object.entries(at).map(([id, [x, y]]) => ({ id, x, y, note: order.includes(id) ? "done" : `needs ${needs[id]}`, tone: (id === now ? "look" : order.includes(id) ? "done" : q.includes(id) ? "range" : undefined) as Tone })), edges: E.map(([a, b]) => ({ a, b, arrow: true, tone: (order.includes(a) ? "out" : undefined) as Tone })) },
      chips(q, { label: "ready" }), chips(order, { label: "order", tones: tint({}, order.keys(), "done"), empty: "nothing yet" }),
    ];
    shot("An arrow from A to C means A must come first. A and B need nothing, so they are ready.", 2, scene());
    while (q.length) {
      const n = q.shift()!;
      order.push(n);
      const next = E.filter((e) => e[0] === n).map((e) => e[1]), free: string[] = [];
      for (const m of next) if (--needs[m] === 0) (q.push(m), free.push(m));
      shot(`Do ${n}. ${next.length ? `${next.join(" and ")} now need${next.length > 1 ? "" : "s"} one thing less.` : "Nothing depends on it."}${free.length ? ` ${free.join(" and ")} ${free.length > 1 ? "are" : "is"} ready.` : ""}`, free.length ? [5, 6, 7, 8, 9, 10] : [5, 6, 7, 8], scene(n));
    }
    shot(`Order: **${order.join(", ")}**. If there had been a cycle, its nodes would never reach zero and the order would come up short.`, 11, scene());
    return frames;
  },
};

export const dsu: Viz = {
  title: "Union-find joins groups",
  code: `def find(x):
    if parent[x] != x:
        parent[x] = find(parent[x])   # shortcut
    return parent[x]

def union(a, b):
    a, b = find(a), find(b)
    if a == b:
        return False
    if size[a] < size[b]:
        a, b = b, a
    parent[b] = a
    size[a] += size[b]
    return True`,
  run() {
    const { frames, shot } = film(), n = 7, par = span(0, n - 1), size = par.map(() => 1);
    const root = (x: number): number => (par[x] === x ? x : root(par[x]));
    const colours: (Tone | undefined)[] = ["range", "extra", "done"];
    const scene = (hot: number[] = [], t: Tone = "look"): any[] => {
      const roots = span(0, n - 1).filter((x) => par[x] === x), nodes: Node[] = [], edges: Edge[] = [];
      const groups = roots.filter((r) => size[r] > 1);
      const width = (x: number): number => Math.max(1, span(0, n - 1).filter((k) => k !== x && par[k] === x).reduce((s, k) => s + width(k), 0));
      const put = (x: number, left: number, d: number) => {
        const w = width(x), g = groups.indexOf(root(x));
        nodes.push({ id: x, x: (left + w / 2) * (340 / n), y: 24 + d * 58, tone: hot.includes(x) ? t : g >= 0 ? colours[g] : undefined });
        if (par[x] !== x) edges.push({ a: x, b: par[x], arrow: true });
        let at = left;
        for (const k of span(0, n - 1)) if (k !== x && par[k] === x) (put(k, at, d + 1), (at += width(k)));
      };
      let at = 0;
      for (const r of roots) (put(r, at, 0), (at += width(r)));
      return [{ type: "graph", h: 170, nodes: nodes.sort((a, b) => Number(a.id) - Number(b.id)), edges }, row(par, { label: "parent" })];
    };
    shot("Everyone starts alone, as their own parent. A group is named after the node at its top.", undefined, scene());
    const join = (a: number, b: number) => {
      let ra = root(a), rb = root(b);
      if (ra === rb) return shot(`union(${a}, ${b}): both lead to ${ra}, so they are **already connected**. In a graph, this edge would close a cycle.`, [7, 8, 9], scene([a, b, ra], "clash"));
      if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
      par[rb] = ra;
      size[ra] += size[rb];
      shot(`union(${a}, ${b}): hang ${rb} under ${ra}.${size[ra] - size[rb] > size[rb] ? " The smaller group goes under the bigger one, which keeps the tree flat." : ""}`, [10, 11, 12, 13], scene([ra, rb]));
    };
    join(0, 1); join(2, 3); join(0, 2); join(4, 5); join(1, 3);
    shot("Now find(3). It points at 2, and 2 points at 0. So the group is 0.", 2, scene([3, 2, 0]));
    par[3] = 0;
    shot("On the way back, point 3 **straight at 0**. The next find takes one step. This is path compression.", 3, scene([3, 0], "done"));
    join(4, 0);
    shot("With both tricks, each operation takes practically constant time, however many nodes there are.", undefined, scene());
    return frames;
  },
};

const W: Record<string, [number, number]> = { A: [30, 98], B: [120, 38], C: [120, 158], D: [225, 38], E: [225, 158], F: [310, 98] };
const WE: [string, string, number][] = [["A", "B", 4], ["A", "C", 1], ["C", "B", 2], ["B", "D", 5], ["C", "E", 8], ["D", "E", 1], ["D", "F", 6], ["E", "F", 2], ["B", "E", 7]];

export const dijkstra: Viz = {
  title: "Dijkstra's shortest paths",
  code: `def dijkstra(graph, start):
    dist = {start: 0}
    heap = [(0, start)]
    while heap:
        d, node = heappop(heap)
        if d > dist[node]:
            continue                 # old entry
        for nxt, w in graph[node]:
            if d + w < dist.get(nxt, inf):
                dist[nxt] = d + w
                heappush(heap, (d + w, nxt))
    return dist`,
  run() {
    const { frames, shot } = film(), dist: Record<string, number> = { A: 0 }, heap: [number, string][] = [[0, "A"]], done = new Set<string>(), via: Record<string, string> = {};
    const scene = (now?: string, hot: string[] = []) => [
      { type: "graph" as const, h: 200, nodes: Object.entries(W).map(([id, [x, y]]) => ({ id, x, y, note: dist[id] ?? "∞", ny: y < 90 ? -27 : 29, tone: (id === now ? "look" : done.has(id) ? "done" : id in dist ? "range" : undefined) as Tone })), edges: WE.map(([a, b, w]) => ({ a, b, text: w, tone: (hot.includes(a + b) || hot.includes(b + a) ? "look" : via[b] === a || via[a] === b ? "range" : undefined) as Tone })) },
      chips(heap.map(([d, n]) => [n, d] as [string, number]), { label: "heap, smallest first" }),
    ];
    shot("A is 0 away from itself. Everything else is infinitely far until we find a way there.", [2, 3], scene());
    while (heap.length) {
      const [d, n] = heap.shift()!;
      if (d > dist[n]) {
        shot(`This entry says ${n} is ${d} away, but we already know a way of length ${dist[n]}. Skip it.`, [6, 7], scene());
        continue;
      }
      const better: string[] = [], hot: string[] = [];
      for (const [a, b, w] of WE) {
        const m = a === n ? b : b === n ? a : null;
        if (!m || done.has(m)) continue;
        hot.push(a + b);
        if (d + w < (dist[m] ?? Infinity)) {
          better.push(`${m} ${dist[m] !== undefined ? `drops from ${dist[m]} to` : "is"} ${d + w}`);
          dist[m] = d + w;
          via[m] = n;
          heap.push([d + w, m]);
        }
      }
      heap.sort((a, b) => a[0] - b[0]);
      shot(`${n} is the closest unfinished node, so **${d} is final**. ${better.length ? `Through ${n}: ${better.join(", ")}.` : "It improves nothing."}`, better.length ? [5, 8, 9, 10, 11] : [5, 8, 9], scene(n, hot));
      done.add(n);
    }
    shot("All distances are final. The blue edges are the shortest paths. This only works when **no weight is negative**.", 12, scene());
    return frames;
  },
};

export const bellman: Viz = {
  title: "Bellman-Ford handles negative weights",
  code: `def bellman_ford(n, edges, start):
    dist = [inf] * n
    dist[start] = 0
    for _ in range(n - 1):
        for a, b, w in edges:
            if dist[a] + w < dist[b]:
                dist[b] = dist[a] + w
    for a, b, w in edges:
        if dist[a] + w < dist[b]:
            return None          # negative cycle
    return dist`,
  run() {
    const { frames, shot } = film();
    const at: Record<string, [number, number]> = { A: [35, 96], B: [130, 38], C: [130, 152], D: [230, 38], E: [305, 110] };
    const E: [string, string, number][] = [["D", "E", 3], ["B", "D", 2], ["C", "B", -3], ["A", "B", 4], ["A", "C", 5]];
    const dist: Record<string, number> = { A: 0 };
    const show = (n: string) => dist[n] ?? "∞";
    const scene = (e?: number, tone: Tone = "look") => [
      { type: "graph" as const, h: 194, nodes: Object.entries(at).map(([id, [x, y]]) => ({ id, x, y, note: show(id), ny: y < 85 ? -27 : 29, tone: (e !== undefined && E[e][1] === id && tone === "done" ? "done" : id in dist ? "range" : undefined) as Tone })), edges: E.map(([a, b, w], i) => ({ a, b, text: w, arrow: true, tone: i === e ? tone : undefined })) },
    ];
    shot("The edge from C to B has weight −3. Dijkstra would finalise B too early. Bellman-Ford simply tries every edge, again and again.", [2, 3], scene());
    for (let round = 1; round <= 4; round++) {
      let changed = 0;
      for (const [i, [a, b, w]] of E.entries()) {
        if (a in dist && dist[a] + w < (dist[b] ?? Infinity)) {
          const old = show(b);
          dist[b] = dist[a] + w;
          changed++;
          shot(`Round ${round}: ${a} to ${b} gives ${dist[a]} ${w < 0 ? "−" : "+"} ${Math.abs(w)} = ${dist[b]}, better than ${old}.`, [6, 7], scene(i, "done"), { round });
        } else if (round === 1) shot(`Round 1: ${a} to ${b} ${a in dist ? "doesn't help." : `can't help yet, because we don't know how to reach ${a}.`}`, [5, 6], scene(i), { round });
      }
      if (!changed) {
        shot(`Round ${round}: nothing changed, so we can stop early. A shortest path has at most n − 1 edges, so **n − 1 rounds** are always enough.`, 4, scene(), { round });
        break;
      }
    }
    shot("One more pass checks for trouble. If any distance could still drop, there would be a negative cycle.", [8, 9, 10, 11], scene());
    return frames;
  },
};

export const kruskal: Viz = {
  title: "Kruskal's minimum spanning tree",
  code: `def kruskal(n, edges):
    total = 0
    for w, a, b in sorted(edges):
        if union(a, b):      # joined two groups
            total += w
    return total`,
  run() {
    const { frames, shot } = film(), par: Record<string, string> = Object.fromEntries(Object.keys(W).map((k) => [k, k]));
    const root = (x: string): string => (par[x] === x ? x : root(par[x]));
    const sorted = [...WE].sort((a, b) => a[2] - b[2]), used: string[] = [], bad: string[] = [];
    let total = 0;
    const scene = (now?: string) => [
      { type: "graph" as const, h: 184, nodes: Object.entries(W).map(([id, [x, y]]) => ({ id, x, y, tone: (used.some((e) => e.includes(id)) ? "done" : undefined) as Tone })), edges: WE.map(([a, b, w]) => ({ a, b, text: w, tone: (a + b === now ? "look" : used.includes(a + b) ? "done" : bad.includes(a + b) ? "out" : undefined) as Tone })) },
      chips(sorted.map(([a, b, w]) => [a + b, w] as [string, number]), { label: "edges, cheapest first", tones: { ...tint({}, used, "done"), ...tint({}, bad, "out"), ...(now ? { [now]: "look" as Tone } : {}) } }),
    ];
    shot("Connect every node as cheaply as possible. Sort the edges and always try the cheapest one next.", 3, scene(), { total });
    for (const [a, b, w] of sorted) {
      if (used.length === 5) break;
      const ok = root(a) !== root(b);
      shot(ok ? `${a}–${b} costs ${w} and joins two separate groups. **Take it.**` : `${a}–${b} costs ${w}, but ${a} and ${b} are already connected. It would only make a loop, so skip it.`, ok ? [4, 5] : 4, scene(a + b), { total: ok ? total + w : total });
      if (ok) (par[root(a)] = root(b)), used.push(a + b), (total += w);
      else bad.push(a + b);
    }
    shot(`Five edges connect six nodes, for a total of **${total}**. No cheaper way exists.`, 6, scene(), { total });
    return frames;
  },
};

export const bridges: Viz = {
  title: "Finding bridges with low-link values",
  code: `def dfs(node, parent):
    order[node] = low[node] = next(clock)
    for nxt in graph[node]:
        if nxt == parent:
            continue
        if nxt in order:
            low[node] = min(low[node], order[nxt])
        else:
            dfs(nxt, node)
            low[node] = min(low[node], low[nxt])
            if low[nxt] > order[node]:
                bridges.append((node, nxt))`,
  run() {
    const { frames, shot } = film();
    const at: Record<string, [number, number]> = { A: [40, 40], B: [40, 150], C: [125, 95], D: [215, 95], E: [300, 40], F: [300, 150] };
    const E = [["A", "B"], ["B", "C"], ["A", "C"], ["C", "D"], ["D", "E"], ["E", "F"], ["D", "F"]];
    const adj = (n: string) => E.flatMap(([a, b]) => (a === n ? [b] : b === n ? [a] : [])).sort();
    const ord: Record<string, number> = {}, low: Record<string, number> = {}, tree: string[] = [], cut: string[] = [], path: string[] = [];
    let clock = 0;
    const has = (l: string[], a: string, b: string) => l.includes(a + b) || l.includes(b + a);
    const scene = (now?: string, back = "") => [{ type: "graph" as const, label: "next to each node: order, low", h: 190, nodes: Object.entries(at).map(([id, [x, y]]) => ({ id, x, y, note: id in ord ? `${ord[id]}, ${low[id]}` : "", ny: y < 120 ? -27 : 29, tone: (id === now ? "look" : path.includes(id) ? "range" : id in ord ? "done" : undefined) as Tone })), edges: E.map(([a, b]) => ({ a, b, tone: (has(cut, a, b) ? "clash" : back && has([back], a, b) ? "extra" : has(tree, a, b) ? "range" : undefined) as Tone })) }];
    const go = (n: string, up: string) => {
      ord[n] = low[n] = ++clock;
      path.push(n);
      shot(`Reach ${n}. It is number ${clock} in visiting order, and its low value starts the same.`, 2, scene(n));
      for (const m of adj(n)) {
        if (m === up) continue;
        if (m in ord) {
          if (ord[m] < ord[n]) {
            low[n] = Math.min(low[n], ord[m]);
            shot(`${n} has another way back to ${m}, which came earlier. Low of ${n} drops to ${low[n]}.`, [6, 7], scene(n, n + m));
          }
          continue;
        }
        tree.push(n + m);
        go(m, n);
        low[n] = Math.min(low[n], low[m]);
        if (low[m] > ord[n]) {
          cut.push(n + m);
          shot(`Nothing below ${m} can get back to ${n} or earlier (low ${low[m]} is more than ${ord[n]}). So ${n}–${m} is a **bridge**.`, [11, 12], scene(n));
        } else shot(`Back at ${n}. ${m} can reach as far back as number ${low[m]}, so ${n}–${m} is on a loop and is safe.`, [10, 11], scene(n));
      }
      path.pop();
    };
    go("A", "");
    shot("One bridge, found with a single DFS in O(V + E). Remove it and the network splits in two.", undefined, scene());
    return frames;
  },
};
