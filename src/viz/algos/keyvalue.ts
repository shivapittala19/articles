import { film, type Tone, type Tones, type Val, type Viz } from "../types.ts";
import { chips, grid, row as cells } from "../help.ts";
import { link, part, sent, system } from "../clouds.ts";

/** Redis and other key-value stores. For the Databases course. */
const row = (values: Val[], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const line = (r: number, n: number, tone: Tone): Tones => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));
const lines = (rs: number[], n: number, tone: Tone): Tones => Object.assign({}, ...rs.map((r) => line(r, n, tone)));
const say1 = (label: string, s: string) => grid([[s]], { label });

export const shapes: Viz = {
  title: "One key, and what may lie behind it",
  code: "",
  inputs: [{ name: "type", kind: "pick", value: "string", options: ["string", "hash", "list", "set", "sorted set", "stream"] }],
  run(k: string) {
    const { frames, shot } = film();
    const m: Record<string, [string, any, string, any, string]> = {
      string: ["A **string** is a piece of text, a number, or raw bytes. For cached pages, tokens, counters.", say1("views:home", "41"), "INCR views:home", say1("views:home", "42"), "Numbers can be counted up without reading them first. A thousand people at the same time, and not one is lost."],
      hash: ["A **hash** has fields, like a small document. For a user, a cart, a session.", grid([["name", "Asha"], ["city", "Bengaluru"]], { label: "user:7" }), "HSET user:7 city Kochi", grid([["name", "Asha"], ["city", "Kochi"]], { label: "user:7", tones: line(1, 2, "look") }), "Single fields can be changed, counted, and even given an expiry of their own."],
      list: ["A **list** is a row in which you add and take at both ends. For queues, and \"the last ten\".", row(["mail 1", "mail 2"], { label: "jobs" }), "LPUSH jobs \"mail 3\"", row(["mail 3", "mail 1", "mail 2"], { label: "jobs", tones: { 0: "look" } }), "At the ends it's always quick, however long the list is. In the middle it isn't."],
      set: ["A **set** holds each thing only once, in no order. For tags, likes, \"has already seen\".", chips(["asha", "ravi"], { label: "likes:12" }), "SADD likes:12 asha", chips(["asha", "ravi"], { label: "likes:12", tones: { 0: "look" } }), "She was in there already. Nothing happens, and the answer is 0. Two sets can be intersected: what do both like?"],
      "sorted set": ["A **sorted set** gives everything a number, and is always sorted by it. For high scores, for things that are due.", grid([["ravi", 90], ["asha", 70], ["sara", 65]], { label: "scores", top: ["who", "points"] }), "ZINCRBY scores 30 asha", grid([["asha", 100], ["ravi", 90], ["sara", 65]], { label: "scores", top: ["who", "points"], tones: line(0, 2, "look") }), "She moves up at once. The best ten, your own place, all between 60 and 80: always quick, with millions too."],
      stream: ["A **stream** is a log. New things go to the end and stay. For events that several programs read.", row(["1-0 order", "2-0 paid"], { label: "events" }), "XADD events * type sent", row(["1-0 order", "2-0 paid", "3-0 sent"], { label: "events", tones: { 2: "look" } }), "Unlike in a list, reading doesn't take anything away. Every reader has a bookmark of its own."],
    };
    const [what, before, cmd, after, end] = m[k] ?? m.string;
    shot(what, undefined, [before]);
    shot("One command, sent to the server:", undefined, [say1("you send", cmd), before]);
    shot("The server knows this type and changes it **in place**. Nothing is read, sent back and forth, and written again.", undefined, [say1("you send", cmd), after]);
    shot(end, undefined, [after]);
    return frames;
  },
};

