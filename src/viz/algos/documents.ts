import { film, type Block, type Tone, type Tones, type Val, type Viz } from "../types.ts";
import { chips, grid, row as cells } from "../help.ts";
import { area, link, part, sent, system } from "../clouds.ts";

/** Document databases and MongoDB. For the Databases course. The data is that of public/data/shop.mongodb.js. */
const row = (values: Val[], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const line = (r: number, n: number, tone: Tone): Tones => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));
const lines = (rs: number[], n: number, tone: Tone): Tones => Object.assign({}, ...rs.map((r) => line(r, n, tone)));
/** A document, one field per line. Colour a line by its field. */
const doc = (label: string, fields: [string, Val][], t: Record<string, Tone> = {}) => grid(fields, { label, tones: Object.assign({}, ...fields.map(([k], i) => (t[k] ? line(i, 2, t[k]) : {}))) });

export const together: Viz = {
  title: "One order: four tables, or one document",
  code: "",
  run() {
    const { frames, shot } = film();
    const c = (t: Tones = {}) => grid([[1, "Asha"], [2, "Ravi"]], { label: "customers", top: ["id", "name"], tones: t }), o = (t: Tones = {}) => grid([[101, 1, "shipped"], [102, 2, "shipped"]], { label: "orders", top: ["id", "customer", "status"], tones: t });
    const i = (t: Tones = {}) => grid([[101, 1, 2], [101, 3, 4], [102, 4, 1]], { label: "order_items", top: ["order", "product", "quantity"], tones: t }), p = (t: Tones = {}) => grid([[1, "coffee"], [3, "tumbler"], [4, "cooker"]], { label: "products", top: ["id", "name"], tones: t });
    const all: [string, Val][] = [["_id", 101], ["customer", "Asha"], ["status", "shipped"], ["items", "coffee × 2"], ["", "tumbler × 4"]];
    shot("Someone opens order 101. In a relational database, it's spread over **four tables**.", undefined, [o(line(0, 3, "look")), i(), c(), p()], { "places read": 1 });
    shot("The rows belonging to it have to be collected, one table after another.", undefined, [o(line(0, 3, "done")), i(lines([0, 1], 3, "look")), c(line(0, 2, "look")), p(lines([0, 1], 2, "look"))], { "places read": 6 });
    shot("A document database stores it the way the page shows it. The customer's name and the items lie **inside** the order.", undefined, [doc("order 101", all, { customer: "look", items: "look", "": "look" })], { "places read": 1 });
    shot("One read brings everything. One write changes everything at once, or nothing. No other table, no transaction needed.", undefined, [doc("order 101", all, { _id: "done", customer: "done", status: "done", items: "done", "": "done" })], { "places read": 1 });
    shot("The price: Asha's name now stands in **every order** of hers. If she changes it, that's a decision: should old orders change too? For an invoice, no. For a profile picture, yes.", undefined, [doc("order 101", all.slice(0, 3), { customer: "clash" }), doc("order 103", [["_id", 103], ["customer", "Asha"], ["status", "paid"]], { customer: "clash" }), doc("order 106", [["_id", 106], ["customer", "Asha"], ["status", "shipped"]], { customer: "clash" })]);
    return frames;
  },
};

export const change: Viz = {
  title: "Change one field, not the whole document",
  code: "",
  run() {
    const { frames, shot } = film(), d = (stock: Val, tags: string, more: [string, Val][] = [], t: Record<string, Tone> = {}) => doc("the document on the server", [["_id", 5], ["name", "Desk lamp"], ["stock", stock], ["tags", tags], ...more], t);
    const cmd = (s: string) => grid([[s]], { label: "the command" });
    shot("A lamp with 14 pieces in stock. Two people sell one each, at the same moment.", undefined, [d(14, "light")]);
    shot("The bad way: read the document, subtract in your program, write it back **whole**. Both read 14, both write 13. One sale is lost, and so is every other change made in between.", undefined, [cmd("replaceOne(…, { stock: 13, … })"), d(13, "light", [], { stock: "clash" })]);
    shot("The good way: send the server the **change**, not the result. `$inc` adds to what's there **now**.", undefined, [cmd("$inc: { stock: -1 }"), d(13, "light", [], { stock: "look" })]);
    shot("The second one arrives a moment later and finds 13. Now both sales count.", undefined, [cmd("$inc: { stock: -1 }"), d(12, "light", [], { stock: "done" })]);
    shot("Several changes in one command happen together. Nobody sees half of them.", undefined, [cmd("$push: tags, $set: onSale"), d(12, "light, desk", [["onSale", "true"]], { tags: "done", onSale: "done" })]);
    return frames;
  },
};

export const sameItem: Viz = {
  title: "Which lamp did you mean? Conditions on a list",
  code: "",
  inputs: [{ name: "you write", kind: "pick", value: "two conditions", options: ["two conditions", "$elemMatch"] }],
  run(k: string) {
    const { frames, shot } = film(), em = k === "$elemMatch";
    const orders = [["A", [["lamp", 1], ["pen", 9]]], ["B", [["lamp", 6], ["cup", 2]]], ["C", [["pen", 7], ["cup", 1]]]] as [string, [string, number][]][];
    const rows = orders.flatMap(([o, it]) => it.map(([n, q]) => [o, n, q] as Val[])), g = (t: Tones = {}) => grid(rows, { label: "orders with their items", top: ["order", "product", "quantity"], tones: t });
    const found: string[] = [];
    shot(em ? "Orders with **5 or more lamps**. This time both conditions are inside `$elemMatch`." : "Orders with **5 or more lamps**. So: product is lamp, and quantity is at least 5.", undefined, [g(), chips([], { label: "found", empty: "nothing yet" })]);
    orders.forEach(([o, it], n) => {
      const t: Tones = {}; let lamp = -1, many = -1, both = -1;
      it.forEach(([name, q], j) => { if (name === "lamp") { lamp = j; t[`${n * 2 + j},1`] = "look"; } if (q >= 5) { many = j; t[`${n * 2 + j},2`] = "look"; } if (name === "lamp" && q >= 5) both = j; });
      const hit = em ? both >= 0 : lamp >= 0 && many >= 0; if (hit) found.push(o);
      const why = em ? (hit ? "**one** item fulfils both. Found." : lamp >= 0 ? "a lamp, but only one. No **single** item fulfils both." : "no lamp at all.") : hit ? (lamp === many ? "a lamp, and a quantity of at least 5. Found." : "**some** item is a lamp, and **some** item has at least 5. Found! But those were pens.") : "no lamp at all.";
      shot(`Order ${o}: ${why}`, undefined, [g(t), chips(found, { label: "found", empty: "nothing yet", tones: hit ? { [found.length - 1]: !em && lamp !== many ? "clash" : "done" } : {} })]);
    });
    shot(em ? "Only order B. That's what we meant." : "Order A is wrong. Without `$elemMatch`, each condition may be fulfilled by a **different** item. Switch to it above.", undefined, [g(), chips(found, { label: "found", tones: em ? { 0: "done" } : { 0: "clash", 1: "done" } })]);
    return frames;
  },
};

