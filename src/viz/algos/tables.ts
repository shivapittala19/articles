import { film, type Tone, type Tones, type Viz } from "../types.ts";
import { chips, grid, row as cells } from "../help.ts";

/** Tables, SQL and the shape of data. For the Databases course. */
/** Most rows here aren't arrays, so the places have no numbers. */
const row = (values: Parameters<typeof cells>[0], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const paint = (cells: string[], tone: Tone, more: Tones = {}): Tones => ({ ...more, ...Object.fromEntries(cells.map((c) => [c, tone])) });
const wholeRow = (r: number, n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));
const col = (c: number, n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, r) => [`${r},${c}`, tone]));

export const lastWins: Viz = {
  title: "Two people, one file",
  code: "",
  inputs: [{ name: "orders are kept in", kind: "pick", value: "a file", options: ["a file", "a database"] }],
  run(where: string) {
    const { frames, shot } = film(), file = where === "a file";
    const s = (disk: string[], a: string[], d: string[], t: any = {}) => [row(disk, { label: file ? "the file on the shared drive" : "the table", tones: t.f }), chips(a, { label: "on Arjun's screen", tones: t.a, empty: "nothing yet" }), chips(d, { label: "on Divya's screen", tones: t.d, empty: "nothing yet" })];
    shot("Three orders so far. Arjun and Divya both want to add one, at the same time.", undefined, s(["101", "102", "103"], [], []));
    if (file) {
      shot("Both open the file. Each gets a **copy** of everything.", undefined, s(["101", "102", "103"], ["101", "102", "103"], ["101", "102", "103"], { a: { 0: "range", 1: "range", 2: "range" }, d: { 0: "range", 1: "range", 2: "range" } }));
      shot("Arjun adds order 104, Divya adds 105. Neither sees what the other does.", undefined, s(["101", "102", "103"], ["101", "102", "103", "104"], ["101", "102", "103", "105"], { a: { 3: "look" }, d: { 3: "look" } }));
      shot("Arjun saves. The whole file is replaced by his copy.", undefined, s(["101", "102", "103", "104"], ["101", "102", "103", "104"], ["101", "102", "103", "105"], { f: { 3: "done" }, d: { 3: "look" } }));
      shot("Divya saves a second later. Her copy knows nothing about 104. **Arjun's order is gone**, and nobody gets a message.", undefined, s(["101", "102", "103", "105"], ["101", "102", "103", "104"], ["101", "102", "103", "105"], { f: { 3: "clash" }, a: { 3: "clash" } }));
    } else {
      shot("Neither gets a copy. Each sends only the **change**: `INSERT order 104`, `INSERT order 105`.", undefined, s(["101", "102", "103"], ["insert 104"], ["insert 105"], { a: { 0: "look" }, d: { 0: "look" } }));
      shot("The database carries out Arjun's change.", undefined, s(["101", "102", "103", "104"], ["done"], ["insert 105"], { f: { 3: "done" }, a: { 0: "done" }, d: { 0: "look" } }));
      shot("Then Divya's. It adds to what's there **now**. Both orders are safe.", undefined, s(["101", "102", "103", "104", "105"], ["done"], ["done"], { f: { 3: "done", 4: "done" }, a: { 0: "done" }, d: { 0: "done" } }));
    }
    return frames;
  },
};

export const clauses: Viz = {
  title: "What happens to the rows in a query",
  code: "",
  inputs: [{ name: "price below", kind: "int", value: "1000", min: 100, max: 9999 }],
  run(limit: number) {
    const { frames, shot } = film();
    const all = [["Coffee", "grocery", 420], ["Tea", "grocery", 180], ["Tumbler", "kitchen", 150], ["Cooker", "kitchen", 2400], ["Lamp", "home", 1150], ["Blanket", "home", 890]] as [string, string, number][];
    const top = ["name", "category", "price"], t = (rows: any[], tones: Tones = {}, label = "rows") => grid(rows, { top, tones, label });
    shot(`\`SELECT category, count(*), avg(price) FROM products WHERE price < ${limit} GROUP BY category HAVING count(*) > 1 ORDER BY avg(price)\`. It starts with **FROM**: here are all the rows.`, undefined, [t(all)]);
    const keep = all.filter((r) => r[2] < limit);
    shot(`**WHERE** looks at one row after the other and throws out what doesn't fit. ${all.length - keep.length} of ${all.length} go.`, undefined, [t(all, Object.assign({}, ...all.map((r, i) => wholeRow(i, 3, r[2] < limit ? "range" : "out"))))]);
    const cats = [...new Set(keep.map((r) => r[1]))], tone: Record<string, Tone> = { grocery: "look", kitchen: "extra", home: "range" };
    const sorted = cats.flatMap((c) => keep.filter((r) => r[1] === c));
    shot("**GROUP BY** puts rows with the same category on one pile.", undefined, [sorted.length ? t(sorted, Object.assign({}, ...sorted.map((r, i) => wholeRow(i, 3, tone[r[1]])))) : chips([], { empty: "no rows left" })]);
    const g = cats.map((c) => { const p = keep.filter((r) => r[1] === c).map((r) => r[2]); return [c, p.length, Math.round(p.reduce((a, b) => a + b, 0) / p.length)] as [string, number, number]; });
    const gt = (rows: any[], tones: Tones) => (rows.length ? grid(rows, { top: ["category", "count", "average"], tones, label: "piles" }) : chips([], { empty: "no groups left" }));
    shot("Each pile becomes **one line**. The single products can't be seen any more, only counts, sums and averages.", undefined, [gt(g, Object.assign({}, ...g.map((r, i) => wholeRow(i, 3, tone[r[0]]))))]);
    shot("**HAVING** throws out whole piles, here those with a single product. That's the difference from WHERE, which saw single rows.", undefined, [gt(g, Object.assign({}, ...g.map((r, i) => wholeRow(i, 3, r[1] > 1 ? "range" : "out"))))]);
    const end = g.filter((r) => r[1] > 1).sort((a, b) => a[2] - b[2]);
    shot("**SELECT** picks the columns, and **ORDER BY** sorts at the very end. You write SELECT first, and the database does it nearly last.", undefined, [gt(end, Object.assign({}, ...end.map((_, i) => wholeRow(i, 3, "done"))))]);
    return frames;
  },
};

