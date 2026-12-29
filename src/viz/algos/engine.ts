import { film, type Tone, type Tones, type Viz } from "../types.ts";
import { chips, grid, row as cells, tint } from "../help.ts";
import { link, part, sent, system } from "../clouds.ts";

/** What happens inside a database engine. For the Databases course. */
/** Most rows here aren't arrays, so the places have no numbers. */
const row = (values: Parameters<typeof cells>[0], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const wholeRow = (r: number, n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));

export const pipeline: Viz = {
  title: "One query, five stations",
  code: "",
  inputs: [{ name: "query", kind: "pick", value: "correct", options: ["correct", "comma missing", "wrong column name"] }],
  run(q: string) {
    const { frames, shot } = film(), names = ["Parser", "Analyser", "Planner", "Executor", "Pages"], ids = ["p", "a", "l", "e", "d"];
    const s = (at: number, bad = false) => [system(330, ids.map((id, i) => part(id, 90, 34 + i * 65, names[i], (["fn", "key", "brain", "server", "db"] as const)[i], { w: 96, tone: i === at ? (bad ? "clash" : "look") : i < at ? "done" : undefined })), ids.slice(1).map((id, i) => link(ids[i], id, { tone: i < at ? "done" : undefined })), [sent(1, ids[Math.max(0, at)], bad ? "clash" : "look")])];
    const text = q === "comma missing" ? "SELECT name price, FROM products" : q === "wrong column name" ? "SELECT nam FROM products" : "SELECT name FROM products WHERE price < 200";
    shot(`\`${text}\`. The **parser** reads the text and knows only grammar, not your tables.${q === "comma missing" ? " Here it stumbles: **syntax error at or near \"FROM\"**. The trip ends at the first station." : ""}`, undefined, s(0, q === "comma missing"));
    if (q === "comma missing") return frames;
    shot(`The **analyser** looks up each name in the catalogue: is there such a table, such a column, and may you read it?${q === "wrong column name" ? " There's no column `nam`. **Error**, with a hint: perhaps you meant `name`." : ""}`, undefined, s(1, q === "wrong column name"));
    if (q === "wrong column name") return frames;
    shot("The **planner** compares ways: read the whole table, or use an index? It estimates the rows and takes the cheapest. Most of the difference between fast and slow is decided here.", undefined, s(2));
    shot("The **executor** carries out the plan, step by step.", undefined, s(3));
    shot("It asks for **pages**. Those in memory come at once, the others from disk. Then the rows travel back to you.", undefined, s(4));
    return frames;
  },
};

export const promise: Viz = {
  title: "What goes wrong without each letter",
  code: "",
  inputs: [{ name: "letter", kind: "pick", value: "A: atomic", options: ["A: atomic", "C: consistent", "I: isolated", "D: durable"] }],
  run(l: string) {
    const { frames, shot } = film();
    const s = (a: any, b: any, note: [string, string][], t: Tones = {}, n: Tones = {}) => [row([`Asha ${a}`, `Ravi ${b}`], { label: "accounts", tones: t }), chips(note, { tones: n })];
    if (l[0] === "A") {
      shot("Asha sends ₹100 to Ravi. That's **two** changes.", undefined, s(500, 200, [["step 1", "–"], ["step 2", "–"]]));
      shot("Step 1 takes the money from Asha.", undefined, s(400, 200, [["step 1", "done"], ["step 2", "–"]], { 0: "look" }, { 0: "done" }));
      shot("The program crashes. Without a transaction, ₹100 have left the world.", undefined, s(400, 200, [["step 1", "done"], ["step 2", "never"]], { 0: "clash", 1: "clash" }, { 1: "clash" }));
      shot("With a transaction, the unfinished step is undone. **All or nothing.**", undefined, s(500, 200, [["transaction", "rolled back"]], { 0: "done", 1: "done" }, { 0: "done" }));
    } else if (l[0] === "C") {
      shot("The rule: no balance below 0. `CHECK (balance >= 0)`.", undefined, s(50, 200, [["rule", "balance >= 0"]], {}, { 0: "range" }));
      shot("Asha has ₹50 and wants to send ₹100. The app forgot to check.", undefined, s(-50, 200, [["rule", "broken"]], { 0: "clash" }, { 0: "clash" }));
      shot("The database refuses, and everything is as before. It only knows the rules you've **told** it.", undefined, s(50, 200, [["rule", "holds"]], { 0: "done", 1: "done" }, { 0: "done" }));
    } else if (l[0] === "I") {
      shot("Asha is sending ₹100 to Ravi. Meanwhile a report adds up all balances. The right sum is 700.", undefined, s(500, 200, [["report", "starts"]]));
      shot("The money has left Asha and hasn't reached Ravi yet. Without isolation the report reads exactly now: **600**.", undefined, s(400, 200, [["report", "600"]], { 0: "look" }, { 0: "clash" }));
      shot("With isolation, it doesn't see half-finished work. It gets the old state, or the new one: **700**.", undefined, s(400, 300, [["report", "700"]], { 0: "done", 1: "done" }, { 0: "done" }));
    } else {
      shot("The transfer is finished, and Asha reads \"done\" on her phone.", undefined, s(400, 300, [["app says", "done"]], { 0: "look", 1: "look" }, { 0: "done" }));
      shot("The power fails. If the change was only in memory, it's gone, although we said \"done\".", undefined, s(500, 200, [["app said", "done"]], { 0: "clash", 1: "clash" }, { 0: "clash" }));
      shot("So a database writes the change to a **log on disk** before it says \"done\". After a restart it repeats it.", undefined, s(400, 300, [["log", "Asha 400, Ravi 300"]], { 0: "done", 1: "done" }, { 0: "done" }));
    }
    return frames;
  },
};