export const missing: Viz = {
  title: "Null, empty, or not there at all",
  code: "",
  run() {
    const { frames, shot } = film(), d: Val[][] = [["Asha", "98…"], ["John", "null"], ["Vikram", "–"]], g = (t: Tones, label: string) => grid(d, { label, top: ["name", "phone"], tones: t });
    shot("Three customers. Asha has a phone number. John's document says `phone: null`. Vikram's has **no such field**.", undefined, [g({}, "customers")]);
    shot("`{ phone: null }` finds both: those with null **and** those without the field. Usually that's what you want.", undefined, [g(lines([1, 2], 2, "look"), "{ phone: null }")]);
    shot("`{ phone: { $exists: true } }` asks only whether the field is there. John's null counts as there.", undefined, [g(lines([0, 1], 2, "look"), "{ $exists: true }")]);
    shot("`{ phone: { $type: \"null\" } }` finds only the real null.", undefined, [g(line(1, 2, "look"), "{ $type: \"null\" }")]);
    shot("`{ phone: { $ne: \"98…\" } }` finds everyone **without this number**, also those who have none. Different from SQL, where a NULL fits no comparison at all.", undefined, [g(lines([1, 2], 2, "look"), "{ $ne: \"98…\" }")]);
    shot("Best is not to need all this: decide on **one** way of saying \"unknown\", usually leaving the field out, and let validation keep it so.", undefined, [g(line(0, 2, "done"), "one rule for all")]);
    return frames;
  },
};

export const stages: Viz = {
  title: "Documents on a conveyor belt",
  code: `db.orders.aggregate([
  { $match: { status: { $ne: "cancelled" } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.name",
              sold: { $sum: "$items.quantity" } } },
  { $sort: { sold: -1 } },
  { $limit: 2 }
])`,
  run() {
    const { frames, shot } = film();
    const o: Val[][] = [["101", "shipped", "coffee 2, cup 4"], ["103", "paid", "tea 3, pen 10"], ["104", "cancelled", "lamp 1"], ["105", "shipped", "coffee 1, cup 2"]];
    shot("Which products sell best? The orders go through a line of stations. What comes out of one goes into the next.", 1, [grid(o, { label: "orders", top: ["_id", "status", "items"] })], { documents: 4 });
    shot("**$match** lets through what fits. Always as early as possible: here an index can still help, and everything after has less to do.", 2, [grid(o, { label: "orders", top: ["_id", "status", "items"], tones: { ...lines([0, 1, 3], 3, "done"), ...line(2, 3, "out") } })], { documents: 3 });
    const u: Val[][] = [["101", "coffee", 2], ["101", "cup", 4], ["103", "tea", 3], ["103", "pen", 10], ["105", "coffee", 1], ["105", "cup", 2]];
    shot("**$unwind** unpacks the list. An order with two items becomes two documents with one item each.", 3, [grid(u, { label: "one item each", top: ["_id", "item", "quantity"], tones: lines([0, 1], 3, "look") })], { documents: 6 });
    const g: Val[][] = [["coffee", 3], ["cup", 6], ["tea", 3], ["pen", 10]];
    shot("**$group** puts together what has the same name, and adds up. Whatever isn't named here is gone afterwards.", [4, 5], [grid(u, { label: "one item each", tones: { ...lines([0, 4], 3, "look"), ...lines([1, 5], 3, "range") } }), grid(g, { label: "groups", top: ["_id", "sold"], tones: { ...line(0, 2, "look"), ...line(1, 2, "range") } })], { documents: 4 });
    const s = [...g].sort((a, b) => +b[1] - +a[1]);
    shot("**$sort** puts them in order.", 6, [grid(s, { label: "sorted", top: ["_id", "sold"] })], { documents: 4 });
    shot("**$limit** takes the first two. Done, in one trip to the server.", 7, [grid(s.slice(0, 2), { label: "result", top: ["_id", "sold"], tones: lines([0, 1], 2, "done") })], { documents: 2 });
    return frames;
  },
};

export const lookup: Viz = {
  title: "$lookup: fetch what belongs to it",
  code: "",
  run() {
    const { frames, shot } = film();
    const o = (t: Tones = {}) => grid([[101, 1], [103, 2], [104, 9]], { label: "orders", top: ["_id", "product"], tones: t }), p = (t: Tones = {}) => grid([[1, "coffee", 420], [2, "tea", 180], [3, "cup", 150]], { label: "products", top: ["_id", "name", "price"], tones: t });
    const r = (rows: Val[][], t: Tones = {}) => grid(rows, { label: "result", top: ["_id", "product", "found"], tones: t });
    shot("Orders know only the number of the product. The name is in another collection.", undefined, [o(), p()]);
    shot("For each order, `$lookup` searches the other collection for documents whose `_id` fits. Here an **index on the other side** decides whether that's quick.", undefined, [o(line(0, 2, "look")), p(line(0, 3, "look")), r([[101, 1, "[ coffee ]"]], line(0, 3, "look"))]);
    shot("What it finds is put into the order as a **list**, even if it's only one.", undefined, [o(line(1, 2, "look")), p(line(1, 3, "look")), r([[101, 1, "[ coffee ]"], [103, 2, "[ tea ]"]], line(1, 3, "look"))]);
    shot("Nothing found gives an **empty list**. The order stays, like in a LEFT JOIN.", undefined, [o(line(2, 2, "look")), p(), r([[101, 1, "[ coffee ]"], [103, 2, "[ tea ]"], [104, 9, "[ ]"]], line(2, 3, "clash"))]);
    shot("If you need `$lookup` on every page view, ask yourself whether the name shouldn't simply be **in the order**.", undefined, [doc("order", [["_id", 101], ["product", "1, coffee"]], { product: "done" })]);
    return frames;
  },
};

