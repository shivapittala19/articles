import { film, type Tone, type Viz } from "../types.ts";
import { chips, grid, row } from "../help.ts";
import { link, part, sent, system } from "../clouds.ts";

export const saga: Viz = {
  title: "Undoing an order, step by step",
  code: "",
  inputs: [{ name: "what fails", kind: "pick", value: "payment", options: ["payment", "nothing"] }],
  run(bad: string) {
    const { frames, shot } = film();
    const scene = (t: any, n: any, links: any[] = [], at: any[] = []) => [system(208, [part("o", 170, 40, "Order", "server", { tone: t.o, note: n.o }), part("s", 58, 144, "Stock", "box", { tone: t.s, note: n.s }), part("p", 170, 144, "Payment", "key", { tone: t.p, note: n.p }), part("d", 282, 144, "Delivery", "bell", { tone: t.d, note: n.d })], links, at)];
    shot("An order touches three services, each with its own database. One big transaction across all three isn't possible, so we do small ones and remember how to **undo** each.", undefined, scene({}, { o: "" }));
    shot("Save the order as **pending**. Then reserve the stock.", undefined, scene({ o: "look", s: "look" }, { o: "pending", s: "−1 mug" }, [link("o", "s", { tone: "look", text: "reserve" })], [sent(1, "s", "look")]));
    if (bad === "nothing") {
      shot("Stock is reserved. Charge the card.", undefined, scene({ o: "look", s: "done", p: "look" }, { o: "pending", s: "−1 mug", p: "₹499" }, [link("o", "p", { tone: "look", text: "charge" })], [sent(1, "p", "look")]));
      shot("Paid. Book the delivery.", undefined, scene({ o: "look", s: "done", p: "done", d: "look" }, { o: "pending", s: "−1 mug", p: "₹499", d: "booked" }, [link("o", "d", { tone: "look", text: "book" })], [sent(1, "d", "look")]));
      shot("Everything worked. The order is confirmed. For a few seconds others could see a half-finished order, and that is normal in a saga.", undefined, scene({ o: "done", s: "done", p: "done", d: "done" }, { o: "confirmed", s: "−1 mug", p: "₹499", d: "booked" }));
    } else {
      shot("Stock is reserved and **saved**. There's no rollback any more. Now charge the card.", undefined, scene({ o: "look", s: "done", p: "look" }, { o: "pending", s: "−1 mug" }, [link("o", "p", { tone: "look", text: "charge" })], [sent(1, "p", "look")]));
      shot("The card is refused.", undefined, scene({ o: "look", s: "done", p: "clash" }, { o: "pending", s: "−1 mug", p: "refused" }, [link("p", "o", { tone: "clash", text: "no" })], [sent(1, "o", "clash")]));
      shot("Go backwards and undo what was done: give the mug back. This is a **compensation**. It's a new change that cancels the old one, not a rollback.", undefined, scene({ o: "look", s: "look", p: "clash" }, { o: "undoing", s: "+1 mug", p: "refused" }, [link("o", "s", { tone: "look", text: "release" })], [sent(1, "s", "look")]));
      shot("The order ends as cancelled. If \"release\" itself fails, keep trying until it works. So every step must be safe to repeat.", undefined, scene({ o: "extra", s: "done", p: "extra" }, { o: "cancelled", s: "as before", p: "nothing taken" }));
    }
    return frames;
  },
};