export const split: Viz = {
  title: "A page is full: watch it split",
  code: "",
  inputs: [{ name: "keys, one after the other", kind: "ints", value: "10, 40, 20, 30, 50, 60, 25", size: 9, min: 1, max: 99, unique: true }],
  run(list: number[]) {
    const { frames, shot } = film(), room = 3;
    let leaves: number[][] = [[]], splits = 0;
    // Two levels are enough to see the idea: the signposts above are the first keys of all leaves but the first.
    const s = (hot: Record<number, Tone> = {}) => {
      const n = leaves.length, w = leaves.slice(1).map((l) => l[0]), text = leaves.map((l) => l.join(" ") || "–");
      const wide = text.map((t) => t.length * 7.2 + 12), gap = (336 - wide.reduce((a, b) => a + b, 0)) / (n + 1);
      let at = 2;
      const x = wide.map((v) => { const c = at + gap + v / 2; at += gap + v; return c; });
      return [{ type: "graph" as const, h: 150, nodes: [...(n > 1 ? [{ id: "r", text: w.join(" "), x: 170, y: 26, box: true }] : []), ...text.map((t, i) => ({ id: `l${i}`, text: t, x: x[i], y: n > 1 ? 112 : 70, box: true, tone: hot[i] }))], edges: [...(n > 1 ? leaves.map((_, i) => ({ a: "r", b: `l${i}` })) : [])] }];
    };
    shot(`Pages at the bottom hold the keys in order. For the picture, a page has room for only **${room}**. In a real one it's several hundred.`, undefined, s(), { splits });
    for (const k of list) {
      let i = leaves.length - 1;
      while (i > 0 && leaves[i][0] > k) i--;
      leaves[i] = [...leaves[i], k].sort((a, b) => a - b);
      if (leaves[i].length <= room) { shot(`${k} belongs ${leaves.length > 1 ? "into this page" : "here"}. There's room.`, undefined, s({ [i]: "look" }), { splits }); continue; }
      shot(`${k} belongs here too, but that's one too many.`, undefined, s({ [i]: "clash" }), { splits });
      const half = leaves[i].slice(2);
      leaves.splice(i, 1, leaves[i].slice(0, 2), half);
      splits++;
      shot(`**Split.** Half of the keys move to a new page, and its first key, ${half[0]}, goes up as a signpost.`, undefined, s({ [i]: "done", [i + 1]: "done" }), { splits });
    }
    shot(`${splits} split${splits === 1 ? "" : "s"}. If the page above gets full, it splits in the same way. So the tree grows **upwards**, and every leaf stays equally deep. Try rising numbers, then random ones.`, undefined, s(), { splits });
    return frames;
  },
};

export const extendible: Viz = {
  title: "Growing a hash table one bucket at a time",
  code: "",
  inputs: [{ name: "keys", kind: "ints", value: "4, 7, 12, 8, 5, 16", size: 8, min: 0, max: 63, unique: true }],
  run(list: number[]) {
    const { frames, shot } = film(), room = 2;
    type B = { bits: number; items: number[] };
    let bits = 1, dir: B[] = [{ bits: 1, items: [] }, { bits: 1, items: [] }], moved = 0;
    const bin = (n: number, b: number) => (n & ((1 << b) - 1)).toString(2).padStart(b, "0");
    const s = (hot?: B, tone: Tone = "look") => [grid(dir.map((b, i) => [bin(i, bits), b.items.join(", ") || "–", dir.indexOf(b) < i ? "shared" : ""]), { top: ["ends in", "bucket", ""], tones: Object.assign({}, ...dir.map((b, i) => (b === hot ? wholeRow(i, 2, tone) : {}))) })];
    shot("A key goes into the bucket named by the **last bits** of its hash. Here the hash is the number itself, and we look at one bit. Each bucket has room for two.", undefined, s(), { "keys moved": moved });
    for (const k of list) {
      for (let guard = 0; guard < 6; guard++) {
        const b = dir[k & ((1 << bits) - 1)];
        if (b.items.length < room) { b.items.push(k); shot(`${k} is \`${bin(k, 6)}\` and ends in \`${bin(k, bits)}\`.`, undefined, s(b), { "keys moved": moved }); break; }
        shot(`${k} ends in \`${bin(k, bits)}\`, and that bucket is **full**.`, undefined, s(b, "clash"), { "keys moved": moved });
        if (b.bits === bits) {
          if (bits === 4) { shot("This table is as large as fits on the screen.", undefined, s(), { "keys moved": moved }); return frames; }
          dir = [...dir, ...dir]; bits++;
        }
        const x: B = { bits: b.bits + 1, items: [] }, y: B = { bits: b.bits + 1, items: [] };
        for (const v of b.items) { ((v >> b.bits) & 1 ? y : x).items.push(v); moved++; }
        dir = dir.map((d, i) => (d === b ? ((i >> b.bits) & 1 ? y : x) : d));
        shot("Look at **one more bit**, and split only this bucket. The others aren't touched. They're just reached by two entries now.", undefined, s(x, "done"), { "keys moved": moved });
      }
    }
    shot(`Only ${moved} keys had to move in total. A simple table that doubles must move **all** of them each time, and everyone waits.`, undefined, s(), { "keys moved": moved });
    return frames;
  },
};

