import { film, type Edge, type Graph, type Node, type Tone, type Viz } from "../types.ts";
import { chips, grid, row } from "../help.ts";

export const btree: Viz = {
  title: "Finding one row in a B+ tree",
  code: "",
  inputs: [{ name: "id to find", kind: "int", value: "58", min: 1, max: 99 }],
  run(want: number) {
    const { frames, shot } = film();
    const mids = [[12, 24], [47, 60], [81, 92]], root = [36, 70];
    const leaves = [[3, 8], [12, 19], [24, 31], [36, 40], [47, 53, 58], [60, 66], [70, 77], [81, 88], [92, 97]];
    const x = (i: number, n: number) => 20 + ((i + 0.5) / n) * 300;
    let reads = 0;
    const scene = (tone: Record<string, Tone>): Graph[] => {
      const nodes: Node[] = [{ id: "r", text: root.join("  "), x: 170, y: 22, box: true, tone: tone.r }], edges: Edge[] = [];
      mids.forEach((m, i) => { nodes.push({ id: `m${i}`, text: m.join("  "), x: x(i, 3), y: 96, box: true, tone: tone[`m${i}`] }); edges.push({ a: "r", b: `m${i}`, tone: tone[`m${i}`] ? "look" : undefined }); });
      leaves.forEach((l, i) => { nodes.push({ id: `l${i}`, text: l[0], x: 14 + i * 39, y: 176, tone: tone[`l${i}`] }); edges.push({ a: `m${Math.floor(i / 3)}`, b: `l${i}`, tone: tone[`l${i}`] ? "look" : undefined }); });
      return [{ type: "graph", h: 204, nodes, edges }];
    };
    const pick = (keys: number[]) => keys.filter((k) => want >= k).length;
    const say = (s: string, sc: any) => shot(s, undefined, sc, { "pages read": reads });
    say(`Find the row with id **${want}**. Each box is one **page** on disk, 8 KB in PostgreSQL. Reading a page is the slow part, so we count pages.`, scene({}));
    reads++; const a = pick(root);
    say(`Read the root. ${a === 0 ? `${want} is below 36, so go left.` : a === 1 ? `${want} is from 36 up to 69, so go to the middle.` : `${want} is 70 or more, so go right.`}`, scene({ r: "look" }));
    reads++; const b = pick(mids[a]), leaf = a * 3 + b;
    say(`Read the next page. The signs ${mids[a].join(" and ")} point to child ${b + 1}.`, scene({ r: "range", [`m${a}`]: "look" }));
    reads++; const found = leaves[leaf].includes(want);
    say(`Read the leaf. It holds ${leaves[leaf].join(", ")}. ${found ? `**${want} is here**, with a pointer to the row.` : `${want} isn't here, so it **isn't in the table**. We know for sure after ${reads} pages.`}`, [...scene({ r: "range", [`m${a}`]: "range", [`l${leaf}`]: found ? "done" : "clash" }), row(leaves[leaf], { label: "inside that leaf", tones: Object.fromEntries(leaves[leaf].map((k, i) => [i, k === want ? "done" : undefined])) })]);
    say("A real page holds hundreds of keys, not two. With 300 in each, three levels reach 300 × 300 × 300 = **27 million rows**. The top levels stay in memory, so finding one row often costs a single disk read.", scene({ r: "range" }));
    say("The leaves are also linked in order. So `BETWEEN 40 AND 60` finds 40 once, then walks right. A hash index can't do that.", scene({ l3: "done", l4: "done", l5: "done" }));
    return frames;
  },
};

