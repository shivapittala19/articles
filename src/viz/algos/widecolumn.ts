import { film, type Tone, type Tones, type Val, type Viz } from "../types.ts";
import { chips, grid, row as cells } from "../help.ts";
import { link, part, sent, system } from "../clouds.ts";

/** DynamoDB and Cassandra: a key decides where the data lies. For the Databases course. */
const row = (values: Val[], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const line = (r: number, n: number, tone: Tone): Tones => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));
const lines = (rs: number[], n: number, tone: Tone): Tones => Object.assign({}, ...rs.map((r) => line(r, n, tone)));

export const home: Viz = {
  title: "The key says where it lies",
  code: "",
  inputs: [{ name: "customer", kind: "pick", value: "asha", options: ["asha", "ravi", "sara"] }],
  run(who: string) {
    const { frames, shot } = film(), at: Record<string, number> = { asha: 1, ravi: 0, sara: 2 }, n = at[who] ?? 1;
    const s = (t: Record<string, Tone>, l: any[] = [], p: any[] = []) => system(215, [part("a", 50, 105, "Request", "server", { tone: t.a }), part("p0", 285, 35, "Partition 1", "db", { tone: t.p0, w: 88 }), part("p1", 285, 105, "Partition 2", "db", { tone: t.p1, w: 88 }), part("p2", 285, 175, "Partition 3", "db", { tone: t.p2, w: 88 })], l, p);
    const items = (t: Tones = {}) => grid([[who, "2026-09-03", 1400], [who, "2026-10-05", 1440], [who, "2026-11-02", 2620]], { label: `partition ${n + 1}, sorted by date`, top: ["customer", "date", "total"], tones: t });
    shot(`Orders of millions of customers, spread over many servers. Someone wants the orders of **${who}**. Where are they?`, undefined, [s({ a: "look" })]);
    shot(`The **partition key** is put through a hash function. Out comes a number, and the number says: partition ${n + 1}. No list to look up, no asking around.`, undefined, [chips([["customer", who], ["hash", "8f3a…"], ["partition", n + 1]], { tones: { 2: "look" } }), s({ a: "look", [`p${n}`]: "look" }, [link("a", `p${n}`, { tone: "look" })], [sent(1, `p${n}`, "look")])]);
    shot("All of this customer's orders lie there **together**, sorted by the second part of the key, the date.", undefined, [items(lines([0, 1, 2], 3, "done"))]);
    shot("\"Since October\": jump to the right place and read on. One server, one piece. It's as quick with ten billion orders as with ten.", undefined, [items(lines([1, 2], 3, "look"))]);
    shot("But \"all orders of yesterday, from everybody\"? The date alone says nothing about the partition. **All** would have to be asked. For that question you need another key, so an index or a second table.", undefined, [s({ a: "clash", p0: "clash", p1: "clash", p2: "clash" }, [link("a", "p0", { tone: "clash" }), link("a", "p1", { tone: "clash" }), link("a", "p2", { tone: "clash" })])]);
    return frames;
  },
};