export const expiry: Viz = {
  title: "How a key disappears",
  code: "",
  run() {
    const { frames, shot } = film(), g = (r: Val[][], t: Tones = {}, now = "") => [grid(r, { label: "keys", top: ["key", "until"], tones: t }), chips([["clock", now]])];
    const a = [["code:asha", "10:05"], ["code:ravi", "10:05"], ["page:home", "10:30"]];
    shot("Every key can carry a date of expiry: `SET code:asha 4417 EX 300`. Redis notes the **moment**, not a countdown.", undefined, g(a, {}, "10:00"));
    shot("10:05. Nothing happens. There's no alarm clock for each key. With millions of keys that would be far too much work.", undefined, g(a, lines([0, 1], 2, "extra"), "10:05"));
    shot("Someone asks for Asha's code. Redis looks at the date **first**: expired. It deletes the key and answers \"nothing\". So nobody ever sees an expired value.", undefined, g(a, line(0, 2, "clash"), "10:06"));
    shot("Nobody asks for Ravi's. For such ones, Redis draws lots: several times a second it takes a few keys with a date, at random, and removes the expired ones. If many of them were expired, it goes on at once.", undefined, g(a.slice(1), line(0, 2, "look"), "10:06"));
    shot("So memory becomes free **a little later** than the date says. And if a million keys expire in the same second, that's work. Give them a bit of chance: 300 seconds plus something random.", undefined, g(a.slice(2), {}, "10:07"));
    return frames;
  },
};

export const oneTrip: Viz = {
  title: "Most of the time is spent waiting",
  code: "",
  inputs: [{ name: "how", kind: "pick", value: "one by one", options: ["one by one", "pipeline"] }],
  run(k: string) {
    const { frames, shot } = film(), pipe = k === "pipeline";
    const s = (items: any[]) => ({ type: "spans" as const, label: "time", max: 12, items });
    if (!pipe) {
      shot("Four commands. The first one travels to the server.", undefined, [s([{ from: 0, to: 1.4, tone: "range", text: "→" }])], { trips: 1 });
      shot("Redis needs about a **millionth of a second** for it. You can hardly see it here.", undefined, [s([{ from: 0, to: 1.4, tone: "range", text: "→" }, { from: 1.4, to: 1.6, tone: "done", text: " " }])], { trips: 1 });
      shot("Then the answer travels back. Only now does the program send the next one.", undefined, [s([0, 1, 2, 3].flatMap((i) => [{ from: i * 3, to: i * 3 + 1.4, tone: "range" as Tone, text: "→" }, { from: i * 3 + 1.4, to: i * 3 + 1.6, tone: "done" as Tone, text: " " }, { from: i * 3 + 1.6, to: i * 3 + 3, tone: "range" as Tone, text: "←" }]).slice(0, 6))], { trips: 2 });
      shot("Nearly all the time is **travelling**. A faster server wouldn't help at all.", undefined, [s([0, 1, 2, 3].flatMap((i) => [{ from: i * 3, to: i * 3 + 1.4, tone: "clash" as Tone, text: "→" }, { from: i * 3 + 1.4, to: i * 3 + 1.6, tone: "done" as Tone, text: " " }, { from: i * 3 + 1.6, to: i * 3 + 3, tone: "clash" as Tone, text: "←" }]))], { trips: 4 });
    } else {
      shot("The same four commands, all in **one envelope**.", undefined, [s([{ from: 0, to: 1.5, tone: "range", text: "all 4" }])], { trips: 1 });
      shot("Redis does them one after the other.", undefined, [s([{ from: 0, to: 1.5, tone: "range", text: "all 4" }, { from: 1.5, to: 2.3, tone: "done", text: " " }])], { trips: 1 });
      shot("And all four answers come back together. One trip instead of four.", undefined, [s([{ from: 0, to: 1.5, tone: "range", text: "all 4" }, { from: 1.5, to: 2.3, tone: "done", text: " " }, { from: 2.3, to: 3.8, tone: "range", text: "←" }])], { trips: 1 });
      shot("We measured it with 10,000 commands: 0.70 seconds one by one, **0.05** in a pipeline. And that was on the same computer, where the way is as short as it can be.", undefined, [s([{ from: 0, to: 1.5, tone: "done", text: "all 4" }, { from: 1.5, to: 2.3, tone: "done", text: " " }, { from: 2.3, to: 3.8, tone: "done", text: "←" }])], { trips: 1 });
    }
    return frames;
  },
};