export const twoPhase: Viz = {
  title: "All or nothing, until someone disappears",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (t: any, n: any, links: any[]) => [system(202, [part("c", 170, 40, "Coordinator", "split", { w: 92, tone: t.c, note: n.c }), part("a", 76, 142, "Bank A", "db", { tone: t.a, note: n.a }), part("b", 264, 142, "Bank B", "db", { tone: t.b, note: n.b })], links)];
    const both = (from: boolean, text: string, tone: Tone) => ["a", "b"].map((x) => link(from ? "c" : x, from ? x : "c", { text, tone }));
    shot("Move ₹100 from Bank A to Bank B. Both must happen, or neither. A coordinator asks in two phases.", undefined, scene({}, {}, []));
    shot("**Phase 1, prepare.** Can you do this, for sure?", undefined, scene({ c: "look" }, { c: "" }, both(true, "prepare", "look")));
    shot("Each writes the change to its log, **locks the rows** and promises: yes. From now on it may not change its mind.", undefined, scene({ c: "look", a: "range", b: "range" }, { a: "locked", b: "locked" }, both(false, "yes", "range")));
    shot("**Phase 2, commit.** Everyone said yes, so the coordinator writes down its decision and tells them. If anyone had said no, it would tell all to cancel.", undefined, scene({ c: "done", a: "done", b: "done" }, { a: "−₹100", b: "+₹100" }, both(true, "commit", "done")));
    shot("Now the bad case. Everyone has said yes, and the **coordinator dies** before it answers.", undefined, scene({ c: "clash", a: "range", b: "range" }, { c: "gone", a: "locked", b: "locked" }, []));
    shot("Bank A can't commit, because B may have said no. It can't cancel, because B may already have committed. It can only **wait, with the rows locked**, and everyone who needs them waits too.", undefined, scene({ c: "clash", a: "clash", b: "clash" }, { c: "gone", a: "stuck", b: "stuck" }, []));
    shot("That's why this is rare between separate services. Databases such as Spanner make it safe by turning the coordinator into a [Raft-like group](/learn/system-design/raft) that doesn't die with one machine.", undefined, scene({ c: "done", a: "done", b: "done" }, { c: "5 copies" }, []));
    return frames;
  },
};

export const outbox: Viz = {
  title: "Saving and telling, both or neither",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (orders: any[], box: any[], t: any, links: any[], at: any[] = []) => [system(108, [part("app", 50, 50, "Order app", "server", { tone: t.app }), part("r", 170, 50, "Relay", "fn", { tone: t.r }), part("q", 290, 50, "Kafka", "queue", { tone: t.q })], links, at), chips(orders, { label: "orders table", empty: "empty", tones: t.o }), chips(box, { label: "outbox table, same database", empty: "empty", tones: t.b })];
    shot("The easy way: save the order, then send an event. If the app dies **between** the two, the order exists and nobody ever hears of it.", undefined, scene(["order 7"], [], { app: "clash", o: { 0: "done" } }, [link("app", "r", { tone: "clash", dash: true })]));
    shot("The other way round is worse. The event goes out, then saving fails, and the warehouse ships an order that doesn't exist.", undefined, scene([], [], { app: "clash", q: "clash" }, [link("app", "r", { tone: "clash" }), link("r", "q", { tone: "clash" })], [sent(1, "q", "clash")]));
    shot("So don't send anything. Write the event into a table called **outbox**, in the **same transaction** as the order. The database promises both or neither.", undefined, scene(["order 7"], ["OrderPlaced 7"], { app: "done", o: { 0: "look" }, b: { 0: "look" } }, []));
    shot("A small separate job, the relay, reads the outbox and sends each row on.", undefined, scene(["order 7"], ["OrderPlaced 7"], { r: "look", q: "look", b: { 0: "look" } }, [link("r", "q", { tone: "look" })], [sent(1, "q", "look")]));
    shot("When Kafka has confirmed, the relay marks the row as sent.", undefined, scene(["order 7"], ["7, sent"], { r: "done", q: "done", b: { 0: "done" } }, [link("q", "r", { tone: "done", text: "ok" })], [sent(1, "q", "done")]));
    shot("If the relay dies **after** sending but before marking, it sends the event again. So events come **at least once**, and whoever listens must [ignore repeats](/learn/system-design/idempotency).", undefined, scene(["order 7"], ["OrderPlaced 7"], { r: "clash", q: "extra", b: { 0: "extra" } }, [link("r", "q", { tone: "extra", text: "again" })], [sent(1, "q", "done"), sent(2, "q", "extra")]));
    return frames;
  },
};

