import { film, type Tone, type Tones, type Viz } from "../types.ts";
import { chips, grid, row as cells, tint } from "../help.ts";
import { area, link, part, sent, system } from "../clouds.ts";

/** Running database servers: commits, replicas, backups, access. For the Databases course. */
/** Most rows here aren't arrays, so the places have no numbers. */
const row = (values: Parameters<typeof cells>[0], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const wholeRow = (r: number, n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));

/** The same story in the words of each product. */
const commit = (name: string, w: { worker: string; hello: string; cache: string; log: string; logNote: string; files: string; later: string; second?: [string, string] }): Viz => ({
  title: `What a commit touches in ${name}`,
  code: "",
  run() {
    const { frames, shot } = film(), two = w.second;
    const s = (t: Record<string, Tone>, l: [string, string, Tone?, string?][], at?: [string, Tone]) => [system(270, [part("c", 60, 38, "App", "user", { tone: t.c }), part("w", 200, 38, w.worker, "fn", { tone: t.w, w: 116 }), part("m", 200, 128, w.cache, "cache", { tone: t.m, w: 116 }), part("l", 60, 218, w.log, "queue", { tone: t.l, w: 100 }), part("f", 280, 218, w.files, "db", { tone: t.f, w: 96 }), ...(two ? [part("b", 170, 218, two[0], "queue", { tone: t.b, w: 88 })] : [])], l.map(([a, b, tone, text]) => link(a, b, { tone, text })), at ? [sent(1, at[0], at[1])] : [])];
    shot(w.hello, undefined, s({ w: "look" }, [["c", "w"]], ["w", "look"]));
    shot(`\`UPDATE\`. The page is changed **in memory** only. That takes microseconds.`, undefined, s({ w: "range", m: "look" }, [["c", "w"], ["w", "m", "look"]], ["m", "look"]));
    shot(`\`COMMIT\`. Now a note about the change is written to the **log on disk**, and we wait for it. ${w.logNote}`, undefined, s({ m: "range", l: "look" }, [["c", "w"], ["w", "l", "look"]], ["l", "look"]));
    if (two) shot(two[1], undefined, s({ m: "range", l: "done", b: "look" }, [["c", "w"], ["w", "l", "done"], ["w", "b", "look"]], ["b", "look"]));
    shot("Only now does the app hear \"done\". The table on disk is still **old**, and that's fine: the log has everything needed to repeat the change.", undefined, s({ c: "done", m: "range", l: "done", ...(two ? { b: "done" as Tone } : {}), f: "extra" }, [["w", "c", "done", "done"]], ["c", "done"]));
    shot(`${w.later} writes the page to the file later, together with many others. If the power fails before that, the log is replayed at the next start.`, undefined, s({ m: "range", l: "done", f: "done" }, [["m", "f", "done", "later"]], ["f", "done"]));
    return frames;
  },
});
export const commitPg = commit("PostgreSQL", { worker: "Backend", hello: "Each connection has a process of its own, a **backend**. It carries out everything you send.", cache: "Shared buffers", log: "WAL", logNote: "It's called WAL, write-ahead log.", files: "Table files", later: "The checkpointer" });
export const commitMy = commit("MySQL", { worker: "Thread", hello: "Each connection has a **thread** in one big process. The upper half understands SQL, InnoDB below keeps the pages.", cache: "Buffer pool", log: "Redo log", logNote: "This one belongs to InnoDB.", files: ".ibd files", later: "A cleaner thread", second: ["Binary log", "And a **second** log: the binary log of the upper half, for replicas and recovery. Both must agree, so InnoDB first says \"prepared\", then the binary log is written, then it's final."] });
export const commitOra = commit("Oracle", { worker: "Server process", hello: "The listener has handed the connection to a **server process**. It works in the shared memory, the SGA.", cache: "Buffer cache", log: "Redo log", logNote: "The process `LGWR` does it, for several sessions at once.", files: "Data files", later: "`DBWn`" });
export const commitMs = commit("SQL Server", { worker: "Worker", hello: "One process with many **workers**, which SQL Server schedules itself. One of them takes your request.", cache: "Buffer pool", log: "Log (.ldf)", logNote: "Each database has its own transaction log.", files: "Data (.mdf)", later: "A checkpoint" });

export const commitNeo = commit("Neo4j", { worker: "Transaction", hello: "Your program speaks **Bolt** with the server. A transaction is opened, and Cypher is turned into a plan.", cache: "Page cache", log: "Transaction log", logNote: "In a cluster, a majority of the servers must have it too.", files: "Store files", later: "A checkpoint" });

export const door: Viz = {
  title: "Who may come in? pg_hba.conf",
  code: "",
  inputs: [{ name: "someone connects as", kind: "pick", value: "shop from 10.0.3.7", options: ["shop from 10.0.3.7", "you, on the server itself", "a stranger from 85.1.2.3"] }],
  run(who: string) {
    const { frames, shot } = film(), rules = [["local", "everyone", "system user"], ["hostssl", "shop, our net", "password"], ["host", "anyone", "reject"]];
    const hit = who.startsWith("shop") ? 1 : who.startsWith("you") ? 0 : 2;
    const s = (t: Tones, r: string, x?: Tone) => [grid(rules, { top: ["type", "who, from where", "method"], label: "pg_hba.conf", tones: t }), chips([[who, r]], { tones: { 0: x } })];
    shot(`A connection arrives: **${who}**. PostgreSQL reads its list from the top.`, undefined, s({}, "?", "look"));
    for (let i = 0; i <= hit; i++) {
      const why = i === 0 ? "This line is for connections on the same machine." : i === 1 ? "This one is for the user `shop` from our own network, encrypted." : "This one is for everybody else.";
      shot(`${why} ${i === hit ? "**It fits.** The first line that fits decides, and the rest isn't read." : "Doesn't fit. Next."}`, undefined, s({ ...Object.assign({}, ...Array.from({ length: i }, (_, k) => wholeRow(k, 3, "out"))), ...wholeRow(i, 3, i === hit ? (hit === 2 ? "clash" : "done") : "look") }, i < hit ? "?" : hit === 2 ? "refused" : hit === 1 ? "password, please" : "come in", i < hit ? "look" : hit === 2 ? "clash" : "done"));
    }
    shot("If you put the `reject` line first, nobody gets in, whatever stands below. After a change: `SELECT pg_reload_conf()`.", undefined, s({}, "", undefined).slice(0, 1));
    return frames;
  },
};

export const account: Viz = {
  title: "A user is a name and a place",
  code: "",
  inputs: [{ name: "connecting from", kind: "pick", value: "10.0.3.7", options: ["10.0.3.7", "localhost", "85.1.2.3"] }],
  run(from: string) {
    const { frames, shot } = film(), u = [["shop", "localhost", "everything"], ["shop", "10.0.%", "read and write"]], hit = from === "localhost" ? 0 : from.startsWith("10.") ? 1 : -1;
    const s = (t: Tones, r: string, x?: Tone) => [grid(u, { top: ["name", "from", "may"], label: "accounts in MySQL", tones: t }), chips([[`shop from ${from}`, r]], { tones: { 0: x } })];
    shot("Two accounts with the same name. For MySQL they're **two different users**, with their own passwords and rights.", undefined, s({ "0,1": "look", "1,1": "look" }, "–"));
    shot(`Someone logs in as \`shop\` from **${from}**. MySQL looks for the entry whose place fits.`, undefined, s({}, "?", "look"));
    shot(hit < 0 ? "No entry fits this address. **Access denied**, although name and password may be right." : `The entry \`'shop'@'${u[hit][1]}'\` fits. This password counts, and these rights: ${u[hit][2]}.`, undefined, s(hit < 0 ? { ...wholeRow(0, 3, "out"), ...wholeRow(1, 3, "out") } : wholeRow(hit, 3, "done"), hit < 0 ? "denied" : "logged in", hit < 0 ? "clash" : "done"));
    shot("When a login fails and you're sure of the password, look at the **place** first: `SELECT user, host FROM mysql.user`.", undefined, s({ "0,1": "look", "1,1": "look" }, hit < 0 ? "denied" : "logged in", hit < 0 ? "clash" : "done"));
    return frames;
  },
};