export const keys: Viz = {
  title: "Which column can be the key?",
  code: "",
  run() {
    const { frames, shot } = film(), top = ["id", "name", "email", "city"];
    const r = [[1, "Ravi", "ravi@a.in", "Pune"], [2, "Asha", "asha@a.in", "Pune"], [3, "Ravi", "rk@b.in", "Goa"]];
    const t = (rows: any[], tones: Tones = {}) => [grid(rows, { top, tones, label: "customers" })];
    shot("A key must name **exactly one** row. Let's test each column.", undefined, t(r));
    shot("**city**? Two people live in Pune. No.", undefined, t(r, paint(["0,3", "1,3"], "clash")));
    shot("**name**? Two are called Ravi. An update for \"Ravi\" would hit both.", undefined, t(r, paint(["0,1", "2,1"], "clash")));
    shot("**email**? All different. It's a **candidate**. But it has a meaning, and things with a meaning change.", undefined, t(r, col(2, 3, "range")));
    shot("Asha gets a new address. If other tables used her email as a reference, each of them would have to change too.", undefined, t([r[0], [2, "Asha", "asha@new.in", "Pune"], r[2]], paint(["1,2"], "clash")));
    shot("**id** means nothing, so it never has a reason to change. Make it the **primary key**, and put a `UNIQUE` rule on the email.", undefined, t([r[0], [2, "Asha", "asha@new.in", "Pune"], r[2]], { ...col(0, 3, "done"), ...col(2, 3, "range") }));
    return frames;
  },
};

export const between: Viz = {
  title: "Many to many needs a table in the middle",
  code: "",
  inputs: [{ name: "ON DELETE", kind: "pick", value: "restrict", options: ["restrict", "cascade"] }],
  run(rule: string) {
    const { frames, shot } = film();
    const o = [[101, "Asha"], [102, "Ravi"]], p = [[1, "Coffee"], [3, "Tumbler"]], m = [[101, 1, 2], [101, 3, 4], [102, 3, 1]];
    const s = (oo: any[], mm: any[], a: Tones = {}, b: Tones = {}, c: Tones = {}) => [grid(oo, { label: "orders", top: ["id", "customer"], tones: a }), mm.length ? grid(mm, { label: "order_items", top: ["order", "product", "how many"], tones: b }) : chips([], { label: "order_items", empty: "empty" }), grid(p, { label: "products", top: ["id", "name"], tones: c })];
    shot("An order has several products, and a product is in several orders. Neither table has room for \"several\".", undefined, [grid(o, { label: "orders", top: ["id", "customer"] }), grid(p, { label: "products", top: ["id", "name"] })]);
    shot("So a third table holds **one row for each pair**. It points to both sides.", undefined, s(o, m, {}, { "0,0": "look", "0,1": "look" }, {}));
    shot("What's in order 101? Follow its number: two rows, so two products.", undefined, s(o, m, wholeRow(0, 2, "look"), { ...wholeRow(0, 3, "range"), ...wholeRow(1, 3, "range") }, { "0,1": "done", "1,1": "done" }));
    shot("Who bought tumblers? The same table, read from the **other side**: orders 101 and 102.", undefined, s(o, m, { "0,1": "done", "1,1": "done" }, { ...wholeRow(1, 3, "range"), ...wholeRow(2, 3, "range") }, wholeRow(1, 2, "look")));
    shot("**How many** belongs to the pair, neither to the order nor to the product. That's why it lives here.", undefined, s(o, m, {}, col(2, 3, "look")));
    if (rule === "cascade") {
      shot("Now delete order 101, with `ON DELETE CASCADE`. Its lines go with it. For lines of an order that's right: they make no sense alone.", undefined, s([o[1]], [m[2]], {}, wholeRow(0, 3, "range")));
    } else shot("Now delete order 101. Two rows still point to it, so the database **refuses**. No line can ever belong to an order that doesn't exist.", undefined, s(o, m, wholeRow(0, 2, "clash"), { "0,0": "clash", "1,0": "clash" }));
    return frames;
  },
};

export const normalize: Viz = {
  title: "Taking a messy table apart",
  code: "",
  run() {
    const { frames, shot } = film();
    const bad = [[101, "Asha", "Pune", "coffee, cup"], [102, "Ravi", "Goa", "tea"], [103, "Asha", "Pune", "tea"]];
    const top = ["order", "customer", "city", "products"];
    shot("One table for everything. It looks practical.", undefined, [grid(bad, { top })]);
    shot("Asha moves to Kochi. You change one row and forget the other. Now she lives in **two cities**.", undefined, [grid([[101, "Asha", "Kochi", "coffee, cup"], bad[1], bad[2]], { top, tones: paint(["0,2", "2,2"], "clash") })]);
    shot("And a cell with a **list** in it can't be counted or searched.", undefined, [grid(bad, { top, tones: paint(["0,3"], "clash") })]);
    const one = [[101, "coffee", "Asha", "Pune"], [101, "cup", "Asha", "Pune"], [102, "tea", "Ravi", "Goa"], [103, "tea", "Asha", "Pune"]], t1 = ["order", "product", "customer", "city"];
    shot("**First step:** one value in each cell. The key is now order and product together. There's more repetition than before, but that comes next.", undefined, [grid(one, { top: t1, tones: { ...col(0, 4, "look"), ...col(1, 4, "look") } })]);
    shot("**Second step:** who ordered depends on the order alone, not on the product. That's **half** of the key. So it moves out.", undefined, [grid(one, { top: t1, tones: { ...col(2, 4, "clash"), ...col(3, 4, "clash") } })]);
    const items = grid([[101, "coffee"], [101, "cup"], [102, "tea"], [103, "tea"]], { top: ["order", "product"], label: "order_items" });
    shot("Two tables. But the city depends on the **customer**, not on the order. And Asha's is still there twice.", undefined, [items, grid([[101, "Asha", "Pune"], [102, "Ravi", "Goa"], [103, "Asha", "Pune"]], { top: ["order", "customer", "city"], label: "orders", tones: paint(["0,2", "2,2"], "clash") })]);
    const ord = grid([[101, "Asha"], [102, "Ravi"], [103, "Asha"]], { top: ["order", "customer"], label: "orders" });
    shot("**Third step:** customers get a table of their own. Each fact now has exactly one place.", undefined, [items, ord, grid([["Asha", "Pune"], ["Ravi", "Goa"]], { top: ["customer", "city"], label: "customers", tones: { ...wholeRow(0, 2, "done"), ...wholeRow(1, 2, "done") } })]);
    shot("Asha moves again: **one** change, and every order knows it.", undefined, [items, ord, grid([["Asha", "Kochi"], ["Ravi", "Goa"]], { top: ["customer", "city"], label: "customers", tones: { "0,1": "look" } })]);
    return frames;
  },
};