export const watch: Viz = {
  title: "WATCH: only if nobody was here meanwhile",
  code: "",
  run() {
    const { frames, shot } = film(), g = (r: Val[][], t: Tones = {}) => grid(r, { label: "what happens", top: ["you", "someone else"], tones: t }), v = (x: Val, t?: Tone) => row([x], { label: "stock", tones: { 0: t } });
    shot("You want to read the stock, think, and then write. In between, somebody else could change it. `WATCH stock` says: *keep an eye on this*.", undefined, [g([["WATCH stock", ""]], { "0,0": "look" }), v(5, "range")]);
    shot("You read 5, and collect your commands between `MULTI` and `EXEC`. They're only queued up, not carried out.", undefined, [g([["WATCH stock", ""], ["GET → 5", ""], ["MULTI", ""], ["SET stock 4", ""]], { "3,0": "look" }), v(5, "range")]);
    shot("Now somebody else buys two.", undefined, [g([["WATCH stock", ""], ["GET → 5", ""], ["MULTI", ""], ["SET stock 4", ""], ["", "DECRBY stock 2"]], { "4,1": "clash" }), v(3, "clash")]);
    shot("`EXEC`: Redis sees that the watched key was touched, and carries out **nothing**. The answer is `nil`.", undefined, [g([["WATCH stock", ""], ["GET → 5", ""], ["MULTI", ""], ["SET stock 4", ""], ["", "DECRBY stock 2"], ["EXEC → nil", ""]], { "5,0": "clash" }), v(3)]);
    shot("So start again: read 3, write 2. If many want the same key, that goes on and on. Then a **script** is better, since it can't be interrupted.", undefined, [g([["GET → 3", ""], ["SET stock 2", ""], ["EXEC → OK", ""]], { "2,0": "done" }), v(2, "done")]);
    return frames;
  },
};

export const window: Viz = {
  title: "At most 5 a minute, but which minute?",
  code: "",
  inputs: [{ name: "method", kind: "pick", value: "fixed window", options: ["fixed window", "sliding window"] }],
  run(k: string) {
    const { frames, shot } = film(), fixed = k === "fixed window";
    const s = (n: number, w: { from: number; to: number; tone: Tone; text: string }[]) => [{ type: "spans" as const, label: "the counted minute", max: 12, items: w }, row(["0:50", "0:52", "0:54", "0:56", "0:58", "1:01", "1:03"].slice(0, n), { label: "requests", tones: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, (i > 4 ? (fixed ? "clash" : "out") : "done") as Tone])) })];
    if (fixed) {
      shot("One counter for each minute: `INCR hits:asha:0`, and it expires by itself. Simple and small.", undefined, s(0, [{ from: 0, to: 6, tone: "range", text: "minute 0" }]), { "minute 0": 0 });
      shot("Five requests in the last ten seconds of the minute. All allowed.", undefined, s(5, [{ from: 0, to: 6, tone: "range", text: "minute 0" }]), { "minute 0": 5 });
      shot("At 1:00 a **new counter** begins, at zero. So he may go on at once.", undefined, s(7, [{ from: 0, to: 6, tone: "extra", text: "minute 0" }, { from: 6, to: 12, tone: "range", text: "minute 1" }]), { "minute 0": 5, "minute 1": 2 });
      shot("Up to 10 within a few seconds, around the full minute. For protection against overload that's usually good enough. If it isn't, take the sliding window.", undefined, s(7, [{ from: 0, to: 6, tone: "extra", text: "minute 0" }, { from: 6, to: 12, tone: "clash", text: "minute 1" }]), { "minute 0": 5, "minute 1": 2 });
    } else {
      shot("A sorted set for each user. Each request is noted with its **time** as the number.", undefined, s(0, [{ from: 0, to: 6, tone: "range", text: "last 60 s" }]), { counted: 0 });
      shot("Five requests. All allowed.", undefined, s(5, [{ from: 0, to: 6, tone: "range", text: "last 60 s" }]), { counted: 5 });
      shot("1:01. First throw away what's older than 60 seconds: nothing. Then count: 5. **Refused.** The window moves along with the time.", undefined, s(6, [{ from: 0.2, to: 6.2, tone: "range", text: "last 60 s" }]), { counted: 5 });
      shot("Exact, but it stores each single request. For 5 a minute that's nothing. For 10,000 a minute, take two fixed counters and mix them in proportion.", undefined, s(7, [{ from: 0.4, to: 6.4, tone: "done", text: "last 60 s" }]), { counted: 5 });
    }
    return frames;
  },
};