export const filter: Viz = {
  title: "A filter doesn't save anything",
  code: "",
  inputs: [{ name: "how", kind: "pick", value: "Scan + filter", options: ["Scan + filter", "Query + filter", "Query by key"] }],
  run(k: string) {
    const { frames, shot } = film(), d: Val[][] = [["asha", "09-03", "sent"], ["asha", "10-05", "open"], ["asha", "11-02", "sent"], ["ravi", "09-17", "sent"], ["sara", "10-21", "sent"], ["sara", "12-01", "open"]];
    const g = (t: Tones = {}) => grid(d, { label: "orders", top: ["customer", "date", "status"], tones: t }), all = [0, 1, 2, 3, 4, 5];
    shot("The question: Asha's **open** orders.", undefined, [g()]);
    if (k === "Scan + filter") {
      shot("`Scan` reads the **whole table**, from the first item to the last.", undefined, [g(lines(all, 3, "clash"))], { "read and paid": 6 });
      shot("Only afterwards does the filter throw away what doesn't fit. You get one, and **pay for six**.", undefined, [g({ ...lines(all, 3, "out"), ...line(1, 3, "done") })], { "read and paid": 6, returned: 1 });
      shot("With six it doesn't matter. With six hundred million it takes hours and costs real money, for each time somebody opens the page.", undefined, [g({ ...lines(all, 3, "clash"), ...line(1, 3, "done") })], { "read and paid": 6, returned: 1 });
    } else if (k === "Query + filter") {
      shot("`Query` with the customer goes straight to Asha's three.", undefined, [g(lines([0, 1, 2], 3, "look"))], { "read and paid": 3 });
      shot("The filter on \"open\" works after reading, here too. Three read, one returned. With a few orders per customer that's perfectly fine.", undefined, [g({ ...lines([0, 2], 3, "out"), ...line(1, 3, "done") })], { "read and paid": 3, returned: 1 });
    } else {
      const e: Val[][] = [["asha#open", "10-05"], ["asha#sent", "09-03"], ["asha#sent", "11-02"], ["ravi#sent", "09-17"], ["sara#open", "12-01"], ["sara#sent", "10-21"]], h = (t: Tones = {}) => grid(e, { label: "an index with status in the key", top: ["customer#status", "date"], tones: t });
      shot("If the question is asked often, put the status **into the key** of an index.", undefined, [h()]);
      shot("Now `Query` lands on exactly the right one. Read one, paid for one.", undefined, [h(line(0, 2, "done"))], { "read and paid": 1, returned: 1 });
      shot("That's the rule in these databases: **the key does the filtering**. So you have to know the questions before you make the table.", undefined, [h(line(0, 2, "done"))], { "read and paid": 1, returned: 1 });
    }
    return frames;
  },
};

export const mirror: Viz = {
  title: "An index is a second table that fills itself",
  code: "",
  run() {
    const { frames, shot } = film(), t0: Val[][] = [["asha", "101", "sent", "–"], ["asha", "103", "open", "10-05"], ["ravi", "102", "sent", "–"], ["sara", "108", "open", "12-01"]];
    const a = (r = t0, t: Tones = {}) => grid(r, { label: "table, key: customer + order", top: ["customer", "order", "status", "openSince"], tones: t }), ix = (r: Val[][], t: Tones = {}) => (r.length ? grid(r, { label: "index, key: openSince", top: ["openSince", "order"], tones: t }) : chips([], { label: "index, key: openSince", empty: "empty" }));
    shot("The table answers \"orders of a customer\". The office wants something else: **all open orders, oldest first**.", undefined, [a()]);
    shot("An index is a **copy** with another key. Whoever writes to the table needn't think of it. The copy follows by itself, usually within milliseconds.", undefined, [a(t0, { ...line(1, 4, "look"), ...line(3, 4, "look") }), ix([["10-05", "103"], ["12-01", "108"]], lines([0, 1], 2, "look"))]);
    shot("A trick: only items that **have** the field `openSince` are in there. Millions of finished orders take up no space. That's called a sparse index.", undefined, [a(t0, { ...line(0, 4, "out"), ...line(2, 4, "out") }), ix([["10-05", "103"], ["12-01", "108"]])]);
    const t1 = t0.map((r, i) => (i === 1 ? ["asha", "103", "sent", "–"] : r));
    shot("Order 103 is sent, and the field removed. Its line disappears from the index.", undefined, [a(t1, line(1, 4, "done")), ix([["12-01", "108"]])]);
    shot("The price: every write to the table is also a write to each index it touches, and is paid for. And whoever reads the index may see the state of a moment ago.", undefined, [a(t1), ix([["12-01", "108"]], line(0, 2, "extra"))], { "writes paid": 2 });
    return frames;
  },
};

