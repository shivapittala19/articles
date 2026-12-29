import { film, type Graph, type Tone, type Tones, type Viz } from "../types.ts";
import { chips, grid, row as cells, tint } from "../help.ts";
import { area, link, part, sent, system } from "../clouds.ts";

/** Graph databases and Neo4j. For the Databases course. The people and things are those of public/data/shop.cypher. */
const row = (values: Parameters<typeof cells>[0], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const wholeRow = (r: number, n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));
type T = Record<string, Tone>;
type N = [id: string, text: string, x: number, y: number];
type E = [a: string, b: string, text?: string];
/** A drawing of nodes and arrows. Colour nodes by id and arrows by "a>b". */
const net = (h: number, nodes: N[], edges: E[], t: T = {}, e: T = {}, notes: Record<string, string | number> = {}, arrow = true): Graph => ({ type: "graph", h, nodes: nodes.map(([id, text, x, y]) => ({ id, text, x, y, box: true, tone: t[id], note: notes[id] })), edges: edges.map(([a, b, text]) => ({ a, b, text, arrow, tone: e[`${a}>${b}`] ?? e[`${b}>${a}`] })) });

const folk: N[] = [["Asha", "Asha", 35, 95], ["Ravi", "Ravi", 125, 35], ["Meera", "Meera", 225, 35], ["John", "John", 305, 95], ["Sara", "Sara", 125, 155], ["Vikram", "Vikram", 225, 155]];
const know: E[] = [["Asha", "Ravi"], ["Ravi", "Meera"], ["Meera", "John"], ["Asha", "Sara"], ["Sara", "Vikram"], ["John", "Vikram"]];
const near = (id: string) => know.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []));

export const hops: Viz = {
  title: "Friends of friends of friends",
  code: "",
  inputs: [{ name: "stored in", kind: "pick", value: "a table", options: ["a table", "a graph"] }],
  run(k: string) {
    const { frames, shot } = film(), table = k === "a table", found: string[] = [];
    let looked = 0, now = ["Asha"];
    const seen = new Set(now), w = () => ({ [table ? "places looked at" : "arrows followed"]: looked });
    const t = (hot: number[] = []) => grid(know.map(([a, b]) => [a, b]), { label: "table knows", top: ["person", "friend"], tones: Object.assign({}, ...hot.map((i) => wholeRow(i, 2, "look"))) });
    const g = (hot: string[], e: T = {}) => net(190, folk, know, { ...Object.fromEntries([...seen].map((x) => [x, "done" as Tone])), ...Object.fromEntries(hot.map((x) => [x, "look" as Tone])) }, e, {}, false);
    shot(table ? "Who's connected to Asha over three steps? In a table, a friendship is a **row with two names**." : "The same question. In a graph, a friendship is an **arrow** that hangs directly on both people.", undefined, [table ? t() : g(["Asha"]), chips(found, { label: "found", empty: "nobody yet" })], w());
    for (let step = 1; step <= 3; step++) {
      const next = [...new Set(now.flatMap(near))].filter((x) => !seen.has(x)), hot = know.flatMap(([a, b], i) => (now.includes(a) || now.includes(b) ? [i] : []));
      looked += table ? know.length : now.reduce((n, x) => n + near(x).length, 0);
      const e = Object.fromEntries(know.filter(([a, b]) => (now.includes(a) && next.includes(b)) || (now.includes(b) && next.includes(a))).map(([a, b]) => [`${a}>${b}`, "look" as Tone]));
      found.push(...next); next.forEach((x) => seen.add(x));
      shot(table ? `Step ${step}: search the table for ${now.join(" and ")}. An index makes that quicker, but it's still one **search for every person, at every step**.` : `Step ${step}: from ${now.join(" and ")}, follow the arrows. No searching. They're **right there**.`, undefined, [table ? t(hot) : g(next, e), chips(found, { label: "found", tones: tint({}, found.map((_, i) => i).slice(-next.length), "look") })], w());
      now = next;
    }
    shot(table ? "Three steps, three joins. With a million rows, each search digs through an index as large as the **whole table**." : "Each step costs as much as there are arrows **at this person**. Whether the graph has six people or six hundred million makes no difference.", undefined, [table ? t() : g([]), chips(found, { label: "found" })], w());
    return frames;
  },
};

export const fromTables: Viz = {
  title: "From tables to a graph",
  code: "",
  run() {
    const { frames, shot } = film();
    const c = (t: Tones = {}) => grid([[1, "Asha"], [2, "Ravi"]], { label: "customers", top: ["id", "name"], tones: t }), o = (t: Tones = {}) => grid([[101, 1], [102, 2]], { label: "orders", top: ["id", "customer_id"], tones: t }), i = (t: Tones = {}) => grid([[101, "coffee", 2], [101, "cup", 4], [102, "cooker", 1]], { label: "order_items", top: ["order_id", "product", "quantity"], tones: t });
    const n: N[] = [["a", "Asha", 40, 45], ["r", "Ravi", 40, 155], ["o1", "101", 150, 45], ["o2", "102", 150, 155], ["p1", "coffee", 290, 25], ["p2", "cup", 290, 85], ["p3", "cooker", 290, 155]];
    shot("Three tables. The numbers in them are there to find the way from one to the other.", undefined, [c(), o(), i()]);
    shot("**Every row of a thing becomes a node.** Two customers, two orders, three products.", undefined, [net(185, n, [], { a: "look", r: "look", o1: "look", o2: "look", p1: "look", p2: "look", p3: "look" })]);
    shot("**Every foreign key becomes an arrow**, and gets a name that you can read aloud. The column `customer_id` is no longer needed.", undefined, [o({ "0,1": "look", "1,1": "look" }), net(185, n, [["a", "o1", "PLACED"], ["r", "o2", "PLACED"]], {}, { "a>o1": "look", "r>o2": "look" })]);
    const all: E[] = [["a", "o1"], ["r", "o2"], ["o1", "p1", "2"], ["o1", "p2", "4"], ["o2", "p3", "1"]];
    shot("**A table in the middle becomes an arrow too.** What belonged to the pair, the quantity, is now written on the arrow.", undefined, [i({ "0,2": "look", "1,2": "look", "2,2": "look" }), net(185, n, all, {}, { "o1>p1": "look", "o1>p2": "look", "o2>p3": "look" })]);
    shot("The drawing you'd have made on a whiteboard **is** the database.", undefined, [net(185, n, all, { a: "done", r: "done", o1: "range", o2: "range", p1: "extra", p2: "extra", p3: "extra" })]);
    return frames;
  },
};

export const reify: Viz = {
  title: "When an arrow wants to be a node",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["a", "Asha", 45, 90], ["p", "coffee", 295, 90]];
    shot("Asha bought coffee. One arrow says it all.", undefined, [net(170, n, [["a", "p", "BOUGHT"]], { a: "done", p: "extra" })]);
    shot("When, and how much? Write it **on the arrow**: `BOUGHT {on: '2026-09-03', quantity: 2}`. Still fine.", undefined, [net(170, n, [["a", "p", "BOUGHT ×2"]], { a: "done", p: "extra" }, { "a>p": "look" })]);
    shot("Then someone asks: which things were bought **together**? How was it paid? Where was it sent? An arrow has only two ends. It can't point to a third thing.", undefined, [net(170, [...n, ["c", "card", 170, 30], ["d", "address", 170, 150]], [["a", "p", "BOUGHT"]], { c: "clash", d: "clash" }, { "a>p": "clash" })]);
    shot("The word gives it away: \"bought\" is really an **order**. An event with a name is a thing, so make it a node.", undefined, [net(170, [["a", "Asha", 45, 90], ["o", "Order", 165, 90], ["p", "coffee", 295, 55], ["q", "cup", 295, 125]], [["a", "o"], ["o", "p"], ["o", "q"]], { o: "look" })]);
    shot("Now it can be connected with as many things as you like. The rule: **if you want to point at it, it's a node**.", undefined, [net(170, [["a", "Asha", 45, 90], ["o", "Order", 165, 90], ["p", "coffee", 295, 55], ["q", "cup", 295, 125], ["c", "card", 165, 25], ["d", "address", 165, 155]], [["a", "o"], ["o", "p"], ["o", "q"], ["o", "c"], ["o", "d"]], { o: "done" })]);
    return frames;
  },
};