export const pending: Viz = {
  title: "A stream, two workers, one crash",
  code: "",
  run() {
    const { frames, shot } = film(), ev = ["1 mail", "2 mail", "3 mail", "4 mail"], st = (t: Tones) => row(ev, { label: "stream", tones: t }), p = (r: Val[][], t: Tones = {}) => (r.length ? grid(r, { label: "handed out, not confirmed", top: ["message", "to"], tones: t }) : chips([], { label: "handed out, not confirmed", empty: "nothing" }));
    shot("Four mails to send, and a **consumer group** with two workers. The group makes sure that each message goes to only one of them.", undefined, [st({}), p([])]);
    shot("Worker A gets 1 and 2, worker B gets 3 and 4. Redis writes down who has what. The messages **stay** in the stream.", undefined, [st({ 0: "look", 1: "look", 2: "range", 3: "range" }), p([["1", "A"], ["2", "A"], ["3", "B"], ["4", "B"]])]);
    shot("A sends 1 and confirms: `XACK`. B is done with both.", undefined, [st({ 0: "done", 1: "look", 2: "done", 3: "done" }), p([["2", "A"]], line(0, 2, "look"))]);
    shot("A crashes in the middle of number 2. With a simple list the message would be **gone**: it was taken out already.", undefined, [st({ 0: "done", 1: "clash", 2: "done", 3: "done" }), p([["2", "A"]], line(0, 2, "clash"))]);
    shot("Here it's still on the list. After a minute B asks: *is anything lying around?* (`XAUTOCLAIM`), and gets it.", undefined, [st({ 0: "done", 1: "range", 2: "done", 3: "done" }), p([["2", "B"]], line(0, 2, "range"))]);
    shot("Confirmed. Perhaps A had already sent the mail before it crashed. Then it goes out **twice**. No queue in the world can prevent that. Make the work repeatable.", undefined, [st({ 0: "done", 1: "done", 2: "done", 3: "done" }), p([])]);
    return frames;
  },
};

export const heard: Viz = {
  title: "A loudspeaker, or a notice board",
  code: "",
  inputs: [{ name: "with", kind: "pick", value: "Pub/Sub", options: ["Pub/Sub", "stream"] }],
  run(k: string) {
    const { frames, shot } = film(), pub = k === "Pub/Sub";
    const s = (t: Record<string, Tone>, l: any[], p: any[] = [], n: Record<string, string> = {}) => system(215, [part("a", 50, 105, "Sender", "server", { tone: t.a }), part("r", 170, 105, pub ? "Channel" : "Stream", pub ? "bell" : "queue", { tone: t.r, note: n.r }), part("x", 295, 45, "Asha", "user", { tone: t.x, note: n.x }), part("y", 295, 165, "Ravi", "user", { tone: t.y, note: n.y })], l, p);
    if (pub) {
      shot("Pub/Sub is a **loudspeaker**. Whoever is in the room hears it.", undefined, [s({}, [link("a", "r"), link("r", "x"), link("r", "y")])]);
      shot("A message. Both get it, within a millisecond.", undefined, [s({ r: "look", x: "done", y: "done" }, [link("a", "r", { tone: "look" }), link("r", "x", { tone: "look" }), link("r", "y", { tone: "look" })], [sent(1, "x", "look"), sent(2, "y", "look")])]);
      shot("Ravi goes through a tunnel. His connection is gone for ten seconds. A message comes.", undefined, [s({ r: "look", x: "done", y: "clash" }, [link("a", "r", { tone: "look" }), link("r", "x", { tone: "look" }), link("r", "y", { tone: "clash", dash: true })], [sent(1, "x", "look")])]);
      shot("He's back, but the message **isn't**. Nothing is stored. Good for \"is typing…\", bad for the message itself.", undefined, [s({ x: "done", y: "clash" }, [link("a", "r"), link("r", "x"), link("r", "y")], [], { y: "missed 1" })]);
    } else {
      shot("A stream is a **notice board**. Everything stays up, and each reader remembers how far they've read.", undefined, [s({}, [link("a", "r"), link("r", "x"), link("r", "y")], [], { r: "2 notes", x: "read 2", y: "read 2" })]);
      shot("Ravi is in the tunnel. A new note goes up.", undefined, [s({ r: "look", x: "done", y: "clash" }, [link("a", "r", { tone: "look" }), link("r", "x", { tone: "look" }), link("r", "y", { tone: "clash", dash: true })], [], { r: "3 notes", x: "read 3", y: "read 2" })]);
      shot("He's back and asks: *what's new after number 2?* And gets it.", undefined, [s({ x: "done", y: "look" }, [link("a", "r"), link("r", "x"), link("r", "y", { tone: "look" })], [sent(1, "y", "look")], { r: "3 notes", x: "read 3", y: "read 3" })]);
      shot("The price: it takes up memory. So keep only the newest: `XADD events MAXLEN ~ 10000 …`", undefined, [s({ r: "done", x: "done", y: "done" }, [link("a", "r"), link("r", "x"), link("r", "y")], [], { r: "10,000 at most" })]);
    }
    return frames;
  },
};