export const groups: Viz = {
  title: "Sharing partitions between consumers",
  code: "",
  inputs: [{ name: "consumers in the group", kind: "int", value: "2", min: 1, max: 5 }],
  run(n: number) {
    const { frames, shot } = film(), parts = 4;
    const give = (alive: number[]) => Array.from({ length: parts }, (_, p) => alive[p % alive.length]);
    const tone: Tone[] = ["range", "done", "extra", "look", "out"];
    const scene = (own: (number | null)[], alive: number[], all: number) => [grid(Array.from({ length: parts }, (_, p) => [`partition ${p}`, own[p] === null ? "–" : `consumer ${own[p]! + 1}`]), { label: "topic: orders", tones: Object.fromEntries(own.map((o, p) => [`${p},1`, o === null ? "clash" : tone[o]])) }), chips(Array.from({ length: all }, (_, i) => [i + 1, !alive.includes(i) ? "gone" : own.includes(i) ? "working" : "idle"] as [number, string]), { label: "consumers", tones: Object.fromEntries(Array.from({ length: all }, (_, i) => [i, !alive.includes(i) ? "clash" : own.includes(i) ? tone[i] : "out"])) })];
    const alive = Array.from({ length: n }, (_, i) => i), own = give(alive);
    shot("The topic `orders` has 4 partitions. Orders with the same customer always go to the same partition, so each customer's orders stay in order.", undefined, scene([null, null, null, null], alive, n));
    shot(`${n} consumer${n > 1 ? "s join" : " joins"} the group. Kafka gives each partition to **exactly one** of them.`, undefined, scene(own, alive, n));
    shot(n > parts ? `Four partitions, so only four can work. **Consumer 5 is idle.** More consumers than partitions don't help.` : n === parts ? "One each. This is the most this topic can use. To go faster, you need more partitions." : `Each works through its own partitions, and notes how far it got. That number is the **offset**.`, undefined, scene(own, alive, n));
    if (n > 1) {
      const left = alive.slice(0, -1).length ? alive.filter((i) => i !== 1) : alive;
      shot("Consumer 2 crashes. Its heartbeats stop.", undefined, scene(own.map((o) => (o === 1 ? null : o)), left, n));
      shot("The group **rebalances**: its partitions go to the others, who start from the last saved offset. Work done after that offset but not noted is **done again**.", undefined, scene(give(left), left, n));
    } else shot("If this one crashes, nobody works until it's back. The events wait in Kafka. Nothing is lost.", undefined, scene([null, null, null, null], [], n));
    shot("A second group, say `analytics`, would get **all** events again, with its own offsets. That's the difference from a queue, where each message goes to one worker and is gone.", undefined, scene(own, alive, n));
    return frames;
  },
};

export const isr: Viz = {
  title: "When is an event safe?",
  code: "",
  run() {
    const { frames, shot } = film();
    const pad = (a: string[]) => [...a, ...Array(5 - a.length).fill("")];
    const scene = (a: string[], b: string[], c: string[], t: any = {}, l = ["leader, broker 1", "follower, broker 2", "follower, broker 3"]) => [a, b, c].map((x, i) => row(pad(x), { label: l[i], tones: t[i] }));
    shot("One partition, three copies on three brokers. Producers and consumers talk to the **leader**. The followers copy from it.", undefined, scene(["a", "b", "c"], ["a", "b", "c"], ["a", "b", "c"]));
    shot("Event `d` arrives at the leader. With `acks=1` the producer would hear \"done\" now.", undefined, scene(["a", "b", "c", "d"], ["a", "b", "c"], ["a", "b", "c"], { 0: { 3: "look" } }));
    shot("If the leader died at this moment, `d` would be **lost**, although the producer was told it's safe.", undefined, scene(["a", "b", "c", "d"], ["a", "b", "c"], ["a", "b", "c"], { 0: { 0: "clash", 1: "clash", 2: "clash", 3: "clash" } }, ["leader, gone", "new leader", "follower, broker 3"]));
    shot("With `acks=all` the leader answers only when every **in-sync** copy has it. Consumers can't see `d` before that either.", undefined, scene(["a", "b", "c", "d"], ["a", "b", "c", "d"], ["a", "b", "c", "d"], { 0: { 3: "done" }, 1: { 3: "done" }, 2: { 3: "done" } }));
    shot("Broker 3 falls behind. After 30 seconds it's taken off the in-sync list, so it can't slow everyone down.", undefined, scene(["a", "b", "c", "d", "e"], ["a", "b", "c", "d", "e"], ["a", "b", "c"], { 0: { 4: "done" }, 1: { 4: "done" }, 2: { 0: "out", 1: "out", 2: "out" } }, ["leader", "in sync", "not in sync"]));
    shot("If broker 2 fails too, only the leader is left. `acks=all` would now mean \"all one of them\". `min.insync.replicas=2` prevents that: writes are **refused** until a second copy is back.", undefined, scene(["a", "b", "c", "d", "e"], [], ["a", "b", "c"], { 0: { 0: "clash", 1: "clash", 2: "clash", 3: "clash", 4: "clash" }, 2: { 0: "out", 1: "out", 2: "out" } }, ["leader, refuses writes", "down", "not in sync"]));
    return frames;
  },
};