export const oneTable: Viz = {
  title: "Customer, addresses and orders in one table",
  code: "",
  run() {
    const { frames, shot } = film(), d: Val[][] = [["C#1", "ADDR#home", "Bengaluru"], ["C#1", "INFO", "Asha Rao"], ["C#1", "ORDER#09-03", "1400"], ["C#1", "ORDER#11-02", "2620"], ["C#2", "INFO", "Ravi Kumar"]];
    const g = (t: Tones = {}) => grid(d, { label: "shop", top: ["PK", "SK", "data"], tones: t });
    shot("A page shows the customer, the addresses and the last orders. With three tables that's three requests, since there are **no joins** here.", undefined, [chips(["customers", "addresses", "orders"], { label: "three tables" })], { requests: 3 });
    shot("Instead: everything about a customer gets the **same partition key**, whatever kind of thing it is.", undefined, [g(lines([0, 1, 2, 3], 3, "look"))]);
    shot("The sort key says what it is: `INFO`, `ADDR#…`, `ORDER#…`. Now one single `Query` for `C#1` brings the whole page.", undefined, [g(lines([0, 1, 2, 3], 3, "done"))], { requests: 1 });
    shot("Only the orders? `SK begins_with ORDER#`. Because of the date they're sorted by time already. Backwards, with a limit of ten: the latest ten.", undefined, [g(lines([2, 3], 3, "done"))], { requests: 1 });
    shot("It's quick and cheap, but hard to read, and a new question may need a new index or a rebuild. For small teams with changing wishes, several simple tables are often the better choice.", undefined, [g()]);
    return frames;
  },
};

export const units: Viz = {
  title: "What does a request cost?",
  code: "",
  inputs: [{ name: "size of an item in KB", kind: "int", value: "9", min: 1, max: 400 }, { name: "how", kind: "pick", value: "eventually consistent", options: ["eventually consistent", "strongly consistent", "transaction"] }],
  run(kb: number, how: string) {
    const { frames, shot } = film(), r4 = Math.ceil(kb / 4), f = how.startsWith("event") ? 0.5 : how === "transaction" ? 2 : 1, rcu = r4 * f, wf = how === "transaction" ? 2 : 1, wcu = kb * wf;
    const blocks = (n: number, tone: Tone, label: string) => row(Array.from({ length: Math.min(n, 8) }, (_, i) => (i === 7 && n > 8 ? "…" : i + 1)), { label, tones: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, tone])) });
    shot(`An item of ${kb} KB. **Reading** is counted in pieces of 4 KB, and always rounded up: ${r4} ${r4 === 1 ? "piece" : "pieces"}.`, undefined, [blocks(r4, "look", "pieces of 4 KB")], { "read units": r4 });
    shot(`${how === "eventually consistent" ? "Usually you may get the state of a moment ago. That costs **half**." : how === "strongly consistent" ? "Strongly consistent, so certainly the latest state: the full price." : "In a transaction, everything costs **double**."} So ${rcu}.`, undefined, [blocks(r4, "done", "pieces of 4 KB")], { "read units": rcu });
    shot(`**Writing** is counted in pieces of 1 KB: ${kb}${wf === 2 ? ", and double in a transaction" : ""}. So writing costs far more than reading.`, undefined, [blocks(kb, "clash", "pieces of 1 KB")], { "read units": rcu, "write units": wcu });
    shot(`Change one number in it, and the **whole item** counts, not only the number. So a counter that changes all the time doesn't belong in an item of ${kb} KB. Give it an item of its own.`, undefined, [blocks(kb, "clash", "pieces of 1 KB")], { "read units": rcu, "write units": wcu });
    return frames;
  },
};