export const counter: Viz = {
  title: "Count each time, or keep the count?",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (r: any[], n: any, t: Tones = {}, c?: Tone) => [row(r, { label: "ratings of one product", tones: t }), chips([["stored count", n]], { label: "in the row of the product", tones: { 0: c } })];
    const seen = { 0: "look", 1: "look", 2: "look", 3: "look", 4: "look", 5: "look" } as Tones;
    const say = (x: string, sc: any, reads: number) => shot(x, undefined, sc, { "rows read": reads });
    say("A product page shows how many ratings there are. Six rows here, twelve thousand in real life.", s([5, 4, 5, 3, 5, 4], "none"), 0);
    say("A visitor comes. The database reads **every** rating to count them.", s([5, 4, 5, 3, 5, 4], "none", seen), 6);
    say("The next visitor, a second later: the same work, the same answer.", s([5, 4, 5, 3, 5, 4], "none", seen), 12);
    say("So we **store** the result. A visitor now reads one number.", s([5, 4, 5, 3, 5, 4], 6, {}, "done"), 13);
    say("The price: a new rating must also change the count, **in the same transaction**. A trigger never forgets it.", s([5, 4, 5, 3, 5, 4, 5], 7, { 6: "look" }, "look"), 13);
    say("If a script adds a rating and forgets the count, the copy is wrong, and nobody notices. So compare them every night.", s([5, 4, 5, 3, 5, 4, 5, 2], 7, { 7: "clash" }, "clash"), 13);
    return frames;
  },
};

export const moment: Viz = {
  title: "One moment, three clocks",
  code: "",
  inputs: [{ name: "stored as", kind: "pick", value: "plain digits", options: ["plain digits", "a moment in UTC"] }],
  run(kind: string) {
    const { frames, shot } = film(), utc = kind !== "plain digits";
    const s = (db: string, a: string, b: string, c: string, t: any = {}) => [row([db], { label: "in the database", tones: t.d }), chips([["Bengaluru", a], ["Berlin", b], ["New York", c]], { label: "what people see on their screens", tones: t.p })];
    shot("Asha in Bengaluru pays at 22:00 on her clock.", undefined, s("", "22:00", "–", "–", { p: { 0: "look" } }));
    if (utc) {
      shot("The app sends the time **with** its zone: 22:00+05:30. The database turns it into UTC.", undefined, s("16:30 UTC", "22:00", "–", "–", { d: { 0: "look" }, p: { 0: "look" } }));
      shot("Everyone gets it in the time of their own place. Three different digits, and **the same moment**.", undefined, s("16:30 UTC", "22:00", "17:30", "11:30", { d: { 0: "done" }, p: { 0: "done", 1: "done", 2: "done" } }));
      shot("\"What happened first?\" is now a simple comparison, wherever people are. In PostgreSQL the type is called `timestamptz`.", undefined, s("16:30 UTC", "22:00", "17:30", "11:30", { d: { 0: "done" } }));
    } else {
      shot("The database keeps the digits `22:00`. Whose 22:00 it was isn't stored.", undefined, s("22:00", "22:00", "–", "–", { d: { 0: "look" } }));
      shot("Berlin and New York read 22:00 and believe it's **their** 22:00. They're hours off.", undefined, s("22:00", "22:00", "22:00", "22:00", { d: { 0: "clash" }, p: { 0: "done", 1: "clash", 2: "clash" } }));
      shot("Now someone in New York pays at 14:00. That's 00:30 in Bengaluru, so it was **later**, but it's sorted as earlier. Try the other way.", undefined, [row(["22:00", "14:00"], { label: "in the database", tones: { 0: "clash", 1: "clash" } })]);
    }
    return frames;
  },
};

export const history: Viz = {
  title: "What did it cost on that day?",
  code: "",
  inputs: [{ name: "month of 2026", kind: "int", value: "3", min: 1, max: 12 }],
  run(m: number) {
    const { frames, shot } = film(), price = [380, 400, 420], from = [0, 3, 9], to = [3, 9, 12], hit = m <= 3 ? 0 : m <= 9 ? 1 : 2;
    const s = (n: number, at?: number, on = -1) => [{ type: "spans" as const, label: "price of coffee in 2026, by month", max: 12, at, items: price.slice(0, n).map((p, i) => ({ from: from[i], to: i === n - 1 ? 12 : to[i], text: `₹${p}`, tone: (i === on ? "done" : on >= 0 ? "out" : i === n - 1 ? "look" : "range") as Tone })) }];
    shot("The coffee costs ₹380. We don't write only the price, but also **since when**.", undefined, s(1));
    shot("In April the price rises. The old period is closed, and a new one begins. Nothing is overwritten.", undefined, s(2));
    shot("The same again in October. The periods touch each other, without a gap and without an overlap.", undefined, s(3));
    shot(`What did it cost in month ${m}? Look for the period that **contains** it.`, undefined, s(3, m - 0.5));
    shot(`₹${price[hit]}. In SQL: \`WHERE valid @> date '2026-${String(m).padStart(2, "0")}-15'\`.`, undefined, s(3, m - 0.5, hit));
    return frames;
  },
};