export const watermark: Viz = {
  title: "When is a minute finished?",
  code: "",
  run() {
    const { frames, shot } = film();
    const events = ["10:00:12", "10:00:40", "10:01:05", "10:00:55", "10:01:30", "10:02:10", "10:00:20"];
    let a = 0, b = 0;
    const scene = (i: number, w: string, t: any = {}) => [chips(events.slice(0, i + 1).map((e) => e.slice(3)), { label: "events in the order they arrive (minute:second when they happened)", tones: { [i]: t.e ?? "look" }, empty: "none yet" }), chips([["10:00", a], ["10:01", b]], { label: "clicks in each minute", tones: t.c }), chips([w], { label: "watermark: probably nothing older will come" })];
    shot("Count clicks for each minute. A phone in a tunnel sends its clicks late, so events don't arrive in the order in which they happened.", undefined, scene(-1, "–"));
    a = 1; shot("Click at 10:00:12. It counts for the minute 10:00.", undefined, scene(0, "09:59:42"));
    a = 2; shot("Another one, at 10:00:40.", undefined, scene(1, "10:00:10"));
    b = 1; shot("Now 10:01:05. Is the minute 10:00 finished? We can't know. We decide to wait **30 seconds** for late ones. So the watermark is the newest time seen, minus 30 seconds.", undefined, scene(2, "10:00:35"));
    a = 3; shot("A late click from 10:00:55. Good that we waited. It goes into the right minute.", undefined, scene(3, "10:00:35", { e: "extra" }));
    b = 2; shot("At 10:01:30 the watermark reaches 10:01:00. The minute 10:00 is **closed** and we publish 3.", undefined, scene(4, "10:01:00", { c: { 0: "done" } }));
    b = 2; shot("Time goes on. 10:02:10 belongs to the next minute.", undefined, scene(5, "10:01:40", { c: { 0: "done", 1: "done" } }));
    shot("Then a click from 10:00:20 arrives, far too late. Choose: drop it, correct the published number, or put it aside for later. Waiting longer means fewer of these, and **slower results**.", undefined, scene(6, "10:01:40", { e: "clash", c: { 0: "clash" } }));
    return frames;
  },
};