export const join: Viz = {
  title: "Three ways to join",
  code: "",
  inputs: [{ name: "method", kind: "pick", value: "nested loop", options: ["nested loop", "hash join", "merge join"] }],
  run(how: string) {
    const { frames, shot } = film(), L = [[1, "Asha"], [2, "Ravi"], [3, "Meera"]] as [number, string][], R = [2, 1, 3, 1], out: string[] = [];
    let steps = 0;
    const s = (l: any[], r: any[], a: Tones = {}, b: Tones = {}, extra: any[] = []) => [row(l, { label: "customers", tones: a }), ...extra, row(r, { label: "orders, by customer number", tones: b }), chips(out, { label: "result", empty: "nothing yet" })];
    const names = L.map((x) => `${x[0]} ${x[1]}`), v = () => ({ steps });
    if (how === "nested loop") {
      shot("**Nested loop.** For each customer, look through all orders.", undefined, s(names, R), v());
      L.forEach(([id, n], i) => {
        const hits = R.map((x, j) => (x === id ? j : -1)).filter((j) => j >= 0);
        steps += R.length;
        hits.forEach(() => out.push(n));
        shot(`${n}: look at all ${R.length} orders, find ${hits.length}.`, undefined, s(names, R, { [i]: "look" }, { ...tint({}, R.keys(), "range"), ...tint({}, hits, "done") }), v());
      });
      shot(`3 × 4 = **${steps} steps**. With a million on each side it would be a million million. But with an index on the orders, each look is a short jump, and for **one** customer nothing is quicker.`, undefined, s(names, R), v());
    } else if (how === "hash join") {
      const table: [string, string][] = [];
      const t = (tone: Tones = {}) => [chips(table, { label: "hash table in memory", tones: tone, empty: "empty" })];
      shot("**Hash join.** First, put the **smaller** side into a hash table in memory.", undefined, s(names, R, {}, {}, t()), v());
      L.forEach(([id, n]) => { table.push([String(id), n]); steps++; });
      shot("Three customers, three steps.", undefined, s(names, R, { 0: "range", 1: "range", 2: "range" }, {}, t({ 0: "look", 1: "look", 2: "look" })), v());
      R.forEach((id, j) => {
        steps++; out.push(L[id - 1][1]);
        shot(`An order of customer ${id}: one look into the table.`, undefined, s(names, R, {}, { ...tint({}, Array.from({ length: j }, (_, q) => q), "done"), [j]: "look" }, t({ [id - 1]: "look" })), v());
      });
      shot(`3 + 4 = **${steps} steps**, and each side was read once. That's why it wins for big tables. It needs memory for the smaller side, and an \`=\` in the condition.`, undefined, s(names, R, {}, {}, t()), v());
    } else {
      const S = [...R].sort();
      shot("**Merge join.** Both sides must be sorted. The customers are, the orders aren't.", undefined, s(names, R, { 0: "range", 1: "range", 2: "range" }, { 0: "clash", 1: "clash", 2: "clash", 3: "clash" }), v());
      shot("Sort the orders, or read them from an index, where they're sorted already.", undefined, s(names, S, {}, { 0: "look", 1: "look", 2: "look", 3: "look" }), v());
      let i = 0, j = 0;
      while (i < L.length && j < S.length) {
        steps++;
        if (S[j] === L[i][0]) { out.push(L[i][1]); shot(`${L[i][0]} and ${S[j]} fit. Move on in the orders.`, undefined, s(names, S, { [i]: "look" }, { ...tint({}, Array.from({ length: j }, (_, q) => q), "done"), [j]: "look" }), v()); j++; }
        else { shot(`${S[j]} is larger than ${L[i][0]}. Move on in the customers.`, undefined, s(names, S, { [i]: "out" }, { [j]: "range" }), v()); i++; }
      }
      shot(`Like closing a zip: both sides once, **${steps} steps**. Best if both come sorted anyway, or if the result must be sorted.`, undefined, s(names, S), v());
    }
    return frames;
  },
};

