import { film, type Tone, type Viz } from "../types.ts";
import { chips, heapTree, row, stack, tint } from "../help.ts";

const T = [8, 3, 10, 1, 6, null, 14];

export const traverse: Viz = {
  title: "Three ways to walk a tree",
  code: `def walk(node):
    if not node:
        return
    # preorder: visit here
    walk(node.left)
    # inorder: visit here
    walk(node.right)
    # postorder: visit here`,
  inputs: [{ name: "order", kind: "pick", value: "inorder", options: ["preorder", "inorder", "postorder"] }],
  run(order: string) {
    const { frames, shot } = film(), out: number[] = [], done = new Set<number>(), path: number[] = [];
    const scene = (now?: number) => [heapTree(T, (i) => ({ tone: (i === now ? "look" : done.has(i) ? "done" : path.includes(i) ? "range" : undefined) as Tone })), chips(out, { label: "visited", empty: "nothing yet", tones: tint({}, out.keys(), "done") })];
    const visit = (i: number, line: number, why: string) => {
      out.push(T[i]!);
      shot(why, line, scene(i));
      done.add(i);
    };
    const go = (i: number) => {
      if (T[i] == null) return;
      path.push(i);
      if (order === "preorder") visit(i, 4, `Visit ${T[i]} **before** its children.`);
      else shot(`Arrive at ${T[i]}. Go left before doing anything else.`, 5, scene(i));
      go(2 * i + 1);
      if (order === "inorder") visit(i, 6, `Everything to the left of ${T[i]} is finished. Visit ${T[i]}, then go right.`);
      go(2 * i + 2);
      if (order === "postorder") visit(i, 8, `Both sides of ${T[i]} are finished, so visit ${T[i]} **last**.`);
      path.pop();
    };
    go(0);
    const why: Record<string, string> = { preorder: "Parents come before children, which is the order you need to copy a tree.", inorder: "This tree is a search tree, so inorder gives the values **sorted**.", postorder: "Children come before parents, which is the order you need for heights, sizes and deleting." };
    shot(`${out.join(", ")}. ${why[order]}`, undefined, scene());
    return frames;
  },
};

export const levels: Viz = {
  title: "Level by level with a queue",
  code: `def level_order(root):
    out, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:  queue.append(node.left)
            if node.right: queue.append(node.right)
        out.append(level)
    return out`,
  run() {
    const { frames, shot } = film(), q = [0], out: string[] = [], done = new Set<number>();
    const scene = (now?: number) => [heapTree(T, (i) => ({ tone: (i === now ? "look" : done.has(i) ? "done" : q.includes(i) ? "range" : undefined) as Tone })), chips(q.map((i) => T[i]!), { label: "queue, front first" }), chips(out, { label: "levels", empty: "none yet", tones: tint({}, out.keys(), "done") })];
    shot("Put the root in the queue.", 2, scene());
    while (q.length) {
      const size = q.length, level: number[] = [];
      shot(`The queue holds exactly one level: ${size} node${size > 1 ? "s" : ""}. Remember that count before adding children.`, [4, 5], scene());
      for (let s = 0; s < size; s++) {
        const i = q.shift()!, kids = [2 * i + 1, 2 * i + 2].filter((c) => T[c] != null);
        level.push(T[i]!);
        q.push(...kids);
        shot(`Take ${T[i]} from the front. ${kids.length ? `Add ${kids.map((c) => T[c]).join(" and ")} to the back.` : "It has no children."}`, kids.length ? [6, 7, 8, 9] : [6, 7], scene(i));
        done.add(i);
      }
      out.push(`[${level.join(", ")}]`);
    }
    shot("The queue is empty and every level is collected. Each node goes in and out once: O(n).", 11, scene());
    return frames;
  },
};