export const fanout: Viz = {
  title: "Writing to every follower, or not",
  code: "",
  inputs: [{ name: "who posts", kind: "pick", value: "someone with 300 followers", options: ["someone with 300 followers", "a star with 50 million"] }],
  run(who: string) {
    const { frames, shot } = film(), star = who.startsWith("a star");
    const scene = (t: any, links: any[], n: any = {}, at: any[] = []) => [system(222, [part("p", 60, 44, star ? "Star" : "Asha", "user", { tone: t.p }), part("s", 180, 44, "Posts", "db", { tone: t.s, note: n.s }), part("a", 60, 164, "Feed: Ravi", "cache", { tone: t.a, note: n.a, w: 84 }), part("b", 170, 164, "Feed: Meera", "cache", { tone: t.b, note: n.b, w: 90 }), part("c", 282, 164, "Feed: Tom", "cache", { tone: t.c, note: n.c, w: 84 })], links, at)];
    const f = ["a", "b", "c"];
    shot("Ravi, Meera and Tom each have a ready-made feed in memory: a list of post ids. Opening the app just reads that list.", undefined, scene({}, [], { a: "9, 7, 4", b: "8, 7, 2", c: "9, 3, 1" }));
    shot(`${star ? "The star" : "Asha"} posts. The post is saved once.`, undefined, scene({ p: "look", s: "look" }, [link("p", "s", { tone: "look" })], { s: star ? "star: 10" : "10", a: "9, 7, 4", b: "8, 7, 2", c: "9, 3, 1" }, [sent(1, "s", "look")]));
    if (!star) {
      shot("**Fan-out on write.** A worker adds the id to the feed of all 300 followers. That's 300 tiny writes, done in moments and out of sight.", undefined, scene({ s: "done", a: "look", b: "look", c: "look" }, f.map((x) => link("s", x, { tone: "look" })), { a: "10, 9, 7", b: "10, 8, 7", c: "10, 9, 3" }, f.map((x, i) => sent(i, x, "look"))));
      shot("Ravi opens the app. One read, and his feed is there. People read far more often than they post, so doing the work at posting time pays off.", undefined, scene({ a: "done" }, [], { a: "10, 9, 7", b: "10, 8, 7", c: "10, 9, 3" }));
    } else {
      shot("The same plan now means **50 million writes** for one post. The queue would be busy for minutes, and most of those followers won't open the app today.", undefined, scene({ s: "clash", a: "clash", b: "clash", c: "clash" }, f.map((x) => link("s", x, { tone: "clash" })), { a: "9, 7, 4", b: "8, 7, 2", c: "9, 3, 1" }));
      shot("**Fan-out on read.** For stars, write nothing. Their posts stay in one list, kept in a cache.", undefined, scene({ s: "done" }, [], { s: "star: 10", a: "9, 7, 4", b: "8, 7, 2", c: "9, 3, 1" }));
      shot("Ravi opens the app. We read his ready-made feed, **add the newest posts of the few stars he follows**, and sort. Two or three reads instead of one.", undefined, scene({ s: "look", a: "done" }, [link("s", "a", { tone: "look", text: "add 10" })], { s: "star: 10", a: "10, 9, 7", b: "8, 7, 2", c: "9, 3, 1" }, [sent(1, "a", "look")]));
      shot("Using both, each where it fits, is what Twitter [described in 2013](https://highscalability.com/the-architecture-twitter-uses-to-deal-with-150m-active-users/).", undefined, scene({ s: "done", a: "done" }, [], { s: "star: 10", a: "10, 9, 7", b: "8, 7, 2", c: "9, 3, 1" }));
    }
    return frames;
  },
};

export const snowflake: Viz = {
  title: "Building an id from bits",
  code: "",
  inputs: [{ name: "machine number", kind: "int", value: "5", min: 0, max: 7 }],
  run(m: number) {
    const { frames, shot } = film(), t = 173, bits = (n: number, w: number) => n.toString(2).padStart(w, "0");
    const scene = (time: number, mac: number | null, seq: number | null, hi?: number) => [chips([["time", bits(time, 8)], ["machine", mac === null ? "···" : bits(mac, 3)], ["counter", seq === null ? "···" : bits(seq, 3)]], { label: "the id, in bits (a small version)", tones: { 0: hi === 0 ? "look" : "range", 1: hi === 1 ? "look" : mac === null ? "out" : "extra", 2: hi === 2 ? "look" : seq === null ? "out" : "done" } }), ...(mac !== null && seq !== null ? [chips([(time << 6) | (mac << 3) | seq], { label: "the same id as a number" })] : [])];
    shot("Many machines must create ids at the same time, without asking each other, and never make the same one twice. Build the id from three parts.", undefined, scene(t, null, null, 0));
    shot("First, the **time** in milliseconds. It's at the front, so newer ids are bigger, and sorting by id sorts by time.", undefined, scene(t, null, null, 0));
    shot(`Next, the **machine number**, here ${m}. Two machines can now make ids in the same millisecond.`, undefined, scene(t, m, null, 1));
    shot("Last, a **counter**, for many ids in one millisecond on one machine.", undefined, scene(t, m, 0, 2));
    shot("The next one in the same millisecond only raises the counter.", undefined, scene(t, m, 1, 2));
    shot("A millisecond later the counter starts again at 0, and the id is still bigger than all before.", undefined, scene(t + 1, m, 0, 0));
    shot("The real thing has 41 bits of time (69 years), 10 for the machine (1,024 of them) and 12 for the counter: **4,096 ids each millisecond** on each machine. Danger: if a machine's clock jumps back, it can repeat itself. It must wait until time has caught up.", undefined, scene(t + 1, m, 0));
    return frames;
  },
};