export const vacuum: Viz = {
  title: "Dead rows, and who takes them away",
  code: "",
  inputs: [{ name: "a forgotten transaction", kind: "pick", value: "none", options: ["none", "open since this morning"] }],
  run(x: string) {
    const { frames, shot } = film(), old = x !== "none";
    const s = (v: any[], t: Tones, note: string, y?: Tone) => [row(v, { label: "places in the pages of the table", tones: t }), chips([["old transaction", old ? "open" : "none"], ["VACUUM", note]], { tones: { 0: old ? "clash" : undefined, 1: y } })];
    const live: Tones = { 0: "done", 1: "done" };
    shot("A table with two rows, A and B.", undefined, s(["A 1", "B 1", "", "", "", ""], live, "–"));
    shot("A is updated. PostgreSQL writes a **new version** and leaves the old one where it is.", undefined, s(["A 1", "B 1", "A 2", "", "", ""], { 0: "out", 1: "done", 2: "look" }, "–"));
    shot("Two more updates. Three dead versions, two live rows. The table grows, though the number of rows is the same.", undefined, s(["A 1", "B 1", "A 2", "A 3", "B 2", ""], { 0: "out", 1: "out", 2: "out", 3: "done", 4: "done" }, "–"));
    if (old) {
      shot("`VACUUM` comes to clean. But a transaction has been open since this morning, and **might** still need the old versions. They must stay.", undefined, s(["A 1", "B 1", "A 2", "A 3", "B 2", ""], { 0: "clash", 1: "clash", 2: "clash", 3: "done", 4: "done" }, "can't remove any", "clash"));
      shot("The table grows and grows, in the **whole database**, because of one forgotten window. Look for `idle in transaction`.", undefined, s(["A 1", "B 1", "A 2", "A 3", "B 2", "A 4"], { 0: "clash", 1: "clash", 2: "clash", 3: "clash", 4: "done", 5: "done" }, "can't remove any", "clash"));
    } else {
      shot("`VACUUM` comes by. Nobody can see the dead versions any more, so it marks their places as **free**.", undefined, s(["", "", "", "A 3", "B 2", ""], { 3: "done", 4: "done" }, "freed 3 places", "look"));
      shot("The next versions fill the holes. The file doesn't shrink, and it doesn't grow either. To give space back to the disk, there's `REPACK`.", undefined, s(["A 4", "B 3", "", "", "", ""], { 0: "done", 1: "done" }, "done", "done"));
    }
    return frames;
  },
};

export const clients: Viz = {
  title: "More connections, less work done",
  code: "",
  run() {
    const { frames, shot } = film(), n = ["1", "4", "16", "64"], tps = [2240, 6120, 6050, 4810], ms = ["0.4 ms", "0.7 ms", "2.6 ms", "13.3 ms"];
    const s = (k: number, t: Tones = {}) => [row(tps.map((v, i) => (i < k ? v : "")), { label: "transactions a second, by number of clients", bars: true, index: n, tones: t }), chips(n.map((c, i) => [`${c} clients`, i < k ? ms[i] : "–"] as [string, string]), { label: "how long each one waits" })];
    shot("I measured PostgreSQL 19 on a machine with **two** processor cores. How much does it get done with 1, 4, 16 and 64 clients at once?", undefined, s(0));
    shot("One client: 2,240 transactions a second. Most of the time it waits for the disk.", undefined, s(1, { 0: "look" }));
    shot("Four clients: nearly three times as many. They share the writes to the log.", undefined, s(2, { 1: "done" }));
    shot("Sixteen: not one more. The two cores are busy, and the others stand in line.", undefined, s(3, { 1: "done", 2: "look" }));
    shot("Sixty-four: **less** gets done, and everyone waits 20 times as long. So keep the pool small, and let requests queue in front of it.", undefined, s(4, { 1: "done", 3: "clash" }));
    return frames;
  },
};

export const borrow: Viz = {
  title: "Borrowing a connection",
  code: "",
  inputs: [{ name: "connections", kind: "pick", value: "a new one each time", options: ["a new one each time", "a pool of 2"] }],
  run(how: string) {
    const { frames, shot } = film(), pool = how.startsWith("a pool");
    const s = (r: [string, string][], p: string[], t: Tones, x: Tones = {}, v = 0) => [[chips(r, { label: "requests to your app", tones: x }), row(p, { label: pool ? "the pool, opened once at the start" : "connections to the database", tones: t })], { "connections opened": v }] as const;
    const say = (a: string, [sc, v]: any) => shot(a, undefined, sc, v);
    const three = (a: string, b: string, c: string): [string, string][] => [["request 1", a], ["request 2", b], ["request 3", c]];
    if (pool) {
      say("Two connections are opened when the app starts, and **stay open**.", s(three("–", "–", "–"), ["free", "free"], {}, {}, 2));
      say("Requests 1 and 2 borrow one each. That costs nothing.", s(three("working", "working", "–"), ["req. 1", "req. 2"], { 0: "look", 1: "look" }, { 0: "look", 1: "look" }, 2));
      say("Request 3 finds none free and waits a moment. That's better than overloading the database.", s(three("working", "working", "waits"), ["req. 1", "req. 2"], { 0: "look", 1: "look" }, { 0: "look", 1: "look", 2: "range" }, 2));
      say("Request 1 gives its connection **back**, and request 3 gets it. Three requests, and nothing had to be opened.", s(three("done", "working", "working"), ["req. 3", "req. 2"], { 0: "done", 1: "look" }, { 0: "done", 1: "look", 2: "look" }, 2));
      say("In my test: 61,800 reads a second. A request that forgets to give back empties the pool, so use the form that always does: `with`, `try … finally`.", s(three("done", "done", "done"), ["free", "free"], { 0: "done", 1: "done" }, {}, 2));
    } else {
      say("Each request opens its own connection: network, encryption, password, a new process on the server.", s(three("connecting", "–", "–"), ["new…"], { 0: "clash" }, { 0: "clash" }, 1));
      say("Then the query, which takes a tenth of a millisecond.", s(three("working", "–", "–"), ["req. 1"], { 0: "look" }, { 0: "look" }, 1));
      say("Then it's closed, and the next request begins **from the start**.", s(three("done", "connecting", "–"), ["new…"], { 0: "clash" }, { 0: "done", 1: "clash" }, 2));
      say("In my test: 820 reads a second. With open connections it was **75 times** as many. Now try the pool.", s(three("done", "done", "connecting"), ["new…"], { 0: "clash" }, { 0: "done", 1: "done", 2: "clash" }, 3));
    }
    return frames;
  },
};