export const guess: Viz = {
  title: "Counting a million visitors in 12 KB",
  code: "",
  run() {
    const { frames, shot } = film(), rows: [string, string, number][] = [["asha", "0101…", 1], ["ravi", "1100…", 0], ["sara", "0011…", 2], ["asha", "0101…", 1], ["john", "0000 1…", 4]];
    const g = (n: number, t: Tones = {}) => grid(rows.slice(0, n), { label: "visitors", top: ["who", "hash", "zeros first"], tones: t });
    shot("How many **different** people were here? The exact way remembers every name. For a million, that's tens of megabytes.", undefined, [g(0), chips([], { empty: "nobody yet" })].slice(1));
    shot("HyperLogLog remembers none. It turns each name into a random-looking number and only looks at how many **zeros** it begins with.", undefined, [g(1, line(0, 3, "look"))], { "most zeros": 1 });
    shot("Half of all numbers begin with one zero, a quarter with two, every sixteenth with four. Many zeros are **rare**.", undefined, [g(3, line(2, 3, "look"))], { "most zeros": 2 });
    shot("Asha comes again. The same name, the same number. **Nothing changes.** So people who come twice are counted once.", undefined, [g(4, line(3, 3, "done"))], { "most zeros": 2 });
    shot("Someone with four zeros! That's as if you had thrown four heads in a row: you've probably tried about 2⁴ = 16 times.", undefined, [g(5, line(4, 3, "look"))], { "most zeros": 4, guess: 16 });
    shot("One such guess is very rough. So Redis makes 16,384 of them side by side and takes an average. We tried it with 100,000 people: it said **99,725**, in 14 KB. The exact set needed 4.2 MB.", undefined, [grid([["exact, SADD", "100,000", "4,262 KB"], ["guessed, PFADD", "99,725", "14 KB"]], { top: ["", "counted", "memory"], tones: { ...line(1, 3, "done") } })]);
    return frames;
  },
};

export const packed: Viz = {
  title: "Small things are packed tightly",
  code: "",
  inputs: [{ name: "fields in the hash", kind: "int", value: "100", min: 1, max: 5000 }],
  run(n: number) {
    const { frames, shot } = film(), big = n > 512, kb = (x: number) => `${(x / 1024).toFixed(1)} KB`;
    const small = Math.round(17.8 * n + 20), large = Math.round(51.9 * n);
    shot(`A hash with ${n.toLocaleString("en")} fields. In your eyes it's always the same type. Inside, Redis has **two ways** of storing it.`, undefined, [chips([["fields", n]])]);
    shot("The small way: all in a row, one after the other, without any pointers. To find a field you go through from the front. With a few hundred, that's quicker than anything clever, since it fits into the processor's cache.", undefined, [row(["name", "Asha", "city", "Kochi", "…"], { label: "listpack", tones: { 0: "look", 1: "look" } })], { bytes: `about ${kb(Math.min(small, 17.8 * 512))}` });
    shot(big ? "But more than **512** fields are too many to go through. Now Redis switches, by itself, to a real hash table." : "Up to **512** fields, and none longer than 64 bytes, it stays like this.", undefined, [big ? grid([["0", "city → Kochi"], ["1", "–"], ["2", "name → Asha"], ["3", "age → 31"]], { label: "hashtable", top: ["place", ""], tones: line(2, 2, "look") }) : row(["name", "Asha", "city", "Kochi", "…"], { label: "listpack", tones: { 0: "done", 1: "done", 2: "done", 3: "done" } })], { bytes: `about ${kb(big ? large : small)}` });
    shot(big ? "Each entry now needs pointers and gaps. In our measurement, the step from 512 to 513 fields took the hash from 9 KB to **26 KB**. And there's no way back, even if you delete some." : "One field more than 512, and in our measurement the same data took nearly **three times** as much. Try a larger number.", undefined, [grid([[512, "listpack", "9,133"], [513, "hashtable", "26,626"]], { label: "measured", top: ["fields", "inside", "bytes"], tones: { ...line(0, 3, "done"), ...line(1, 3, "clash") } })]);
    return frames;
  },
};