export const search: Viz = {
  title: "Searching and inserting in a BST",
  code: `def insert(node, x):
    if not node:
        return Node(x)
    if x < node.val:
        node.left = insert(node.left, x)
    elif x > node.val:
        node.right = insert(node.right, x)
    return node`,
  inputs: [
    { name: "values", kind: "ints", value: "8, 3, 10, 1, 6, 14", size: 9, unique: true },
    { name: "insert", kind: "int", value: "7" },
  ],
  run(vals: number[], x: number) {
    const { frames, shot } = film(), t: (number | null)[] = Array(31).fill(null);
    for (const v of vals) {
      let i = 0;
      while (i < 31 && t[i] !== null) i = v < t[i]! ? 2 * i + 1 : 2 * i + 2;
      if (i >= 31) {
        shot(`These values make a tree more than five levels deep, which is too tall to draw. That is also the weakness of a plain BST: **sorted input makes a long chain**. Try the values in a more mixed order.`, undefined, [row(vals, { index: false, tones: tint({}, vals.keys(), "clash") })]);
        return frames;
      }
      t[i] = v;
    }
    const path: number[] = [], out = new Set<number>();
    const ban = (i: number) => { if (i < 31 && t[i] !== null) (out.add(i), ban(2 * i + 1), ban(2 * i + 2)); };
    const scene = (now?: number, tone: Tone = "look") => [heapTree(t, (i) => ({ tone: (i === now ? tone : path.includes(i) ? "range" : out.has(i) ? "out" : undefined) as Tone }), (c) => (path.includes(c) || c === now ? { tone: "range" } : {}), 54)];
    let i = 0;
    while (i < 31 && t[i] !== null) {
      const v = t[i]!;
      if (v === x) {
        shot(`${x} is already here, so there is nothing to insert.`, 8, scene(i, "done"));
        return frames;
      }
      ban(x < v ? 2 * i + 2 : 2 * i + 1);
      shot(`${x} is ${x < v ? "smaller" : "bigger"} than ${v}, so go ${x < v ? "left" : "right"}. The other side can't contain it.`, x < v ? [4, 5] : [6, 7], scene(i));
      path.push(i);
      i = x < v ? 2 * i + 1 : 2 * i + 2;
    }
    if (i >= 31) {
      shot("There is an empty spot, but it's below what fits on screen. Try a different number.", undefined, scene());
      return frames;
    }
    t[i] = x;
    shot(`An empty spot. This is the only place ${x} can go. We took ${path.length} step${path.length > 1 ? "s" : ""}, one per level.`, [2, 3], scene(i, "done"));
    return frames;
  },
};

export const heap: Viz = {
  title: "A min-heap: push, then pop",
  code: `def push(heap, x):
    heap.append(x)
    i = len(heap) - 1
    while i and heap[i] < heap[(i - 1) // 2]:
        swap(i, (i - 1) // 2)
        i = (i - 1) // 2

def pop(heap):
    swap(0, len(heap) - 1)
    smallest = heap.pop()
    sift_down(0)      # swap with the smaller child
    return smallest`,
  inputs: [{ name: "push this", kind: "int", value: "2", min: 0 }],
  run(x: number) {
    const { frames, shot } = film(), h = [3, 5, 8, 9, 7, 12];
    const scene = (t: Record<number, Tone> = {}) => [heapTree(h, (i) => ({ tone: t[i] })), row(h, { label: "the same heap as an array", tones: t })];
    const swap = (a: number, b: number) => ([h[a], h[b]] = [h[b], h[a]]);
    shot("Every parent is smaller than its children, so the smallest value is always on top. The tree lives in a plain array.", undefined, scene({ 0: "done" }));
    h.push(x);
    let i = h.length - 1;
    shot(`Push ${x} into the next free position. The shape stays perfect, but the order may be broken.`, 2, scene({ [i]: "look" }));
    while (i) {
      const p = (i - 1) >> 1;
      if (h[i] >= h[p]) {
        shot(`${h[i]} is not smaller than its parent ${h[p]}. The order holds, so stop.`, 4, scene({ [i]: "done", [p]: "range" }));
        break;
      }
      shot(`${h[i]} is smaller than its parent ${h[p]}. Swap them.`, [4, 5], scene({ [i]: "look", [p]: "clash" }));
      swap(i, p);
      i = p;
    }
    if (!i) shot(`${x} reached the top. It is the new smallest.`, 6, scene({ 0: "done" }));
    const small = h[0];
    shot(`Now pop. The answer is on top: ${small}. Move the last value into its place.`, 9, scene({ 0: "done", [h.length - 1]: "look" }));
    swap(0, h.length - 1);
    h.pop();
    i = 0;
    while (true) {
      const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < h.length), c = kids.sort((a, b) => h[a] - h[b])[0];
      if (c === undefined || h[c] >= h[i]) break;
      shot(`${h[i]} is bigger than ${h[c]}, its smaller child. Swap down.`, 11, scene({ [i]: "look", [c]: "clash" }));
      swap(i, c);
      i = c;
    }
    shot(`Order restored, and **${small}** is returned. Both operations follow one path from top to bottom: O(log n).`, 12, scene({ [i]: "done" }));
    return frames;
  },
};