export const replica: Viz = {
  title: "The primary dies. What's lost?",
  code: "",
  inputs: [{ name: "replication", kind: "pick", value: "asynchronous", options: ["asynchronous", "synchronous"] }],
  run(kind: string) {
    const { frames, shot } = film(), sync = kind === "synchronous";
    const s = (p: string, r: string, t: Record<string, Tone>, l: any[], at?: any, h = "Primary") => [system(220, [part("a", 60, 110, "App", "user", { tone: t.a }), part("p", 250, 50, h, "db", { tone: t.p, note: p }), part("r", 250, 160, h === "Primary" ? "Replica" : "New primary", "db", { tone: t.r, note: r, w: 92 })], l, at ? [at] : [])];
    shot(`Orders 1 and 2 are on both servers. The primary sends its log to the replica, **${kind}**.`, undefined, s("orders 1, 2", "orders 1, 2", {}, [link("a", "p"), link("p", "r", { text: "log" })]));
    shot("Order 3 arrives, and the primary writes it down.", undefined, s("orders 1, 2, 3", "orders 1, 2", { p: "look" }, [link("a", "p", { tone: "look" }), link("p", "r")], sent(3, "p", "look")));
    if (sync) {
      shot("It doesn't say \"done\" yet. First the log goes to the replica, and that one confirms.", undefined, s("orders 1, 2, 3", "orders 1, 2, 3", { r: "look" }, [link("a", "p"), link("p", "r", { tone: "look", text: "confirm" })], sent(3, "r", "look")));
      shot("**Now** the app hears \"done\". Each commit takes one trip over the network longer.", undefined, s("orders 1, 2, 3", "orders 1, 2, 3", { a: "done" }, [link("p", "a", { tone: "done", text: "done" }), link("p", "r")], sent(3, "a", "done")));
      shot("The primary burns.", undefined, s("gone", "orders 1, 2, 3", { p: "clash" }, [link("a", "p", { tone: "clash", dash: true })]));
      shot("The replica takes over. Everything that was confirmed is there. **Nothing is lost.** But have two replicas: if the only one fails, nobody can write.", undefined, s("gone", "orders 1, 2, 3", { p: "out", r: "done" }, [link("a", "r", { tone: "done" })], undefined, "Dead"));
    } else {
      shot("The app hears \"done\" at once. The log for order 3 is **still on its way**.", undefined, s("orders 1, 2, 3", "orders 1, 2", { a: "done" }, [link("p", "a", { tone: "done", text: "done" }), link("p", "r", { dash: true })], sent(3, "a", "done")));
      shot("In this very moment the primary burns.", undefined, s("gone", "orders 1, 2", { p: "clash" }, [link("a", "p", { tone: "clash", dash: true })]));
      shot("The replica takes over. It has never heard of order 3. **The customer has a confirmation, and we have no order.** It's a matter of milliseconds, and it's rare. Decide whether you can live with it.", undefined, s("gone", "no order 3", { p: "out", r: "clash" }, [link("a", "r", { tone: "range" })], undefined, "Dead"));
    }
    return frames;
  },
};

export const slot: Viz = {
  title: "The replica nobody switched off properly",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (log: number, data: number, t: Tones, r: string, x?: Tone) => [row([data, log, Math.max(0, 100 - log - data)], { label: "disk of the primary, in percent", bars: true, index: ["tables", "log", "free"], tones: t }), chips([["replica", r]], { tones: { 0: x } })];
    shot("The primary keeps its log until the replica has read it. That promise is called a **replication slot**.", undefined, s(5, 40, { 0: "range", 1: "range" }, "reads along", "done"));
    shot("The replica is shut down for good. Nobody thinks of the slot.", undefined, s(5, 40, { 0: "range", 1: "range" }, "gone", "clash"));
    shot("The primary keeps its promise and **collects**. For days.", undefined, s(30, 40, { 0: "range", 1: "look" }, "gone", "clash"));
    shot("A week later the disk is full. The primary **stops**. The shop is down because of a server that no longer exists.", undefined, s(60, 40, { 0: "range", 1: "clash" }, "gone", "clash"));
    shot("Set `max_slot_wal_keep_size`, and put an alarm on slots that aren't active. And drop the slot together with the replica. Never delete the log files by hand.", undefined, s(5, 40, { 0: "range", 1: "done" }, "slot dropped", "done"));
    return frames;
  },
};

export const rowRules: Viz = {
  title: "The WHERE that nobody can forget",
  code: "",
  inputs: [{ name: "logged in as", kind: "pick", value: "company 7", options: ["company 7", "company 8", "nobody set it"] }],
  run(who: string) {
    const { frames, shot } = film(), v = [[1, 7, "ours"], [2, 7, "ours too"], [3, 8, "theirs"]], id = Number(who.split(" ")[1]) || 0;
    const s = (t: Tones, q: string) => [chips([["query", q]], {}), grid(v, { label: "notes of all customers", top: ["id", "company", "text"], tones: t })];
    shot("One table for all customers. A programmer writes `SELECT * FROM notes` and **forgets the WHERE**.", undefined, s({}, "SELECT * FROM notes"));
    shot("Without protection, everyone sees everything. In the test with one customer, nobody notices.", undefined, s({ ...wholeRow(0, 3, "clash"), ...wholeRow(1, 3, "clash"), ...wholeRow(2, 3, "clash") }, "SELECT * FROM notes"));
    shot("With **row-level security**, the table has a rule: only rows whose company is the one that was set for this transaction.", undefined, s({ "0,1": "look", "1,1": "look", "2,1": "look" }, `app.tenant = ${id || "empty"}`));
    shot(id ? `The same query, for ${who}. The database adds the condition itself.` : "Nobody has set a company. Then the rule fits no row, and **nothing** is visible. It fails on the safe side.", undefined, s(Object.assign({}, ...v.map((r, i) => wholeRow(i, 3, r[1] === id ? "done" : "out"))), "SELECT * FROM notes"));
    return frames;
  },
};

export const rights: Viz = {
  title: "One role for each job",
  code: "",
  run() {
    const { frames, shot } = film(), top = ["", "read", "write", "drop table"], y = "yes", n = "–";
    const s = (r: any[], t: Tones = {}) => [grid(r, { top, label: "who may do what", tones: t })];
    shot("Often there's one account, and it may do everything. The app uses it, the reports use it, Divya uses it.", undefined, s([["admin", y, y, y]], { "0,3": "clash" }));
    shot("One hole in the app, and a stranger can do everything too, **including** dropping tables.", undefined, s([["admin", y, y, y]], wholeRow(0, 4, "clash")));
    shot("So divide. An **owner**, used only by migrations.", undefined, s([["owner", y, y, y]], wholeRow(0, 4, "range")));
    shot("The **app** reads and writes rows. It owns nothing, so it can't drop anything.", undefined, s([["owner", y, y, y], ["app", y, y, n]], { ...wholeRow(1, 4, "look"), "1,3": "done" }));
    shot("**Reports** and people only read, and not every column.", undefined, s([["owner", y, y, y], ["app", y, y, n], ["reports", "in part", n, n]], { ...wholeRow(2, 4, "look"), "2,2": "done", "2,3": "done" }));
    shot("If the app is broken into now, the damage has a limit. Half an hour of work, and the best protection for its price.", undefined, s([["owner", y, y, y], ["app", y, y, n], ["reports", "in part", n, n]], { "1,3": "done", "2,2": "done", "2,3": "done" }));
    return frames;
  },
};

export const pitr: Viz = {
  title: "Back to one second before",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (at: number | undefined, items: any[], rows: string, t?: Tone) => [{ type: "spans" as const, label: "Sunday to Friday", max: 12, at, items }, chips([["orders in the table", rows]], { tones: { 0: t } })];
    const base = { from: 0, to: 2.6, text: "backup", tone: "range" as Tone }, log = (to: number, tone: Tone = "extra") => ({ from: 2.6, to, text: "log, always copied", tone });
    shot("Sunday night: a full backup of all files.", undefined, s(undefined, [base], "1,000"));
    shot("From then on, every piece of the log is copied away as soon as it's full. It contains **each change**.", undefined, s(undefined, [base, log(11)], "1,850"));
    shot("Friday, 16:42. Somebody runs `DELETE FROM orders`, without a WHERE.", undefined, s(10, [base, log(11)], "0", "clash"));
    shot("The replica doesn't help. It has deleted them as well, a millisecond later.", undefined, s(10, [base, log(11)], "0", "clash"));
    shot("On **another** server: put back Sunday's backup.", undefined, s(1, [{ ...base, tone: "look" as Tone }, log(11, "out")], "1,000", "look"));
    shot("Then replay the log, change by change, and **stop** at 16:41:59.", undefined, s(9.8, [{ ...base, tone: "done" as Tone }, log(9.8, "look")], "1,850", "look"));
    shot("All orders are back. I did this on a real server: 103 rows deleted, 103 restored. Without the log, everything since Sunday would be gone.", undefined, s(9.8, [{ ...base, tone: "done" as Tone }, log(9.8, "done")], "1,850", "done"));
    return frames;
  },
};