export const twoModels: Viz = {
  title: "One fact in two kinds of graph",
  code: "",
  inputs: [{ name: "model", kind: "pick", value: "property graph", options: ["property graph", "RDF triples"] }],
  run(k: string) {
    const { frames, shot } = film();
    shot("The fact: **Asha, born in 1991, has known Ravi since 2019.**", undefined, [chips(["Asha", "born 1991", "knows", "Ravi", "since 2019"])]);
    if (k === "property graph") {
      const n: N[] = [["a", "Asha", 55, 50], ["r", "Ravi", 285, 50]];
      shot("In a **property graph**, Asha is a node, and what belongs to her is written **inside** it.", undefined, [net(100, n.slice(0, 1), [], { a: "look" }, {}, { a: "born: 1991" })]);
      shot("The friendship is an arrow, and it too has room inside: since 2019. Two nodes, one arrow, done.", undefined, [net(100, n, [["a", "r", "since: 2019"]], {}, { "a>r": "look" }, { a: "born: 1991" })]);
      shot("It's close to how programmers think of objects. Neo4j and most other graph databases work like this. The language is Cypher, and now **GQL**, an ISO standard since 2024.", undefined, [net(100, n, [["a", "r", "since: 2019"]], { a: "done", r: "done" }, {}, { a: "born: 1991" })]);
    } else {
      const s = (r: string[][], hot: number[]) => grid(r, { top: ["subject", "predicate", "object"], tones: Object.assign({}, ...hot.map((i) => wholeRow(i, 3, "look"))) });
      shot("**RDF** has only one shape: a sentence of three words. Subject, predicate, object. Every property is a sentence of its own.", undefined, [s([["ex:Asha", "ex:born", "1991"]], [0])]);
      shot("The friendship is a sentence, too.", undefined, [s([["ex:Asha", "ex:born", "1991"], ["ex:Asha", "ex:knows", "ex:Ravi"]], [1])]);
      shot("But \"since 2019\"? It isn't about Asha, nor about Ravi. It's about **the sentence**. So the friendship becomes a thing of its own. RDF 1.2 can also speak about a sentence directly.", undefined, [s([["ex:Asha", "ex:born", "1991"], ["ex:f1", "ex:who", "ex:Asha"], ["ex:f1", "ex:whom", "ex:Ravi"], ["ex:f1", "ex:since", "2019"]], [1, 2, 3])]);
      shot("More writing, but every name is a **web address** that means the same for everybody. So graphs of different organisations can simply be put together. That's the strength: Wikidata, medicine, libraries.", undefined, [s([["ex:Asha", "ex:born", "1991"], ["ex:Asha", "owl:sameAs", "wd:Q…"]], [1])]);
    }
    return frames;
  },
};

export const rank: Viz = {
  title: "PageRank: important is who's liked by important people",
  code: "",
  inputs: [{ name: "rounds", kind: "int", value: "6", min: 1, max: 20 }],
  run(rounds: number) {
    const { frames, shot } = film(), n: N[] = [["A", "Home", 170, 35], ["B", "Blog", 55, 100], ["C", "Shop", 285, 100], ["D", "Help", 115, 175], ["E", "News", 235, 175]], e: E[] = [["B", "A"], ["C", "A"], ["D", "A"], ["E", "C"], ["A", "C"], ["D", "B"], ["E", "D"]], ids = n.map((x) => x[0]), d = 0.85;
    let r: Record<string, number> = Object.fromEntries(ids.map((i) => [i, 1 / 5]));
    const s = (t: T = {}, a: T = {}) => [net(215, n, e, t, a, Object.fromEntries(ids.map((i) => [i, r[i].toFixed(2)])))];
    shot("Five pages, and who links to whom. Which one matters most? Counting links isn't enough: a link from an important page should count more. At first, all get the same: **0.20**.", undefined, s());
    shot("Each page **shares out** its value along its links. News has two, so Shop and Help get half of it each.", undefined, s({ E: "look", C: "range", D: "range" }, { "E>C": "look", "E>D": "look" }));
    for (let i = 1; i <= rounds; i++) {
      const out = Object.fromEntries(ids.map((x) => [x, e.filter((q) => q[0] === x).length])), idle = ids.filter((x) => !out[x]).reduce((t, x) => t + r[x], 0);
      r = Object.fromEntries(ids.map((x) => [x, (1 - d) / 5 + d * (idle / 5 + e.filter((q) => q[1] === x).reduce((t, q) => t + r[q[0]] / out[q[0]], 0))]));
      const top = [...ids].sort((a, b) => r[b] - r[a])[0];
      if (i <= 3 || i === rounds) shot(i === 1 ? "Everyone does it at the same time, and adds up what came in. A small part, 15%, is given to all alike, so that nobody ends at zero." : `Round ${i}. ${n.find((x) => x[0] === top)![1]} leads with ${r[top].toFixed(2)}.${i === rounds ? " The numbers hardly change any more, so stop." : ""}`, undefined, s({ [top]: "look" }));
    }
    shot("Shop has only two links, and still nearly as many points as Home with three. One of the two comes from **Home**, which passes on everything it has. That's the idea that made Google big.", undefined, s({ A: "done", C: "done" }, { "A>C": "done" }));
    return frames;
  },
};

export const ring: Viz = {
  title: "Four honest customers, and a ring",
  code: "",
  run() {
    const { frames, shot } = film(), who: N[] = [["1", "Anu", 45, 40], ["2", "Bala", 45, 110], ["3", "Chitra", 45, 180], ["4", "Dev", 295, 180]], all: N[] = [...who, ["p1", "phone 77", 175, 40], ["c1", "card 12", 175, 110], ["ad", "flat 9", 175, 180], ["p2", "phone 31", 295, 90]];
    const e: E[] = [["1", "p1"], ["2", "p1"], ["2", "c1"], ["3", "c1"], ["3", "ad"], ["1", "ad"], ["4", "p2"]];
    shot("Four people ask for a loan. Each form is complete, each name is new. In a **list**, nothing looks wrong.", undefined, [net(210, who, [], {})]);
    shot("Now draw what they wrote on their forms: phone, card and address as **nodes of their own**.", undefined, [net(210, all, e, { p1: "range", c1: "range", ad: "range", p2: "range" }, {}, {}, false)]);
    shot("Anu and Bala have the same phone. Well, perhaps they're married.", undefined, [net(210, all, e, { "1": "look", "2": "look", p1: "look" }, { "1>p1": "look", "2>p1": "look" }, {}, false)]);
    shot("Bala and Chitra share a card. And Chitra lives where Anu lives. **The path comes back to its beginning.**", undefined, [net(210, all, e, { "1": "clash", "2": "clash", "3": "clash", p1: "clash", c1: "clash", ad: "clash" }, Object.fromEntries(e.slice(0, 6).map(([a, b]) => [`${a}>${b}`, "clash" as Tone])), {}, false)]);
    shot("One person with three names, probably. In SQL you'd have to know the length of the ring beforehand. In a graph you ask: **is there a way back to myself?** Dev isn't on any ring.", undefined, [net(210, all, e, { "1": "clash", "2": "clash", "3": "clash", "4": "done", p2: "done" }, {}, {}, false)]);
    shot("A shared phone is a hint, not a proof. Let a person decide, and tell them **why** the system asks.", undefined, [net(210, all, e, { "1": "extra", "2": "extra", "3": "extra", "4": "done" }, {}, {}, false)]);
    return frames;
  },
};

