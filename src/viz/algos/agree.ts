import { film, type Tone, type Viz } from "../types.ts";
import { chips, grid, row } from "../help.ts";
import { area, link, part, sent, system } from "../clouds.ts";

export const cut: Viz = {
  title: "The network between two copies is cut",
  code: "",
  inputs: [{ name: "when cut off, we choose", kind: "pick", value: "correct", options: ["correct", "available"] }],
  run(choose: string) {
    const { frames, shot } = film(), cp = choose === "correct";
    const scene = (a: string, b: string, t: any, links: any[], at: any[] = [], broken = true) => [system(214, [part("u", 82, 40, "Asha", "user", { tone: t.u }), part("v", 258, 40, "Ravi", "user", { tone: t.v }), part("a", 82, 150, a, "db", { tone: t.a, note: "Mumbai" }), part("b", 258, 150, b, "db", { tone: t.b, note: "Delhi" })], [...links, link("a", "b", broken ? { tone: "clash", dash: true, text: "cut" } : { both: true, text: "in sync" })], at)];
    shot("Two copies of a seat counter, in two cities. One seat is left. Normally each change is copied to the other side at once.", undefined, scene("1 seat", "1 seat", {}, [], [], false));
    shot("A cable is cut. Both databases are healthy. They just **can't talk to each other**, and neither can tell if the other is down or only out of reach.", undefined, scene("1 seat", "1 seat", { a: "extra", b: "extra" }, []));
    if (cp) {
      shot("Asha wants the seat. Mumbai holds the majority (a third voter sits there), so it may go on. The seat is sold.", undefined, scene("0 seats", "1 seat", { u: "done", a: "done" }, [link("u", "a", { tone: "done" })], [sent(1, "a", "done")]));
      shot("Ravi asks Delhi. Delhi knows it's cut off, so it **refuses**: \"try again later\". Ravi is annoyed, but nothing wrong was promised.", undefined, scene("0 seats", "can't say", { v: "clash", a: "done", b: "clash" }, [link("v", "b", { tone: "clash" })], [sent(2, "v", "clash")]));
      shot("The cable is repaired. Delhi catches up. One seat, one owner. This is a **CP** system: correct, but not always there.", undefined, scene("0 seats", "0 seats", { a: "done", b: "done" }, [], [], false));
    } else {
      shot("Asha wants the seat. Mumbai says yes.", undefined, scene("0 seats", "1 seat", { u: "done", a: "done" }, [link("u", "a", { tone: "done" })], [sent(1, "a", "done")]));
      shot("Ravi asks Delhi, which still sees one seat. It also says **yes**. Both are happy, for now.", undefined, scene("0 seats", "0 seats", { u: "done", v: "done", a: "done", b: "done" }, [link("v", "b", { tone: "done" })], [sent(2, "b", "done")]));
      shot("The cable is repaired and the two compare notes. **One seat, two owners.** Someone has to get an apology and a refund. This is an **AP** system: always there, but not always right.", undefined, scene("−1 seat", "−1 seat", { a: "clash", b: "clash" }, [], [], false));
    }
    return frames;
  },
};

export const lag: Viz = {
  title: "The post that vanished",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (p: string, r: string, t: any, links: any[], at: any[] = []) => [system(206, [part("u", 60, 100, "Asha", "user", { tone: t.u }), part("p", 274, 44, "Primary", "db", { tone: t.p, note: p }), part("r", 274, 150, "Replica", "db", { tone: t.r, note: r })], [...links, link("p", "r", { dash: true, text: "a moment later" })], at)];
    shot("Writes go to the primary. Reads go to a replica, to share the work. The replica follows a moment behind.", undefined, scene("3 posts", "3 posts", {}, []));
    shot("Asha publishes a post. The primary saves it and says \"done\" at once, without waiting for the replica.", undefined, scene("4 posts", "3 posts", { p: "done", r: "extra" }, [link("u", "p", { tone: "done", text: "write" })], [sent(1, "p", "done")]));
    shot("Her browser loads her profile. That's a read, so it goes to the replica, which hasn't heard yet. **Her post is missing.** She writes it again.", undefined, scene("4 posts", "3 posts", { u: "clash", r: "clash" }, [link("r", "u", { tone: "clash", text: "3 posts" })], [sent(2, "u", "clash")]));
    shot("Half a second later the replica has caught up, but the damage is done. Nothing was broken. The system simply never promised what she expected.", undefined, scene("4 posts", "4 posts", { p: "done", r: "done" }, []));
    shot("One fix: for a few seconds after someone writes, send **that person's** reads to the primary. Everyone else can use the replica. This is called **read your own writes**.", undefined, scene("4 posts", "3 posts", { u: "done", p: "look", r: "extra" }, [link("p", "u", { tone: "done", text: "4 posts" })], [sent(3, "u", "done")]));
    return frames;
  },
};