export const planner: Viz = {
  title: "Index or whole table?",
  code: "",
  inputs: [{ name: "status", kind: "pick", value: "open", options: ["open", "done"] }],
  run(st: string) {
    const { frames, shot } = film(), rows = 1000, pages = 100, frac = st === "open" ? 0.02 : 0.98, n = rows * frac;
    const bars = (a: any, b: any, t: Tones = {}) => row([a, b], { label: "estimated cost", bars: true, index: ["table", "index"], tones: t });
    const stat = (t: Tones = {}) => chips([["done", "98%"], ["open", "2%"]], { label: "statistics about orders.status", tones: t });
    const idx = Math.min(n, 1000) * 4 + 2, seq = pages + rows * 0.01;
    shot(`\`SELECT * FROM orders WHERE status = '${st}'\`. There's an index on \`status\`. Should the database use it? It can't try both. It **estimates**.`, undefined, [stat()]);
    shot(`From a sample it knows how common each value is. '${st}' is in ${frac * 100}% of ${rows} rows, so it expects **${n} rows**.`, undefined, [stat({ [st === "open" ? 1 : 0]: "look" })]);
    shot(`Reading the whole table: ${pages} pages in order, price 1 each, and a look at each row. Together **${seq}**.`, undefined, [stat(), bars(seq, 0, { 0: "look" })]);
    shot(`By index: a few steps down, and then a jump to the page of **each** row found. A jump costs 4. ${n} × 4 makes about **${idx}**.`, undefined, [stat(), bars(seq, idx, { 1: "look" })]);
    shot(st === "open" ? `The index is cheaper, so it's used. Now try \`done\`.` : "The **whole table** is cheaper. The index is ignored, and that's right: nearly every page is needed anyway.", undefined, [stat(), bars(seq, idx, st === "open" ? { 0: "out", 1: "done" } : { 0: "done", 1: "clash" })]);
    shot("If the statistics are wrong, so is the choice. That's why `ANALYZE` cures so many slow queries.", undefined, [stat({ 0: "extra", 1: "extra" }), bars(seq, idx)]);
    return frames;
  },
};

export const lostUpdate: Viz = {
  title: "Same level, different database",
  code: "",
  inputs: [{ name: "REPEATABLE READ in", kind: "pick", value: "MySQL", options: ["MySQL", "PostgreSQL"] }],
  run(db: string) {
    const { frames, shot } = film();
    const s = (v: any, a: string, b: string, t?: Tone, x: Tones = {}) => [row([v], { label: "balance", tones: { 0: t } }), chips([["app 1", a], ["app 2", b]], { label: "two withdrawals: 100 and 50", tones: x })];
    shot(`₹500 in the account, and two withdrawals at once. Both transactions run at \`REPEATABLE READ\` in ${db}.`, undefined, s(500, "–", "–"));
    shot("Both read the balance: 500. Both compute in the app.", undefined, s(500, "500 − 100", "500 − 50", "range", { 0: "look", 1: "look" }));
    shot("App 1 writes 400 and commits.", undefined, s(400, "wrote 400", "500 − 50", "look", { 0: "done", 1: "look" }));
    if (db === "MySQL") {
      shot("App 2 writes 450. MySQL lets it. An `UPDATE` works on the newest row, and nobody checks that app 2 had read an **older** one.", undefined, s(450, "wrote 400", "wrote 450", "clash", { 0: "done", 1: "done" }));
      shot("150 were paid out, and the balance fell by 50. The first withdrawal is **lost**, without any error. I ran exactly this on MySQL 9.7.", undefined, s(450, "done", "done", "clash", { 0: "clash", 1: "clash" }));
      shot("The cure works everywhere: `SET balance = balance - 50`. Change it relative to what's there.", undefined, s(350, "− 100", "− 50", "done", { 0: "done", 1: "done" }));
    } else {
      shot("App 2 wants to write 450. PostgreSQL notices that the row changed since app 2's snapshot, and **refuses**: \"could not serialize access due to concurrent update\".", undefined, s(400, "wrote 400", "error", "range", { 0: "done", 1: "clash" }));
      shot("App 2 starts again. Now it reads 400 and writes 350. Right. The price: your code must be ready to repeat.", undefined, s(350, "done", "400 − 50", "done", { 0: "done", 1: "done" }));
      shot("Now choose MySQL. The level has the same name.", undefined, s(350, "done", "done", "done"));
    }
    return frames;
  },
};

export const deadlock: Viz = {
  title: "A deadlock, and how to never have one",
  code: "",
  inputs: [{ name: "locking order", kind: "pick", value: "sender first", options: ["sender first", "smaller name first"] }],
  run(o: string) {
    const { frames, shot } = film(), bad = o === "sender first";
    const s = (edges: [string, string, Tone, string?][], t: Record<string, Tone> = {}) => [{ type: "graph" as const, h: 190, nodes: [{ id: "t1", text: "Transfer 1", x: 60, y: 40, box: true, tone: t.t1 }, { id: "t2", text: "Transfer 2", x: 280, y: 150, box: true, tone: t.t2 }, { id: "A", text: "Asha", x: 280, y: 40, tone: t.A }, { id: "R", text: "Ravi", x: 60, y: 150, tone: t.R }], edges: edges.map(([a, b, tone, text]) => ({ a, b, tone, text, arrow: true })) }];
    shot("Transfer 1 goes from Asha to Ravi, transfer 2 from Ravi to Asha. At the same moment. Each must lock **both** accounts.", undefined, s([]));
    if (bad) {
      shot("Each locks the sender first. Transfer 1 gets Asha, transfer 2 gets Ravi.", undefined, s([["t1", "A", "done", "has"], ["t2", "R", "done", "has"]], { A: "range", R: "range" }));
      shot("Now transfer 1 wants Ravi. He's taken, so it **waits**.", undefined, s([["t1", "A", "done", "has"], ["t2", "R", "done", "has"], ["t1", "R", "clash", "wants"]], { t1: "look" }));
      shot("Transfer 2 wants Asha, and waits too. Follow the arrows: **a circle**. Without help, both wait for ever.", undefined, s([["t1", "A", "done", "has"], ["t2", "R", "done", "has"], ["t1", "R", "clash", "wants"], ["t2", "A", "clash", "wants"]], { t1: "clash", t2: "clash" }));
      shot("The database finds the circle and cancels one: \"deadlock detected\". Its lock is free, and the other goes on. The app repeats the cancelled one.", undefined, s([["t2", "R", "done", "has"], ["t2", "A", "done", "has"]], { t1: "out", t2: "done" }));
    } else {
      shot("The rule: lock in the order of the names, whoever sends. **Both** start with Asha. Transfer 1 is quicker.", undefined, s([["t1", "A", "done", "has"], ["t2", "A", "clash", "wants"]], { t1: "look", t2: "range" }));
      shot("Transfer 2 waits, but it holds **nothing**. So transfer 1 gets Ravi without trouble.", undefined, s([["t1", "A", "done", "has"], ["t1", "R", "done", "has"], ["t2", "A", "clash", "wants"]], { t1: "done", t2: "range" }));
      shot("Transfer 1 is done. Now transfer 2 gets both. A short wait, and **no circle is possible**.", undefined, s([["t2", "A", "done", "has"], ["t2", "R", "done", "has"]], { t1: "out", t2: "done" }));
    }
    return frames;
  },
};