export const embed: Viz = {
  title: "Inside, or somewhere else?",
  code: "",
  inputs: [{ name: "what belongs together", kind: "pick", value: "order and its items", options: ["order and its items", "post and its comments", "book and its authors"] }],
  run(k: string) {
    const { frames, shot } = film();
    const cases: Record<string, { q: [string, boolean][]; end: string; pic: Block[] }> = {
      "order and its items": { q: [["Always shown together? Yes.", true], ["Can the list grow without end? No, an order has a few items.", true], ["Is an item used by others as well? No, it belongs to this order.", true]], end: "Three times yes for **inside**. The items go into the order.", pic: [doc("order", [["_id", 101], ["items", "coffee × 2"], ["", "tumbler × 4"]], { items: "done", "": "done" })] },
      "post and its comments": { q: [["Always shown together? Only the first few.", true], ["Can the list grow without end? Yes! A post may get 100,000 comments. A document may have 16 MB.", false], ["Are comments used by others as well? Yes, on the page of the person who wrote them.", false]], end: "A collection of its own, and each comment says **which post** it belongs to. The post keeps the newest three as a copy, so that its page needs only one read.", pic: [doc("post", [["_id", 7], ["newest", "3 comments"], ["comments", 100000]], { newest: "done" }), grid([[1, 7, "Nice!"], [2, 7, "Why?"], [3, 7, "Thanks"]], { label: "comments", top: ["_id", "post", "text"], tones: { "0,1": "done", "1,1": "done", "2,1": "done" } })] },
      "book and its authors": { q: [["Always shown together? Yes, but only the names.", true], ["Can the list grow without end? No, a book has a few authors.", true], ["Is an author used by others as well? Yes, by all the other books, and there's a page about each.", false]], end: "Both: authors have their own collection, and the book holds a list of **number and name**. The name rarely changes, and if it does, you correct the copies.", pic: [doc("book", [["_id", 12], ["title", "Patterns"], ["authors", "4 Ann, 9 Raj"]], { authors: "done" }), grid([[4, "Ann", "born 1970…"], [9, "Raj", "born 1982…"]], { label: "authors", top: ["_id", "name", "more"], tones: { "0,1": "done", "1,1": "done" } })] },
    };
    const c = cases[k] ?? cases["order and its items"], said: string[] = [], t: Tones = {};
    shot(`Should it lie **inside** the document, or in a collection of its own? Three questions about: ${k}.`, undefined, [chips([], { label: "answers", empty: "none yet" })]);
    c.q.forEach(([q, yes], i) => { said.push(yes ? "inside" : "outside"); t[i] = yes ? "done" : "clash"; shot(q, undefined, [chips(said, { label: "answers", tones: { ...t } })]); });
    shot(c.end, undefined, [chips(said, { label: "answers", tones: { ...t } }), ...c.pic]);
    return frames;
  },
};

export const bucket: Viz = {
  title: "A thousand small documents, or one drawer",
  code: "",
  run() {
    const { frames, shot } = film(), m: Val[][] = [["s1", "10:00", 21], ["s1", "10:01", 21], ["s1", "10:02", 22], ["s1", "10:03", 24]];
    shot("A sensor sends its temperature every minute. The obvious way: one document for each value.", undefined, [grid(m, { label: "readings", top: ["sensor", "time", "°C"] })], { "documents per day": 1440 });
    shot("Look at what repeats: the sensor's name, the field names, and an entry in **every index** for each value.", undefined, [grid(m, { label: "readings", top: ["sensor", "time", "°C"], tones: { "0,0": "clash", "1,0": "clash", "2,0": "clash", "3,0": "clash" } })], { "documents per day": 1440 });
    shot("Better: a drawer for each hour. The name once, the values in a list.", undefined, [doc("sensor s1, 10 o'clock", [["sensor", "s1"], ["hour", "10:00"], ["values", "21, 21, 22, 24 …"]], { values: "look" })], { "documents per day": 24 });
    shot("Whoever wants to see a day now reads 24 documents instead of 1,440. Lowest, highest and number can be noted on the drawer as well.", undefined, [doc("sensor s1, 10 o'clock", [["sensor", "s1"], ["hour", "10:00"], ["values", "21, 21, 22, 24 …"], ["min, max, n", "21, 24, 60"]], { "min, max, n": "done" })], { "documents per day": 24 });
    shot("MongoDB does that for you in a **time series collection**. You insert single values, it fills the drawers and presses them together.", undefined, [doc("sensor s1, 10 o'clock", [["sensor", "s1"], ["hour", "10:00"], ["values", "60, compressed"]], { sensor: "done", hour: "done", values: "done" })], { "documents per day": 24 });
    return frames;
  },
};