export const quorum: Viz = {
  title: "Will I see the newest value?",
  code: "",
  inputs: [{ name: "copies to write (W)", kind: "int", value: "2", min: 1, max: 3 }, { name: "copies to read (R)", kind: "int", value: "2", min: 1, max: 3 }],
  run(w: number, r: number) {
    const { frames, shot } = film();
    const scene = (v: string[], t: any, note: string, links: any[]) => [system(196, [part("c", 170, 40, note, "user", { w: 104 }), ...[0, 1, 2].map((i) => part(`n${i}`, 58 + i * 112, 144, v[i], "db", { tone: t[i], note: `copy ${i + 1}` }))], links)];
    const old = ["old", "old", "old"], next = old.map((_, i) => (i < w ? "new" : "old")), from = [2, 1, 0].slice(0, r);
    shot("Three copies of a value (N = 3). Nobody is the leader. The client talks to all three.", undefined, scene(old, {}, "Client", [0, 1, 2].map((i) => link("c", `n${i}`))));
    shot(`Write a new value, and call it done when **${w}** cop${w > 1 ? "ies have" : "y has"} confirmed.${w < 3 ? ` The other ${3 - w} may be slow or down.` : " If one copy is down, writing fails."}`, undefined, scene(next, Object.fromEntries(next.map((x, i) => [i, x === "new" ? "done" : "extra"])), "Writer", next.map((_, i) => link("c", `n${i}`, i < w ? { tone: "done" } : { tone: "out", dash: true }))));
    const sees = from.some((i) => i < w);
    shot(`Now read, and take the newest of **${r}** answer${r > 1 ? "s" : ""}. In the worst case, they come from the far end.`, undefined, scene(next, Object.fromEntries(next.map((_, i) => [i, from.includes(i) ? "look" : undefined])), "Reader", from.map((i) => link(`n${i}`, "c", { tone: "look" }))));
    shot(w + r > 3 ? `W + R = ${w + r}, more than 3. So the two groups **must share at least one copy**, and the reader sees "new".` : `W + R = ${w + r}, not more than 3. The groups can miss each other, and here the reader gets **"old"**.`, undefined, scene(next, Object.fromEntries(next.map((x, i) => [i, from.includes(i) ? (x === "new" ? "done" : "clash") : "out"])), sees ? "Sees new" : "Sees old", from.map((i) => link(`n${i}`, "c", { tone: i < w ? "done" : "clash" }))));
    shot(w === 3 ? "Writing to all three makes reads cheap, but one broken copy stops every write." : w === 2 && r === 2 ? "2 and 2 is the usual choice. Any one copy can fail and both reading and writing go on." : w + r <= 3 ? "Fast, and always there, but reads can be old. Good for likes and views, bad for stock and money." : "Reading from all three means one broken copy stops every read.", undefined, scene(next, {}, "Client", []));
    return frames;
  },
};