export const skipOne: Viz = {
  title: "Replay everything except the mistake",
  code: "",
  run() {
    const { frames, shot } = film(), tx = ["5 add", "6 add", "7 DEL", "8 add", "9 add"];
    const s = (t: Tones, n: string, x?: Tone) => [row(tx, { label: "binary log of MySQL, each transaction with its number", tones: t }), chips([["restored server", n]], { tones: { 0: x } })];
    shot("The dump from last night contains everything up to transaction 4. Since then, the binary log has written down each one.", undefined, s({}, "–"));
    shot("Number 7 is the accident. After it, customers went on ordering: 8 and 9 are **good**.", undefined, s({ 2: "clash", 3: "range", 4: "range" }, "–"));
    shot("On another server, restore the dump.", undefined, s({ 2: "clash" }, "up to 4", "look"));
    shot("Replay 5 and 6.", undefined, s({ 0: "done", 1: "done", 2: "clash" }, "up to 6", "look"));
    shot("**Leave out 7**: `mysqlbinlog --exclude-gtids=…:7`. Then 8 and 9.", undefined, s({ 0: "done", 1: "done", 2: "out", 3: "done", 4: "done" }, "all but 7", "done"));
    shot("That only works if the later ones don't depend on the bad one. If in doubt, stop before it and copy the rest by hand.", undefined, s({ 2: "out", 3: "look", 4: "look" }, "all but 7", "done"));
    return frames;
  },
};

export const alterQueue: Viz = {
  title: "A tiny change that stops the site",
  code: "",
  inputs: [{ name: "lock_timeout", kind: "pick", value: "not set", options: ["not set", "2 seconds"] }],
  run(t: string) {
    const { frames, shot } = film(), safe = t !== "not set";
    const s = (q: string[], x: Tones, h: string) => [chips([["has the table", h]], { tones: { 0: "range" } }), row(q, { label: "waiting for the table orders, first in line on the left", tones: x })];
    shot("A report has been reading the table `orders` for ten minutes. That disturbs nobody.", undefined, s([""], {}, "report, reading"));
    shot("You run `ALTER TABLE orders ADD COLUMN note text`. It would take a millisecond. But it needs the table **for itself**, so it waits for the report.", undefined, s(["ALTER"], { 0: "look" }, "report, reading"));
    if (safe) {
      shot("Visitors come, and queue behind it.", undefined, s(["ALTER", "read", "read"], { 0: "look", 1: "clash", 2: "clash" }, "report, reading"));
      shot("After two seconds, the `ALTER` **gives up**. The visitors go through at once.", undefined, s(["", "", ""], {}, "report, and all visitors"));
      shot("Try again in a minute, until there's a gap. Put `SET lock_timeout = '2s'` into every migration.", undefined, s(["ALTER"], { 0: "done" }, "nobody"));
    } else {
      shot("A visitor wants to read. The report wouldn't mind. But the `ALTER` is **in front of him** in the line.", undefined, s(["ALTER", "read"], { 0: "look", 1: "clash" }, "report, reading"));
      shot("More and more come. Everybody waits for a change that's waiting for a report. **The site is down.**", undefined, s(["ALTER", "read", "read", "write", "read", "read"], { 0: "look", ...tint({}, [1, 2, 3, 4, 5], "clash") }, "report, reading"));
      shot("It ends when the report ends, or when you cancel the `ALTER`. Now try it with a limit.", undefined, s(["ALTER", "read", "read", "write", "read", "read"], { 0: "look", ...tint({}, [1, 2, 3, 4, 5], "clash") }, "report, reading"));
    }
    return frames;
  },
};

export const alterKinds: Viz = {
  title: "Three ways to change a big table",
  code: "",
  inputs: [{ name: "change", kind: "pick", value: "add a column", options: ["add a column", "add an index", "INT to BIGINT"] }],
  run(c: string) {
    const { frames, shot } = film(), how = c === "add a column" ? 0 : c === "add an index" ? 1 : 2, name = ["INSTANT", "INPLACE", "COPY"][how];
    const s = (a: any[], b: any[] | null, w: string, t: Tones = {}, u: Tones = {}, x?: Tone) => [row(a, { label: "the table, a billion rows", tones: t }), ...(b ? [row(b, { label: how === 1 ? "the new index" : "the new copy", tones: u })] : []), chips([["others may write", w]], { tones: { 0: x } })];
    const p = ["page", "page", "page", "page"];
    shot(`\`ALTER TABLE … \`, to ${c === "INT to BIGINT" ? "make the ids larger" : c}. MySQL has three ways, and here it's **${name}**.`, undefined, s(p, null, "yes"));
    if (how === 0) {
      shot("Only the description of the table changes. No page is touched. Old rows simply count as having the default value.", undefined, s(p, null, "yes", {}, {}, "done"));
      shot("Done in milliseconds, with a billion rows as with ten. Write `ALGORITHM=INSTANT` to be sure: if it isn't possible, you get an error and not a surprise.", undefined, s(p, null, "yes", { 0: "done", 1: "done", 2: "done", 3: "done" }, {}, "done"));
    } else if (how === 1) {
      shot("The index is built next to the table, while everyone goes on working. Changes that come meanwhile are noted, and added at the end.", undefined, s(p, ["a–f", "g–m", "", ""], "yes", { 0: "range", 1: "range", 2: "look" }, { 0: "done", 1: "done" }, "done"));
      shot("It takes a while and costs disk time. A replica then repeats it, and falls behind for as long.", undefined, s(p, ["a–f", "g–m", "n–s", "t–z"], "yes", {}, { 0: "done", 1: "done", 2: "done", 3: "done" }, "done"));
    } else {
      shot("The ids get wider, so **every row** must be written again. MySQL makes a complete copy.", undefined, s(p, ["page", "", "", ""], "no", { 0: "range", 1: "look" }, { 0: "done" }, "clash"));
      shot("Until it's finished, nobody can write. With a billion rows, that's hours. Use `gh-ost`: it builds the copy slowly, keeps it in step, and swaps at the end.", undefined, s(p, ["page", "page", "page", ""], "no", { 0: "range", 1: "range", 2: "range", 3: "look" }, { 0: "done", 1: "done", 2: "done" }, "clash"));
    }
    return frames;
  },
};