export const onlyIf: Viz = {
  title: "Write, but only if…",
  code: "",
  run() {
    const { frames, shot } = film(), it = (seat: Val, v: Val, t?: Tone) => grid([["seat", seat], ["version", v]], { label: "seat 17", tones: t ? { ...line(0, 2, t), ...line(1, 2, t) } : {} }), g = (r: Val[][], t: Tones = {}) => grid(r, { label: "what happens", top: ["Asha", "Ravi"], tones: t });
    shot("Seat 17 is free. Two people look at it at the same time, and both see: free.", undefined, [it("free", 1), g([["reads: free", "reads: free"]])]);
    shot("Asha writes **with a condition**: \"set it to Asha, *if it's still free*\". The database checks and writes in one step.", undefined, [it("Asha", 2, "done"), g([["reads: free", "reads: free"], ["if free → ok", ""]], { "1,0": "done" })]);
    shot("A moment later comes Ravi, with the same condition. It's no longer true. The write is **refused**.", undefined, [it("Asha", 2), g([["reads: free", "reads: free"], ["if free → ok", ""], ["", "if free → no"]], { "2,1": "clash" })]);
    shot("His app gets an error it can understand, and shows other seats. No locks, no waiting, nobody gets in anybody's way.", undefined, [it("Asha", 2, "done"), g([["", "reads again"], ["", "seat 18 → ok"]], { "1,1": "done" })]);
    shot("Without the condition, the last one would have won, and two people would stand in front of one seat. For general changes, take a **version number** as the condition.", undefined, [it("Ravi", 2, "clash")]);
    return frames;
  },
};

const five = (t: Record<number, Tone>, l: any[] = [], p: any[] = [], n: Record<number, string> = {}, c?: Tone) => system(240, [part("c", 45, 120, "Your app", "server", { tone: c }), ...[[160, 120], [225, 40], [310, 70], [310, 175], [225, 205]].map(([x, y], i) => part(`n${i}`, x, y, i ? `Node ${i + 1}` : "Node 1", "db", { tone: t[i], note: n[i], w: 60 }))], l, p);

export const level: Viz = {
  title: "How many have to answer?",
  code: "",
  inputs: [{ name: "consistency level", kind: "pick", value: "QUORUM", options: ["ONE", "QUORUM", "ALL"] }],
  run(k: string) {
    const { frames, shot } = film(), need = k === "ONE" ? 1 : k === "QUORUM" ? 2 : 3, out = [link("n0", "n1", { tone: "look" }), link("n0", "n2", { tone: "look" }), link("n0", "n3", { tone: "look" })];
    shot("Five nodes, all equal. There's no primary. Your app talks to any of them, and this one becomes the **coordinator** for the request.", undefined, [five({ 0: "look" }, [link("c", "n0", { tone: "look" })], [sent(1, "n0", "look")])]);
    shot("The key says which three nodes keep this row: 2, 3 and 4. (Three copies, *replication factor 3*.) The write **always** goes to all three.", undefined, [five({ 0: "look", 1: "range", 2: "range", 3: "range" }, [link("c", "n0"), ...out], [sent(1, "n1", "look"), sent(2, "n2", "look"), sent(3, "n3", "look")])]);
    shot("Node 4 is just tidying up and is slow.", undefined, [five({ 0: "look", 1: "done", 2: "done", 3: "extra" }, [link("c", "n0"), ...out.slice(0, 2), link("n0", "n3", { dash: true })], [], { 1: "has it", 2: "has it", 3: "…" })], { answers: 2, needed: need });
    if (need === 1) shot("`ONE`: the first answer is enough. The quickest. If you read from node 4 immediately afterwards, you get the **old** value.", undefined, [five({ 0: "done", 1: "done", 3: "clash" }, [link("c", "n0", { tone: "done" })], [sent(1, "c", "done", "ok")], { 1: "new", 2: "new", 3: "old" }, "done")], { answers: 1, needed: 1 });
    else if (need === 2) shot("`QUORUM`: a majority, so two of three. If you also **read** with `QUORUM`, two are asked. Two and two out of three: at least one has the new value. That's the usual choice for things that matter.", undefined, [five({ 0: "done", 1: "done", 2: "done", 3: "extra" }, [link("c", "n0", { tone: "done" })], [sent(1, "c", "done", "ok")], { 1: "new", 2: "new", 3: "old" }, "done")], { answers: 2, needed: 2 });
    else shot("`ALL`: wait for node 4 as well. If only one of the three is down, the write **fails**. So you gave away exactly what you chose this database for. Hardly ever a good idea.", undefined, [five({ 0: "clash", 1: "done", 2: "done", 3: "clash" }, [link("c", "n0", { tone: "clash", dash: true })], [], { 1: "has it", 2: "has it", 3: "…" }, "clash")], { answers: 2, needed: 3 });
    shot("Now node 3 fails altogether. " + (need === 1 ? "With `ONE` it goes on without a hitch." : need === 2 ? "With `QUORUM` it goes on, two of three are left." : "With `ALL` nothing goes for this row any more."), undefined, [five({ 0: need === 3 ? "clash" : "done", 1: "done", 2: "clash", 3: "done" }, [link("c", "n0", { tone: need === 3 ? "clash" : "done" })], [], { 2: "down" }, need === 3 ? "clash" : "done")]);
    return frames;
  },
};