export const access: Viz = {
  title: "May Tom open this file?",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["t", "Tom", 40, 60], ["d", "Drivers", 130, 60], ["w", "Warehouse", 250, 60], ["f", "Folder", 250, 130], ["x", "file.pdf", 130, 130], ["m", "Finance", 40, 180], ["s", "salary.xls", 250, 195]], e: E[] = [["t", "d"], ["d", "w"], ["w", "f", "reads"], ["f", "x"], ["m", "s", "reads"]];
    shot("Tom is in the group Drivers, which belongs to Warehouse. Warehouse may read a folder, and the file lies in it. Nowhere does it say \"Tom may read the file\".", undefined, [net(220, n, e)]);
    shot("The question \"may he?\" becomes: **is there a path** from Tom to the file?", undefined, [net(220, n, e, { t: "look", x: "look" })]);
    shot("Follow it: Drivers, Warehouse, may read, Folder, file. Any number of groups inside groups.", undefined, [net(220, n, e, { t: "done", d: "done", w: "done", f: "done", x: "done" }, { "t>d": "done", "d>w": "done", "w>f": "done", "f>x": "done" })]);
    shot("And the salaries? No path. **No.** If Tom changes his job, you remove one arrow, and everything that depended on it is gone.", undefined, [net(220, n, e, { t: "look", s: "clash", m: "range" }, { "m>s": "range" })]);
    return frames;
  },
};

export const recommend: Viz = {
  title: "Those who bought this also bought…",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["a", "Asha", 35, 105], ["c", "coffee", 125, 60], ["b", "cup", 125, 150], ["r", "Ravi", 220, 30], ["s", "Sara", 220, 105], ["j", "John", 220, 180], ["t", "tea", 308, 30], ["n", "notebook", 303, 105], ["k", "cooker", 306, 180]];
    const e: E[] = [["a", "c"], ["a", "b"], ["r", "c"], ["s", "c"], ["s", "b"], ["j", "b"], ["r", "t"], ["s", "n"], ["j", "n"], ["j", "k"]];
    const s = (t: T, x: T = {}, o: Record<string, string> = {}) => [net(215, n, e, t, x, o, false)];
    shot("What could Asha like? She has bought coffee and a cup.", undefined, s({ a: "look", c: "done", b: "done" }, { "a>c": "done", "a>b": "done" }));
    shot("**One step further:** who else bought one of these? Ravi, Sara and John.", undefined, s({ a: "look", c: "done", b: "done", r: "range", s: "range", j: "range" }, { "r>c": "look", "s>c": "look", "s>b": "look", "j>b": "look" }));
    shot("**And one more:** what else did they buy? Tea, a notebook, a cooker.", undefined, s({ a: "look", r: "range", s: "range", j: "range", t: "look", n: "look", k: "look" }, { "r>t": "look", "s>n": "look", "j>n": "look", "j>k": "look" }));
    shot("Count the **paths**. Three lead to the notebook: two through Sara, one through John. One each to tea and cooker.", undefined, s({ a: "look", n: "done", t: "extra", k: "extra" }, { "s>n": "done", "j>n": "done", "s>c": "done", "s>b": "done", "j>b": "done" }, { n: "3 paths", t: "1", k: "1" }));
    shot("So: a notebook. And you can say **why**: \"because Sara, who shares two things with you, has it\". Three lines of Cypher, no training, and it knows a purchase from a second ago.", undefined, s({ a: "done", n: "done" }, {}, { n: "3 paths" }));
    return frames;
  },
};

export const ascii: Viz = {
  title: "Cypher is a drawing made of letters",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["c", "Asha", 50, 45], ["o", "Order", 290, 45]];
    const s = (t: string[], hot: number[], g: [N[], E[], T?, T?]) => [chips(t, { label: "what you type", tones: tint({}, hot, "look") }), net(90, ...g)];
    shot("Round brackets are a **circle**, so a node.", undefined, s(["( )"], [0], [[["c", " ", 50, 45]], [], { c: "look" }]));
    shot("After a colon comes the **label**: what kind of thing. `(:Customer)`", undefined, s(["(", ":Customer", ")"], [1], [[["c", "Customer", 60, 45]], [], { c: "look" }]));
    shot("In curly brackets are **properties**. `(:Customer {name: 'Asha'})`", undefined, s(["(", ":Customer", "{name: 'Asha'}", ")"], [2], [[n[0]], [], { c: "look" }]));
    shot("Two dashes and a tip are an **arrow**: `-->`", undefined, s(["(…)", "-->", "(…)"], [1], [n, [["c", "o"]], {}, { "c>o": "look" }]));
    shot("The kind of arrow stands in square brackets, in the middle: `-[:PLACED]->`", undefined, s(["(…)", "-[", ":PLACED", "]->", "(…)"], [2], [n, [["c", "o", "PLACED"]], {}, { "c>o": "look" }]));
    shot("A small word before the colon gives it a **name for this query**, so you can use it later: `(c:Customer)`. Read it aloud: \"c is a customer who placed an order o\".", undefined, s(["(c:…)", "-[:PLACED]->", "(o:…)"], [0, 2], [n, [["c", "o", "PLACED"]], { c: "done", o: "done" }, { "c>o": "done" }]));
    return frames;
  },
};

export const matching: Viz = {
  title: "MATCH lays the pattern over the graph",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["a", "Asha", 35, 60], ["r", "Ravi", 35, 160], ["1", "101", 135, 30], ["3", "103", 135, 95], ["2", "102", 135, 160], ["c", "coffee", 285, 20], ["b", "cup", 285, 70], ["t", "tea", 285, 120], ["k", "cooker", 285, 170]], e: E[] = [["a", "1"], ["a", "3"], ["r", "2"], ["1", "c"], ["1", "b"], ["3", "t"], ["2", "k"]];
    const s = (r: any[][], t: T, x: T = {}) => [net(200, n, e, t, x), r.length ? grid(r, { label: "rows so far", top: ["c", "o", "p"] }) : chips([], { label: "rows so far", empty: "none" })];
    shot("`MATCH (c:Customer {name: 'Asha'})-[:PLACED]->(o)-[:CONTAINS]->(p) RETURN p.name`. The pattern is a small stencil. Where does it fit?", undefined, s([], {}));
    shot("First a **starting point**. The label and the name lead to one node.", undefined, s([["Asha", "", ""]], { a: "look" }));
    shot("Follow `PLACED`. There are two ways to go, so one row becomes **two**.", undefined, s([["Asha", 101, ""], ["Asha", 103, ""]], { a: "done", "1": "look", "3": "look" }, { "a>1": "look", "a>3": "look" }));
    shot("From each order, follow `CONTAINS`. Order 101 has two products, so its row doubles again.", undefined, s([["Asha", 101, "coffee"], ["Asha", 101, "cup"], ["Asha", 103, "tea"]], { a: "done", "1": "done", "3": "done", c: "look", b: "look", t: "look" }, { "1>c": "look", "1>b": "look", "3>t": "look" }));
    shot("**One row for every way the stencil fits.** Three rows. Ravi was never touched. If a result has more rows than you expected, there are more paths than you thought.", undefined, s([["Asha", 101, "coffee"], ["Asha", 101, "cup"], ["Asha", 103, "tea"]], { a: "done", "1": "done", "3": "done", c: "done", b: "done", t: "done", r: "out", "2": "out", k: "out" }));
    return frames;
  },
};