export const race: Viz = {
  title: "Two guests, one room, the same second",
  code: "",
  inputs: [{ name: "who guards the rule?", kind: "pick", value: "the app checks first", options: ["the app checks first", "the database"] }],
  run(who: string) {
    const { frames, shot } = film(), app = who.startsWith("the app");
    const s = (b: string[], a: string, r: string, t: Tones = {}, x: Tones = {}) => [chips(b, { label: "bookings of room 42 for 1 August", empty: "none", tones: t }), chips([["Asha", a], ["Ravi", r]], { label: "both click at once", tones: x })];
    shot("Room 42 is free on 1 August. Asha and Ravi click \"book\" in the same second.", undefined, s([], "–", "–"));
    if (app) {
      shot("The app asks the database for each: is it free? Both times the answer is **yes**, and both times it's true.", undefined, s([], "free? yes", "free? yes", {}, { 0: "range", 1: "range" }));
      shot("Asha's booking is written.", undefined, s(["Asha"], "booked", "free? yes", { 0: "done" }, { 0: "done", 1: "range" }));
      shot("And Ravi's too. He has asked already. **Two guests, one bed.** Between asking and writing there was a gap.", undefined, s(["Asha", "Ravi"], "booked", "booked", { 0: "clash", 1: "clash" }, { 0: "clash", 1: "clash" }));
    } else {
      shot("The table has a rule: no two bookings of the same room may **overlap**. Nobody asks first. Both simply insert.", undefined, s([], "insert", "insert", {}, { 0: "look", 1: "look" }));
      shot("Asha's insert is a moment earlier. Ravi's meets the rule, waits until hers is committed, and fails.", undefined, s(["Asha"], "booked", "error", { 0: "done" }, { 0: "done", 1: "clash" }));
      shot("The app turns that into \"someone was faster, here are similar rooms\". With twenty guests at once, my test gave: **1 booked, 19 taken**.", undefined, s(["Asha"], "booked", "sees other rooms", { 0: "done" }, { 0: "done", 1: "done" }));
    }
    return frames;
  },
};

export const stock: Viz = {
  title: "The last lamps",
  code: "",
  inputs: [{ name: "the code", kind: "pick", value: "read, then write", options: ["read, then write", "one UPDATE"] }],
  run(how: string) {
    const { frames, shot } = film(), one = how === "one UPDATE";
    const s = (n: number, a: string, b: string, c: string, t?: Tone, x: Tones = {}) => [row([n], { label: "lamps left", bars: false, tones: { 0: t } }), chips([["buyer 1", a], ["buyer 2", b], ["buyer 3", c]], { tones: x })];
    shot("**Two** lamps left, and three buyers in the same second.", undefined, s(2, "–", "–", "–"));
    if (one) {
      shot("`UPDATE items SET available = available - 1 WHERE id = 1 AND available > 0`. It checks and changes **in one step**. The row is locked for that moment, so they come one after the other.", undefined, s(1, "1 row changed", "waits", "waits", "look", { 0: "done", 1: "range", 2: "range" }));
      shot("Buyer 2 sees what's really left: 1.", undefined, s(0, "bought", "1 row changed", "waits", "look", { 0: "done", 1: "done", 2: "range" }));
      shot("Buyer 3 finds 0. **No row changed**, so the app says \"sold out\". Forty buyers, ten lamps: in my test exactly ten got one.", undefined, s(0, "bought", "bought", "0 rows: sold out", "done", { 0: "done", 1: "done", 2: "extra" }));
    } else {
      shot("`SELECT available`. All three read **2**, and all three think: fine.", undefined, s(2, "reads 2", "reads 2", "reads 2", undefined, { 0: "range", 1: "range", 2: "range" }));
      shot("Each writes back 2 − 1 = 1.", undefined, s(1, "writes 1", "writes 1", "writes 1", "clash", { 0: "look", 1: "look", 2: "look" }));
      shot("**Three sold, one still \"left\"**, and there were only two. Each program was right by itself.", undefined, s(1, "bought", "bought", "bought", "clash", { 0: "clash", 1: "clash", 2: "clash" }));
    }
    return frames;
  },
};

export const procedure: Viz = {
  title: "A procedure that cleans up after itself",
  code: "",
  inputs: [{ name: "lamps in stock", kind: "int", value: "1", min: 0, max: 9 }],
  run(n: number) {
    const { frames, shot } = film(), steps = ["START", "stock −2", "order", "line", "COMMIT"], ok = n >= 2;
    const s = (at: number, st: number, o: string, t: Tones = {}, x?: Tone) => [row(steps, { label: "place_order(2 lamps)", tones: { ...tint({}, Array.from({ length: Math.max(0, at) }, (_, i) => i), "done"), [at]: "look", ...t } }), chips([["in stock", st], ["order", o]], { tones: { 1: x } })];
    shot("Selling two lamps takes several steps. They must happen together, or not at all.", undefined, s(-1, n, "–"));
    shot("The transaction starts. From here on, nothing is final.", undefined, s(0, n, "–"));
    if (ok) {
      shot(`Take two from the stock: ${n} − 2 = ${n - 2}. Enough.`, undefined, s(1, n - 2, "–"));
      shot("Write the order and its line.", undefined, s(3, n - 2, "written", {}, "look"));
      shot("`COMMIT`. Now all of it is final, at once.", undefined, s(4, n - 2, "placed", { 4: "done" }, "done"));
    } else {
      shot(`There ${n === 1 ? "is only one" : "are none"}. The procedure raises an error with \`SIGNAL\`.`, undefined, s(1, n, "–", { 1: "clash" }));
      shot("The **handler** catches it, rolls back what was done so far, and passes the error on to the app.", undefined, s(1, n, "never existed", { 0: "out", 1: "clash", 2: "out", 3: "out", 4: "out" }, "extra"));
      shot("No half order, no wrong stock. Try it with 5 lamps.", undefined, s(-1, n, "–"));
    }
    return frames;
  },
};

export const group: Viz = {
  title: "Three servers vote",
  code: "",
  inputs: [{ name: "how many fail", kind: "pick", value: "1", options: ["1", "2"] }],
  run(k: string) {
    const { frames, shot } = film();
    const s = (n: string[], t: Tone[], l: [string, string][], r = "a", at?: any) => [system(240, [part("r", 170, 34, "Router", "split", {}), part("a", 60, 130, n[0], "db", { tone: t[0], w: 88 }), part("b", 280, 130, n[1], "db", { tone: t[1], w: 88 }), part("c", 170, 208, n[2], "db", { tone: t[2], w: 88 })], [...(r ? [link("r", r, { tone: "look", text: "writes" })] : []), ...l.map(([a, b]) => link(a, b, { both: true }))], at ? [at] : [])];
    const all: [string, string][] = [["a", "b"], ["b", "c"], ["a", "c"]];
    shot("InnoDB Cluster: three servers keep each other in step. One is the primary, and the router sends all writes to it.", undefined, s(["Primary", "Secondary", "Secondary"], ["done", "range", "range"], all));
    shot("The primary fails.", undefined, s(["Dead", "Secondary", "Secondary"], ["clash", "range", "range"], [["b", "c"]], ""));
    if (k === "1") {
      shot("The other two see each other. Two of three is a **majority**, so they may decide.", undefined, s(["Dead", "votes", "votes"], ["out", "look", "look"], [["b", "c"]], ""));
      shot("They choose a new primary, and the router follows. A few seconds, without any person.", undefined, s(["Dead", "Primary", "Secondary"], ["out", "done", "range"], [["b", "c"]], "b"));
      shot("When the old one comes back, it joins as a secondary and fetches what it missed.", undefined, s(["Secondary", "Primary", "Secondary"], ["range", "done", "range"], all, "b"));
    } else {
      shot("And a second one, too.", undefined, s(["Dead", "Dead", "Secondary"], ["clash", "clash", "range"], [], ""));
      shot("The last one is alone. It can't know: are the others dead, or is only **its own** cable cut, while they go on? One of three is no majority.", undefined, s(["?", "?", "alone"], ["out", "out", "look"], [], ""));
      shot("So it **refuses to write**. That hurts, and it's right: otherwise there could be two primaries with two different truths. If you must survive two failures, take five servers.", undefined, s(["?", "?", "no writes"], ["out", "out", "clash"], [], ""));
    }
    return frames;
  },
};