export const mvcc: Viz = {
  title: "Readers and writers, without waiting",
  code: "",
  run() {
    const { frames, shot } = film();
    const head = ["balance", "made by", "ended by"];
    const rows = (r: any[][], t: any = {}) => grid(r, { label: "versions of Asha's row", top: head, tones: t });
    const tx = (a: string, b: string, ta?: Tone, tb?: Tone) => chips([["report", a], ["payment", b]], { label: "transactions", tones: { 0: ta, 1: tb } });
    shot("Asha has ₹500. The row was made by transaction 90. Every row quietly carries two extra numbers: who made it and who ended it.", undefined, [rows([[500, 90, "–"]]), tx("–", "–")]);
    shot("A long report starts, as transaction **100**. It takes a **snapshot**: a note of which transactions had finished at this moment.", undefined, [rows([[500, 90, "–"]], { "0,0": "range" }), tx("100, reading", "–", "range")]);
    shot("A payment, transaction 101, sets the balance to 300. It doesn't change the row. It marks the old one as ended and writes a **new version**.", undefined, [rows([[500, 90, 101], [300, 101, "–"]], { "0,2": "look", "1,0": "look", "1,1": "look" }), tx("100, reading", "101, writing", "range", "look")]);
    shot("The payment commits. New readers see 300.", undefined, [rows([[500, 90, 101], [300, 101, "–"]], { "1,0": "done" }), tx("100, reading", "101, done", "range", "done")]);
    shot("The report reads Asha's row now. Transaction 101 isn't in its snapshot, so it skips that version and sees **500**. Its totals stay consistent, and nobody waited for anybody.", undefined, [rows([[500, 90, 101], [300, 101, "–"]], { "0,0": "range", "1,0": "out", "1,1": "out", "1,2": "out" }), tx("100, sees 500", "101, done", "range", "done")]);
    shot("The report ends. Nobody can see the old version any more. It's a **dead row**, still taking space.", undefined, [rows([[500, 90, 101], [300, 101, "–"]], { "0,0": "clash", "0,1": "clash", "0,2": "clash", "1,0": "done" }), tx("100, done", "101, done", "done", "done")]);
    shot("`VACUUM` comes by and frees the space. A transaction left open for hours stops this, and the table grows and grows. That's the price of not waiting.", undefined, [rows([[300, 101, "–"]], { "0,0": "done" }), tx("–", "–")]);
    return frames;
  },
};

export const wal: Viz = {
  title: "Surviving a power cut",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (mem: any[], log: any[], disk: any[], t: any = {}) => [row(mem, { label: "pages in memory", tones: t.m }), row(log, { label: "the log on disk, only ever added to", tones: t.l }), row(disk, { label: "the table on disk", tones: t.d })];
    shot("Two accounts, ₹500 and ₹200. We move ₹100. The table lives on disk, and the database works on a copy in memory.", undefined, scene(["A 500", "B 200"], ["", "", ""], ["A 500", "B 200"]));
    shot("Change the copy in memory. That's fast, but memory is lost in a power cut.", undefined, scene(["A 400", "B 300"], ["", "", ""], ["A 500", "B 200"], { m: { 0: "look", 1: "look" } }));
    shot("**Before** saying \"done\", write what changed to the log, and wait until it's really on the disk. Adding to the end of one file is the fastest thing a disk can do.", undefined, scene(["A 400", "B 300"], ["A=400", "B=300", "commit"], ["A 500", "B 200"], { m: { 0: "range", 1: "range" }, l: { 0: "look", 1: "look", 2: "look" } }));
    shot("Now tell the customer it worked. The table on disk is still old, and that's fine.", undefined, scene(["A 400", "B 300"], ["A=400", "B=300", "commit"], ["A 500", "B 200"], { l: { 0: "done", 1: "done", 2: "done" }, d: { 0: "extra", 1: "extra" } }));
    shot("**Power cut.** Memory is gone. Only one of the two pages had been saved. On its own, the table has lost ₹100.", undefined, scene(["", ""], ["A=400", "B=300", "commit"], ["A 400", "B 200"], { m: { 0: "clash", 1: "clash" }, l: { 0: "done", 1: "done", 2: "done" }, d: { 0: "clash", 1: "clash" } }));
    shot("On restart, the database reads the log and repeats every change of every transaction that has a `commit`.", undefined, scene(["A 400", "B 300"], ["A=400", "B=300", "commit"], ["A 400", "B 200"], { m: { 0: "look", 1: "look" }, l: { 0: "look", 1: "look", 2: "look" } }));
    shot("Everything is right again. Without the `commit` line the changes would be ignored, as if they never happened. The same log also feeds [replicas](/learn/system-design/replication) and [backups](/learn/system-design/backup-and-recovery).", undefined, scene(["A 400", "B 300"], ["A=400", "B=300", "commit"], ["A 400", "B 300"], { m: { 0: "done", 1: "done" }, l: { 0: "done", 1: "done", 2: "done" }, d: { 0: "done", 1: "done" } }));
    return frames;
  },
};