export const withRows: Viz = {
  title: "WITH: the end of one part, the beginning of the next",
  code: "",
  run() {
    const { frames, shot } = film(), top = ["c", "o"];
    const a = [["Asha", 101], ["Asha", 103], ["Asha", 106], ["Ravi", 102], ["Sara", 105], ["Sara", 108]];
    shot("`MATCH (c:Customer)-[:PLACED]->(o)`. Six rows, one for each order.", undefined, [grid(a, { top, label: "rows" })]);
    shot("`WITH c, count(o) AS n`. What isn't counted decides the piles: **c**. So Asha's three rows become one.", undefined, [grid(a, { top, label: "rows", tones: { ...wholeRow(0, 2, "look"), ...wholeRow(1, 2, "look"), ...wholeRow(2, 2, "look"), ...wholeRow(3, 2, "range"), ...wholeRow(4, 2, "extra"), ...wholeRow(5, 2, "extra") } })]);
    shot("From here on there are **only c and n**. The variable `o` is gone. That's the most common surprise: \"variable not defined\".", undefined, [grid([["Asha", 3], ["Ravi", 1], ["Sara", 2]], { top: ["c", "n"], label: "after WITH", tones: { ...wholeRow(0, 2, "look"), ...wholeRow(1, 2, "range"), ...wholeRow(2, 2, "extra") } })]);
    shot("`WHERE n > 1` after a `WITH` filters the piles, as `HAVING` does in SQL.", undefined, [grid([["Asha", 3], ["Ravi", 1], ["Sara", 2]], { top: ["c", "n"], label: "after WITH", tones: { ...wholeRow(0, 2, "done"), ...wholeRow(1, 2, "out"), ...wholeRow(2, 2, "done") } })]);
    shot("And then simply go on: `MATCH (c)-[:LIVES_IN]->(t)`. The next part starts with **two** rows, not six. Making rows few before going on is most of the art of fast queries.", undefined, [grid([["Asha", 3, "Bengaluru"], ["Sara", 2, "Bengaluru"]], { top: ["c", "n", "t"], label: "rows", tones: { "0,2": "look", "1,2": "look" } })]);
    return frames;
  },
};

export const farther: Viz = {
  title: "Paths of any length",
  code: "",
  inputs: [{ name: "at most this many steps", kind: "int", value: "3", min: 1, max: 6 }],
  run(max: number) {
    const { frames, shot } = film(), out: string[] = [];
    let paths: string[][] = [["Asha"]], total = 0;
    const used = (p: string[]) => Object.fromEntries(p.slice(1).map((b, i) => [`${p[i]}>${b}`, "look" as Tone]));
    shot(`\`MATCH p = (:Customer {name: 'Asha'})-[:KNOWS]-{1,${max}}(x) RETURN x.name, length(p)\`. The number in curly brackets says **how often** the arrow may be repeated.`, undefined, [net(190, folk, know, { Asha: "look" }, {}, {}, false), chips(out, { label: "paths", empty: "none yet" })], { paths: 0 });
    for (let d = 1; d <= max; d++) {
      // A relationship may be used once in a path. A node may come up again.
      const next = paths.flatMap((p) => near(p.at(-1)!).filter((x) => !p.slice(1).some((b, i) => (p[i] === p.at(-1) && b === x) || (b === p.at(-1) && p[i] === x))).map((x) => [...p, x]));
      if (!next.length) { shot("No arrow is left that hasn't been used. The search ends by itself.", undefined, [net(190, folk, know, {}, {}, {}, false), chips(out, { label: "paths" })], { paths: total }); break; }
      total += next.length;
      next.forEach((p) => out.push(`${d}: ${p.at(-1)}`));
      shot(d === 1 ? "One step: Ravi and Sara." : `${d} steps: go on from the end of every path. ${next.map((p) => p.at(-1)).join(" and ")}.${next[0].at(-1) === next[1]?.at(-1) ? " The same person, reached in **two ways**. That's two rows. Use `DISTINCT` if you only want the person." : ""}`, undefined, [net(190, folk, know, { Asha: "done", ...Object.fromEntries(next.map((p) => [p.at(-1)!, "look" as Tone])) }, Object.assign({}, ...next.map(used)), {}, false), chips(out, { label: "steps, and who's there", tones: tint({}, out.map((_, i) => i).slice(-next.length), "look") })], { paths: total });
      paths = next;
    }
    shot("Here every person has two friends, so it stays small. With **fifty** friends each, three steps are 125,000 paths, and five are 312 million. Always give an upper limit.", undefined, [net(190, folk, know, {}, {}, {}, false)], { paths: total });
    return frames;
  },
};

export const meet: Viz = {
  title: "The shortest path, searched from both ends",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["S", "Asha", 35, 105], ["a", " ", 95, 50], ["b", " ", 95, 105], ["c", " ", 95, 160], ["d", " ", 165, 30], ["e", " ", 165, 105], ["f", " ", 165, 180], ["g", " ", 235, 50], ["h", " ", 235, 105], ["i", " ", 235, 160], ["Z", "Vikram", 305, 105]], e: E[] = [["S", "a"], ["S", "b"], ["S", "c"], ["a", "d"], ["b", "e"], ["c", "f"], ["b", "d"], ["d", "g"], ["e", "h"], ["f", "i"], ["f", "h"], ["g", "Z"], ["h", "Z"], ["i", "Z"]];
    const s = (l: string[], r: string[], x: T = {}, m: T = {}) => [net(215, n, e, { S: "look", Z: "range", ...Object.fromEntries(l.map((q) => [q, "look" as Tone])), ...Object.fromEntries(r.map((q) => [q, "range" as Tone])), ...m }, x, {}, false)];
    shot("`MATCH p = SHORTEST 1 (a)-[:KNOWS]-+(b)`. How are Asha and Vikram connected, over as few people as possible?", undefined, s([], []));
    shot("Searching from Asha alone, the circle grows and grows. So Neo4j begins **at both ends**. One step from Asha…", undefined, s(["a", "b", "c"], []));
    shot("…and one from Vikram.", undefined, s(["a", "b", "c"], ["g", "h", "i"]));
    shot("Another step from Asha. Now both circles **touch**.", undefined, s(["a", "b", "c", "d", "e", "f"], ["g", "h", "i"]));
    shot("The path is found: four steps. Two small circles are much less work than one big one. With 50 friends each: 2 × 2,500 instead of 6 million.", undefined, s([], [], { "S>b": "done", "b>e": "done", "e>h": "done", "h>Z": "done" }, { b: "done", e: "done", h: "done", S: "done", Z: "done" }));
    shot("Without a connection, it must search **everything** to be sure. So put a limit on the length here, too.", undefined, s(["a", "b", "c", "d", "e", "f"], ["g", "h", "i"]));
    return frames;
  },
};