export const skipLocked: Viz = {
  title: "A work queue in one line of SQL",
  code: "",
  inputs: [{ name: "workers use", kind: "pick", value: "FOR UPDATE", options: ["FOR UPDATE", "FOR UPDATE SKIP LOCKED"] }],
  run(how: string) {
    const { frames, shot } = film(), skip = how.includes("SKIP");
    const s = (w: string[], t: Tones, x: Tones = {}) => [row(["job 1", "job 2", "job 3", "job 4"], { label: "jobs", tones: t }), chips([["worker A", w[0]], ["worker B", w[1]], ["worker C", w[2]]], { tones: x })];
    shot(`Three workers ask for the next open job: \`SELECT … ORDER BY id LIMIT 1 ${how}\`.`, undefined, s(["asks", "asks", "asks"], {}, { 0: "look", 1: "look", 2: "look" }));
    shot("Worker A is first and locks job 1.", undefined, s(["job 1", "asks", "asks"], { 0: "look" }, { 0: "done", 1: "look", 2: "look" }));
    if (skip) {
      shot("B finds job 1 locked, **steps over it** and takes job 2. C takes job 3.", undefined, s(["job 1", "job 2", "job 3"], { 0: "look", 1: "look", 2: "look" }, { 0: "done", 1: "done", 2: "done" }));
      shot("Three jobs are done at the same time. If a worker crashes, its transaction ends, the lock is gone, and another one takes the job.", undefined, s(["job 4", "nothing left", "nothing left"], { 0: "done", 1: "done", 2: "done", 3: "look" }, { 0: "look" }));
    } else {
      shot("B and C want job 1 as well, since it's the first. They **wait** until A is finished.", undefined, s(["job 1", "waits", "waits"], { 0: "look" }, { 0: "done", 1: "clash", 2: "clash" }));
      shot("Three workers, and only one works. Add ten more, and nothing gets quicker. Now try the other one.", undefined, s(["job 1", "waits", "waits"], { 0: "look", 1: "out", 2: "out", 3: "out" }, { 1: "clash", 2: "clash" }));
    }
    return frames;
  },
};

export const partitions: Viz = {
  title: "Partitions: skip them, or drop them",
  code: "",
  inputs: [{ name: "what to do", kind: "pick", value: "read one day in March", options: ["read one day in March", "find event 4711", "delete January"] }],
  run(q: string) {
    const { frames, shot } = film(), m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const s = (t: Tones, months = m) => [row(months, { label: "events, one partition for each month", tones: t })];
    shot("One table of events, cut into a piece for each month. For your queries it's still **one** table.", undefined, s({}));
    if (q.startsWith("read")) {
      shot("`WHERE happened >= '2026-03-10' AND happened < '2026-03-11'`. The planner compares that with the limits of each piece.", undefined, s({ 0: "range", 1: "range", 2: "look", 3: "range", 4: "range", 5: "range" }));
      shot("Only March can contain the day. **The other five aren't even opened.** This is called pruning.", undefined, s({ 0: "out", 1: "out", 2: "done", 3: "out", 4: "out", 5: "out" }));
    } else if (q.startsWith("find")) {
      shot("`WHERE id = 4711`. Nothing about the date, so the event could be **anywhere**.", undefined, s({ 0: "look", 1: "look", 2: "look", 3: "look", 4: "look", 5: "look" }));
      shot("Every piece is searched. With 500 pieces, that's 500 searches, and slower than one big table. Cut by a column that's in nearly every query.", undefined, s({ 0: "clash", 1: "clash", 2: "clash", 3: "done", 4: "clash", 5: "clash" }));
    } else {
      shot("In one big table, `DELETE` visits every row of January, writes each into the log, and leaves holes behind. The file stays as large as before.", undefined, s({ 0: "clash" }));
      shot("Here, January is a table of its own. Detach it and `DROP` it: that only removes files. **24 milliseconds** in my test, however many rows.", undefined, s({}, m.slice(1)));
    }
    return frames;
  },
};