export const nearby: Viz = {
  title: "Finding drivers close to you",
  code: "",
  run() {
    const { frames, shot } = film(), cars: Record<string, number> = { "0,1": 2, "1,3": 1, "2,2": 3, "3,4": 2, "4,0": 1, "2,5": 1, "0,5": 4, "3,1": 1 };
    const me = [2, 3], cells = Array.from({ length: 5 }, (_, r) => Array.from({ length: 6 }, (_, c) => cars[`${r},${c}`] ?? ""));
    const scene = (t: any) => [grid(cells.map((r, i) => r.map((v, j) => (i === me[0] && j === me[1] ? "you" : v))), { label: "the city in squares, with the number of free cars", tones: t })];
    const near = (d: number) => Object.fromEntries(cells.flatMap((r, i) => r.map((_, j) => [i, j])).filter(([i, j]) => Math.max(Math.abs(i - me[0]), Math.abs(j - me[1])) === d).map(([i, j]) => [`${i},${j}`, cars[`${i},${j}`] ? "done" : "range"]));
    shot("You ask for a ride. There may be 100,000 cars in the city. Measuring the distance to each of them, for every request, is far too slow.", undefined, scene({ "2,3": "look" }));
    shot("So cut the map into cells, and keep a list of free cars for each cell. When a car crosses a border, move it to the next list.", undefined, scene(Object.fromEntries(Object.keys(cars).map((k) => [k, "range"]))));
    shot("Now look only at your own cell and its neighbours. You find 4 cars after reading 9 short lists.", undefined, scene({ "2,3": "look", ...near(1) }));
    shot("Too few? Go one ring further out. The search grows only as far as it must.", undefined, scene({ "2,3": "look", ...near(1), ...near(2) }));
    shot("Then measure the real distance, or better the driving time, for this handful only. The nearest car on the map may be across a river.", undefined, scene({ "2,3": "look", "2,2": "done", "1,3": "done" }));
    shot("Squares have a catch: the corner neighbours are further away than the side ones. Uber's [H3](https://www.uber.com/blog/h3/) uses hexagons, where all six neighbours are equally far.", undefined, scene({ "2,3": "look", "1,3": "done", "2,2": "done", "2,4": "done", "3,3": "done", "1,2": "clash", "1,4": "clash", "3,2": "clash", "3,4": "clash" }));
    return frames;
  },
};