export const mergeTrap: Viz = {
  title: "MERGE: all of it, or all new",
  code: "",
  inputs: [{ name: "written as", kind: "pick", value: "one pattern", options: ["one pattern", "three small ones"] }],
  run(k: string) {
    const { frames, shot } = film(), one = k === "one pattern";
    const s = (n: N[], e: E[], t: T = {}, x: T = {}) => [net(150, n, e, t, x)];
    const a: N = ["a", "Asha", 60, 40], b: N = ["b", "Kochi", 280, 40];
    shot("The graph knows Asha, and it knows Kochi. She has just moved there. `MERGE` means: **find it, or create it**.", undefined, s([a, b], []));
    if (one) {
      shot("`MERGE (:Customer {name:'Asha'})-[:LIVES_IN]->(:City {name:'Kochi'})`. It looks for the **whole** pattern: Asha, arrow, Kochi.", undefined, s([a, b], [["a", "b", "?"]], { a: "look", b: "look" }, { "a>b": "look" }));
      shot("The arrow is missing, so the pattern wasn't found. Then it creates **all of it**: a second Asha and a second Kochi.", undefined, s([a, b, ["a2", "Asha", 60, 115], ["b2", "Kochi", 280, 115]], [["a2", "b2", "LIVES_IN"]], { a2: "clash", b2: "clash" }, { "a2>b2": "clash" }));
      shot("No error. You only notice when a report shows two Ashas. With a **unique constraint** on the name, it would at least fail loudly.", undefined, s([a, b, ["a2", "Asha", 60, 115], ["b2", "Kochi", 280, 115]], [["a2", "b2"]], { a: "clash", a2: "clash", b: "clash", b2: "clash" }));
    } else {
      shot("`MERGE (c:Customer {name:'Asha'})`. Found.", undefined, s([a, b], [], { a: "done" }));
      shot("`MERGE (t:City {name:'Kochi'})`. Found.", undefined, s([a, b], [], { a: "done", b: "done" }));
      shot("`MERGE (c)-[:LIVES_IN]->(t)`. Between **these two** there's no arrow yet, so only the arrow is created.", undefined, s([a, b], [["a", "b", "LIVES_IN"]], { a: "done", b: "done" }, { "a>b": "look" }));
      shot("Run it ten times, and the result is the same. First the nodes by their key, then the arrow. **That's the pattern for every import.**", undefined, s([a, b], [["a", "b", "LIVES_IN"]], { a: "done", b: "done" }, { "a>b": "done" }));
    }
    return frames;
  },
};

export const next25: Viz = {
  title: "A query as a chain of small steps",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (step: string[], hot: number, rows: any[][], top: string[], t: Tones = {}) => [row(step, { label: "the query, step by step", tones: { ...tint({}, step.map((_, i) => i).slice(0, hot), "done"), [hot]: "look" } }), grid(rows, { top, tones: t })];
    const q = ["MATCH", "FILTER", "LET", "NEXT", "WHEN"], r = [["Asha", 3], ["Ravi", 1], ["Sara", 2], ["John", 1]];
    shot("Cypher 25 has words that let a query read **from top to bottom**. We begin with customers and how many orders they have.", undefined, s(q, 0, r, ["name", "orders"]));
    shot("`FILTER orders > 1`. A condition anywhere you like. Before, `WHERE` needed a `MATCH` or `WITH` in front of it.", undefined, s(q, 1, r, ["name", "orders"], { ...wholeRow(1, 2, "out"), ...wholeRow(3, 2, "out") }));
    shot("`LET points = orders * 10`. A new variable, and all the others **stay**. With `WITH` you had to list them again each time.", undefined, s(q, 2, [["Asha", 3, 30], ["Sara", 2, 20]], ["name", "orders", "points"], { "0,2": "look", "1,2": "look" }));
    shot("`RETURN name, points NEXT …`. What one query returns is what the next one starts with. Like a pipe in the shell.", undefined, s(q, 3, [["Asha", 30], ["Sara", 20]], ["name", "points"]));
    shot("`WHEN points > 25 THEN … ELSE …`. Each row takes **one** of the branches.", undefined, s(q, 4, [["Asha", 30, "gold"], ["Sara", 20, "silver"]], ["name", "points", "level"], { "0,2": "done", "1,2": "range" }));
    return frames;
  },
};

export const anchor: Viz = {
  title: "The index finds the start. Then you walk",
  code: "",
  inputs: [{ name: "index on Customer.name", kind: "pick", value: "no", options: ["no", "yes"] }],
  run(k: string) {
    const { frames, shot } = film(), yes = k === "yes", names = ["Ravi", "Meera", "Asha", "John", "Sara"], n: N[] = [...names.map((x, i): N => [x, x, 45, 25 + i * 42]), ["o", "101", 165, 109], ["p", "coffee", 290, 80], ["q", "cup", 290, 138]], e: E[] = [["Asha", "o"], ["o", "p"], ["o", "q"]];
    let hits = 0;
    const s = (t: T, x: T = {}) => [net(220, n, e, t, x)], v = () => ({ "database hits": hits });
    shot("\"What did Asha buy?\" Two different things have to be done: **find Asha**, and then follow the arrows.", undefined, s({}), v());
    if (yes) { hits = 2; shot("The index is sorted by name, and leads straight to her. The other customers aren't even looked at.", undefined, s({ Asha: "done" }), v()); }
    else { hits = 10; shot("Without an index, **every** customer is read, and the name compared. Five here. With a million customers, a million.", undefined, s({ Ravi: "clash", Meera: "clash", Asha: "done", John: "clash", Sara: "clash" }), v()); }
    hits += 2; shot("Now walk to her orders. That's an address, not a search.", undefined, s({ Asha: "done", o: "look" }, { "Asha>o": "look" }), v());
    hits += 4; shot("And to the products.", undefined, s({ Asha: "done", o: "done", p: "look", q: "look" }, { "Asha>o": "done", "o>p": "look", "o>q": "look" }), v());
    shot(yes ? "The walking costs the same as before. **In a graph, indexes are only for the entrance.** You don't need one for each arrow." : "The walk was cheap. Nearly all the work went into **finding the entrance**. Try it with an index.", undefined, s({ Asha: "done", o: "done", p: "done", q: "done" }), v());
    return frames;
  },
};

export const whichEnd: Viz = {
  title: "The same pattern, begun at the other end",
  code: "",
  inputs: [{ name: "begin with", kind: "pick", value: "all Indians", options: ["all Indians", "the one film"] }],
  run(k: string) {
    const { frames, shot } = film(), bad = k.startsWith("all");
    const s = (t: T, a: string, b: string, x: T = {}) => [net(110, [["c", "India", 45, 45], ["p", "Person", 170, 45], ["f", "Film", 290, 45]], [["p", "c"], ["p", "f"]], t, x, { c: "1 node", p: a, f: b })];
    shot("Who from India acted in this small film? `(:Country {name:'India'})<-[:FROM]-(p)-[:ACTED_IN]->(:Film {title:…})`. Both ends are **one** node each. Does it matter where we start?", undefined, s({}, "", "1 node"), { rows: 0 });
    if (bad) {
      shot("From India: the arrow leads to **everybody** who comes from there. Say 200,000 people in our data.", undefined, s({ c: "look", p: "clash" }, "200,000", "1 node", { "p>c": "clash" }), { rows: 200000 });
      shot("For each of them, look at the films and compare. Nearly all of it for nothing.", undefined, s({ c: "done", p: "clash", f: "look" }, "200,000", "1 node", { "p>f": "clash" }), { rows: 650000 });
    } else {
      shot("From the film: **eight** people acted in it.", undefined, s({ f: "look", p: "look" }, "8", "1 node", { "p>f": "look" }), { rows: 8 });
      shot("For each of them, look where they're from. Eight little steps.", undefined, s({ f: "done", p: "done", c: "look" }, "8", "1 node", { "p>c": "look" }), { rows: 16 });
    }
    shot("The result is the same, the work isn't. The planner decides by **counts** that it keeps for each label and type. You see its choice with `PROFILE`: look for the step where the rows explode.", undefined, s({ c: bad ? "clash" : "done", f: bad ? "extra" : "done" }, bad ? "200,000" : "8", "1 node"), { rows: bad ? 650000 : 16 });
    return frames;
  },
};