export const isolation: Viz = {
  title: "Two doctors, one shift",
  code: "",
  inputs: [{ name: "isolation level", kind: "pick", value: "repeatable read", options: ["repeatable read", "serializable"] }],
  run(level: string) {
    const { frames, shot } = film();
    const scene = (on: string[], a: string, b: string, t: any = {}) => [row(on, { label: "on call tonight. At least one is needed.", tones: t.r }), chips([["Asha", a], ["Ravi", b]], { label: "transactions", tones: t.x })];
    shot("Two doctors are on call. The rule: at least one must stay. Both feel ill and press \"leave\" at the same moment.", undefined, scene(["Asha", "Ravi"], "–", "–"));
    shot("Each transaction first counts who is on call. Both see **2**, so both think it's safe.", undefined, scene(["Asha", "Ravi"], "sees 2", "sees 2", { x: { 0: "range", 1: "range" } }));
    shot("Asha's transaction takes Asha off. Ravi's takes Ravi off. They change **different rows**, so neither blocks the other.", undefined, scene(["Asha", "Ravi"], "removes Asha", "removes Ravi", { r: { 0: "look", 1: "look" }, x: { 0: "look", 1: "look" } }));
    if (level === "serializable") {
      shot("Asha commits. The database remembers that Ravi's transaction **read** the row she has just changed, and that hers read his.", undefined, scene(["–", "Ravi"], "committed", "removes Ravi", { r: { 0: "out", 1: "look" }, x: { 0: "done", 1: "look" } }));
      shot("Ravi tries to commit. No order of the two, one after the other, could give this result, so the database **refuses** with a serialization error.", undefined, scene(["–", "Ravi"], "committed", "refused", { r: { 0: "out", 1: "done" }, x: { 0: "done", 1: "clash" } }));
      shot("The app retries Ravi's transaction. This time it counts 1 and says no. The rule holds. The price: your code **must be ready to retry**.", undefined, scene(["–", "Ravi"], "committed", "sees 1, stays", { r: { 0: "out", 1: "done" }, x: { 0: "done", 1: "done" } }));
    } else {
      shot("Both commit. Each one was correct by itself.", undefined, scene(["–", "–"], "committed", "committed", { r: { 0: "clash", 1: "clash" }, x: { 0: "done", 1: "done" } }));
      shot("**Nobody is on call.** This is called write skew. No test with one user will ever show it. Choose `serializable`, or lock the rows you count with `SELECT … FOR UPDATE`.", undefined, scene(["–", "–"], "committed", "committed", { r: { 0: "clash", 1: "clash" }, x: { 0: "clash", 1: "clash" } }));
    }
    return frames;
  },
};