export const blocks: Viz = {
  title: "Sending only what changed",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (local: string[], store: string[], t: any = {}) => [chips(local, { label: "report.pdf on your laptop, in blocks of 4 MB, each with its hash", tones: t.l }), chips(store, { label: "blocks the server already has", tones: t.s, empty: "none" })];
    shot("A 16 MB file. Cut it into blocks of 4 MB, and name each block by the **hash** of its content. Same content, same name.", undefined, scene(["a1", "7f", "c3", "9d"], []));
    shot("Ask the server: which of these don't you have? All four. Upload them.", undefined, scene(["a1", "7f", "c3", "9d"], ["a1", "7f", "c3", "9d"], { l: { 0: "look", 1: "look", 2: "look", 3: "look" }, s: { 0: "done", 1: "done", 2: "done", 3: "done" } }));
    shot("You change one page. Only the third block has a new hash.", undefined, scene(["a1", "7f", "e8", "9d"], ["a1", "7f", "c3", "9d"], { l: { 2: "look" } }));
    shot("The server is missing one block, so you send **4 MB instead of 16**. The new version of the file is just a new list of names.", undefined, scene(["a1", "7f", "e8", "9d"], ["a1", "7f", "c3", "9d", "e8"], { l: { 2: "done" }, s: { 4: "done" } }));
    shot("The old block stays for a while, so going back to yesterday's version costs nothing. And if a colleague has the same file, it's already there.", undefined, scene(["a1", "7f", "e8", "9d"], ["a1", "7f", "c3", "9d", "e8"], { s: { 2: "extra" } }));
    shot("One weak spot: insert a single letter at the **beginning**, and every block shifts and gets a new hash. Cutting where the content itself says so (\"content-defined chunking\") fixes that, for more work on the laptop.", undefined, scene(["b0", "44", "d2", "f1"], ["a1", "7f", "c3", "9d", "e8"], { l: { 0: "clash", 1: "clash", 2: "clash", 3: "clash" } }));
    return frames;
  },
};

export const budget: Viz = {
  title: "Spending an error budget",
  code: "",
  run() {
    const { frames, shot } = film(), left = [100, 97, 95, 55, 50, 46, 8, 6];
    const scene = (k: number) => [row(left.map((v, i) => (i <= k ? v : 0)), { label: "error budget left this month (%)", bars: true, index: left.map((_, i) => (i ? `d${i * 4}` : "start")), tones: Object.fromEntries(left.map((v, i) => [i, i > k ? "out" : v < 20 ? "clash" : v < 60 ? "look" : "done"])) })];
    shot("We promise that **99.9%** of requests work, over 30 days. So 0.1% may fail. That's about **43 minutes** of being completely down. It's a budget, and we may spend it.", undefined, scene(0));
    shot("Two calm weeks begin. Small errors here and there cost a little.", undefined, scene(2));
    shot("Day 12: a bad release. 17 minutes of trouble cost 40% of the budget at once. The fix goes out. There's still enough left, so the team keeps releasing.", undefined, scene(3));
    shot("Day 24: a second one. Only 8% is left. The rule the team agreed on **before** now applies: no new features. The time goes into tests, safer releases and faster rollbacks.", undefined, scene(6));
    shot("Nobody had to argue. Budget left means go faster. Budget gone means make it safer. And a team that never spends any of it is probably **too careful**.", undefined, scene(7));
    return frames;
  },
};