export const crowded: Viz = {
  title: "A node that everyone knows",
  code: "",
  run() {
    const { frames, shot } = film(), out: N[] = Array.from({ length: 12 }, (_, i): N => [`n${i}`, " ", 170 + 130 * Math.cos((i * Math.PI) / 6), 110 + 84 * Math.sin((i * Math.PI) / 6)]), n: N[] = [["x", "India", 170, 110], ...out], e: E[] = out.map(([id]) => [id, "x"]);
    const s = (t: T, x: T = {}, m = 12) => [net(225, n.slice(0, m + 1), e.slice(0, m), t, x)];
    shot("Most nodes have a handful of arrows. Some have **millions**: a country, a celebrity, the tag \"news\". They're called supernodes or dense nodes.", undefined, s({ x: "look" }));
    shot("Any path that goes **through** it may leave on every other arrow. A query that was quick yesterday now carries a million rows.", undefined, s({ x: "clash" }, Object.fromEntries(e.map(([a, b]) => [`${a}>${b}`, "clash" as Tone]))));
    shot("First cure: don't walk through. Ask **towards** it: start with the few people you care about, and only check where they're from.", undefined, s({ x: "done", n0: "look", n1: "look" }, { "n0>x": "done", "n1>x": "done" }));
    shot("Second: more precise arrows. `FLEW_IN_2026` instead of `FLEW`. Neo4j keeps the arrows of a dense node **sorted by type and direction**, so it only touches the ones you name.", undefined, s({ x: "range", n0: "look", n1: "look", n2: "look" }, { "n0>x": "look", "n1>x": "look", "n2>x": "look" }));
    shot("Third: ask whether it should be a node at all. If you never start at it or go through it, a **property** `country: 'India'` is enough.", undefined, [net(225, out.slice(0, 6), [], Object.fromEntries(out.map(([id]) => [id, "done" as Tone])))]);
    return frames;
  },
};

export const chainWalk: Viz = {
  title: "How a node finds its arrows on disk",
  code: "",
  run() {
    const { frames, shot } = film(), nodes = [["7", "Asha", "r3"], ["8", "Ravi", "r3"], ["9", "Sara", "r5"]], rels = [["r3", "7 → 8", "r5", "–"], ["r4", "…", "", ""], ["r5", "7 → 9", "–", "–"]];
    const s = (a: Tones, b: Tones) => [grid(nodes, { label: "nodes, all records of the same size", top: ["id", "", "first arrow"], tones: a }), grid(rels, { label: "relationships", top: ["id", "from → to", "next of 'from'", "next of 'to'"], tones: b })];
    shot("Neo4j's classic format has one file for nodes and one for relationships. Every record has the **same size**. So record 7 is at 7 × 15 bytes. No search, only a multiplication.", undefined, s({}, {}));
    shot("Asha's record doesn't contain her friends. It says where her **first arrow** is: r3.", undefined, s(wholeRow(0, 3, "look"), {}));
    shot("Jump to r3. It knows both ends, 7 and 8. That's Ravi. And it says where the **next** arrow of Asha is: r5.", undefined, s({ "0,2": "range" }, wholeRow(0, 4, "look")));
    shot("Jump to r5: Sara. No further arrow. Done.", undefined, s({}, { ...wholeRow(0, 4, "done"), ...wholeRow(2, 4, "look") }));
    shot("Each friend costs one jump, whatever the size of the file. This is called **index-free adjacency**. The price: the records lie scattered, so they should be in memory.", undefined, s(wholeRow(0, 3, "done"), { ...wholeRow(0, 4, "done"), ...wholeRow(2, 4, "done") }));
    shot("The newer **block format**, standard in the Enterprise Edition, keeps a node together with its properties and nearby arrows in one block. The same idea, with far fewer jumps.", undefined, [grid([["Asha", "name, joined", "→ Ravi, → Sara"], ["Ravi", "name, joined", "→ Meera"]], { label: "blocks", tones: wholeRow(0, 3, "done") })]);
    return frames;
  },
};

export const ports: Viz = {
  title: "Two doors: the browser and Bolt",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (t: T, l: any[], at?: any) => [system(230, [part("y", 55, 50, "You", "user", { tone: t.y }), part("a", 55, 175, "Your app", "server", { tone: t.a }), part("h", 180, 50, "7474 HTTP", "globe", { tone: t.h, w: 84 }), part("b", 180, 175, "7687 Bolt", "gate", { tone: t.b, w: 84 }), part("n", 290, 112, "Neo4j", "db", { tone: t.n, w: 72 })], l, at ? [at] : [])];
    shot("A Neo4j server has two doors. Port **7474** speaks HTTP and gives you a web page, Neo4j Browser.", undefined, s({ y: "look", h: "look" }, [link("y", "h", { tone: "look" }), link("h", "n")], sent(1, "h", "look")));
    shot("But the page only draws. The **queries** go from your browser through the second door, port **7687**. The protocol is called Bolt.", undefined, s({ y: "look", b: "look", n: "look" }, [link("y", "b", { tone: "look" }), link("b", "n", { tone: "look" })], sent(1, "b", "look")));
    shot("So if the page loads and then can't connect, 7687 is closed. The most common problem of the first day, above all with Docker.", undefined, s({ y: "clash", h: "done", b: "clash" }, [link("y", "h", { tone: "done" }), link("y", "b", { tone: "clash", dash: true })]));
    shot("Your app only needs Bolt. In production, close 7474, and let only your own network reach 7687, encrypted.", undefined, s({ a: "done", b: "done", n: "done" }, [link("a", "b", { tone: "done" }), link("b", "n", { tone: "done" })], sent(1, "n", "done")));
    return frames;
  },
};

export const lostSet: Viz = {
  title: "Two sales, one counter",
  code: "",
  inputs: [{ name: "the query", kind: "pick", value: "read, compute in the app, write", options: ["read, compute in the app, write", "SET p.stock = p.stock - 1"] }],
  run(k: string) {
    const { frames, shot } = film(), bad = k.startsWith("read");
    const s = (v: any, a: string, b: string, t?: Tone, x: Tones = {}) => [net(80, [["p", "Lamp", 170, 34]], [], { p: t ?? "range" }, {}, { p: `stock: ${v}` }), chips([["sale 1", a], ["sale 2", b]], { tones: x })];
    shot("Two lamps left, two sales at the same moment. Neo4j works at the level **read committed**.", undefined, s(2, "–", "–"));
    if (bad) {
      shot("Both read: 2. Reading takes no lock.", undefined, s(2, "read 2", "read 2", undefined, { 0: "look", 1: "look" }));
      shot("Sale 1 writes 1 and commits.", undefined, s(1, "wrote 1", "read 2", "look", { 0: "done", 1: "look" }));
      shot("Sale 2 also writes 1, computed from what it had read. **Two sold, one still there.** No error.", undefined, s(1, "done", "wrote 1", "clash", { 0: "done", 1: "clash" }));
    } else {
      shot("Sale 1 takes the **write lock** on the node, before it reads the value it changes.", undefined, s(2, "has the lock", "waits", "look", { 0: "look", 1: "range" }));
      shot("1 is written and committed. The lock is free.", undefined, s(1, "done", "has the lock", "look", { 0: "done", 1: "look" }));
      shot("Sale 2 reads 1 and writes 0. Right.", undefined, s(0, "done", "done", "done", { 0: "done", 1: "done" }));
      shot("If you need to check something first, take the lock yourself at the start of the query: `SET p.lock = true`, and remove it again at the end.", undefined, s(0, "done", "done", "done"));
    }
    return frames;
  },
};