const people: [string, string | null, number, number][] = [["Nisha", null, 170, 24], ["Arjun", "Nisha", 100, 88], ["Divya", "Nisha", 250, 88], ["Kiran", "Arjun", 55, 152], ["Farida", "Arjun", 145, 152], ["Tom", "Kiran", 55, 216]];
export const recursive: Viz = {
  title: "A recursive query walks a tree",
  code: "",
  run() {
    const { frames, shot } = film(), found = new Set<string>();
    const g = (now: string[]) => ({ type: "graph" as const, h: 244, nodes: people.map(([n, , x, y]) => ({ id: n, text: n, x, y, box: true, tone: (now.includes(n) ? "look" : found.has(n) ? "done" : undefined) as Tone | undefined })), edges: people.filter((p) => p[1]).map((p) => ({ a: p[1]!, b: p[0], tone: (now.includes(p[0]) ? "look" : found.has(p[0]) ? "done" : undefined) as Tone | undefined })) });
    const res = () => chips([...found], { label: "result so far", empty: "nothing yet" });
    shot("Everyone only knows their own manager. How do you get the whole team, at any depth?", undefined, [g([]), res()]);
    let now = ["Nisha"], level = 1;
    shot("**The start:** those without a manager. That's Nisha.", undefined, [g(now), res()], { level });
    now.forEach((n) => found.add(n));
    while (true) {
      const next = people.filter((p) => p[1] && now.includes(p[1])).map((p) => p[0]);
      if (!next.length) break;
      level++;
      shot(`**Again:** who has one of the people we just found (${now.join(", ")}) as manager? ${next.join(" and ")}.`, undefined, [g(next), res()], { level });
      next.forEach((n) => found.add(n));
      now = next;
    }
    shot(`Nobody has ${now.join(", ")} as manager. **No new rows, so it stops.** One query, however deep the tree is.`, undefined, [g([]), res()], { level });
    return frames;
  },
};

export const windowed: Viz = {
  title: "A window function keeps every row",
  code: "",
  inputs: [{ name: "function", kind: "pick", value: "running total", options: ["running total", "change to the month before", "average of the last 2"] }],
  run(fn: string) {
    const { frames, shot } = film(), v = [3800, 2610, 3870, 2400], m = ["Sep", "Oct", "Nov", "Dec"], out: any[] = ["", "", "", ""];
    const s = (i: number, win: number[]) => [grid(m.map((x, k) => [x, v[k], out[k]]), { top: ["month", "sales", fn === "running total" ? "so far" : fn.startsWith("change") ? "change" : "average"], tones: { ...Object.fromEntries(win.map((k) => [`${k},1`, "range"])), ...(i >= 0 ? { [`${i},2`]: "look", [`${i},0`]: "look" } : {}) } as Tones })];
    shot("`GROUP BY` would melt these four rows into one. A window function leaves them, and **adds a column**.", undefined, s(-1, []));
    for (let i = 0; i < 4; i++) {
      const win = fn === "running total" ? Array.from({ length: i + 1 }, (_, k) => k) : i ? [i - 1, i] : [i];
      out[i] = fn === "running total" ? v.slice(0, i + 1).reduce((a, b) => a + b) : fn.startsWith("change") ? (i ? v[i] - v[i - 1] : "NULL") : Math.round(win.reduce((a, k) => a + v[k], 0) / win.length);
      shot(fn === "running total" ? `For ${m[i]}, the window is everything from the first row up to here: **${out[i]}**.` : fn.startsWith("change") ? (i ? `For ${m[i]}, \`lag\` looks one row back: ${v[i]} − ${v[i - 1]} = **${out[i]}**.` : "September has no row before it, so the result is NULL.") : `For ${m[i]}, the window holds ${win.length === 1 ? "only this row" : "this row and the one before"}: **${out[i]}**.`, undefined, s(i, win));
    }
    shot(`Four rows in, four rows out. In SQL: \`${fn === "running total" ? "sum(sales) OVER (ORDER BY month)" : fn.startsWith("change") ? "sales - lag(sales) OVER (ORDER BY month)" : "avg(sales) OVER (ORDER BY month ROWS BETWEEN 1 PRECEDING AND CURRENT ROW)"}\`.`, undefined, s(-1, []));
    return frames;
  },
};

export const ranks: Viz = {
  title: "row_number, rank and dense_rank",
  code: "",
  run() {
    const { frames, shot } = film(), n = ["Cooker", "Lamp", "Kettle", "Cup"], p = [2400, 1150, 1150, 150];
    const s = (a: any[], b: any[], c: any[], t: Tones = {}) => [grid(n.map((x, i) => [x, p[i], a[i] ?? "", b[i] ?? "", c[i] ?? ""]), { top: ["name", "price", "row no.", "rank", "dense"], tones: t })];
    shot("Four products, the dearest first. Two of them cost the **same**. How should they be numbered?", undefined, s([], [], [], paint(["1,1", "2,1"], "look")));
    shot("`row_number()` doesn't care. It just counts, and which of the two gets 2 is chance.", undefined, s([1, 2, 3, 4], [], [], col(2, 4, "range")));
    shot("`rank()` gives both a 2 and then **skips** the 3, like in sports: two silver medals, no bronze.", undefined, s([1, 2, 3, 4], [1, 2, 2, 4], [], { ...col(3, 4, "range"), "3,3": "look" }));
    shot("`dense_rank()` also gives both a 2, and goes on **without a gap**.", undefined, s([1, 2, 3, 4], [1, 2, 2, 4], [1, 2, 2, 3], { ...col(4, 4, "range"), "3,4": "look" }));
    shot("\"The second highest price\" means `dense_rank = 2`, and that's two products here. With `row_number = 2` you'd silently lose one.", undefined, s([1, 2, 3, 4], [1, 2, 2, 4], [1, 2, 2, 3], { "1,4": "done", "2,4": "done", "2,2": "clash" }));
    return frames;
  },
};