export const noEnd: Viz = {
  title: "The list that never stops growing",
  code: "",
  inputs: [{ name: "events per day", kind: "int", value: "500", min: 1, max: 100000 }],
  run(perDay: number) {
    const { frames, shot } = film(), kb = 0.2, size = (d: number) => (perDay * d * kb) / 1024, show = (x: number) => (x < 0.1 ? "0.1" : x < 10 ? x.toFixed(1) : Math.round(x).toLocaleString("en"));
    const s = (mb: number, tone: Tone) => ({ type: "spans" as const, label: "size of the document, up to 16 MB", max: 16, items: [{ from: 0, to: Math.min(16, Math.max(0.3, mb)), tone, text: mb > 3 ? `${show(mb)} MB` : " " }] });
    shot(`A customer's history as a list inside the customer. ${perDay.toLocaleString("en")} events a day, 0.2 KB each. After one day, nothing to worry about.`, undefined, [s(size(1), "done")], { "read for one name": `${show(size(1))} MB` });
    shot("After a month. Every time somebody only wants the **name**, the server loads the whole history into memory.", undefined, [s(size(30), "look")], { "read for one name": `${show(size(30))} MB` });
    const days = Math.ceil((16 * 1024) / (perDay * kb));
    shot(`After ${days.toLocaleString("en")} days it reaches **16 MB**. That's the limit. From now on every new event fails, and you find that out in the middle of the night.`, undefined, [s(16, "clash")], { "days until then": days });
    shot("So: every event is a document of its own, and points to the customer. The customer keeps perhaps the last ten: `$push` with `$slice: -10`.", undefined, [doc("customer", [["_id", 1], ["name", "Asha"], ["last", "10 events"]], { last: "done" }), grid([["…81", 1, "login"], ["…82", 1, "order"], ["…83", 1, "logout"]], { label: "events", top: ["_id", "customer", "what"], tones: { "0,1": "done", "1,1": "done", "2,1": "done" } })]);
    return frames;
  },
};

export const rules: Viz = {
  title: "New rules, old documents",
  code: "",
  inputs: [{ name: "validationLevel", kind: "pick", value: "strict", options: ["strict", "moderate", "constraint"] }],
  run(k: string) {
    const { frames, shot } = film(), old: Val[][] = [["Asha", "asha@…"], ["Ravi", "–"]], g = (r: Val[][], t: Tones = {}) => grid(r, { label: "customers", top: ["name", "email"], tones: t });
    shot("Two customers. Ravi's document is from the time before anyone asked for an email address.", undefined, [g(old)]);
    if (k === "constraint") {
      shot("Now the rule: **email is required**, at the level `constraint`, new in version 9.0. It promises that **every** document fulfils the rule. So the old one has to be dealt with first.", undefined, [g(old, line(1, 2, "clash"))]);
      shot("Ravi gets an address, or is removed. After that the rule can be switched on.", undefined, [g([["Asha", "asha@…"], ["Ravi", "ravi@…"]], line(1, 2, "look"))]);
      shot("From here on you can rely on it, like on NOT NULL in a relational database.", undefined, [g([["Asha", "asha@…"], ["Ravi", "ravi@…"]], lines([0, 1], 2, "done"))]);
      return frames;
    }
    shot(`Now the rule: **email is required**, at the level \`${k}\`. Nothing happens to Ravi. Existing documents aren't looked at.`, undefined, [g(old, line(1, 2, "extra"))]);
    shot("A new customer without an address is refused. This is the same at every level.", undefined, [g([...old, ["Meera", "–"]], line(2, 2, "clash"))]);
    shot(k === "strict" ? "Someone only wants to add Ravi's city. **Refused**: at `strict` every change has to leave a correct document. Old mistakes come to light when you least expect it." : "Someone wants to add Ravi's city. **Allowed**: at `moderate`, documents that were already wrong may stay wrong.", undefined, [g(old, line(1, 2, k === "strict" ? "clash" : "done"))]);
    shot("Find them before your customers do: `find({ $nor: [ { $jsonSchema: … } ] })` lists all documents that break the rule.", undefined, [g(old, line(1, 2, "look"))]);
    return frames;
  },
};

export const esr: Viz = {
  title: "Equality, sort, range",
  code: "",
  inputs: [{ name: "index", kind: "pick", value: "status, total, day", options: ["status, total, day", "status, day, total"] }],
  run(k: string) {
    const { frames, shot } = film(), good = k === "status, day, total";
    const docs = [["paid", 3, 900], ["paid", 5, 200], ["paid", 9, 1200], ["paid", 12, 700], ["open", 4, 800], ["sent", 6, 950]] as [string, number, number][];
    const sorted = [...docs].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : good ? a[1] - b[1] : a[2] - b[2])), from = sorted.findIndex((d) => d[0] === "paid"), paid = [0, 1, 2, 3].map((i) => i + from);
    const show = (d: [string, number, number]): Val[] => (good ? [d[0], d[1], d[2]] : [d[0], d[2], d[1]]), g = (t: Tones = {}) => grid(sorted.map(show), { label: `index on ${k}`, top: good ? ["status", "day", "total"] : ["status", "total", "day"], tones: t });
    const hit = paid.filter((i) => sorted[i][2] > 500), days = hit.map((i) => sorted[i][1]);
    shot("The question: paid orders over 500, **sorted by day**. One value is fixed (status), one is for sorting (day), one is a range (total).", undefined, [g()]);
    shot("Status is fixed, so jump straight to \"paid\". The same in both indexes: what's fixed comes **first**.", undefined, [g(lines(paid, 3, "range"))]);
    if (!good) {
      shot("In this index, total comes next. So jump to 500 and read up to the end. Only what fits is read. Sounds good.", undefined, [g({ ...lines(paid, 3, "range"), ...lines(hit, 3, "look") })], { read: hit.length });
      shot(`But look at the days: ${days.join(", ")}. All mixed up. They have to be **sorted in memory** first. Nothing can be shown until the last one has been read.`, undefined, [g(lines(hit, 3, "clash")), row(days, { label: "days as they come", tones: { 0: "clash", 1: "clash", 2: "clash" } })], { read: hit.length, "sorted in memory": hit.length });
      shot("With three orders that's nothing. With a million, and a page that wants only the first 20, it's everything. Try the other index.", undefined, [g(lines(hit, 3, "clash"))]);
    } else {
      shot("In this index, day comes next. Within \"paid\", everything lies **in the right order already**.", undefined, [g({ ...lines(paid, 3, "range"), "0,1": undefined, ...Object.fromEntries(paid.map((i) => [`${i},1`, "look" as Tone])) })]);
      shot("Read from the top, and leave out what's not over 500. One entry is read for nothing.", undefined, [g({ ...lines(paid, 3, "out"), ...lines(hit, 3, "done") }), row(days, { label: "days as they come", tones: { 0: "done", 1: "done", 2: "done" } })], { read: 4, "sorted in memory": 0 });
      shot("No sorting. If the page wants 20 orders, it stops after 20. That's the rule: **equality, sort, range**.", undefined, [g(lines(hit, 3, "done"))]);
    }
    return frames;
  },
};