export const bookmark: Viz = {
  title: "Reading what you've just written",
  code: "",
  inputs: [{ name: "the driver sends a bookmark", kind: "pick", value: "no", options: ["no", "yes"] }],
  run(k: string) {
    const { frames, shot } = film(), yes = k === "yes";
    const s = (t: T, n: Record<string, string>, l: any[], at?: any) => [system(255, [part("a", 50, 125, "Your app", "server", { tone: t.a, w: 72 }), part("p1", 170, 40, "Leader", "db", { tone: t.p1, note: n.p1, w: 74 }), part("p2", 285, 40, "Primary", "db", { tone: t.p2, note: n.p2, w: 74 }), part("p3", 285, 125, "Primary", "db", { tone: t.p3, note: n.p3, w: 74 }), part("s", 170, 205, "Secondary", "db", { tone: t.s, note: n.s, w: 74 })], l, at ? [at] : [])];
    const old = { p1: "41", p2: "41", p3: "41", s: "41" };
    shot("Three **primaries** vote on every write. A **secondary** only copies and answers reads. All are at transaction 41.", undefined, s({}, old, [link("p1", "p2", { both: true }), link("p1", "p3", { both: true }), link("p1", "s", { dash: true })]));
    shot("Your app adds a friend. The leader writes transaction 42.", undefined, s({ p1: "look" }, { ...old, p1: "42" }, [link("a", "p1", { tone: "look" })], sent(1, "p1", "look")));
    shot("As soon as a **majority** has it, two of three, it counts. The app hears \"done\"" + (yes ? ", and gets a **bookmark**: 42." : "."), undefined, s({ p1: "done", p2: "done", a: "done" }, { ...old, p1: "42", p2: "42" }, [link("p1", "p2", { tone: "done" }), link("p1", "a", { tone: "done" })], sent(1, "a", "done")));
    if (yes) {
      shot("Now it reads the list of friends from the secondary, and sends the bookmark along: \"please not older than 42\".", undefined, s({ s: "look" }, { ...old, p1: "42", p2: "42" }, [link("a", "s", { tone: "look", text: "≥ 42" })], sent(1, "s", "look")));
      shot("The secondary is still at 41. So it **waits** a few milliseconds until 42 has arrived, and then answers. The new friend is there.", undefined, s({ s: "done", a: "done" }, { p1: "42", p2: "42", p3: "42", s: "42" }, [link("s", "a", { tone: "done" })], sent(1, "a", "done")));
      shot("The drivers do that by themselves within a session, and in `execute_query`. Between **two different** programs, you have to pass the bookmark on.", undefined, s({}, { p1: "42", p2: "42", p3: "42", s: "42" }, []));
    } else {
      shot("Now it reads the list of friends from the secondary. That one is still at 41. **The new friend is missing.**", undefined, s({ s: "clash", a: "clash" }, { ...old, p1: "42", p2: "42" }, [link("s", "a", { tone: "clash" })], sent(1, "a", "clash")));
      shot("A moment later it would have been right. The user has already clicked a second time. Try it with a bookmark.", undefined, s({ s: "done" }, { p1: "42", p2: "42", p3: "42", s: "42" }, []));
    }
    return frames;
  },
};

export const hidden: Viz = {
  title: "The same query, different eyes",
  code: "",
  inputs: [{ name: "logged in as", kind: "pick", value: "doctor", options: ["doctor", "receptionist", "researcher"] }],
  run(who: string) {
    const { frames, shot } = film(), n: N[] = [["p", "Asha", 50, 100], ["v", "Visit", 165, 45], ["d", "Diabetes", 285, 45], ["a", "Address", 165, 155]], e: E[] = [["p", "v"], ["v", "d"], ["p", "a"]];
    shot("A hospital's graph: a patient, her visits, what was found, and where she lives.", undefined, [net(195, n, e)]);
    const rule = { doctor: "GRANT MATCH {*} ON GRAPH * TO doctor", receptionist: "DENY TRAVERSE ON GRAPH * NODES Diagnosis TO receptionist", researcher: "DENY READ {name} ON GRAPH * NODES Patient TO researcher" }[who]!;
    shot(`The rule for this role: \`${rule}\`.`, undefined, [net(195, n, e, who === "receptionist" ? { d: "look" } : who === "researcher" ? { p: "look" } : { p: "look", v: "look", d: "look", a: "look" })]);
    if (who === "doctor") shot("`MATCH p = (:Patient)-[*]->() RETURN p`. She sees everything.", undefined, [net(195, n, e, { p: "done", v: "done", d: "done", a: "done" })]);
    else if (who === "receptionist") shot("The same query. The diagnosis **doesn't exist** for him: no node, no arrow to it, and no error that would give it away. He can still make an appointment.", undefined, [net(195, n.filter((x) => x[0] !== "d"), e.filter((x) => x[1] !== "d"), { p: "done", v: "done", a: "done" })]);
    else shot("She sees all diagnoses, but the name comes back as **NULL**. Her statistics work. Whose they are, she doesn't learn. (Take away the address, too.)", undefined, [net(195, n.map((x) => (x[0] === "p" ? ["p", "NULL", x[2], x[3]] : x) as N), e, { p: "clash", v: "done", d: "done", a: "extra" })]);
    shot("It's the **database** that hides them. So it holds for every program, and a forgotten `WHERE` does no harm. This needs the Enterprise Edition.", undefined, [net(195, n, e)]);
    return frames;
  },
};