export const kinds: Viz = {
  title: "The question decides the index",
  code: "",
  inputs: [{ name: "question", kind: "pick", value: "customer = 42", options: ["customer = 42", "tags contain 'sql'", "room free on these days?", "events of last week"] }],
  run(q: string) {
    const { frames, shot } = film();
    if (q.startsWith("customer")) {
      const v = [7, 13, 42, 42, 58, 91];
      shot("**B-tree.** The values are sorted, each with the address of its row.", undefined, [row(v, { label: "index on customer" })]);
      shot("Sorted means: jump to 42, and read on as long as it's 42.", undefined, [row(v, { label: "index on customer", tones: { 2: "done", 3: "done" }, ptr: { start: 2 } })]);
      shot("The same index answers `<`, `BETWEEN` and `ORDER BY`. That's why it's the default for nearly everything.", undefined, [row(v, { label: "index on customer", band: [1, 4], tones: { 1: "range", 2: "range", 3: "range", 4: "range" } })]);
    } else if (q.startsWith("tags")) {
      const r = [["food", "3"], ["performance", "1"], ["sql", "1, 2"]];
      shot("One row holds **several** values: `{sql, performance}`. Sorting whole rows doesn't help to find one of them.", undefined, [grid([[1, "sql, performance"], [2, "sql"], [3, "food"]], { top: ["row", "tags"] })]);
      shot("**GIN** turns it round: for each single value, a list of the rows it's in.", undefined, [grid(r, { top: ["value", "rows"] })]);
      shot("Look up `sql`: rows 1 and 2. The same for words in a text and for fields in `jsonb`.", undefined, [grid(r, { top: ["value", "rows"], tones: wholeRow(2, 2, "done") })]);
    } else if (q.startsWith("room")) {
      const b = [{ from: 1, to: 4, text: "Asha" }, { from: 6, to: 9, text: "Ravi" }, { from: 11, to: 13, text: "Meera" }];
      const s = (items: any[]) => [{ type: "spans" as const, label: "bookings of one room, by day", max: 14, items }];
      shot("Is the room free from day 8 to 11? \"Overlaps\" has no order, so a sorted list doesn't help.", undefined, s(b));
      shot("**GiST** groups ranges that are close to each other, and remembers for each group what it covers.", undefined, s([...b.map((x) => ({ ...x, tone: "range" })), { from: 1, to: 9, text: "group 1", tone: "extra" }, { from: 11, to: 13, text: "g. 2", tone: "extra" }]));
      shot("The question touches group 1, and there Ravi's stay. **Taken.** The same index can also refuse overlapping bookings from the start.", undefined, s([b[0], { ...b[1], tone: "clash" }, b[2], { from: 8, to: 11, text: "wanted", tone: "look" }]));
    } else {
      const p = ["1–7", "8–14", "15–21", "22–28", "29–35"];
      shot("Events are added at the end, day by day. So neighbouring rows are from neighbouring days.", undefined, [row(p, { label: "blocks of the table, with the days in them" })]);
      shot("**BRIN** notes only the lowest and highest day for each block of 128 pages. That's all. My index had 24 kB instead of 11 MB.", undefined, [row(p, { label: "the whole BRIN index", tones: { 0: "range", 1: "range", 2: "range", 3: "range", 4: "range" } })]);
      shot("\"Days 29 to 35\"? One block fits. The others are skipped, and this one is read completely. It only works if the table is stored in this order.", undefined, [row(p, { label: "the whole BRIN index", tones: { 0: "out", 1: "out", 2: "out", 3: "out", 4: "done" } })]);
    }
    return frames;
  },
};

export const composite: Viz = {
  title: "The order of columns in an index",
  code: "",
  inputs: [{ name: "condition", kind: "pick", value: "customer = 2", options: ["customer = 2", "customer = 2 and day > 5", "day = 5"] }],
  run(q: string) {
    const { frames, shot } = film(), v = [[1, 3], [1, 8], [2, 1], [2, 5], [2, 9], [3, 5], [3, 7]];
    const s = (t: Tones) => [grid(v, { top: ["customer", "day"], label: "index on (customer, day)", tones: t })];
    const mark = (f: (r: number[]) => boolean, yes: Tone, no: Tone) => Object.assign({}, ...v.map((r, i) => wholeRow(i, 2, f(r) ? yes : no)));
    shot("An index on two columns is sorted like a phone book: by the first, and **within** it by the second.", undefined, s({}));
    if (q === "customer = 2") {
      shot("All entries of customer 2 stand together. Jump there and read three.", undefined, s(mark((r) => r[0] === 2, "done", "out")));
      shot("And they come out sorted by day. `ORDER BY day` costs nothing.", undefined, s({ ...mark((r) => r[0] === 2, "done", "out"), "2,1": "look", "3,1": "look", "4,1": "look" }));
    } else if (q.includes("and")) {
      shot("Jump to customer 2, day 5, and read from there to the end of customer 2. **One** entry is read, not three.", undefined, s(mark((r) => r[0] === 2 && r[1] > 5, "done", "out")));
      shot("That's the rule: first the columns with `=`, then the one with a range or the sort order.", undefined, s(mark((r) => r[0] === 2 && r[1] > 5, "done", "out")));
    } else {
      shot("Only the day, without a customer. The fives are **scattered**, as first names are in a phone book.", undefined, s(mark((r) => r[1] === 5, "look", "clash")));
      shot("Everything must be read. For this question you need another index, one that begins with `day`.", undefined, s(mark((r) => r[1] === 5, "done", "clash")));
    }
    return frames;
  },
};