export const manyKeys: Viz = {
  title: "An index on a list",
  code: "",
  run() {
    const { frames, shot } = film(), c: Val[][] = [["1 Asha", "coffee, books"], ["2 Ravi", "cooking"], ["5 Sara", "coffee, cooking"]], ix: Val[][] = [["books", 1], ["coffee", 1], ["coffee", 5], ["cooking", 2], ["cooking", 5]];
    const d = (t: Tones = {}) => grid(c, { label: "customers", top: ["_id", "tags"], tones: t }), i = (n = 5, t: Tones = {}) => grid(ix.slice(0, n), { label: "index on tags", top: ["tag", "→ _id"], tones: t });
    shot("Customers with a list of tags. Who likes coffee? Without an index, look at everybody.", undefined, [d()]);
    shot("The index gets an entry for **every element** of the list. Asha has two tags, so two entries. That's called a multikey index.", undefined, [d(line(0, 2, "look")), i(5, lines([0, 1], 2, "look"))]);
    shot("Now \"coffee\" leads directly to 1 and 5.", undefined, [d(lines([0, 2], 2, "done")), i(5, lines([1, 2], 2, "done"))]);
    shot("The cost: a list with 1,000 elements means 1,000 entries in the index, and all of them to look after with each change.", undefined, [d(), i(5, lines([0, 1, 2, 3, 4], 2, "extra"))]);
    shot("And an index over **two lists** isn't possible. Each element of one with each of the other: 1,000 × 1,000. MongoDB refuses.", undefined, [row(["tags", "×", "sizes"], { tones: { 0: "clash", 2: "clash" } })]);
    return frames;
  },
};

const trio = (t: Record<string, Tone>, l: any[] = [], p: any[] = [], notes: Record<string, string> = {}, icon: any = "db") => system(230, [part("app", 45, 115, "App", "server", { tone: t.app }), part("a", 170, 115, notes.an ?? "Primary", icon, { tone: t.a, note: notes.a }), part("b", 295, 45, notes.bn ?? "Secondary", icon, { tone: t.b, note: notes.b }), part("c", 295, 185, notes.cn ?? "Secondary", icon, { tone: t.c, note: notes.c })], l, p);

export const oplog: Viz = {
  title: "A replica set: copying, dying, voting",
  code: "",
  run() {
    const { frames, shot } = film(), log = (n: number, t: Tones = {}) => row(["1", "2", "3", "4", "5"].slice(0, n), { label: "oplog, the list of changes", tones: t });
    const base = [link("app", "a"), link("a", "b"), link("a", "c")];
    shot("Three servers, the same data. All writes go to one, the **primary**.", undefined, [trio({ app: "done", a: "done" }, base, [], { a: "3", b: "3", c: "3" }), log(3)]);
    shot("Each change is written into a list, the **oplog**. The secondaries fetch it from there and do the same.", undefined, [trio({ a: "look" }, [link("app", "a", { tone: "look" }), link("a", "b"), link("a", "c")], [sent(1, "a", "look")], { a: "4", b: "3", c: "3" }), log(4, { 3: "look" })]);
    shot("One is a bit slower than the other. That's normal, usually a few milliseconds.", undefined, [trio({ a: "done", b: "done", c: "range" }, [link("app", "a"), link("a", "b", { tone: "done" }), link("a", "c", { dash: true })], [], { a: "4", b: "4", c: "3" }), log(4)]);
    shot("The primary dies. For ten seconds the others hear nothing from it.", undefined, [trio({ a: "clash" }, [link("app", "a", { tone: "clash", dash: true }), link("b", "c")], [], { a: "×", b: "4", c: "3" }), log(4)]);
    shot("One secondary stands for election. It gets a vote only from those who aren't **further ahead** than it is. So one with change 4 wins, not one that lacks it. Two of three votes are enough.", undefined, [trio({ a: "clash", b: "look", c: "done" }, [link("b", "c", { tone: "look" })], [sent("v", "b", "look", "vote")], { a: "×", b: "4", c: "3" }), log(4)]);
    shot("The driver notices by itself and sends the next write to the new primary. For users: a hiccup of a few seconds.", undefined, [trio({ a: "clash", b: "done", c: "done" }, [link("app", "b", { tone: "done" }), link("b", "c", { tone: "done" })], [], { a: "×", b: "5", c: "5", an: "Down", bn: "Primary" }), log(5, { 4: "done" })]);
    shot("When the old one comes back, it lines up behind the others as a secondary.", undefined, [trio({ a: "range", b: "done", c: "done" }, [link("app", "b"), link("b", "c"), link("b", "a", { tone: "look" })], [], { a: "5", b: "5", c: "5", an: "Secondary", bn: "Primary" }), log(5)]);
    return frames;
  },
};

export const concern: Viz = {
  title: "When does a write count?",
  code: "",
  inputs: [{ name: "write concern", kind: "pick", value: "w: 1", options: ["w: 1", "w: majority"] }],
  run(k: string) {
    const { frames, shot } = film(), maj = k !== "w: 1", b = [link("app", "a"), link("a", "b"), link("a", "c")];
    shot("Asha pays. The write goes to the primary.", undefined, [trio({ app: "look", a: "look" }, b, [sent("w", "app", "look", "paid")], { a: "", b: "", c: "" })]);
    if (!maj) {
      shot("With `w: 1`, the primary answers **at once**: \"done\". The copies are still on the way. Fast.", undefined, [trio({ app: "done", a: "done" }, b, [sent("w", "app", "done", "ok")], { a: "paid", b: "–", c: "–" })]);
      shot("In exactly this moment the primary dies. The others have never heard of the payment.", undefined, [trio({ app: "done", a: "clash", b: "look", c: "look" }, [link("b", "c")], [], { a: "paid", b: "–", c: "–" })]);
      shot("They elect a new primary **without** the payment. The app believes that it's done, and it's gone. When the old server returns, it has to take back the write. That's called a rollback.", undefined, [trio({ app: "clash", a: "clash", b: "done", c: "done" }, [link("app", "b", { tone: "clash" }), link("b", "c")], [], { a: "undone", b: "–", c: "–", bn: "Primary", an: "Old" })]);
    } else {
      shot("With `w: \"majority\"`, the primary waits until **two of three** have it. That takes a few milliseconds longer.", undefined, [trio({ a: "look", b: "look" }, [link("app", "a"), link("a", "b", { tone: "look" }), link("a", "c")], [sent("w", "b", "look", "paid")], { a: "paid", b: "paid", c: "–" })]);
      shot("Only now: \"done\".", undefined, [trio({ app: "done", a: "done", b: "done" }, b, [sent("w", "app", "done", "ok")], { a: "paid", b: "paid", c: "–" })]);
      shot("If the primary dies now, one of the others has the payment, and only such a one can win the election. **Nothing is lost.** This is the default.", undefined, [trio({ app: "done", a: "clash", b: "done", c: "range" }, [link("app", "b", { tone: "done" }), link("b", "c")], [], { a: "×", b: "paid", c: "–", bn: "Primary", an: "Down" })]);
    }
    return frames;
  },
};