export const rollingUp: Viz = {
  title: "A new version without closing the shop",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (p: [string, string, Tone?], a: [string, string, Tone?], b: [string, string, Tone?], to: string, dead: string[] = []) => [system(220, [part("app", 50, 110, "App", "user"), part("p", 200, 110, p[0], "db", { note: p[1], tone: p[2], w: 88 }), part("a", 290, 40, a[0], "db", { note: a[1], tone: a[2], w: 88 }), part("b", 290, 180, b[0], "db", { note: b[1], tone: b[2], w: 88 })], [link("app", to, { tone: "look" }), ...["p", "a", "b"].filter((x) => x !== to && !dead.includes(x)).map((x) => link(to, x))])];
    shot("One source and two replicas, all on 8.4. The goal: 9.7, while people go on shopping.", undefined, s(["Source", "8.4"], ["Replica", "8.4"], ["Replica", "8.4"], "p"));
    shot("Start with a **replica**. Take it out, upgrade it, let it catch up. A newer replica can read from an older source, but not the other way round.", undefined, s(["Source", "8.4"], ["Replica", "9.7", "look"], ["Replica", "8.4"], "p"));
    shot("Let it serve real reads for some days. If a query goes wrong, only one replica is affected.", undefined, s(["Source", "8.4"], ["Replica", "9.7", "done"], ["Replica", "8.4"], "p"));
    shot("Then the second one.", undefined, s(["Source", "8.4"], ["Replica", "9.7", "done"], ["Replica", "9.7", "look"], "p"));
    shot("**Switch over**: an upgraded replica becomes the source. A few seconds without writing.", undefined, s(["Old source", "8.4", "out"], ["Source", "9.7", "done"], ["Replica", "9.7", "done"], "a", ["p"]));
    shot("Upgrade the old source last. Until you do, it's your way back. Afterwards, only a restore is.", undefined, s(["Replica", "9.7", "look"], ["Source", "9.7", "done"], ["Replica", "9.7", "done"], "a"));
    return frames;
  },
};

export const fork: Viz = {
  title: "One database becomes two",
  code: "",
  run() {
    const { frames, shot } = film(), max = 32;
    const s = (n: number, at?: number, t: Tone[] = []) => [{ type: "spans" as const, label: "1995 to 2026", max, at, items: [{ from: 0, to: 15, text: "MySQL", tone: t[0] ?? "range" }, { from: 15, to: 31, text: "MySQL at Oracle", tone: t[1] ?? "range" }, { from: 15, to: 31, text: "MariaDB", tone: t[2] ?? "look" }].slice(0, n) as any }];
    shot("1995: Monty Widenius and David Axmark write MySQL. It grows up with the web.", undefined, s(1));
    shot("2008 Sun buys it, 2010 Oracle buys Sun. Monty takes the code and starts **MariaDB**, so that a free version will always exist.", undefined, s(3, 15));
    shot("Until about 2013 the two are nearly identical. You can swap one for the other.", undefined, s(3, 18));
    shot("Then MariaDB jumps to version 10 and goes its own way. In 2018 MySQL 8.0 changes its files and its catalogue. **From here on, moving is a migration.**", undefined, s(3, 23, ["range", "clash", "clash"]));
    shot("Today: the same roots, the same client language, and each with things the other lacks. A tutorial for one doesn't always fit the other.", undefined, s(3, 31, ["range", "done", "done"]));
    return frames;
  },
};

export const galera: Viz = {
  title: "Everyone may write, until two want the same",
  code: "",
  inputs: [{ name: "both nodes change", kind: "pick", value: "the same row", options: ["the same row", "different rows"] }],
  run(k: string) {
    const { frames, shot } = film(), same = k === "the same row", o = same ? "lamp" : "cup";
    const s = (a: string, b: string, t: Record<string, Tone>, l: any[] = [], at: any[] = []) => [system(200, [part("a", 70, 50, "Node 1", "db", { note: a, tone: t.a }), part("b", 270, 50, "Node 2", "db", { note: b, tone: t.b }), part("c", 170, 150, "Node 3", "db", { tone: t.c })], l.length ? l : [link("a", "b", { both: true }), link("b", "c", { both: true }), link("a", "c", { both: true })], at)];
    shot("A Galera cluster: three nodes, all with the same data, and you may write to **any** of them.", undefined, s("", "", {}));
    shot(`On node 1 someone changes the lamp, on node 2 the ${o}. Each works alone at first. No node asks the others.`, undefined, s("lamp = 1250", `${o} = ${same ? 1300 : 160}`, { a: "look", b: "look" }));
    shot("Node 1 commits. Its change goes to **all** nodes, and each checks: does it collide with something of mine?", undefined, s("commit", `${o} = ${same ? 1300 : 160}`, { a: "look", b: "range", c: "range" }, [link("a", "b", { tone: "look" }), link("a", "c", { tone: "look" })], [sent(1, "b", "look"), sent(2, "c", "look")]));
    if (same) {
      shot("On node 2 it does. The change that was ordered first wins. The other gets a **deadlock error at its commit**, although nobody ever waited.", undefined, s("lamp = 1250", "error at commit", { a: "done", b: "clash", c: "done" }));
      shot("The app must repeat it. If that happens often, send all writes to one node. Most people do.", undefined, s("all writes", "", { a: "done", b: "range", c: "range" }));
    } else {
      shot("No collision. Then node 2 commits, and all three have both changes.", undefined, s("both", "both", { a: "done", b: "done", c: "done" }));
      shot("The price: each commit takes a trip to all nodes. The cluster is as fast as its **slowest** member.", undefined, s("both", "both", { a: "done", b: "done", c: "clash" }));
    }
    return frames;
  },
};

export const embedded: Viz = {
  title: "Why SQLite doesn't mind 200 queries",
  code: "",
  inputs: [{ name: "database", kind: "pick", value: "a server", options: ["a server", "SQLite"] }],
  run(k: string) {
    const { frames, shot } = film(), lite = k === "SQLite";
    const s = (at: any, t: Record<string, Tone>, v: any) => [[lite ? system(170, [part("a", 110, 90, "Your code", "fn", { tone: t.a }), part("d", 230, 90, "SQLite", "db", { tone: t.d })], [link("a", "d")], [at], [area(30, 30, 280, 120, "one program, one computer")]) : system(170, [part("a", 60, 90, "Your code", "fn", { tone: t.a }), part("d", 280, 90, "Server", "db", { tone: t.d })], [link("a", "d", { text: "network" })], [at], [area(6, 40, 108, 100, "computer 1"), area(226, 40, 108, 100, "computer 2")])], v] as const;
    const say = (x: string, [sc, v]: any) => shot(x, undefined, sc, v);
    say(lite ? "SQLite is a **library inside** your program. The database is a file next to it." : "A normal database is another program, usually on another computer.", s(sent(1, "a"), {}, { queries: 0, "time spent travelling": "0 ms" }));
    say(lite ? "A query is a function call. Nothing travels." : "A query travels there. That takes about half a millisecond, even in the same data centre.", s(sent(1, "d", "look"), { d: "look" }, { queries: 1, "time spent travelling": lite ? "0 ms" : "0.5 ms" }));
    say(lite ? "The answer is there in microseconds." : "And the answer comes back with it. The query itself often takes less than the trip.", s(sent(1, "a", "done"), { a: "done" }, { queries: 1, "time spent travelling": lite ? "0 ms" : "0.5 ms" }));
    say(lite ? "A page that sends 200 small queries: still quick. What's a mistake elsewhere is normal here." : "A page that sends 200 small queries travels 200 times. **100 ms**, only for the trips. That's the N+1 problem.", s(sent(1, "d", lite ? "done" : "clash"), { d: lite ? "done" : "clash" }, { queries: 200, "time spent travelling": lite ? "0 ms" : "100 ms" }));
    if (lite) say("What you give up: no other computer can reach the file. A second server that must write means it's time for a real one.", s(sent(1, "a"), { a: "extra" }, { queries: 200, "time spent travelling": "0 ms" }));
    return frames;
  },
};