export const trie: Viz = {
  title: "Building a trie, then searching it",
  code: `def insert(word):
    node = root
    for ch in word:
        node = node.kids.setdefault(ch, Node())
    node.is_word = True

def starts_with(prefix):
    node = root
    for ch in prefix:
        if ch not in node.kids:
            return False
        node = node.kids[ch]
    return True`,
  run() {
    const { frames, shot } = film();
    type N = { id: string; end: boolean };
    const seen = new Map<string, N>([["", { id: "", end: false }]]);
    const pos: Record<string, [number, number]> = { "": [170, 22], c: [105, 78], ca: [70, 134], car: [40, 190], cat: [100, 190], card: [40, 246], cu: [160, 134], cup: [160, 190], d: [255, 78], do: [255, 134], dog: [255, 190] };
    const scene = (path: string, now: string, tone: Tone = "look") => [
      { type: "graph" as const, h: 272, nodes: [...seen.values()].map((n) => ({ id: n.id, text: n.id ? n.id.at(-1)! : "root", x: pos[n.id][0], y: pos[n.id][1], tone: (n.id === now ? tone : path.startsWith(n.id) && n.id ? "range" : n.end ? "done" : undefined) as Tone })), edges: [...seen.keys()].filter(Boolean).map((k) => ({ a: k.slice(0, -1), b: k, tone: (path.startsWith(k) ? "range" : undefined) as Tone })) },
    ];
    for (const w of ["car", "cat", "card", "cup", "dog"]) {
      let shared = 0;
      for (let i = 1; i <= w.length; i++) if (seen.has(w.slice(0, i))) shared = i;
      if (shared) shot(`Insert **${w}**. The path \`${w.slice(0, shared)}\` already exists, so reuse it.`, [3, 4], scene(w.slice(0, shared), w.slice(0, shared)));
      for (let i = shared + 1; i <= w.length; i++) seen.set(w.slice(0, i), { id: w.slice(0, i), end: false });
      seen.get(w)!.end = true;
      shot(`${shared ? "Add" : `Insert **${w}**. Add`} ${[...w.slice(shared)].map((c) => `\`${c}\``).join(", ")}, and mark the last letter as the end of a word.`, [4, 5], scene(w, w, "done"));
    }
    for (let i = 1; i <= 2; i++) shot(`Does anything start with **ca**? Follow \`${"ca"[i - 1]}\`.`, [9, 12], scene("ca".slice(0, i), "ca".slice(0, i)));
    shot("**Yes.** Two steps, however many words are stored. Green nodes under here are the words that match: car, cat and card.", 13, scene("ca", "ca", "done"));
    shot("Does anything start with **cow**? After `c` there is no `o`. **No**, and we know after one letter.", [10, 11], scene("c", "c", "clash"));
    return frames;
  },
};