export const shardKey: Viz = {
  title: "The shard key decides",
  code: "",
  inputs: [{ name: "shard key", kind: "pick", value: "order date", options: ["order date", "status", "customer"] }],
  run(k: string) {
    const { frames, shot } = film(), day = k === "order date", st = k === "status";
    const s = (n: number[], t: Record<string, Tone> = {}, l: any[] = [], p: any[] = []) => system(235, [part("r", 60, 117, "mongos", "split", { tone: t.r }), part("s0", 270, 40, "Shard A", "db", { tone: t.s0, note: String(n[0]) }), part("s1", 270, 117, "Shard B", "db", { tone: t.s1, note: String(n[1]) }), part("s2", 270, 194, "Shard C", "db", { tone: t.s2, note: String(n[2]) })], l.length ? l : [link("r", "s0"), link("r", "s1"), link("r", "s2")], p);
    shot(`Three servers share the orders. Which order goes where depends on its **${k}**.`, undefined, [s([0, 0, 0])], { key: k });
    if (day) {
      shot("Old days on A, newer ones on B, the newest on C. Spread nicely, it seems.", undefined, [s([300, 300, 300])]);
      shot("But **every new order** has today's date. All writes go to C, while A and B do nothing. Three servers, the speed of one.", undefined, [s([300, 300, 900], { s2: "clash" }, [link("r", "s0"), link("r", "s1"), link("r", "s2", { tone: "clash" })], [sent(1, "s2", "clash")])]);
      shot("A key that only ever grows makes a **hot shard**. The same goes for `_id`, since an ObjectId begins with the time. A way out: spread by the hash of the key.", undefined, [s([300, 300, 900], { s2: "clash" })]);
    } else if (st) {
      shot("There are only four values: open, paid, shipped, cancelled. All the shipped ones **have to** stay together.", undefined, [s([10, 40, 900], { s2: "look" })]);
      shot("So one shard gets nearly everything, and it can't be divided any further. MongoDB calls such a piece a jumbo chunk.", undefined, [s([10, 40, 5000], { s2: "clash" })]);
      shot("The key needs **many different values**. Four are far too few, however many servers you buy.", undefined, [s([10, 40, 5000], { s2: "clash" })]);
    } else {
      shot("Thousands of customers, spread over all three. New orders come from all of them, so all three share the work.", undefined, [s([310, 295, 305], { s0: "done", s1: "done", s2: "done" })]);
      shot("\"Asha's orders\": the router knows that Asha is on B, and asks **only B**.", undefined, [s([310, 295, 305], { r: "look", s1: "look" }, [link("r", "s0"), link("r", "s1", { tone: "look" }), link("r", "s2")], [sent(1, "s1", "look")])], { "servers asked": 1 });
      shot("\"All orders from yesterday\": the key isn't in the question, so all have to be asked, and the answers put together. That works, but doesn't get faster with more servers.", undefined, [s([310, 295, 305], { r: "extra", s0: "extra", s1: "extra", s2: "extra" }, [link("r", "s0", { tone: "extra" }), link("r", "s1", { tone: "extra" }), link("r", "s2", { tone: "extra" })], [sent(1, "s0", "extra"), sent(2, "s1", "extra"), sent(3, "s2", "extra")])], { "servers asked": 3 });
      shot("So choose the key that's in **nearly every question**, has many values, and doesn't just grow. For a single huge customer, add a second field: customer and order number.", undefined, [s([310, 295, 305], { s0: "done", s1: "done", s2: "done" })]);
    }
    return frames;
  },
};

export const clash: Viz = {
  title: "Two transactions want the same document",
  code: "",
  run() {
    const { frames, shot } = film(), g = (r: Val[][], t: Tones = {}) => grid(r, { label: "what happens", top: ["transaction 1", "transaction 2"], tones: t }), d = (v: Val, tone?: Tone) => doc("account of Asha", [["balance", v]], tone ? { balance: tone } : {});
    shot("Both see Asha's account as it was **when they started**: 500.", undefined, [g([["reads 500", "reads 500"]]), d(500)]);
    shot("The first one takes 100. Not visible to anyone yet.", undefined, [g([["reads 500", "reads 500"], ["$inc −100", ""]], { "1,0": "look" }), d(500, "range")]);
    shot("The second one wants to change the same document. In PostgreSQL it would wait. MongoDB doesn't wait: it stops with a **WriteConflict**.", undefined, [g([["reads 500", "reads 500"], ["$inc −100", ""], ["", "$inc −50 ✗"]], { "2,1": "clash" }), d(500, "range")]);
    shot("The first one commits. 400.", undefined, [g([["reads 500", "reads 500"], ["$inc −100", ""], ["", "$inc −50 ✗"], ["commit", ""]], { "3,0": "done" }), d(400, "done")]);
    shot("The second one begins **from the start**, and now sees 400. The driver does this by itself with `withTransaction`. So the code in there may run several times: never send an email from it.", undefined, [g([["", "reads 400"], ["", "$inc −50"], ["", "commit"]], { "0,1": "look", "1,1": "look", "2,1": "done" }), d(350, "done")]);
    return frames;
  },
};