export const oneWriter: Viz = {
  title: "\"database is locked\"",
  code: "",
  inputs: [{ name: "transactions start with", kind: "pick", value: "BEGIN", options: ["BEGIN", "BEGIN IMMEDIATE"] }],
  run(k: string) {
    const { frames, shot } = film(), im = k !== "BEGIN";
    const s = (n: number, a: string, b: string, t?: Tone, x: Tones = {}) => [row([n], { label: "stock in the file", tones: { 0: t } }), chips([["app A", a], ["app B", b]], { tones: x })];
    shot("Two programs use one SQLite file. Many may read at once, but only **one** may write.", undefined, s(10, "–", "–"));
    if (im) {
      shot("A starts with `BEGIN IMMEDIATE`: \"I'm going to write.\" It gets the only pen.", undefined, s(10, "has the pen", "–", undefined, { 0: "look" }));
      shot("B wants to write too, and waits. With `PRAGMA busy_timeout = 5000` it's patient for five seconds.", undefined, s(10, "reads 10", "waits", undefined, { 0: "look", 1: "range" }));
      shot("A writes 9 and commits. That took a millisecond.", undefined, s(9, "done", "has the pen", "done", { 0: "done", 1: "look" }));
      shot("B reads 9 and writes 8. **Both worked**, one after the other.", undefined, s(8, "done", "done", "done", { 0: "done", 1: "done" }));
    } else {
      shot("A starts with a plain `BEGIN` and reads 10. So far it's only a **reader**.", undefined, s(10, "reads 10", "–", undefined, { 0: "range" }));
      shot("B writes 9 and commits. Allowed, since readers don't stop a writer.", undefined, s(9, "saw 10", "done", "look", { 0: "range", 1: "done" }));
      shot("Now A wants to write. But what it read is **out of date**. SQLite can't let it write on that basis, and waiting wouldn't help: \"database is locked\", at once.", undefined, s(9, "locked!", "done", "clash", { 0: "clash", 1: "done" }));
      shot("Say at the beginning that you'll write. Try `BEGIN IMMEDIATE`.", undefined, s(9, "locked!", "done", undefined, { 0: "clash" }));
    }
    return frames;
  },
};

export const tornCopy: Viz = {
  title: "Copying a file that's being written",
  code: "",
  inputs: [{ name: "backup with", kind: "pick", value: "cp", options: ["cp", ".backup"] }],
  run(k: string) {
    const { frames, shot } = film(), cp = k === "cp";
    const s = (d: any[], b: any[], t: Tones = {}, x: Tones = {}) => [row(d, { label: "shop.db: Asha, Ravi, Meera", tones: t }), row(b, { label: "backup.db", tones: x })];
    shot("Three accounts, together ₹600. The backup starts while the app is running.", undefined, s([100, 200, 300], ["", "", ""]));
    shot(cp ? "`cp` copies from left to right. It knows nothing about transactions." : "`.backup` uses SQLite itself. It reads **one moment**, and starts again if someone writes in between.", undefined, s([100, 200, 300], [100, "", ""], { 0: "range" }, { 0: "look" }));
    shot("In the middle of it, Asha sends ₹50 to Meera. One transaction, two changes.", undefined, s([50, 200, 350], [100, "", ""], { 0: "look", 2: "look" }, { 0: "range" }));
    if (cp) {
      shot("`cp` goes on: Ravi, Meera. It has Asha from **before** and Meera from **after**.", undefined, s([50, 200, 350], [100, 200, 350], {}, { 0: "clash", 1: "range", 2: "clash" }));
      shot("The backup adds up to ₹650. That state never existed. It may even be impossible to open. And you'll notice on the day you need it.", undefined, s([50, 200, 350], [100, 200, 350], {}, { 0: "clash", 1: "clash", 2: "clash" }));
    } else {
      shot("SQLite sees that the file changed, and copies the new state.", undefined, s([50, 200, 350], [50, 200, 350], {}, { 0: "look", 1: "look", 2: "look" }));
      shot("₹600, as it should be. The app never had to stop.", undefined, s([50, 200, 350], [50, 200, 350], { 0: "done", 1: "done", 2: "done" }, { 0: "done", 1: "done", 2: "done" }));
    }
    return frames;
  },
};

export const bulk: Viz = {
  title: "Slow by slow, or by the thousand",
  code: "",
  inputs: [{ name: "method", kind: "pick", value: "a loop, row by row", options: ["a loop, row by row", "FORALL", "one UPDATE"] }],
  run(k: string) {
    const { frames, shot } = film(), n = 6;
    const s = (at: string, done: number, sw: number, t: Record<string, Tone> = {}) => [[system(120, [part("p", 70, 60, "PL/SQL", "fn", { tone: t.p }), part("q", 270, 60, "SQL", "db", { tone: t.q })], [link("p", "q", { both: true })], [sent(1, at, "look")]), row(Array.from({ length: n }, (_, i) => `row ${i + 1}`), { label: "rows to change", tones: tint({}, Array.from({ length: done }, (_, i) => i), "done") })], { "switches between the engines": sw }] as const;
    const say = (x: string, [sc, v]: any) => shot(x, undefined, sc, v);
    say("Oracle has two engines: one runs PL/SQL, the other SQL. Going from one to the other costs a little, **each time**.", s("p", 0, 0));
    if (k.startsWith("a loop")) {
      for (let i = 1; i <= 3; i++) say(`Row ${i}: over to SQL, change it, and back.`, s("q", i, i * 2, { q: "look" }));
      say("And so on. Six rows, twelve switches. With 100,000 rows, most of the time goes into walking to and fro.", s("p", n, n * 2, { p: "clash", q: "clash" }));
    } else if (k === "FORALL") {
      say("`BULK COLLECT` fetches up to a thousand ids in one go.", s("q", 0, 2, { q: "look" }));
      say("PL/SQL works on them in its own memory. That's the place for complicated logic.", s("p", 0, 2, { p: "look" }));
      say("`FORALL` sends all changes as **one package**. Four switches in total, for six rows or for a thousand.", s("q", n, 4, { q: "done" }));
    } else {
      say("`UPDATE products SET price = price * 1.05`. One sentence, sent once.", s("q", 0, 1, { q: "look" }));
      say("The SQL engine does everything by itself. **Always try this first.** It's the shortest code, too.", s("q", n, 2, { q: "done" }));
    }
    return frames;
  },
};

export const rac: Viz = {
  title: "What RAC saves, and what Data Guard saves",
  code: "",
  inputs: [{ name: "what breaks", kind: "pick", value: "one server", options: ["one server", "the storage", "the whole city"] }],
  run(k: string) {
    const { frames, shot } = film();
    const s = (t: Record<string, Tone>, to: string[], h = "Standby") => [system(280, [part("a", 60, 40, "App", "user"), part("n1", 130, 120, "Instance 1", "server", { tone: t.n1, w: 84 }), part("n2", 226, 120, "Instance 2", "server", { tone: t.n2, w: 84 }), part("d", 178, 205, "Storage", "db", { tone: t.d }), part("s", 296, 252, h, "db", { tone: t.s, w: 84 })], [...to.map((x) => link("a", x, { tone: "look" })), link("n1", "d"), link("n2", "d"), link("d", "s", { text: "redo", dash: true })], [], [area(80, 76, 196, 158, "Mumbai"), ])];
    shot("**RAC**: two instances open the same files on shared storage. **Data Guard**: a second database in another city repeats the redo.", undefined, s({}, ["n1", "n2"]));
    if (k === "one server") {
      shot("A server dies.", undefined, s({ n1: "clash" }, ["n2"]));
      shot("Nothing much happens. The other instance sees the same files and goes on. **That's what RAC is for.**", undefined, s({ n1: "out", n2: "done", d: "done" }, ["n2"]));
    } else {
      shot(k === "the storage" ? "The storage fails. Both instances are fine, and have **nothing to open**." : "Mumbai is without power. Instances and storage, all gone.", undefined, s(k === "the storage" ? { d: "clash", n1: "extra", n2: "extra" } : { d: "clash", n1: "clash", n2: "clash" }, []));
      shot("RAC can't help here, since there's only one set of files. The **standby** in the other city takes over. That's what Data Guard is for.", undefined, s({ d: "out", n1: "out", n2: "out", s: "done" }, ["s"], "Primary"));
      shot("Whether the last seconds are lost depends on its mode: did each commit wait for the standby, or not?", undefined, s({ d: "out", n1: "out", n2: "out", s: "look" }, ["s"], "Primary"));
    }
    return frames;
  },
};