export const layout: Viz = {
  title: "PRIMARY KEY ((room), sent_at)",
  code: "",
  run() {
    const { frames, shot } = film(), a: Val[][] = [["10:05", "asha", "I'm here"], ["10:02", "ravi", "Where?"], ["10:01", "asha", "Hi"]], b: Val[][] = [["09:30", "sara", "Lunch?"]];
    const p = (l: string, r: Val[][], t: Tones = {}) => grid(r, { label: l, top: ["sent_at", "who", "text"], tones: t });
    shot("Messages in chat rooms. The first part of the key, in its own brackets, is the **partition key**: the room. It says on which nodes the data lies.", undefined, [chips([["partition key", "room"], ["clustering", "sent_at"]], { tones: { 0: "look" } })]);
    shot("Each room is a **partition**: a piece that always stays together.", undefined, [p("room 7", a, lines([0, 1, 2], 3, "look")), p("room 8", b)]);
    shot("The second part is the **clustering column**: inside the room, the rows are stored in this order. With `DESC`, the newest are at the top.", undefined, [p("room 7", a, { "0,0": "look", "1,0": "look", "2,0": "look" }), p("room 8", b)]);
    shot("\"The latest 50 of room 7\": go to the partition, read from the top. No sorting, no searching.", undefined, [p("room 7", a, lines([0, 1], 3, "done")), p("room 8", b)]);
    shot("\"All messages from Asha\"? Neither the first nor the second part of the key. Cassandra **refuses**, rather than searching all nodes in secret. For this question you make a second table.", undefined, [p("room 7", a, { "0,1": "clash", "2,1": "clash" }), p("room 8", b)]);
    shot("And if a room goes on for years? The partition grows without an end. So put the **month** into the key as well: `((room, month), sent_at)`.", undefined, [p("room 7, 2026-12", a, lines([0, 1, 2], 3, "done")), p("room 7, 2026-11", [["22:10", "ravi", "Good night"]])]);
    return frames;
  },
};

export const grave: Viz = {
  title: "Deleting means writing",
  code: "",
  run() {
    const { frames, shot } = film(), s = (t: string[], tone: (i: number) => Tone | undefined) => row(t, { label: "the partition \"jobs\", as it lies on disk", tones: Object.fromEntries(t.map((_, i) => [i, tone(i)])) });
    shot("A queue in Cassandra: add jobs at the end, take them from the front, delete them. Sounds harmless.", undefined, [s(["job 1", "job 2", "job 3", "job 4"], () => undefined)]);
    shot("The files are never changed. So a deletion is written down as a new entry: \"job 1 no longer applies\". It's called a **tombstone**.", undefined, [s(["† 1", "job 2", "job 3", "job 4"], (i) => (i === 0 ? "clash" : undefined))]);
    shot("Why not simply leave it out? A node that was down just now still has job 1. Without the tombstone it would give it back to the others one day, and the dead would **rise again**.", undefined, [s(["† 1", "job 2", "job 3", "job 4"], (i) => (i === 0 ? "clash" : undefined))]);
    shot("So tombstones stay for 10 days (`gc_grace_seconds`). In the meantime the queue goes on.", undefined, [s(["†", "†", "†", "†", "†", "†", "job 7"], (i) => (i < 6 ? "clash" : "look"))], { "tombstones read": 6 });
    shot("\"Give me the first job\" now has to go past all the tombstones. With 100,000 of them, Cassandra gives up with an error. **Queues don't belong here.**", undefined, [s(["†", "†", "†", "†", "†", "†", "job 7"], (i) => (i < 6 ? "clash" : "done"))], { "tombstones read": 100000 });
    shot("Better: let data **expire** in whole time blocks. If a whole file has expired, it's simply thrown away. No tombstones are read.", undefined, [row(["Monday", "Tuesday", "Wednesday"], { label: "one file for each day", tones: { 0: "out", 1: "done", 2: "done" } })]);
    return frames;
  },
};