export const loading: Viz = {
  title: "Three ways to get a million rows in",
  code: "",
  inputs: [{ name: "way", kind: "pick", value: "one query for each row", options: ["one query for each row", "UNWIND in batches", "neo4j-admin import"] }],
  run(k: string) {
    const { frames, shot } = film(), n = k.startsWith("one") ? 0 : k.startsWith("UNWIND") ? 1 : 2;
    const s = (at: string, tone: Tone, text: string, done: number, v: any) => [[system(110, [part("f", 60, 50, "File", "bucket"), part("d", 280, 50, "Neo4j", "db")], [link("f", "d", { tone, text })], [sent(1, at, tone)]), row(Array.from({ length: 10 }, (_, i) => (i < done ? "■" : "")), { label: "a million rows", tones: tint({}, Array.from({ length: done }, (_, i) => i), "done") })], v] as const;
    const say = (x: string, [sc, v]: any) => shot(x, undefined, sc, v);
    if (n === 0) {
      say("The first idea: a loop, and one `CREATE` for each row.", s("f", "look", "1 row", 0, { trips: 0, commits: 0 }));
      say("Each row travels alone, and each commit waits for the disk.", s("d", "clash", "1 row", 0, { trips: 1, commits: 1 }));
      say("A thousand rows, a thousand trips. The network and the commits take all the time, the database hardly has anything to do.", s("d", "clash", "1 row", 1, { trips: "100,000", commits: "100,000" }));
    } else if (n === 1) {
      say("Send a **list** of 10,000 rows as one parameter: `UNWIND $rows AS row MERGE …`", s("f", "look", "10,000 rows", 0, { trips: 0, commits: 0 }));
      say("One trip, one plan, one commit for all of them.", s("d", "done", "10,000 rows", 1, { trips: 1, commits: 1 }));
      say("A hundred parcels, and it's done. Don't put the whole million into one: a transaction lives in memory. **This is the way for everyday work**, with `LOAD CSV … IN TRANSACTIONS` as its sibling.", s("d", "done", "10,000 rows", 10, { trips: 100, commits: 100 }));
    } else {
      say("`neo4j-admin database import full`. It doesn't use Cypher or transactions. It writes the **store files directly**.", s("f", "look", "whole files", 0, { trips: 1, commits: 0 }));
      say("All processor cores work on it. Billions of nodes and arrows in hours.", s("d", "done", "whole files", 10, { trips: 1, commits: 0 }));
      say("The price: only into a **new, empty** database that isn't running. It's for the first day, not for every day.", s("d", "extra", "whole files", 10, { trips: 1, commits: 0 }));
    }
    return frames;
  },
};

export const routing: Viz = {
  title: "The driver knows the way",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (names: [string, string, string], t: T, l: any[], at?: any) => [system(235, [part("a", 50, 110, "App", "server", { w: 60 }), part("d", 150, 110, "Driver", "split", { tone: t.d, w: 70 }), part("1", 285, 35, names[0], "db", { tone: t["1"], w: 82 }), part("2", 285, 115, names[1], "db", { tone: t["2"], w: 82 }), part("3", 285, 195, names[2], "db", { tone: t["3"], w: 82 })], [link("a", "d"), ...l], at ? [at] : [])];
    const n: [string, string, string] = ["Leader", "Follower", "Secondary"];
    shot("`neo4j://` instead of `bolt://`. One letter more, and the driver first asks any server: **who's who here?**", undefined, s(n, { d: "look" }, [link("d", "2", { tone: "look", text: "routes?" })]));
    shot("It gets a table: this one takes writes, those answer reads. It keeps it for a while.", undefined, s(n, { d: "done", "1": "look", "2": "range", "3": "range" }, []));
    shot("A **write** goes to the leader.", undefined, s(n, { "1": "look" }, [link("d", "1", { tone: "look" })], sent(1, "1", "look")));
    shot("A **read** goes to one of the others. But only if you say that it's a read. The driver doesn't read your Cypher.", undefined, s(n, { "3": "done" }, [link("d", "3", { tone: "done" })], sent(1, "3", "done")));
    shot("The leader dies in the middle of a transaction. The others elect a new one.", undefined, s(["Dead", "Leader", "Secondary"], { "1": "clash", "2": "look" }, [link("d", "1", { tone: "clash", dash: true })]));
    shot("The driver fetches a new table and **runs your function again**, on the new leader. Your app only notices a short delay. That's why it wants a function from you, and why that function must be able to run twice.", undefined, s(["Dead", "Leader", "Secondary"], { "1": "out", "2": "done" }, [link("d", "2", { tone: "done", text: "again" })], sent(1, "2", "done")));
    return frames;
  },
};

export const projection: Viz = {
  title: "Copy, compute, write back",
  code: "",
  run() {
    const { frames, shot } = film(), n: N[] = [["Asha", "Asha", 40, 40], ["Ravi", "Ravi", 130, 40], ["Sara", "Sara", 85, 105], ["o", "101", 215, 40], ["p", "coffee", 295, 40], ["t", "Kochi", 215, 105]], e: E[] = [["Asha", "Ravi"], ["Ravi", "Sara"], ["Sara", "Asha"], ["Ravi", "o"], ["o", "p"], ["Sara", "t"]];
    shot("The database holds everything: people, orders, products, cities, all with their properties. An algorithm that walks round it a hundred times needs only **a small part**.", undefined, [net(140, n, e)]);
    shot("**1. Project.** Copy just the customers and `KNOWS` into memory, without names and dates, packed as tightly as possible.", undefined, [net(140, n, e, { Asha: "look", Ravi: "look", Sara: "look" }, { "Asha>Ravi": "look", "Ravi>Sara": "look", "Sara>Asha": "look" })]);
    shot("**2. Compute.** Now PageRank, communities or similarity run on the copy, on all cores. The database goes on serving people.", undefined, [net(140, n.slice(0, 3), e.slice(0, 3), { Asha: "range", Ravi: "range", Sara: "range" }, {}, { Asha: 0.33, Ravi: 0.33, Sara: 0.33 })]);
    shot("**3. Use the result.** `stream` gives it to you as rows, `mutate` keeps it in the copy for the next algorithm, `write` stores it as a property.", undefined, [net(140, n, e, { Asha: "done", Ravi: "done", Sara: "done" }, {}, { Asha: "rank", Ravi: "rank", Sara: "rank" })]);
    shot("**4. Drop the copy.** It occupies memory until you do. And it doesn't learn of new friends: for fresh results, project again.", undefined, [net(140, n, e)]);
    return frames;
  },
};

export const graphRag: Viz = {
  title: "Finding the text, and what belongs to it",
  code: "",
  inputs: [{ name: "search with", kind: "pick", value: "meaning only", options: ["meaning only", "meaning and graph"] }],
  run(k: string) {
    const { frames, shot } = film(), g = k.endsWith("graph"), n: N[] = [["q", "question", 45, 105], ["c1", "text 1", 160, 40], ["c2", "text 2", 160, 105], ["c3", "text 3", 160, 170], ["s", "Pump X", 285, 40], ["f", "Supplier", 285, 105], ["r", "Recall", 285, 170]], e: E[] = [["c1", "s"], ["s", "f"], ["f", "r"], ["c3", "r"]];
    shot("A technician asks: **\"Pump X drips. Is anything known?\"** The handbook is cut into pieces of text, each with a vector that stands for its meaning.", undefined, [net(210, n, e, { q: "look" })]);
    shot("Text 1 is closest in meaning: it's about pump X and leaks.", undefined, [net(210, n, [...e, ["q", "c1"]], { q: "look", c1: "done" }, { "q>c1": "look" })]);
    if (g) {
      shot("From there, walk: text 1 **mentions** Pump X. It comes from a supplier.", undefined, [net(210, n, [...e, ["q", "c1"]], { c1: "done", s: "look", f: "look" }, { "c1>s": "look", "s>f": "look" })]);
      shot("And this supplier has a **recall**, described in text 3. That text never says \"Pump X\" or \"drips\". No similarity search would have found it.", undefined, [net(210, n, e, { c1: "done", s: "done", f: "done", r: "done", c3: "done" }, { "f>r": "done", "c3>r": "done" })]);
      shot("The language model gets both texts, **and the way between them**. So the answer can say where it comes from.", undefined, [net(210, n, e, { c1: "done", c3: "done" })]);
    } else {
      shot("The model gets text 1 and answers: \"tighten the seal\". Not wrong.", undefined, [net(210, n, e, { c1: "done" })]);
      shot("But text 3 says that this supplier's seals are being **recalled**. It doesn't mention pumps, so its meaning is far away. Nobody will ever know that it was missing.", undefined, [net(210, n, e, { c1: "done", c3: "clash", r: "clash" })]);
    }
    return frames;
  },
};