export const raft: Viz = {
  title: "Five servers choose a leader",
  code: "",
  run() {
    const { frames, shot } = film();
    const pos = [[170, 34], [292, 100], [246, 206], [94, 206], [48, 100]];
    const scene = (names: string[], t: any, links: any[] = [], notes: string[] = [], at: any[] = []) => [system(248, pos.map(([x, y], i) => part(`s${i}`, x, y, names[i], "server", { tone: t[i], note: notes[i] ?? "" })), links, at)];
    const all = (i: number, more: any) => [0, 1, 2, 3, 4].filter((k) => k !== i).map((k) => link(`s${i}`, `s${k}`, more));
    const F = "Follower";
    shot("Five servers keep the same data. One is the **leader**. It sends a heartbeat to the others all the time: I'm still here.", undefined, scene(["Leader", F, F, F, F], { 0: "done" }, all(0, {}), Array(5).fill("term 1")));
    shot("The leader dies. Each follower waits a **random** time before it does something. Random, so that they don't all jump at once.", undefined, scene(["Down", F, F, F, F], { 0: "clash" }, [], ["", "wait 180 ms", "wait 290 ms", "wait 240 ms", "wait 210 ms"]));
    shot("Server 2 wakes first. It raises the **term** to 2, votes for itself and asks the others for their vote.", undefined, scene(["Down", "Candidate", F, F, F], { 0: "clash", 1: "look" }, all(1, { tone: "look" }).filter((l) => l.b !== "s0"), ["", "term 2", "term 1", "term 1", "term 1"]));
    shot("Each server votes **once per term**, and only for someone whose log is at least as complete as its own. Three votes of five are a majority. Two leaders in one term are impossible.", undefined, scene(["Down", "Leader", F, F, F], { 0: "clash", 1: "done", 2: "range", 3: "range", 4: "range" }, [2, 3, 4].map((i) => link(`s${i}`, "s1", { tone: "range", text: "vote" })), ["", "term 2", "", "", ""]));
    shot("A client writes x = 5. The leader adds it to its log and sends it to everyone.", undefined, scene(["Down", "Leader", F, F, F], { 0: "clash", 1: "look" }, [2, 3, 4].map((i) => link("s1", `s${i}`, { tone: "look" })), ["", "x=5", "", "", ""]));
    shot("Two followers confirm. With the leader, that's **three of five**, so the write is **committed** and the client hears \"done\". Slow servers don't hold it up.", undefined, scene(["Down", "Leader", F, F, F], { 0: "clash", 1: "done", 2: "done", 3: "done", 4: "extra" }, [link("s2", "s1", { tone: "done" }), link("s3", "s1", { tone: "done" })], ["", "x=5", "x=5", "x=5", "not yet"]));
    shot("The old leader comes back and still thinks it's in charge. Its messages say term 1. The others answer: we're in term 2. It steps down and copies what it missed.", undefined, scene([F, "Leader", F, F, F], { 0: "look", 1: "done", 2: "done", 3: "done", 4: "done" }, [link("s1", "s0", { tone: "look", text: "term 2" })], ["x=5", "x=5", "x=5", "x=5", "x=5"]));
    return frames;
  },
};

export const fence: Viz = {
  title: "A lock is not enough",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (t: any, links: any[], notes: any = {}, at: any[] = []) => [system(214, [part("l", 170, 36, "Lock service", "lock", { w: 96, tone: t.l, note: notes.l }), part("a", 60, 128, "Worker A", "fn", { tone: t.a, note: notes.a }), part("b", 280, 128, "Worker B", "fn", { tone: t.b, note: notes.b }), part("s", 170, 182, "Storage", "bucket", { tone: t.s, note: notes.s })], links, at)];
    shot("Only one worker may change the file. Worker A gets the lock for 30 seconds, and a number with it: **33**.", undefined, scene({ l: "done", a: "done" }, [link("l", "a", { tone: "done", text: "33" })], { a: "holds 33" }));
    shot("Worker A freezes. A long garbage collection, a sleeping laptop, a busy machine. It doesn't notice that time is passing.", undefined, scene({ a: "clash" }, [], { a: "frozen" }));
    shot("30 seconds pass. The lock runs out, as it should, or a crashed worker would block everyone for ever. Worker B gets it, with number **34**.", undefined, scene({ l: "done", a: "clash", b: "done" }, [link("l", "b", { tone: "done", text: "34" })], { a: "frozen", b: "holds 34" }));
    shot("B writes to storage, and shows its number. Storage remembers: the highest number so far is 34.", undefined, scene({ a: "clash", b: "done", s: "done" }, [link("b", "s", { tone: "done", text: "34" })], { a: "frozen", b: "holds 34", s: "last: 34" }));
    shot("A wakes up. By its own watch no time has passed, so it **still believes** it has the lock, and writes.", undefined, scene({ a: "look", s: "look" }, [link("a", "s", { tone: "look", text: "33" })], { a: "holds 33?", b: "done", s: "last: 34" }));
    shot("Storage sees 33 after 34 and **refuses**. The number is a **fencing token**. Without it, A would have overwritten B's work, and no lock service could have stopped it.", undefined, scene({ a: "clash", s: "done", b: "done" }, [link("s", "a", { tone: "clash", text: "too old" })], { a: "refused", b: "safe", s: "last: 34" }));
    return frames;
  },
};