export const stampede: Viz = {
  title: "The moment a popular key expires",
  code: "",
  inputs: [{ name: "protection", kind: "pick", value: "none", options: ["none", "one refill at a time"] }],
  run(how: string) {
    const { frames, shot } = film(), n = [1, 2, 3, 4, 5];
    const scene = (t: any, note: any, links: any[], at: any[]) => [system(212, [part("app", 58, 106, "1,000 users", "user", { tone: t.app, w: 88 }), part("k", 262, 46, "Cache", "cache", { tone: t.k, note: note.k }), part("d", 262, 164, "Database", "db", { tone: t.d, note: note.d })], links, at)];
    shot("The home page needs a report that takes the database 2 seconds. It's cached for a minute, and a thousand people a second read it from there.", undefined, scene({ k: "done" }, { k: "report", d: "idle" }, [link("k", "app", { tone: "done" })], n.map((i) => sent(i, "app", "done"))));
    shot("The minute is over. The key disappears.", undefined, scene({ k: "clash" }, { k: "empty", d: "idle" }, [link("app", "k")], n.map((i) => sent(i, "k", "look"))));
    if (how === "none") {
      shot("Everyone misses. Building the report takes 2 seconds, so **2,000 requests** arrive before the first is done, and each starts the same heavy query.", undefined, scene({ k: "clash", d: "clash" }, { k: "empty", d: "2,000 queries" }, [link("app", "d", { tone: "clash" })], n.map((i) => sent(i, "d", "clash"))));
      shot("The database drowns. The query now takes 30 seconds instead of 2, so even more pile up. The cache **never gets filled**, and the site is down because one key expired.", undefined, scene({ app: "clash", k: "clash", d: "clash" }, { k: "empty", d: "overloaded" }, [link("app", "d", { tone: "clash" })], n.map((i) => sent(i, "d", "clash"))));
    } else {
      shot("The first request takes a small lock in the cache: \"I'm refilling this\". The others see the lock.", undefined, scene({ k: "look" }, { k: "being refilled", d: "idle" }, [link("app", "k", { tone: "look" })], [sent(1, "k", "look"), ...n.slice(1).map((i) => sent(i, "app", "range"))]));
      shot("Only **one** query reaches the database. The others wait a moment, or better, get the old report, kept a little longer just for this.", undefined, scene({ k: "look", d: "look" }, { k: "old report", d: "1 query" }, [link("app", "d", { tone: "look" }), link("k", "app", { tone: "range", text: "old one" })], [sent(1, "d", "look"), ...n.slice(1).map((i) => sent(i, "app", "range"))]));
      shot("Two seconds later the new report is there. Nobody noticed anything.", undefined, scene({ k: "done", d: "done" }, { k: "new report", d: "idle" }, [link("k", "app", { tone: "done" })], n.map((i) => sent(i, "app", "done"))));
    }
    return frames;
  },
};

export const evict: Viz = {
  title: "The cache is full. What goes?",
  code: "",
  inputs: [{ name: "rule", kind: "pick", value: "LRU", options: ["LRU", "LFU", "FIFO"] }, { name: "reads", kind: "text", value: "AABACDAEAFA", size: 14 }],
  run(rule: string, text: string) {
    const { frames, shot } = film(), reads = [...text.toUpperCase().replace(/[^A-Z]/g, "")], size = 3;
    let hits = 0; const held: { k: string; used: number; n: number; born: number }[] = [];
    const scene = (at: number, t: any = {}) => [row(reads, { label: "reads, in order", tones: { [at]: "look" } }), chips(held.map((h) => [h.k, rule === "LRU" ? `read at ${h.used + 1}` : rule === "LFU" ? `${h.n} read${h.n > 1 ? "s" : ""}` : `came at ${h.born + 1}`] as [string, string]), { label: `the cache, room for ${size}`, tones: t, empty: "empty" })];
    shot(rule === "LRU" ? "**Least recently used**: throw out what nobody has read for the longest time." : rule === "LFU" ? "**Least frequently used**: throw out what was read the fewest times." : "**First in, first out**: throw out whatever came first, used or not.", undefined, scene(-1), { hits });
    reads.forEach((k, i) => {
      const h = held.find((x) => x.k === k);
      if (h) { hits++; h.used = i; h.n++; shot(`${k} is in the cache. A hit.`, undefined, scene(i, { [held.indexOf(h)]: "done" }), { hits }); return; }
      if (held.length < size) { held.push({ k, used: i, n: 1, born: i }); shot(`${k} isn't there. Fetch it and keep it. There's room.`, undefined, scene(i, { [held.length - 1]: "look" }), { hits }); return; }
      const v = held.reduce((a, b) => (rule === "LRU" ? b.used < a.used : rule === "LFU" ? b.n < a.n || (b.n === a.n && b.used < a.used) : b.born < a.born) ? b : a), at = held.indexOf(v);
      shot(`${k} isn't there and the cache is full. ${rule} picks **${v.k}** to go.`, undefined, scene(i, { [at]: "clash" }), { hits });
      held[at] = { k, used: i, n: 1, born: i };
    });
    shot(`${hits} hits in ${reads.length} reads. Try the same reads with the other rules.`, undefined, scene(-1), { hits });
    return frames;
  },
};