export const inside: Viz = {
  title: "What happens to a write inside the server",
  code: "",
  run() {
    const { frames, shot } = film(), s = (t: Record<string, Tone>, l: any[], n: Record<string, string> = {}, p: any[] = []) => system(235, [part("c", 45, 60, "Your write", "user", { tone: t.c }), part("m", 170, 60, "Cache", "cache", { tone: t.m, note: n.m }), part("j", 290, 60, "Journal", "book", { tone: t.j, note: n.j }), part("f", 170, 190, "Data files", "db", { tone: t.f, note: n.f })], l, p, [area(105, 135, 230, 95, "on disk"), area(105, 5, 130, 105, "in memory")]);
    shot("The storage engine is called **WiredTiger**. A write changes the document in its cache, in memory. The version from before stays as well, for those who are still reading it.", undefined, [s({ c: "look", m: "look" }, [link("c", "m", { tone: "look" })], { m: "new" })]);
    shot("At the same time the change is noted in the **journal**. It's written to disk every 100 ms, and at once if you ask for it with `j: true` or `w: \"majority\"`.", undefined, [s({ m: "done", j: "look" }, [link("c", "m"), link("m", "j", { tone: "look" })], { m: "new", j: "noted" })]);
    shot("The data files are still old. That's no problem. Writing them for every change would be far too slow.", undefined, [s({ m: "done", j: "done", f: "extra" }, [link("m", "j"), link("m", "f", { dash: true })], { m: "new", j: "noted", f: "old" })]);
    shot("Every 60 seconds there's a **checkpoint**: all that changed goes to the files, neatly and compressed.", undefined, [s({ m: "done", f: "look" }, [link("m", "f", { tone: "look" })], { m: "new", f: "new" })]);
    shot("Power cut? On starting, take the last checkpoint and repeat what's in the journal since then. Nothing that was confirmed with the journal is lost.", undefined, [s({ j: "look", f: "done", m: "look" }, [link("f", "m", { tone: "look" }), link("j", "m", { tone: "look" })], { m: "rebuilt" })]);
    return frames;
  },
};

export const trick: Viz = {
  title: "Logging in without a password",
  code: "",
  run() {
    const { frames, shot } = film(), q = (v: string, tone?: Tone) => doc("the query", [["name", "\"asha\""], ["password", v]], tone ? { password: tone } : {});
    shot("A login that puts what it gets **straight into the query**. (Passwords should never lie there readable anyway, but let's look at the query.)", undefined, [q("\"secret\"")]);
    shot("Asha types her password. The query finds her. All well.", undefined, [q("\"secret\"", "done"), chips(["Asha"], { label: "found", tones: { 0: "done" } })]);
    shot("Now someone sends JSON, and in place of a text an **object**: `{\"password\": {\"$ne\": null}}`.", undefined, [q("{ $ne: null }", "look")]);
    shot("For MongoDB that means: the password is *anything but null*. True for everybody. **He's in**, without knowing a thing.", undefined, [q("{ $ne: null }", "clash"), chips(["Asha"], { label: "found", tones: { 0: "clash" } })]);
    shot("The cure: check that it **is a text** before it goes into a query. `String(…)`, or better a schema for everything that comes from outside.", undefined, [q("\"[object Object]\"", "done"), chips([], { label: "found", empty: "nobody" })]);
    return frames;
  },
};

export const follow: Viz = {
  title: "Listening to changes, and not missing any",
  code: "",
  run() {
    const { frames, shot } = film(), ev = ["order 109", "order 110", "paid 109", "order 111"], l = (n: number, at: number, t: Tones = {}) => row(ev.slice(0, n), { label: "changes in the database", tones: { ...Object.fromEntries(Array.from({ length: at }, (_, i) => [i, "done" as Tone])), ...t } });
    const s = (t: Record<string, Tone>, l: any[] = [], p: any[] = []) => system(120, [part("d", 60, 60, "orders", "db", { tone: t.d }), part("w", 285, 60, "Mail service", "server", { tone: t.w, w: 84 })], l, p);
    shot("A mail service wants to know about every new order. Asking \"anything new?\" each second is wasteful. With a **change stream** the database tells it.", undefined, [s({ d: "range" }, [link("d", "w")]), l(0, 0)]);
    shot("An order arrives, and the service hears of it at once.", undefined, [s({ d: "look", w: "look" }, [link("d", "w", { tone: "look" })], [sent(1, "w", "look")]), l(1, 0, { 0: "look" })]);
    shot("Each message carries a **bookmark**, the resume token. After the mail is sent, the service stores it: \"I've got up to here\".", undefined, [s({ w: "done" }, [link("d", "w")]), l(2, 2)], { bookmark: "order 110" });
    shot("The service is restarted. Meanwhile, two more things happen.", undefined, [s({ w: "clash" }, [link("d", "w", { tone: "clash", dash: true })]), l(4, 2, { 2: "clash", 3: "clash" })], { bookmark: "order 110" });
    shot("It comes back and says: *go on after this bookmark*. It gets both, in the right order.", undefined, [s({ w: "look" }, [link("d", "w", { tone: "look" })], [sent(1, "w", "look")]), l(4, 2, { 2: "look", 3: "look" })], { bookmark: "order 110" });
    shot("If it crashes **between** sending the mail and storing the bookmark, the message comes again. So handling one twice must do no harm. And the changes are kept only as long as the oplog reaches back.", undefined, [s({ d: "done", w: "done" }, [link("d", "w", { tone: "done" })]), l(4, 4)], { bookmark: "order 111" });
    return frames;
  },
};