export const vector: Viz = {
  title: "Did one change know about the other?",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (rows: string[][], t: any = {}, note?: any) => [grid(rows, { label: "each copy counts the changes it has seen: [phone, laptop]", side: ["phone", "laptop"], tones: t }), ...(note ? [chips(note.items, { label: note.label, tones: note.t })] : [])];
    shot("A shopping basket lives on a phone and on a laptop. Each keeps a small list of counters, one for each device.", undefined, scene([["[0, 0]", "empty"], ["[0, 0]", "empty"]]));
    shot("On the phone, add milk. The phone raises **its own** counter.", undefined, scene([["[1, 0]", "milk"], ["[0, 0]", "empty"]], { "0,0": "look", "0,1": "look" }));
    shot("The two sync. The laptop sees [1, 0]. Every counter is at least as big as its own, so this version is simply newer. Take it.", undefined, scene([["[1, 0]", "milk"], ["[1, 0]", "milk"]], { "1,0": "done", "1,1": "done" }));
    shot("Now both are offline. The phone adds eggs. The laptop adds bread.", undefined, scene([["[2, 0]", "milk, eggs"], ["[1, 1]", "milk, bread"]], { "0,0": "look", "0,1": "look", "1,0": "look", "1,1": "look" }));
    shot("They meet again and compare: [2, 0] and [1, 1]. The phone is ahead in one place, the laptop in the other. **Neither knew about the other's change.** That is a real conflict, and we can prove it.", undefined, scene([["[2, 0]", "milk, eggs"], ["[1, 1]", "milk, bread"]], { "0,0": "clash", "1,0": "clash" }));
    shot("With clocks you'd keep the \"later\" one and lose the other without a word. Here the app gets both and can join them. The result is newer than each: **[2, 1]**, then add one for the merge.", undefined, scene([["[3, 1]", "milk, eggs, bread"], ["[3, 1]", "milk, eggs, bread"]], { "0,0": "done", "0,1": "done", "1,0": "done", "1,1": "done" }));
    return frames;
  },
};