export const explain: Viz = {
  title: "Reading a plan, from the inside out",
  code: "",
  run() {
    const { frames, shot } = film(), n = [["g", "GroupAggregate", 170, 26], ["j", "Hash Join", 170, 92], ["c", "Scan customers", 85, 164], ["h", "Hash", 260, 158], ["o", "Scan orders", 260, 224]] as [string, string, number, number][];
    const e = [["o", "h"], ["h", "j"], ["c", "j"], ["j", "g"]], rows: Record<string, string> = {};
    const s = (hot: string[], done: string[] = []) => [{ type: "graph" as const, h: 252, nodes: n.map(([id, text, x, y]) => ({ id, text, x, y, box: true, tone: (hot.includes(id) ? "look" : done.includes(id) ? "done" : undefined) as Tone | undefined })), edges: e.map(([a, b]) => ({ a, b, arrow: true, text: rows[a], tone: (done.includes(a) ? "done" : undefined) as Tone | undefined })) }];
    shot("A plan is a tree. The text of `EXPLAIN` starts at the top, but the work starts **at the bottom**.", undefined, s([]));
    rows.o = "4";
    shot("`Seq Scan on orders`: read the table, keep the shipped ones. Four rows go up.", undefined, s(["o"]));
    rows.h = "4";
    shot("`Hash`: put them into a table in memory.", undefined, s(["h"], ["o"]));
    rows.c = "6";
    shot("`Seq Scan on customers`: the other side delivers six rows.", undefined, s(["c"], ["o", "h"]));
    rows.j = "4";
    shot("`Hash Join`: look up each customer in the hash. Four pairs.", undefined, s(["j"], ["o", "h", "c"]));
    shot("`GroupAggregate`: count for each name. Three rows, and you see the result.", undefined, s(["g"], ["o", "h", "c", "j"]));
    rows.o = "expected 1, came 90000";
    shot("On a slow query, compare **expected** and **real** rows at each arrow. The first big gap from below is where the planner went wrong.", undefined, s(["o"]));
    return frames;
  },
};

export const clustered: Viz = {
  title: "In InnoDB, the table is an index",
  code: "",
  inputs: [{ name: "search by", kind: "pick", value: "email", options: ["email", "id", "email, only the id is needed"] }],
  run(q: string) {
    const { frames, shot } = film(), em = [["asha@", 3], ["meera@", 1], ["ravi@", 2]], t = [[1, "meera@", "Goa"], [2, "ravi@", "Pune"], [3, "asha@", "Kochi"]];
    const s = (a: Tones, b: Tones, walks: number) => [[grid(em, { label: "index on email: email and primary key", top: ["email", "id"], tones: a }), grid(t, { label: "the table: the tree of the primary key", top: ["id", "email", "city"], tones: b })], { walks }] as const;
    const say = (x: string, [sc, v]: any) => shot(x, undefined, sc, v);
    say("There's no separate heap of rows. The rows lie **inside** the primary key's tree. Every other index holds only the primary key.", s({}, {}, 0));
    if (q === "id") say("`WHERE id = 3`: one walk down, and the whole row is there. Nothing is quicker.", s({}, wholeRow(2, 3, "done"), 1));
    else {
      say("`WHERE email = 'asha@'`: first walk, down the email index. It says: **id 3**.", s(wholeRow(0, 2, "look"), {}, 1));
      if (q === "email") say("The city isn't here. So a **second** walk, down the table's tree. For a thousand hits, that's a thousand second walks.", s(wholeRow(0, 2, "range"), wholeRow(2, 3, "done"), 2));
      else say("`SELECT id`: the index has it already. **No second walk.** That's a covering index, and the reason not to write `SELECT *`.", s(wholeRow(0, 2, "done"), {}, 1));
    }
    say("A long primary key is repeated in **every** index. Use a small, rising number.", s({ "0,1": "look", "1,1": "look", "2,1": "look" }, { "0,0": "look", "1,0": "look", "2,0": "look" }, q === "email" ? 2 : 1));
    return frames;
  },
};