export const trigger: Viz = {
  title: "A trigger works along, unasked",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (price: any, log: any[], t: any = {}) => [grid([["Lamp", price]], { label: "products", top: ["name", "price"], tones: t.p }), log.length ? grid(log, { label: "audit, written by the trigger", top: ["what", "before", "after"], tones: t.a }) : chips([], { label: "audit, written by the trigger", empty: "empty" })];
    shot("A table, and a trigger on it: **after each change, note the old and the new value**.", undefined, s(1150, []));
    shot("Somebody runs `UPDATE products SET price = 1250`. It says nothing about the audit table.", undefined, s(1250, [], { p: { "0,1": "look" } }));
    shot("The trigger fires. It sees the row as it was (`OLD`) and as it is (`NEW`), and writes both down.", undefined, s(1250, [["UPDATE", 1150, 1250]], { p: { "0,1": "range" }, a: wholeRow(0, 3, "look") }));
    shot("Both belong to **one transaction**. Roll back, and the price and the note are both gone.", undefined, s(1150, [], { p: { "0,1": "extra" } }));
    shot("It doesn't matter who changes the price: the app, an import, or an admin by hand. All of them are recorded.", undefined, s(1300, [["UPDATE", 1150, 1250], ["UPDATE", 1250, 1300]], { a: { ...wholeRow(0, 3, "done"), ...wholeRow(1, 3, "done") } }));
    return frames;
  },
};

export const triggerSet: Viz = {
  title: "One trigger, many rows",
  code: "",
  inputs: [{ name: "the trigger", kind: "pick", value: "takes @id from inserted", options: ["takes @id from inserted", "joins inserted and deleted"] }],
  run(how: string) {
    const { frames, shot } = film(), good = how.startsWith("joins");
    const del = [[1, 100], [2, 200], [3, 300]], ins = [[1, 110], [2, 220], [3, 330]];
    const s = (log: any[], a: Tones = {}, b: Tones = {}, c: Tones = {}) => [grid(del, { label: "deleted: how the rows were", top: ["id", "price"], tones: a }), grid(ins, { label: "inserted: how they are now", top: ["id", "price"], tones: b }), log.length ? grid(log, { label: "price_log", top: ["id", "old", "new"], tones: c }) : chips([], { label: "price_log", empty: "empty" })];
    shot("In SQL Server, `UPDATE products SET price = price * 1.1` changes three rows. The trigger fires **once**, not three times.", undefined, s([]));
    shot("It gets two tables with **all** changed rows.", undefined, s([], { ...wholeRow(0, 2, "range"), ...wholeRow(1, 2, "range"), ...wholeRow(2, 2, "range") }, { ...wholeRow(0, 2, "range"), ...wholeRow(1, 2, "range"), ...wholeRow(2, 2, "range") }));
    if (good) shot("Join them by id and insert everything in one statement. **Three changes, three lines.**", undefined, s([[1, 100, 110], [2, 200, 220], [3, 300, 330]], {}, {}, { ...wholeRow(0, 3, "done"), ...wholeRow(1, 3, "done"), ...wholeRow(2, 3, "done") }));
    else {
      shot("`SELECT @id = id FROM inserted` puts three values into one variable. Only one of them survives.", undefined, s([], {}, { ...wholeRow(0, 2, "clash"), ...wholeRow(1, 2, "clash"), ...wholeRow(2, 2, "look") }));
      shot("One line in the log. **Two changes are missing**, and there was no error. In the test with a single row, all was fine.", undefined, s([[3, 300, 330]], {}, {}, wholeRow(0, 3, "clash")));
    }
    return frames;
  },
};

export const upsert: Viz = {
  title: "Insert, or update if it's there",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (r: any[], a: string, b: string, t: Tones = {}, x: Tones = {}) => [grid(r, { label: "products, id is unique", top: ["id", "name", "price"], tones: t }), chips([["app 1", a], ["app 2", b]], { tones: x })];
    const r = [[1, "Coffee", 420]];
    shot("Two programs want to save product 7 at the same moment. The obvious way: look first, then insert.", undefined, s(r, "is 7 there?", "is 7 there?", {}, { 0: "look", 1: "look" }));
    shot("Both look, and both hear \"no\".", undefined, s(r, "no", "no", {}, { 0: "range", 1: "range" }));
    shot("The first one inserts. The second one inserts too, and gets a **duplicate key** error. Between looking and writing there was a gap.", undefined, s([...r, [7, "Notebook", 90]], "inserted", "error", wholeRow(1, 3, "done"), { 0: "done", 1: "clash" }));
    shot("With `ON CONFLICT` there's no gap. Each sends **one** statement: insert, and if it's there, update.", undefined, s(r, "upsert 90", "upsert 99", {}, { 0: "look", 1: "look" }));
    shot("The first is an insert.", undefined, s([...r, [7, "Notebook", 90]], "inserted", "upsert 99", wholeRow(1, 3, "look"), { 0: "done", 1: "look" }));
    shot("The second meets the row, and updates it. No error, no second row, whoever comes first.", undefined, s([...r, [7, "Notebook", 99]], "inserted", "updated", { "1,2": "done" }, { 0: "done", 1: "done" }));
    return frames;
  },
};

export const hiddenCommit: Viz = {
  title: "The commit nobody asked for",
  code: "",
  inputs: [{ name: "database", kind: "pick", value: "MySQL", options: ["MySQL", "PostgreSQL"] }],
  run(db: string) {
    const { frames, shot } = film(), my = db === "MySQL";
    const s = (r: any[], tx: string, t: Tones = {}, x?: Tone) => [r.length ? row(r, { label: "tickets", tones: t }) : chips([], { label: "tickets", empty: "empty" }), chips([["transaction", tx]], { tones: { 0: x } })];
    shot(`Two tickets, and \`START TRANSACTION\` in ${db}. From here on, everything can still be undone. Or can it?`, undefined, s(["Print", "Login"], "open", {}, "range"));
    shot("`DELETE FROM tickets`. They're gone, but only for us, and only until we decide.", undefined, s(["Print", "Login"], "open, 2 deleted", { 0: "clash", 1: "clash" }, "range"));
    if (my) {
      shot("`CREATE TABLE surprise …`. In MySQL, a change to the **structure** commits whatever was open. The delete is now final.", undefined, s([], "committed", {}, "clash"));
      shot("`ROLLBACK` comes too late. There's nothing left to roll back. Oracle does the same.", undefined, s([], "nothing open", {}, "clash"));
    } else {
      shot("`CREATE TABLE surprise …`. In PostgreSQL that's just another part of the transaction.", undefined, s(["Print", "Login"], "open, 2 deleted, 1 table", { 0: "clash", 1: "clash" }, "range"));
      shot("`ROLLBACK`. The tickets are back, and the new table was never there.", undefined, s(["Print", "Login"], "rolled back", { 0: "done", 1: "done" }, "done"));
    }
    return frames;
  },
};