export const survives: Viz = {
  title: "The power goes. What's left?",
  code: "",
  inputs: [{ name: "persistence", kind: "pick", value: "snapshot (RDB)", options: ["nothing", "snapshot (RDB)", "log (AOF)"] }],
  run(k: string) {
    const { frames, shot } = film(), ws = ["a=1", "b=2", "a=3", "c=4", "b=5"];
    const mem = (t: Tones = {}) => row(ws, { label: "writes, one after the other", tones: t }), disk = (x: Val[], label: string, tone: Tone = "done") => (x.length ? row(x, { label, tones: Object.fromEntries(x.map((_, i) => [i, tone])) }) : chips([], { label, empty: "nothing" }));
    if (k === "nothing") {
      shot("Everything is in memory only. As a pure cache that's fine: whatever is lost can be fetched again.", undefined, [mem(), disk([], "on disk")]);
      shot("Restart: empty. The database behind it now gets **all requests at once**. That's the real danger.", undefined, [mem({ 0: "clash", 1: "clash", 2: "clash", 3: "clash", 4: "clash" }), disk([], "on disk")]);
    } else if (k.startsWith("snap")) {
      shot("From time to time, Redis writes **everything** into one compact file. Here after the third write.", undefined, [mem({ 0: "done", 1: "done", 2: "done" }), disk(["a=3", "b=2"], "dump.rdb")]);
      shot("Two more writes. The next snapshot is a few minutes away.", undefined, [mem({ 0: "done", 1: "done", 2: "done", 3: "look", 4: "look" }), disk(["a=3", "b=2"], "dump.rdb")]);
      shot("The power goes. After the restart, everything **since the last snapshot** is missing.", undefined, [mem({ 0: "done", 1: "done", 2: "done", 3: "clash", 4: "clash" }), disk(["a=3", "b=2"], "dump.rdb")]);
      shot("In exchange, the file is small, it's read quickly, and it's just right for a backup.", undefined, [disk(["a=3", "b=2"], "dump.rdb")]);
    } else {
      shot("Every write is also added to the end of a file.", undefined, [mem({ 0: "done", 1: "done", 2: "done" }), disk(ws.slice(0, 3), "appendonly.aof")]);
      shot("Once a **second** the system is told: really put it onto the disk now. (`appendfsync everysec`, the usual setting.)", undefined, [mem({ 0: "done", 1: "done", 2: "done", 3: "done", 4: "look" }), disk(ws.slice(0, 4), "appendonly.aof")]);
      shot("The power goes. At most about **one second** is missing.", undefined, [mem({ 0: "done", 1: "done", 2: "done", 3: "done", 4: "clash" }), disk(ws.slice(0, 4), "appendonly.aof")]);
      shot("The file grows and grows, although `a=1` has long been out of date. So now and then Redis rewrites it, shorter, in the background.", undefined, [disk(["a=3", "b=2", "c=4"], "rewritten", "look")]);
      shot("With `appendfsync always`, nothing confirmed is lost. In our test that was a third of the speed: 5,200 writes a second instead of 14,000.", undefined, [disk(["a=3", "c=4", "b=5"], "appendonly.aof")]);
    }
    return frames;
  },
};