export const gapLock: Viz = {
  title: "Locking what isn't there",
  code: "",
  inputs: [{ name: "isolation level", kind: "pick", value: "REPEATABLE READ", options: ["REPEATABLE READ", "READ COMMITTED"] }],
  run(level: string) {
    const { frames, shot } = film(), rr = level === "REPEATABLE READ", v = ["10", "gap", "20", "gap", "30"];
    const s = (t: Tones, a: string, b: string, x: Tones = {}, vals: any[] = v) => [row(vals, { label: "seats in the index", tones: t }), chips([["transaction 1", a], ["transaction 2", b]], { tones: x })];
    shot("Seats 10, 20 and 30 are taken. 11 to 19 don't exist as rows. They're a **gap**.", undefined, s({}, "–", "–"));
    shot("Transaction 1: `SELECT … WHERE id BETWEEN 12 AND 22 FOR UPDATE`. It finds one row, 20.", undefined, s({ 2: "look" }, "wants 12 to 22", "–", { 0: "look" }));
    if (rr) {
      shot("InnoDB locks the row **and the gaps** on both sides. Otherwise a new row could appear in the range, a phantom.", undefined, s({ 1: "clash", 2: "look", 3: "clash" }, "holds 11 to 29", "–", { 0: "done" }));
      shot("Transaction 2 wants to insert seat 15. It doesn't exist, nobody has it, and still it must **wait**.", undefined, s({ 1: "clash", 2: "look", 3: "clash" }, "holds 11 to 29", "insert 15: waits", { 0: "done", 1: "clash" }));
      shot("If both first lock the gap and then insert, each waits for the other: a deadlock over a seat that doesn't exist. Try `READ COMMITTED`.", undefined, s({ 1: "clash", 3: "clash" }, "insert 14: waits", "insert 15: waits", { 0: "clash", 1: "clash" }));
    } else {
      shot("Here only the row itself is locked. The gaps stay free.", undefined, s({ 2: "look" }, "holds 20", "–", { 0: "done" }));
      shot("Transaction 2 inserts seat 15 at once.", undefined, s({ 1: "done", 2: "look" }, "holds 20", "inserted 15", { 0: "done", 1: "done" }, ["10", "15", "20", "gap", "30"]));
      shot("Fewer waits and fewer deadlocks. The price: if transaction 1 asks again, it sees a new row. Most apps can live with that.", undefined, s({ 1: "extra", 2: "look" }, "sees 15 and 20", "done", { 0: "range", 1: "done" }, ["10", "15", "20", "gap", "30"]));
    }
    return frames;
  },
};

export const undo: Viz = {
  title: "Old versions from the undo",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (v: any[], u: string[], r: string, t: Tones = {}, x: Tones = {}, y?: Tone) => [row(v, { label: "blocks of the table", tones: t }), chips(u, { label: "undo: how it was before", tones: x, empty: "empty" }), chips([["report", r]], { tones: { 0: y } })];
    shot("Three balances, together 600. A long report starts to add them up in Oracle.", undefined, s([100, 200, 300], [], "sum 0", {}, {}, "look"));
    shot("It has read the first.", undefined, s([100, 200, 300], [], "sum 100", { 0: "done" }, {}, "look"));
    shot("Meanwhile, 50 are moved from the first account to the third, and committed. Oracle changes the blocks **in place** and notes the old values in the undo.", undefined, s([50, 200, 350], ["1st was 100", "3rd was 300"], "sum 100", { 0: "look", 2: "look" }, { 0: "look", 1: "look" }));
    shot("The report comes to the third. The block is **newer than the report**. With the 350 it would get 650, which was never true.", undefined, s([50, 200, 350], ["1st was 100", "3rd was 300"], "sum 300", { 1: "done", 2: "clash" }, {}, "look"));
    shot("So it takes the old value from the undo: 300. The sum is **600**, right for the moment when it started. Nobody waited.", undefined, s([50, 200, 350], ["1st was 100", "3rd was 300"], "sum 600", { 2: "range" }, { 1: "done" }, "done"));
    shot("The undo has limited room and is reused. If the report runs for hours, the old value may be gone: `ORA-01555: snapshot too old`.", undefined, s([50, 200, 350], ["other data", "other data"], "ORA-01555", { 2: "clash" }, { 0: "out", 1: "out" }, "clash"));
    return frames;
  },
};

export const rcsi: Viz = {
  title: "One setting against waiting",
  code: "",
  inputs: [{ name: "READ_COMMITTED_SNAPSHOT", kind: "pick", value: "OFF", options: ["OFF", "ON"] }],
  run(on: string) {
    const { frames, shot } = film(), v = on === "ON";
    const s = (cur: any, old: any, w: string, r: string, t?: Tone, x: Tones = {}) => [row([cur], { label: "price in the table", tones: { 0: t } }), ...(v ? [chips(old ? [["last committed", old]] : [], { label: "row versions", empty: "none", tones: { 0: "range" } })] : []), chips([["writer", w], ["reader", r]], { tones: x })];
    shot(`SQL Server with \`READ_COMMITTED_SNAPSHOT ${on}\`. A price is 100.`, undefined, s(100, "", "–", "–"));
    shot("A writer changes it to 120 and hasn't committed yet. The row is locked.", undefined, s(120, 100, "120, not committed", "–", "look", { 0: "look" }));
    if (v) {
      shot("A reader comes. It gets the **last committed version**: 100. At once, without waiting.", undefined, s(120, 100, "120, not committed", "gets 100", "look", { 0: "look", 1: "done" }));
      shot("The writer commits. New readers see 120. Readers and writers never stand in each other's way.", undefined, s(120, "", "committed", "gets 120", "done", { 0: "done", 1: "done" }));
    } else {
      shot("A reader comes. It needs a shared lock, and **waits** for the writer.", undefined, s(120, 100, "120, not committed", "waits", "clash", { 0: "look", 1: "clash" }));
      shot("If the writer goes to lunch now, everyone who reads this row waits as well. It works the other way round, too: a long report stops writers.", undefined, s(120, 100, "at lunch", "waits", "clash", { 0: "clash", 1: "clash" }));
      shot("People then add `NOLOCK`, and read prices that were never true. Switch the setting `ON` instead.", undefined, s(120, 100, "at lunch", "waits", "clash", { 1: "clash" }));
    }
    return frames;
  },
};