export const ring: Viz = {
  title: "Adding a server without moving everything",
  code: "",
  inputs: [{ name: "method", kind: "pick", value: "modulo", options: ["modulo", "ring", "ring, many points"] }],
  run(how: string) {
    const { frames, shot } = film();
    const keys = Array.from({ length: 24 }, (_, i) => i), names = ["A", "B", "C", "D"];
    const h = (s: number) => { let x = Math.imul(s + 1, 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) % 360; };
    const pts = (n: number) => names.slice(0, n).flatMap((s, i) => (how === "ring" ? [[[20, 130, 215, 300][i], s]] : Array.from({ length: 12 }, (_, k) => [h(i * 100 + k * 7 + 5), s]))) as [number, string][];
    const own = (k: number, n: number) => { if (how === "modulo") return names[k % n]; const a = h(k * 31 + 11), p = pts(n).sort((x, y) => x[0] - y[0]); return (p.find(([d]) => d >= a) ?? p[0])[1]; };
    const tone: Record<string, Tone> = { A: "range", B: "done", C: "extra", D: "look" };
    const before = keys.map((k) => own(k, 3)), after = keys.map((k) => own(k, 4)), moved = keys.filter((k) => before[k] !== after[k]);
    const show = (o: string[], hi?: number[]) => grid([0, 1, 2].map((r) => o.slice(r * 8, r * 8 + 8)), { label: "24 keys, and the server each one lives on", tones: Object.fromEntries(keys.map((k) => [`${Math.floor(k / 8)},${k % 8}`, hi ? (hi.includes(k) ? "clash" : "out") : tone[o[k]]])) });
    const load = (o: string[], n: number) => row(names.slice(0, n).map((s) => o.filter((x) => x === s).length), { label: "keys on each server", bars: true, index: names.slice(0, n), tones: Object.fromEntries(names.slice(0, n).map((s, i) => [i, tone[s]])) });
    shot(how === "modulo" ? "Three cache servers. The simple rule: server = key number % 3. Every server gets the same share." : how === "ring" ? "Put servers on a circle, by hashing their name. Put each key on the same circle. A key belongs to the **next server clockwise**." : "The same circle, but each server stands on it in **12 places** instead of one, called virtual nodes.", undefined, [show(before), load(before, 3)]);
    shot("Traffic grows, so we add server D.", undefined, [show(after), load(after, 4)]);
    shot(`**${moved.length} of 24 keys** now live somewhere else.${how === "modulo" ? " Almost all of them, because % 4 gives a different answer from % 3. For a cache, that means nearly every request misses at the same moment and hits the database." : " Only the ones that D took over. All the others stay where they were."}`, undefined, [show(after, moved), load(after, 4)], { moved: moved.length });
    shot(how === "modulo" ? "The best possible result is 6: just D's fair share. Try the ring." : how === "ring" ? "Few keys moved, but look at the loads. With one point for each server, luck decides who gets a big piece of the circle, and D helped only one neighbour." : "Few keys moved, and the load is spread more evenly, because D takes a little from everyone. Real systems use 100 or more points for each server.", undefined, [show(after), load(after, 4)], { moved: moved.length });
    return frames;
  },
};

export const erasure: Viz = {
  title: "Losing two disks and nothing else",
  code: "",
  run() {
    const { frames, shot } = film();
    const names = ["D1", "D2", "D3", "D4", "P1", "P2"];
    const scene = (t: any, extra: any[] = []) => [row(names, { label: "six pieces, on six disks in different racks", tones: t }), ...extra];
    shot("A 4 MB file. Keeping three copies is simple and safe, but it takes **12 MB**.", undefined, [row(["4 MB", "4 MB", "4 MB"], { label: "three copies", tones: { 0: "range", 1: "range", 2: "range" } })]);
    shot("Instead, cut it into 4 data pieces of 1 MB each.", undefined, scene({ 0: "range", 1: "range", 2: "range", 3: "range", 4: "out", 5: "out" }));
    shot("Calculate 2 **parity** pieces from them. The maths is Reed–Solomon: any 4 of the 6 pieces are enough to work out the rest. Total: **6 MB** instead of 12.", undefined, scene({ 0: "range", 1: "range", 2: "range", 3: "range", 4: "extra", 5: "extra" }));
    shot("Two disks die. Any two.", undefined, scene({ 0: "range", 1: "clash", 2: "range", 3: "range", 4: "clash", 5: "extra" }));
    shot("Read the 4 that are left and calculate the missing ones. This is slower than copying: to rebuild 1 MB you read 4 MB.", undefined, scene({ 0: "look", 1: "done", 2: "look", 3: "look", 4: "done", 5: "look" }));
    shot("So systems often do both. New, busy files get full copies, which are fast to read. Old, quiet files are changed to erasure coding, which is cheap to keep.", undefined, scene({ 0: "done", 1: "done", 2: "done", 3: "done", 4: "done", 5: "done" }));
    return frames;
  },
};