export const takeOver: Viz = {
  title: "Sentinel: three watchmen",
  code: "",
  run() {
    const { frames, shot } = film(), s = (t: Record<string, Tone>, l: any[], n: Record<string, string> = {}, p: any[] = []) => system(235, [part("s1", 50, 40, "Sentinel 1", "bell", { tone: t.s1, w: 76 }), part("s2", 170, 40, "Sentinel 2", "bell", { tone: t.s2, w: 76 }), part("s3", 290, 40, "Sentinel 3", "bell", { tone: t.s3, w: 76 }), part("m", 50, 175, n.mn ?? "Primary", "db", { tone: t.m, note: n.m }), part("a", 170, 175, n.an ?? "Replica", "db", { tone: t.a, note: n.a }), part("b", 290, 175, "Replica", "db", { tone: t.b, note: n.b })], l, p);
    const ask = (tone?: Tone) => [link("s1", "m", { tone }), link("s2", "m", { tone }), link("s3", "m", { tone })];
    shot("One primary, two replicas with a copy. And three small programs that do nothing but watch: **Sentinels**.", undefined, [s({ m: "done" }, ask())]);
    shot("The primary doesn't answer any more. Sentinel 1 thinks: *it's down*. But perhaps only its own cable is broken.", undefined, [s({ m: "clash", s1: "look" }, [link("s1", "m", { tone: "clash", dash: true })])]);
    shot("So it asks the others. Two of three say the same. **Now it counts.**", undefined, [s({ m: "clash", s1: "look", s2: "look" }, [link("s1", "s2", { tone: "look" }), link("s2", "s3")], {}, [sent("v", "s2", "look", "down?")])]);
    shot("They choose one of them to do it. It picks the replica that's furthest along, and says: *you're the primary now*.", undefined, [s({ m: "clash", s1: "done", a: "look" }, [link("s1", "a", { tone: "look" })], { an: "Primary" })]);
    shot("The other replica follows the new one. The programs ask a Sentinel: *who's the primary?*, and connect there. In our test the gap was 6.3 seconds, 5 of them waiting to be sure.", undefined, [s({ m: "out", a: "done", b: "done" }, [link("s1", "a"), link("s2", "a"), link("s3", "a"), link("a", "b", { tone: "done" })], { an: "Primary" })]);
    shot("The copies are always a tiny bit behind. What had been confirmed but not yet copied is **lost**. Redis chooses speed here.", undefined, [s({ m: "out", a: "done", b: "done" }, [link("a", "b", { tone: "done" })], { an: "Primary", mn: "Old" })]);
    return frames;
  },
};

export const slots: Viz = {
  title: "Which server has this key?",
  code: "",
  inputs: [{ name: "key", kind: "pick", value: "user:1", options: ["user:1", "user:2", "user:3", "{user:1}:cart"] }],
  run(k: string) {
    const { frames, shot } = film(), slot: Record<string, number> = { "user:1": 10778, "user:2": 6777, "user:3": 2648, "{user:1}:cart": 10778 }, n = slot[k] ?? 10778, who = n < 5461 ? 0 : n < 10923 ? 1 : 2, tag = k.startsWith("{");
    const s = (t: Record<string, Tone>, l: any[] = [], p: any[] = []) => system(230, [part("c", 50, 115, "Your app", "server", { tone: t.c }), part("n0", 280, 35, "0 – 5460", "db", { tone: t.n0, w: 96 }), part("n1", 280, 115, "5461 – 10922", "db", { tone: t.n1, w: 96 }), part("n2", 280, 195, "10923 – 16383", "db", { tone: t.n2, w: 96 })], l, p);
    shot("A cluster has **16,384 slots**, shared out among the primaries. Each key belongs to exactly one slot.", undefined, [s({})]);
    shot(tag ? "The slot is computed from the key. But if there are **curly brackets**, only what's inside counts: `user:1`. So the cart gets the same slot as the user." : "The slot is computed from the key: CRC16 of the name, modulo 16,384. Anyone can work it out, nobody has to look it up.", undefined, [chips([["key", k], ["slot", n]], { tones: { 1: "look" } })]);
    const wrong = who === 0 ? 2 : 0;
    shot("Suppose the app asks the wrong server. It doesn't pass the question on, it says where to go: `MOVED`.", undefined, [s({ c: "look", [`n${wrong}`]: "clash" }, [link("c", `n${wrong}`, { tone: "clash" })], [sent(1, "c", "clash", "MOVED")])], { slot: n });
    shot("The driver goes there, and **remembers** the map. From now on it asks the right one at once.", undefined, [s({ c: "done", [`n${who}`]: "done" }, [link("c", `n${who}`, { tone: "done" })], [sent(1, `n${who}`, "done")])], { slot: n });
    shot(tag ? "Because both are on the same server, `MULTI`, `MGET` and scripts work over user and cart." : "Commands with several keys only work if all are in the **same slot**. Otherwise: `CROSSSLOT`. For things that belong together there are curly brackets. Try `{user:1}:cart` above.", undefined, [s({ [`n${who}`]: "done" })], { slot: n });
    return frames;
  },
};