export const versions: Viz = {
  title: "A table that remembers",
  code: "",
  inputs: [{ name: "show the state in", kind: "pick", value: "October", options: ["October", "November", "December"] }],
  run(month: string) {
    const { frames, shot } = film(), top = ["name", "price", "from", "until"], at = { October: 10, November: 11, December: 12 }[month]!;
    const full = [["Coffee", 400, "Oct", "Nov"], ["Coffee", 420, "Nov", "now"], ["Tea", 180, "Oct", "Dec"]], f = [10, 11, 10], u = [11, 99, 12];
    const s = (r: any[], t: Tones = {}) => [grid(r, { label: "prices, WITH SYSTEM VERSIONING", top, tones: t })];
    shot("In MariaDB (and SQL Server), a table can keep its own history. Each row quietly carries **from** and **until**.", undefined, s([["Coffee", 400, "Oct", "now"], ["Tea", 180, "Oct", "now"]]));
    shot("In November the coffee gets dearer. A normal `UPDATE`. The old row isn't overwritten. It's closed, and a new one opens.", undefined, s([full[0], full[1], ["Tea", 180, "Oct", "now"]], { ...wholeRow(0, 4, "extra"), ...wholeRow(1, 4, "look") }));
    shot("In December the tea is deleted. It only gets an end.", undefined, s(full, wholeRow(2, 4, "extra")));
    shot("A normal `SELECT` sees only what's valid **now**.", undefined, s(full, { ...wholeRow(0, 4, "out"), ...wholeRow(1, 4, "done"), ...wholeRow(2, 4, "out") }));
    shot(`\`FOR SYSTEM_TIME AS OF\` ${month} shows the rows that had begun by then and hadn't ended.`, undefined, s(full, Object.assign({}, ...full.map((_, i) => wholeRow(i, 4, f[i] <= at && at < u[i] ? "done" : "out")))));
    return frames;
  },
};

export const affinity: Viz = {
  title: "A number column that accepts a word",
  code: "",
  inputs: [{ name: "table", kind: "pick", value: "normal", options: ["normal", "STRICT"] }],
  run(kind: string) {
    const { frames, shot } = film(), strict = kind === "STRICT", kept: any[] = [];
    const s = (tone?: Tone, say = "") => [kept.length ? grid(kept, { label: `people, age INTEGER${strict ? ", STRICT" : ""}`, top: ["age", "stored as"], tones: tone ? wholeRow(kept.length - 1, 2, tone) : {} }) : chips([], { label: "people", empty: "empty" }), ...(say ? [chips([["next value", say]], { tones: { 0: tone === "done" ? "done" : tone === "clash" && !strict ? "clash" : "look" } })] : [])];
    shot(`A column \`age INTEGER\` in SQLite${strict ? ", in a table created with `STRICT`" : ""}. What happens with odd values?`, undefined, s());
    kept.push([42, "integer"]);
    shot("The number 42. No surprise.", undefined, s("done", "42"));
    kept.push([43, "integer"]);
    shot("The **text** `'43'`. It looks like a number, so it's turned into one.", undefined, s("done", "'43'"));
    if (strict) shot("The text `'unknown'`. It can't become a number, and the table is strict: **an error**. Nothing is stored.", undefined, [grid(kept, { label: "people, age INTEGER, STRICT", top: ["age", "stored as"] }), chips([["'unknown'", "refused"]], { tones: { 0: "clash" } })]);
    else {
      kept.push(["unknown", "text"]);
      shot("The text `'unknown'`. It can't become a number, so SQLite stores it **as text**, without a word.", undefined, s("clash", "'unknown'"));
      shot("Later, `avg(age)` counts it as 0, and the average is wrong. In SQLite the type belongs to the value, not to the column. Try it with `STRICT`.", undefined, s("clash"));
    }
    return frames;
  },
};

export const rownum: Viz = {
  title: "ROWNUM counts before it sorts",
  code: "",
  inputs: [{ name: "query", kind: "pick", value: "ROWNUM with ORDER BY", options: ["ROWNUM with ORDER BY", "FETCH FIRST"] }],
  run(q: string) {
    const { frames, shot } = film(), n = ["Cup", "Lamp", "Tea", "Cooker", "Coffee"], p = [150, 1150, 180, 2400, 420], old = q.startsWith("ROWNUM");
    const s = (idx: number[], num: boolean, t: Tones = {}) => [grid(idx.map((i, k) => [...(num ? [k + 1] : []), n[i], p[i]]), { top: [...(num ? ["rownum"] : []), "name", "price"], tones: t })];
    shot("We want the **three dearest** products from Oracle. This is the order in which they lie on disk.", undefined, s([0, 1, 2, 3, 4], false));
    const order = [3, 1, 4, 2, 0];
    if (old) {
      shot("`WHERE ROWNUM <= 3 ORDER BY price DESC`. The number is given while reading, and after three rows it stops.", undefined, s([0, 1, 2], true, { ...wholeRow(0, 3, "look"), ...wholeRow(1, 3, "look"), ...wholeRow(2, 3, "look") }));
      shot("**Then** these three are sorted. The cooker for 2400 was never looked at. The result is wrong, and looks right.", undefined, s([1, 2, 0], false, { ...wholeRow(0, 2, "clash"), ...wholeRow(1, 2, "clash"), ...wholeRow(2, 2, "clash") }));
      shot("The cure on old versions: sort in a subquery, and count outside. Since 12c, `FETCH FIRST` does it for you.", undefined, s(order, true, { ...wholeRow(0, 3, "done"), ...wholeRow(1, 3, "done"), ...wholeRow(2, 3, "done"), ...wholeRow(3, 3, "out"), ...wholeRow(4, 3, "out") }));
    } else {
      shot("`ORDER BY price DESC FETCH FIRST 3 ROWS ONLY`. First everything is sorted.", undefined, s(order, false, col(1, 5, "range")));
      shot("**Then** the first three are taken. Right.", undefined, s(order, false, { ...wholeRow(0, 2, "done"), ...wholeRow(1, 2, "done"), ...wholeRow(2, 2, "done"), ...wholeRow(3, 2, "out"), ...wholeRow(4, 2, "out") }));
    }
    return frames;
  },
};