export const again: Viz = {
  title: "One table for each question",
  code: "",
  run() {
    const { frames, shot } = film();
    const a = (t: Tones = {}, x: Val = "Kochi") => grid([["7", "Asha", x]], { label: "users_by_id", top: ["id", "name", "city"], tones: t }), b = (r: Val[][], t: Tones = {}) => (r.length ? grid(r, { label: "users_by_city", top: ["city", "id", "name"], tones: t }) : chips([], { label: "users_by_city", empty: "empty" }));
    shot("\"Who's user 7?\" The table has the key `id`.", undefined, [a(line(0, 3, "look"))]);
    shot("\"Who lives in Kochi?\" is a question about another column. So there's a **second table** with the same data, and the city as its key.", undefined, [a(), b([["Kochi", "7", "Asha"]], line(0, 3, "look"))]);
    shot("Your program writes to both. With a **logged batch**, Cassandra makes sure that in the end both have it. (Not both at the same moment.)", undefined, [a(line(0, 3, "done")), b([["Kochi", "7", "Asha"]], line(0, 3, "done"))], { writes: 2 });
    shot("Asha moves to Chennai. In the second table the city is the **key**, and a key can't be changed. So: delete the old row, insert a new one.", undefined, [a(line(0, 3, "look"), "Chennai"), b([["Kochi", "7", "Asha †"], ["Chennai", "7", "Asha"]], { ...line(0, 3, "clash"), ...line(1, 3, "done") })], { writes: 3 });
    shot("Three writes instead of one, and everything stored twice. That's meant to be so. Writing is cheap here, and each question is answered with **one** quick read.", undefined, [a({}, "Chennai"), b([["Chennai", "7", "Asha"]])]);
    return frames;
  },
};

export const latest: Viz = {
  title: "The latest one wins, by the clock",
  code: "",
  run() {
    const { frames, shot } = film(), g = (r: Val[][], t: Tones = {}) => grid(r, { label: "copies of row 7", top: ["node", "city", "written at"], tones: t });
    shot("Three copies of one row. Every value carries the time at which it was written.", undefined, [g([["A", "Pune", "10:00:00"], ["B", "Pune", "10:00:00"], ["C", "Pune", "10:00:00"]])]);
    shot("Two changes at nearly the same moment, over different nodes. A hears of one first, C of the other.", undefined, [g([["A", "Kochi", "10:05:01"], ["B", "Pune", "10:00:00"], ["C", "Chennai", "10:05:02"]], { ...line(0, 3, "look"), ...line(2, 3, "range") })]);
    shot("When they compare, nobody asks who's right. **The later time wins**, for each column separately. Simple, quick, and in the end all are the same.", undefined, [g([["A", "Chennai", "10:05:02"], ["B", "Chennai", "10:05:02"], ["C", "Chennai", "10:05:02"]], lines([0, 1, 2], 3, "done"))]);
    shot("But what if one clock is **three seconds fast**? Its write counts as the latest, although it came earlier. The real latest one disappears without a trace.", undefined, [g([["A", "Kochi", "10:05:04"], ["C", "Chennai", "10:05:02"]], { ...line(0, 3, "clash"), ...line(1, 3, "out") })]);
    shot("So clocks have to be exact (NTP, with an alarm). And \"read, add one, write\" loses changes. For that there are counters, or `IF` conditions.", undefined, [chips(["NTP", "counter", "IF …"], { tones: { 0: "done", 1: "done", 2: "done" } })]);
    return frames;
  },
};