export const stroll: Viz = {
  title: "KEYS stops everyone, SCAN doesn't",
  code: "",
  inputs: [{ name: "command", kind: "pick", value: "KEYS", options: ["KEYS", "SCAN"] }],
  run(k: string) {
    const { frames, shot } = film(), keys = k === "KEYS", s = (items: any[]) => ({ type: "spans" as const, label: "the one thread", max: 12, items });
    if (keys) {
      shot("\"Show me all keys that begin with user:\". Redis has one thread for all commands, so this one is carried out from start to end.", undefined, [s([{ from: 0, to: 1, tone: "done", text: "GET" }, { from: 1, to: 11, tone: "clash", text: "KEYS user:*" }])]);
      shot("Meanwhile everybody waits. With a million keys we measured **121 milliseconds**. A normal command takes less than 0.1.", undefined, [s([{ from: 0, to: 1, tone: "done", text: "GET" }, { from: 1, to: 11, tone: "clash", text: "KEYS user:*" }, { from: 11, to: 12, tone: "out", text: "GET" }]), chips(["GET", "INCR", "SET", "GET", "…"], { label: "waiting", tones: { 0: "clash", 1: "clash", 2: "clash", 3: "clash", 4: "clash" } })]);
      shot("With fifty million it's seconds. On a live system, `KEYS` is like switching it off.", undefined, [s([{ from: 1, to: 12, tone: "clash", text: "KEYS user:*" }])]);
    } else {
      const it = [0, 1, 2, 3].flatMap((i) => [{ from: i * 3, to: i * 3 + 1.4, tone: "look" as Tone, text: "SCAN" }, { from: i * 3 + 1.4, to: i * 3 + 3, tone: "done" as Tone, text: "others" }]);
      shot("`SCAN 0 MATCH user:*` looks at only a few, and gives you a **bookmark**.", undefined, [s(it.slice(0, 1))], { bookmark: 0 });
      shot("In between, all the others get their turn.", undefined, [s(it.slice(0, 2))], { bookmark: 17 });
      shot("Then on from the bookmark, until it's 0 again. For the same million keys: 1,000 small steps, the longest **1.2 milliseconds**.", undefined, [s(it)], { bookmark: 0 });
      shot("Two small print rules: a key may come **twice**, and what's added or deleted meanwhile may or may not be there.", undefined, [s(it)]);
    }
    return frames;
  },
};

export const days: Viz = {
  title: "Who was here? One bit per person",
  code: "",
  run() {
    const { frames, shot } = film(), a = [1, 0, 1, 1, 0, 0, 1, 0], b = [1, 0, 0, 1, 0, 1, 1, 0], t = (x: number[], tone: Tone) => Object.fromEntries(x.map((v, i) => [i, v ? tone : undefined]));
    shot("Every user has a number. For each day there's a long row of bits: 1 means *was here*.", undefined, [cells(a, { label: "monday", tones: t(a, "look") })]);
    shot("User 3 comes on Monday: `SETBIT monday 3 1`. A million people fit into 125 KB.", undefined, [cells(a, { label: "monday", tones: { 3: "look" } })]);
    shot("How many were there? `BITCOUNT monday`: count the ones. Processors are extremely quick at that.", undefined, [cells(a, { label: "monday", tones: t(a, "done") })], { count: a.filter(Boolean).length });
    const c = a.map((v, i) => v & b[i]);
    shot("Who was there on **both** days? Put the rows on top of each other: `BITOP AND both monday tuesday`.", undefined, [cells(a, { label: "monday", tones: t(c, "look") }), cells(b, { label: "tuesday", tones: t(c, "look") }), cells(c, { label: "both", tones: t(c, "done") })], { both: c.filter(Boolean).length });
    shot("One warning: user number 4,000,000,000 alone makes the row 500 MB long, full of zeros. It needs numbers that are close together.", undefined, [cells([0, 0, 0, 0, 0, 0, "…", 1], { label: "monday", index: false, tones: { 7: "clash" } })]);
    return frames;
  },
};