export const entities: Viz = {
  title: "From a sentence to a diagram",
  code: "",
  run() {
    const { frames, shot } = film();
    type P = [string, string, number, number];
    const all: P[] = [["p", "Patient", 60, 30], ["d", "Doctor", 280, 30], ["a", "Appointment", 170, 100], ["dep", "Department", 280, 170], ["r", "Prescription", 60, 170], ["m", "Medicine", 60, 250], ["i", "Item", 200, 250]];
    const g = (ids: string[], edges: [string, string, string?, Tone?][], tones: Record<string, Tone> = {}) => [{ type: "graph" as const, h: 280, nodes: all.filter((n) => ids.includes(n[0])).map((n) => ({ id: n[0], text: n[1], x: n[2], y: n[3], box: true, tone: tones[n[0]] })), edges: edges.map((e) => ({ a: e[0], b: e[1], text: e[2], tone: e[3] })) }];
    shot("\"A **patient** books an **appointment** with a **doctor**.\" Three nouns that you'd keep a list of: three tables.", undefined, g(["p", "d", "a"], [], { p: "look", d: "look", a: "look" }));
    shot("The verbs are lines. Ask in both directions: a patient has many appointments, an appointment has one patient. So: **1 to many**.", undefined, g(["p", "d", "a"], [["p", "a", "1 : n", "look"], ["d", "a", "1 : n", "look"]], { a: "range" }));
    shot("\"Each doctor belongs to a **department**.\" A new table, and again 1 to many.", undefined, g(["p", "d", "a", "dep"], [["p", "a", "1 : n"], ["d", "a", "1 : n"], ["dep", "d", "1 : n", "look"]], { dep: "look" }));
    shot("\"The doctor **may** write a **prescription**.\" May means: none or one. That's a detail you only learn by asking.", undefined, g(["p", "d", "a", "dep", "r"], [["p", "a", "1 : n"], ["d", "a", "1 : n"], ["dep", "d", "1 : n"], ["a", "r", "1 : 0–1", "look"]], { r: "look" }));
    shot("\"…with several **medicines**.\" And a medicine is on many prescriptions. Many to many doesn't fit into a line.", undefined, g(["p", "d", "a", "dep", "r", "m"], [["p", "a"], ["d", "a"], ["dep", "d"], ["a", "r"], ["r", "m", "n : m", "clash"]], { m: "look" }));
    shot("So a table that nobody mentioned appears in the middle. It also holds **how much** to take. Now show the picture to the receptionist.", undefined, g(all.map((n) => n[0]), [["p", "a"], ["d", "a"], ["dep", "d"], ["a", "r"], ["r", "i", "1 : n", "done"], ["m", "i", "1 : n", "done"]], { i: "done" }));
    return frames;
  },
};

export const shapes: Viz = {
  title: "The same order in four shapes",
  code: "",
  inputs: [{ name: "shape", kind: "pick", value: "tables", options: ["tables", "document", "key and value", "graph"] }],
  run(k: string) {
    const { frames, shot } = film();
    if (k === "tables") {
      const s = (a: Tones, b: Tones, c: Tones) => [grid([[101, 1]], { label: "orders", top: ["id", "customer"], tones: a }), grid([[101, 1, 2], [101, 3, 4]], { label: "order_items", top: ["order", "product", "n"], tones: b }), grid([[1, "Coffee"], [3, "Cup"]], { label: "products", top: ["id", "name"], tones: c })];
      shot("**Tables.** One order is spread over several tables, and numbers connect them.", undefined, s({}, {}, {}));
      shot("Showing the order means collecting: three lookups, done by a join.", undefined, s(wholeRow(0, 2, "look"), { ...wholeRow(0, 3, "look"), ...wholeRow(1, 3, "look") }, { ...wholeRow(0, 2, "look"), ...wholeRow(1, 2, "look") }));
      shot("But renaming the cup is **one** change, and \"how many cups were sold?\" is a simple question. Any question is possible, also new ones.", undefined, s({}, col(2, 2, "range"), wholeRow(1, 2, "done")));
    } else if (k === "document") {
      const d = (t: Tones) => [chips([["_id", "101"], ["customer", "Asha"], ["item", "2 × Coffee"], ["item", "4 × Cup"]], { label: "one document", tones: t })];
      shot("**A document.** Everything about the order is in one piece.", undefined, d({}));
      shot("Showing it is a **single read**. That's what it's made for.", undefined, d({ 0: "done", 1: "done", 2: "done", 3: "done" }));
      shot("But \"Cup\" is written into every order that contains it. Rename it, and you must change them all, or accept the old name.", undefined, d({ 3: "clash" }));
    } else if (k === "key and value") {
      const d = (t: Tones) => [chips([["order:101", "{…}"], ["order:102", "{…}"], ["cart:asha", "{…}"]], { label: "keys and values", tones: t })];
      shot("**Keys and values.** The database knows the key. The value is just bytes to it.", undefined, d({}));
      shot("Give it `order:101` and you have the answer at once, also with a billion keys.", undefined, d({ 0: "done" }));
      shot("\"All orders with cups\"? It can't look inside. You'd have to read everything, or store that list under a key of its own.", undefined, d({ 0: "clash", 1: "clash", 2: "clash" }));
    } else {
      const g = (t: Record<string, Tone>, e: Record<string, Tone>) => [{ type: "graph" as const, h: 200, nodes: [["a", "Asha", 45, 100], ["o", "Order 101", 150, 100], ["c", "Coffee", 280, 40], ["u", "Cup", 280, 160], ["r", "Ravi", 150, 180]].map(([id, text, x, y]) => ({ id: id as string, text, x: x as number, y: y as number, box: true, tone: t[id as string] })), edges: [["a", "o"], ["o", "c"], ["o", "u"], ["r", "u"]].map(([a, b]) => ({ a, b, arrow: true, tone: e[a + b] })) }];
      shot("**A graph.** Things are dots, and the connections are stored as they are.", undefined, g({}, {}));
      shot("\"Who else bought what Asha bought?\" Walk along the lines: Asha, order, cup, Ravi. Each step is cheap, however large the whole is.", undefined, g({ a: "look", o: "range", u: "range", r: "done" }, { ao: "look", ou: "look", ru: "look" }));
      shot("Adding up the turnover of all orders isn't what it's good at.", undefined, g({ o: "clash" }, {}));
    }
    shot("Every shape makes some questions easy and others hard. Try the others.", undefined, structuredClone(frames[0].scene));
    return frames;
  },
};