export const logChain: Viz = {
  title: "Full, differential, log: which ones do I need?",
  code: "",
  inputs: [{ name: "restore to (hour)", kind: "int", value: "17", min: 1, max: 23 }],
  run(h: number) {
    const { frames, shot } = film(), diffs = [6, 12, 18], logs = Array.from({ length: 8 }, (_, i) => [i * 3, i * 3 + 3]);
    const d = diffs.filter((x) => x <= h).at(-1) ?? 0;
    const s = (f?: Tone, di: Record<number, Tone> = {}, lo: (a: number, b: number) => Tone | undefined = () => undefined, at?: number) => [
      { type: "spans" as const, label: "F: full backup at 0, D: differentials at 6, 12, 18", max: 24, at, items: [{ from: 0, to: 1.4, text: "F", tone: f }, ...diffs.map((x) => ({ from: x, to: x + 1.4, text: "D", tone: di[x] }))] },
      { type: "spans" as const, label: "log backups, every 3 hours", max: 24, at, items: logs.map(([a, b]) => ({ from: a, to: b, text: "log", tone: lo(a, b) })) }];
    shot("One day in SQL Server. A full backup at midnight, a differential every six hours, the log every three.", undefined, s());
    shot(`At ${h}:00 something goes wrong. You want exactly that moment back. Which files do you need?`, undefined, s(undefined, {}, undefined, h));
    shot("Always the **full** one.", undefined, s("done", {}, undefined, h));
    if (d) shot(`A differential contains **everything** since the full backup. So only the latest before ${h}:00 counts, the one from ${d}:00. The earlier ones aren't needed.`, undefined, s("done", { ...Object.fromEntries(diffs.map((x) => [x, "out" as Tone])), [d]: "done" }, undefined, h));
    else shot("There's no differential before that hour. So it's the logs from the beginning.", undefined, s("done", { 6: "out", 12: "out", 18: "out" }, undefined, h));
    const need = logs.filter(([a, b]) => b > d && a < h).length;
    shot(`Then **every** log from ${d}:00 on, without a gap, and the last one only up to ${h}:00. ${need} file${need === 1 ? "" : "s"}. One missing log, and everything after it is worthless.`, undefined, s("done", { 6: "out", 12: "out", 18: "out", ...(d ? { [d]: "done" as Tone } : {}) }, (a, b) => (b > d && a < h ? "done" : "out"), h));
    return frames;
  },
};

export const triage: Viz = {
  title: "\"The database is slow.\" What now?",
  code: "",
  inputs: [{ name: "what you see", kind: "pick", value: "processor idle, everyone waits", options: ["processor idle, everyone waits", "processor at 100%", "disk full"] }],
  run(k: string) {
    const { frames, shot } = film(), n = [["a", "What's active?", 170, 26], ["l", "Waiting", 60, 100], ["c", "Computing", 170, 100], ["d", "Disk full", 280, 100], ["l2", "Who's first?", 60, 180], ["c2", "Top query", 170, 180], ["d2", "What grows?", 280, 180]] as [string, string, number, number][], branch = k.startsWith("processor idle") ? "l" : k.startsWith("processor") ? "c" : "d";
    const s = (on: string[]) => [{ type: "graph" as const, h: 210, nodes: n.map(([id, text, x, y]) => ({ id, text, x, y, box: true, tone: (on.at(-1) === id ? "look" : on.includes(id) ? "done" : on.length > 1 && !id.startsWith(branch) && id !== "a" ? "out" : undefined) as Tone | undefined })), edges: [["a", "l"], ["a", "c"], ["a", "d"], ["l", "l2"], ["c", "c2"], ["d", "d2"]].map(([a, b]) => ({ a, b, arrow: true, tone: (on.includes(a) && on.includes(b) ? "look" : undefined) as Tone | undefined })) }];
    shot("Don't change a setting yet, and don't restart. **Look** first: what are the sessions doing right now? In PostgreSQL that's `pg_stat_activity`.", undefined, s(["a"]));
    if (branch === "l") {
      shot("They're all **waiting**, and the processor has nothing to do. That's the signature of a lock.", undefined, s(["a", "l"]));
      shot("Find the one at the front: it blocks others and isn't waiting itself. Often it's `idle in transaction`, a program that forgot to finish. End **that one**, and the rest runs on by itself.", undefined, s(["a", "l", "l2"]));
    } else if (branch === "c") {
      shot("They're all **computing**. Either there are many more requests than usual, or one query has become expensive.", undefined, s(["a", "c"]));
      shot("Which query costs the most in total? `pg_stat_statements`. Then its plan: a missing index, or a wrong estimate. The bigger machine comes last.", undefined, s(["a", "c", "c2"]));
    } else {
      shot("Without space, nothing can be written, and the server stops.", undefined, s(["a", "d"]));
      shot("What grew? If it's the **log**: a dead replication slot, or backups that fail. Repair the cause and it shrinks by itself. To win time, enlarge the disk. Never delete log files by hand.", undefined, s(["a", "d", "d2"]));
    }
    shot("Afterwards, and only then: why did we notice so late? Add the alarm that was missing.", undefined, s(["a"]));
    return frames;
  },
};

export const redisLoop: Viz = {
  title: "One thread, one command at a time",
  code: "",
  inputs: [{ name: "third command", kind: "pick", value: "GET", options: ["GET", "KEYS *"] }],
  run(k: string) {
    const { frames, shot } = film(), slow = k !== "GET", q0 = ["INCR views", "INCR views", slow ? "KEYS *" : "GET views", "GET cart"];
    const s = (q: string[], v: number, now: string, t?: Tone, x: Tones = {}, ms = "0") => [[row(q.length ? q : [""], { label: "commands of all clients, waiting in line", tones: x }), chips([["running", now], ["views", v]], { tones: { 0: t } })], { "time passed": ms }] as const;
    const say = (a: string, [sc, w]: any) => shot(a, undefined, sc, w);
    say("Four clients send commands to Redis at once. There's **one thread** that carries them out. So they stand in line.", s(q0, 7, "–"));
    say("The first: 7 becomes 8. It takes about a microsecond, because everything is in memory.", s(q0.slice(1), 8, "INCR views", "look", {}, "1 µs"));
    say("The second: 8 becomes 9. The two can **never** get in each other's way. No locks, no lost update.", s(q0.slice(2), 9, "INCR views", "look", {}, "2 µs"));
    if (slow) {
      say("`KEYS *` looks at **every** key. With ten million keys that's seconds.", s(q0.slice(3), 9, "KEYS *", "clash", { 0: "clash" }, "3 s"));
      say("Everyone behind it waits, also for the simplest `GET`. That's the other side of the one thread. Use `SCAN`, which works in small steps.", s(q0.slice(3), 9, "KEYS *", "clash", { 0: "clash" }, "3 s"));
    } else {
      say("The third only reads.", s(q0.slice(3), 9, "GET views", "look", {}, "3 µs"));
      say("Four commands, four microseconds. Usually the network is the slower part. Now try what happens with `KEYS *`.", s([], 9, "GET cart", "done", {}, "4 µs"));
    }
    return frames;
  },
};