export const versions: Viz = {
  title: "Moving to a new shape, without stopping",
  code: "",
  run() {
    const { frames, shot } = film(), g = (r: Val[][], t: Tones = {}) => grid(r, { label: "customers", top: ["v", "name", "phone"], tones: t });
    const a: Val[] = [1, "Asha", "98…"], b: Val[] = [1, "Ravi", "97…"], c: Val[] = [1, "Sara", "96…"];
    shot("One phone number per customer. Now there should be a **list** of numbers. In a table you'd have to change every row.", undefined, [g([a, b, c])]);
    shot("Here documents of both shapes may lie side by side. Each says which version it is.", undefined, [g([a, b, c, [2, "John", "[95…, 94…]"]], line(3, 3, "look"))]);
    shot("The app can **read both**: version 1 becomes a list with one number as it's read. It **writes only** the new shape.", undefined, [g([a, b, c, [2, "John", "[95…, 94…]"]], { "0,0": "extra", "1,0": "extra", "2,0": "extra", "3,0": "done" })]);
    shot("Whenever a customer is saved anyway, the document moves over.", undefined, [g([[2, "Asha", "[98…]"], b, c, [2, "John", "[95…, 94…]"]], line(0, 3, "look"))]);
    shot("What's left over is moved by a small program, in portions, at night. After that the code for version 1 can go. **Don't forget this step**, otherwise you'll have five versions one day.", undefined, [g([[2, "Asha", "[98…]"], [2, "Ravi", "[97…]"], [2, "Sara", "[96…]"], [2, "John", "[95…, 94…]"]], lines([0, 1, 2, 3], 3, "done"))]);
    return frames;
  },
};

export const looked: Viz = {
  title: "How much did it look at, to find how much?",
  code: "",
  inputs: [{ name: "index on", kind: "pick", value: "nothing", options: ["nothing", "status", "status, day", "status, day, total"] }],
  run(k: string) {
    const { frames, shot } = film(), n = { nothing: [0, 1000000, "COLLSCAN"], status: [200000, 200000, "IXSCAN + FETCH"], "status, day": [800, 800, "IXSCAN + FETCH"], "status, day, total": [800, 0, "IXSCAN, covered"] }[k] as [number, number, string];
    const ks = n[0].toLocaleString("en"), ds = n[1].toLocaleString("en"), g = (t: Record<string, Tone> = {}) => doc("explain", [["plan", n[2]], ["keys examined", ks], ["documents examined", ds], ["returned", 800]], t);
    shot("A million orders. The page wants the totals of all paid orders from yesterday: 800 of them.", undefined, [chips([["index on", k]])]);
    const say = { nothing: "Without an index, **every document** is looked at. A million, for 800.", status: "The index leads to all paid ones: 200,000. Each is fetched, and then thrown away unless it's from yesterday.", "status, day": "Now the index leads **exactly** to the 800. Each is fetched once to read the total.", "status, day, total": "The total stands in the index itself. The documents aren't needed at all. That's called a **covered query**." }[k]!;
    shot(say, undefined, [g({ [n[1] > 1000 ? "documents examined" : "returned"]: n[1] > 1000 ? "clash" : "done" })]);
    const ratio = Math.max(n[0], n[1]) / 800;
    shot(`The number to look at: examined divided by returned. Here ${ratio.toLocaleString("en")}. ${ratio === 1 ? "**1 is perfect.**" : "Far above 1 means: work for nothing. Try the next index above."}`, undefined, [g({ "keys examined": "look", "documents examined": "look", returned: "look" })], { "examined / returned": ratio });
    return frames;
  },
};

export const nearest: Viz = {
  title: "Words, or meaning",
  code: "",
  inputs: [{ name: "search by", kind: "pick", value: "words", options: ["words", "meaning"] }],
  run(k: string) {
    const { frames, shot } = film(), w = k === "words", p: Val[][] = [["Desk lamp, 9 W", "light, desk"], ["Reading light", "light, book"], ["Cotton blanket", "sleep, warm"]], g = (t: Tones = {}) => grid(p, { label: "products", top: ["name", "about"], tones: t });
    shot("Someone types: **lamp for reading in bed**.", undefined, [g(), chips(["lamp", "reading", "bed"], { label: "the question" })]);
    if (w) {
      shot("Search by words cuts text into words and looks them up in a list, like the index at the back of a book. Endings are cut off, so \"reading\" also finds \"read\".", undefined, [g({ "0,0": "look", "1,0": "look" }), chips(["lamp", "reading", "bed"], { label: "the question", tones: { 0: "look", 1: "look" } })]);
      shot("The lamp has one word in common, the reading light too. Rare words count more than frequent ones. Exact, quick, and you can say why something was found.", undefined, [g({ ...lines([0, 1], 2, "done") })]);
      shot("But \"bed\" and \"blanket\" have no word in common. A search by words **can't know** that they belong together.", undefined, [g({ ...lines([0, 1], 2, "done"), ...line(2, 2, "out") })]);
    } else {
      shot("A language model turns every text into a list of numbers, in which similar meanings are **close together**. So does the question.", undefined, [{ type: "graph", h: 190, nodes: [{ id: "q", x: 150, y: 80, text: "question", box: true, tone: "look" }, { id: "a", x: 90, y: 45, text: "lamp", box: true }, { id: "b", x: 205, y: 45, text: "light", box: true }, { id: "c", x: 210, y: 130, text: "blanket", box: true }, { id: "d", x: 45, y: 160, text: "notebook", box: true }], edges: [] }]);
      shot("Then look for the **nearest** ones. The reading light is closest, although it isn't called a lamp.", undefined, [{ type: "graph", h: 190, nodes: [{ id: "q", x: 150, y: 80, text: "question", box: true, tone: "look" }, { id: "a", x: 90, y: 45, text: "lamp", box: true, tone: "done" }, { id: "b", x: 205, y: 45, text: "light", box: true, tone: "done" }, { id: "c", x: 210, y: 130, text: "blanket", box: true, tone: "extra" }, { id: "d", x: 45, y: 160, text: "notebook", box: true, tone: "out" }], edges: [{ a: "q", b: "b", tone: "done" }, { a: "q", b: "a", tone: "done" }, { a: "q", b: "c", tone: "extra" }] }]);
      shot("It always finds *something*, even if nothing fits. And it doesn't know that \"LX-200\" is a different thing from \"LX-300\". So good searches ask **both**, and mix the results.", undefined, [g(lines([0, 1], 2, "done"))]);
    }
    return frames;
  },
};