export const sequence: Viz = {
  title: "Why there are holes in your ids",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (r: any[], next: number, a: string, b: string, t: Tones = {}, x: Tones = {}) => [row(r, { label: "orders, by id", tones: t }), chips([["sequence gives next", next]], {}), chips([["app 1", a], ["app 2", b]], { tones: x })];
    shot("A sequence is a counter next to the table. Ask it, and it hands out a number, once.", undefined, s([1, 2], 3, "–", "–"));
    shot("App 1 begins an order and gets **3**. The counter moves on at once, although nothing is committed.", undefined, s([1, 2], 4, "has 3, not committed", "–", {}, { 0: "look" }));
    shot("App 2 gets 4 without waiting for app 1. That's the point: a counter that waited would let only one person order at a time.", undefined, s([1, 2, 4], 5, "has 3, not committed", "committed 4", { 2: "done" }, { 0: "look", 1: "done" }));
    shot("App 1 rolls back. The number 3 is **not** given back. There's a hole, for ever.", undefined, s([1, 2, 4], 5, "rolled back", "committed 4", {}, { 0: "clash" }));
    shot("That's normal. If the law wants invoice numbers without holes, a sequence is the wrong tool. Use a row with a counter, and accept that people wait.", undefined, s([1, 2, 4], 5, "–", "–", { 2: "look" }));
    return frames;
  },
};

export const paging: Viz = {
  title: "Page 4 of a long list",
  code: "",
  inputs: [{ name: "method", kind: "pick", value: "OFFSET", options: ["OFFSET", "remember the last id"] }],
  run(how: string) {
    const { frames, shot } = film(), ids = Array.from({ length: 12 }, (_, i) => i + 1), off = how === "OFFSET";
    let read = 0;
    const s = (t: Tones, note = "") => [row(ids, { label: `index on id, three on a page${note}`, tones: t })];
    const range = (a: number, b: number, tone: Tone) => Object.fromEntries(Array.from({ length: b - a }, (_, i) => [a + i, tone]));
    shot(off ? "`ORDER BY id LIMIT 3 OFFSET n`. Every page has a number, and it looks so simple." : "`WHERE id > last ORDER BY id LIMIT 3`. We remember where the last page ended.", undefined, s({}), { "rows read": 0 });
    for (let p = 0; p < 4; p++) {
      const a = p * 3;
      read += off ? a + 3 : 3;
      shot(off ? (p ? `Page ${p + 1}: \`OFFSET ${a}\`. It can't jump there. It reads ${a} rows, **throws them away**, and then reads three.` : "Page 1 reads three rows. Fine.") : p ? `Page ${p + 1}: \`id > ${a}\`. The index jumps straight there and reads three.` : "Page 1 reads three rows.", undefined, s({ ...(off ? range(0, a, "clash") : range(0, a, "out")), ...range(a, a + 3, "done") }), { "rows read": read });
    }
    shot(off ? "The deeper the page, the slower. And if someone deletes a row meanwhile, everything moves up, and you **miss** one." : "Page 1,000 costs as much as page 1, and rows that come or go don't shift anything. You give up the jump to \"page 57\".", undefined, s({}), { "rows read": read });
    return frames;
  },
};

export const injection: Viz = {
  title: "When data turns into a command",
  code: "",
  inputs: [{ name: "the query is built", kind: "pick", value: "by gluing text", options: ["by gluing text", "with a parameter"] }],
  run(how: string) {
    const { frames, shot } = film(), glue = how.startsWith("by");
    const u = [["asha", "asha@a.in"], ["ravi", "ravi@b.in"], ["admin", "boss@c.in"]];
    const s = (q: string[], qt: Tones, t: Tones = {}) => [chips(q, { label: "what the database gets", tones: qt }), grid(u, { label: "users", top: ["name", "email"], tones: t })];
    const base = "SELECT * FROM users WHERE name =";
    shot("A search field. Someone types `asha`.", undefined, s(glue ? [`${base} 'asha'`] : [`${base} $1`, "$1 is asha"], {}, wholeRow(0, 2, "done")));
    shot("Now someone types `x' OR '1'='1`. Strange name, isn't it?", undefined, s(["x' OR '1'='1"], { 0: "look" }));
    if (glue) {
      shot("The app glues it into the text. The quote **ends the name**, and the rest becomes part of the command.", undefined, s([`${base} 'x'`, "OR '1'='1'"], { 1: "clash" }));
      shot("`'1'='1'` is true for every row. The stranger gets **the whole table**.", undefined, s([`${base} 'x'`, "OR '1'='1'"], { 1: "clash" }, { ...wholeRow(0, 2, "clash"), ...wholeRow(1, 2, "clash"), ...wholeRow(2, 2, "clash") }));
    } else {
      shot("Text and value travel **separately**. The command was understood before the value is even looked at.", undefined, s([`${base} $1`, "$1 is x' OR '1'='1"], { 0: "done", 1: "range" }));
      shot("So it looks for a person with that odd name. There's none. **No rows**, and no harm.", undefined, s([`${base} $1`, "$1 is x' OR '1'='1"], { 0: "done", 1: "range" }, { ...wholeRow(0, 2, "out"), ...wholeRow(1, 2, "out"), ...wholeRow(2, 2, "out") }));
    }
    shot("Cleaning the input isn't enough, there's always a trick you didn't think of. **Parameters**, always.", undefined, s([`${base} $1`], { 0: "done" }));
    return frames;
  },
};