export const merging: Viz = {
  title: "Many small files become one",
  code: "",
  run() {
    const { frames, shot } = film(), f = (l: string, r: Val[], t: Tones = {}) => row(r, { label: l, tones: t });
    shot("Each time the memory is full, a file is written, sorted and final. After a while there are many, and row `b` is in three of them.", undefined, [f("file 1", ["a=1", "b=1", "d=1"], { 1: "look" }), f("file 2", ["b=2", "c=1"], { 0: "look" }), f("file 3", ["b=3", "d †"], { 0: "look" })], { "files to read for b": 3 });
    shot("Reading `b` means looking into all three and taking the latest. The more files, the slower the reading.", undefined, [f("file 1", ["a=1", "b=1", "d=1"], { 1: "out" }), f("file 2", ["b=2", "c=1"], { 0: "out" }), f("file 3", ["b=3", "d †"], { 0: "done" })], { "files to read for b": 3 });
    shot("In the background they're **merged**: go through all of them from the front, since they're sorted, and keep only the latest of each.", undefined, [f("file 1", ["a=1", "b=1", "d=1"], { 0: "done", 1: "out", 2: "out" }), f("file 2", ["b=2", "c=1"], { 0: "out", 1: "done" }), f("file 3", ["b=3", "d †"], { 0: "done", 1: "extra" }), f("new", ["a=1", "b=3", "c=1", "d †"], { 0: "done", 1: "done", 2: "done", 3: "extra" })]);
    shot("The old files go. (The tombstone of `d` stays until its time is up.) That's called **compaction**.", undefined, [f("new", ["a=1", "b=3", "c=1", "d †"], { 0: "done", 1: "done", 2: "done", 3: "extra" })], { "files to read for b": 1 });
    shot("For a moment old and new exist side by side. So **never** let the disks get fuller than about half to 80%, depending on the method.", undefined, [chips([["free space", "needed"]], { tones: { 0: "clash" } })]);
    return frames;
  },
};

export const hint: Viz = {
  title: "A node was away. How does it catch up?",
  code: "",
  run() {
    const { frames, shot } = film(), s = (t: Record<string, Tone>, l: any[], n: Record<string, string> = {}, p: any[] = []) => system(200, [part("a", 60, 100, "Node A", "db", { tone: t.a, note: n.a }), part("b", 180, 40, "Node B", "db", { tone: t.b, note: n.b }), part("c", 295, 100, "Node C", "db", { tone: t.c, note: n.c })], l, p), all = [link("a", "b"), link("a", "c"), link("b", "c")];
    shot("Three copies. Node C is restarted, and is gone for ten minutes.", undefined, [s({ c: "clash" }, all, { a: "v1", b: "v1", c: "away" })]);
    shot("Meanwhile something is written. A and B have it. For C, the coordinator A keeps a note: a **hint**.", undefined, [s({ a: "look", b: "done", c: "clash" }, all, { a: "v2 + hint", b: "v2", c: "away" })]);
    shot("C is back. A gives it the notes. Done.", undefined, [s({ a: "done", b: "done", c: "look" }, [link("a", "c", { tone: "look" }), link("a", "b"), link("b", "c")], { a: "v2", b: "v2", c: "v2" }, [sent(1, "c", "look", "hint")])]);
    shot("But hints are only kept for **three hours**. If C was away for a day, something's missing, and nobody notices.", undefined, [s({ a: "done", b: "done", c: "clash" }, all, { a: "v2", b: "v2", c: "v1" })]);
    shot("If someone happens to read this row, the difference shows up and is corrected: **read repair**. But only for what's being read.", undefined, [s({ a: "look", c: "look" }, [link("a", "c", { tone: "look" }), link("a", "b"), link("b", "c")], { a: "v2", b: "v2", c: "v2" })]);
    shot("So there's **repair**: all copies compare fingerprints of their data and exchange what's different. It has to run at least once within the 10 days of the tombstones. Otherwise deleted things come back.", undefined, [s({ a: "done", b: "done", c: "done" }, [link("a", "b", { tone: "done" }), link("a", "c", { tone: "done" }), link("b", "c", { tone: "done" })], { a: "same", b: "same", c: "same" })]);
    return frames;
  },
};