export const lsm: Viz = {
  title: "Writing without ever going back",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (mem: string[], files: string[][], t: any = {}) => [chips(mem, { label: "in memory, sorted", tones: t.m, empty: "empty" }), ...files.map((f, i) => chips(f, { label: `file ${files.length - i} on disk${i === 0 ? ", newest" : ""}`, tones: t[i] }))];
    shot("Cassandra, RocksDB and many others never change a file. New values go into a small sorted table in memory (and into a log, in case of a crash).", undefined, scene(["a=1", "c=4"], [], { m: { 0: "look", 1: "look" } }));
    shot("When it's full, it's written to disk in one go, already sorted. That is one long, fast write.", undefined, scene([], [["a=1", "c=4", "f=2"]], { 0: { 0: "done", 1: "done", 2: "done" } }));
    shot("Time passes. `c` changes to 9, so there are now **two** values for `c`. The old one isn't touched.", undefined, scene(["d=7"], [["b=3", "c=9"], ["a=1", "c=4", "f=2"]], { 0: { 1: "look" }, 1: { 1: "extra" } }));
    shot("To read `c`: look in memory, then in the newest file, then in older ones. The first match wins, so the answer is 9.", undefined, scene(["d=7"], [["b=3", "c=9"], ["a=1", "c=4", "f=2"]], { m: { 0: "out" }, 0: { 1: "done" }, 1: { 0: "out", 1: "out", 2: "out" } }));
    shot("To read `z`, which doesn't exist, it would have to open **every** file. A small [Bloom filter](/learn/system-design/cache-failures) for each file answers \"surely not here\" without touching the disk.", undefined, scene(["d=7"], [["b=3", "c=9"], ["a=1", "c=4", "f=2"]], { m: { 0: "clash" }, 0: { 0: "clash", 1: "clash" }, 1: { 0: "clash", 1: "clash", 2: "clash" } }));
    shot("In the background, **compaction** merges files and drops old values. This is where the work you saved while writing has to be paid.", undefined, scene(["d=7"], [["a=1", "b=3", "c=9", "f=2"]], { 0: { 0: "done", 1: "done", 2: "done", 3: "done" } }));
    return frames;
  },
};

export const inverted: Viz = {
  title: "How a search finds its pages",
  code: "",
  inputs: [{ name: "search for", kind: "pick", value: "red shoes", options: ["red shoes", "running shoes", "red shirt"] }],
  run(q: string) {
    const { frames, shot } = film();
    const docs = ["red running shoes", "blue shoes", "red shirt", "running shirt red"], words = ["blue", "red", "running", "shirt", "shoes"];
    const list = (w: string) => docs.map((d, i) => (d.split(" ").includes(w) ? i + 1 : 0)).filter(Boolean);
    const terms = q.split(" ");
    const table = (t: any = {}) => grid(words.map((w) => { const l = list(w); return [w, l.join(", ")]; }), { label: "word and the products it's in", tones: t });
    const prods = (t: any = {}) => chips(docs.map((d, i) => [i + 1, d] as [number, string]), { label: "products", tones: t });
    shot(`Someone searches for "${q}". Reading every product works for four, but not for four million.`, undefined, [prods()]);
    shot("So prepare in advance. For every word, keep a sorted list of the products that contain it. It's the index at the back of a book.", undefined, [prods(), table()]);
    const mark = (tone: Tone) => Object.fromEntries(terms.flatMap((w) => [[`${words.indexOf(w)},0`, tone], [`${words.indexOf(w)},1`, tone]]));
    shot(`Look up ${terms.map((w) => `**${w}**: ${list(w).join(", ")}`).join(" and ")}. Two quick lookups, however many products there are.`, undefined, [prods(), table(mark("look"))]);
    const both = list(terms[0]).filter((x) => list(terms[1]).includes(x));
    shot(`Walk through both sorted lists together and keep what's in both: **${both.join(", ") || "nothing"}**.`, undefined, [prods(Object.fromEntries(both.map((b) => [b - 1, "done"]))), table(mark("range"))]);
    shot("Then sort by how good the match is. A rare word counts more than a common one, and a word in a short text counts more than in a long one. That's the idea behind **BM25**, the default in Elasticsearch.", undefined, [prods(Object.fromEntries(both.map((b) => [b - 1, "done"]))), table(mark("range"))]);
    return frames;
  },
};
