import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { link, names, part, sent, system } from "../clouds.ts";

type Tones = Record<string, Tone>;

export const sale: Viz = {
  title: "Ten thousand tickets, a million people",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (t: Tones, links: any[], at: any[] = [], note: Record<string, string> = {}) => [system(318, [
      part("u", 54, 36, "Fans", "user", { tone: t.u, note: note.u }), part("cdn", 170, 36, n.cdn, "cache", { tone: t.cdn, note: note.cdn }), part("wait", 286, 36, "Waiting room", "queue", { tone: t.wait, note: note.wait, w: 84 }),
      part("api", 286, 142, n.containers, "box", { tone: t.api, note: note.api, w: 84 }), part("r", 160, 142, n.cache, "cache", { tone: t.r, note: note.r, w: 86 }),
      part("q", 286, 256, n.queue, "queue", { tone: t.q, note: note.q }), part("db", 160, 256, n.sql, "db", { tone: t.db, note: note.db }), part("m", 46, 256, "Email", "bell", { tone: t.m, w: 64 }),
    ], links, at)];
    const crowd = (at: string, t: Tone) => [1, 2, 3, 4].map((i) => sent(i, at, t));
    shot("Sale day, 10:00. A million people press refresh. Sent straight to the database, this fails within seconds.", undefined, scene({ db: "clash" }, [link("u", "db", { tone: "clash" })], crowd("db", "clash"), { db: "too many" }));
    shot("First, serve the page itself from the CDN. Most of the refreshing never reaches your servers.", undefined, scene({ cdn: "done" }, [link("u", "cdn", { tone: "done" })], crowd("cdn", "done"), { cdn: "page, images" }));
    shot("Buyers get a place in a **waiting room**, which lets in only as many each minute as the rest can handle.", undefined, scene({ cdn: "done", wait: "look" }, [link("u", "cdn"), link("cdn", "wait", { tone: "range" })], crowd("wait", "range"), { wait: "2,000 a minute" }));
    shot("Servers were started **before** ten o'clock, because autoscaling takes minutes and this crowd arrived in one second.", undefined, scene({ wait: "range", api: "look" }, [link("wait", "api", { tone: "range" })], [sent(1, "api", "look"), sent(2, "wait", "range"), sent(3, "wait", "range")], { api: "already warm" }));
    shot("Holding a seat must be **one step** that can't be split. The cache does it: set this seat only if nobody has it. Two people can't both succeed.", undefined, scene({ api: "done", r: "look" }, [link("api", "r", { tone: "look", text: "hold" })], [sent(1, "r", "look")], { r: "seat A7, 5 min" }));
    shot("The hold runs out by itself after five minutes, so an abandoned basket gives its seat back.", undefined, scene({ api: "range", r: "range" }, [link("r", "api")], [sent(1, "r", "out")], { r: "A7 free again" }));
    shot("After payment, the order goes into a queue, and the buyer sees a confirmation. The database works through the queue at **its own speed**.", undefined, scene({ api: "done", q: "look", db: "range" }, [link("api", "q", { tone: "range" }), link("q", "db", { tone: "range" })], [sent(1, "q", "range"), sent(2, "q", "range"), sent(3, "db", "range")]));
    shot("A unique rule on the seat number in the database is the final guard. Tickets go out by email, and a slow email service delays nobody.", undefined, scene({ db: "done", q: "done", m: "done" }, [link("q", "db", { tone: "done" }), link("db", "m", { tone: "done" })], [sent(1, "m", "done")], { db: "one row a seat" }));
    return frames;
  },
};

export const payment: Viz = {
  title: "Never charge twice, never lose a payment",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (t: Tones, links: any[], at: any[] = [], note: Record<string, string> = {}) => [system(236, [
      part("u", 54, 40, "Phone", "user", { tone: t.u, note: note.u }), part("api", 170, 40, "Payment API", "server", { tone: t.api, note: note.api, w: 82 }), part("g", 288, 40, "Bank / UPI", "gate", { tone: t.g, note: note.g }),
      part("db", 170, 170, n.sql, "db", { tone: t.db, note: note.db }), part("q", 288, 170, n.queue, "queue", { tone: t.q, note: note.q }), part("w", 54, 170, "Checker", "fn", { tone: t.w, note: note.w }),
    ], links, at)];
    shot("The phone makes a random key, `k-81`, **before** it asks for a payment. The key belongs to this purchase, not to this attempt.", undefined, scene({ u: "look" }, [], [sent(1, "u", "look")], { u: "key k-81" }));
    shot("The API first writes the payment down as **pending**, with a unique rule on the key.", undefined, scene({ api: "look", db: "look" }, [link("u", "api"), link("api", "db", { tone: "range" })], [sent(1, "db", "look")], { db: "k-81 pending" }));
    shot("Then it asks the bank to take ₹499.", undefined, scene({ api: "done", g: "look", db: "range" }, [link("api", "g", { tone: "range" })], [sent(1, "g", "look")], { db: "k-81 pending" }));
    shot("The network drops. The money may or may not have moved. **You don't know**, and guessing is how people get charged twice.", undefined, scene({ u: "clash", g: "range", db: "range" }, [link("api", "u", { tone: "clash", dash: true })], [], { u: "no answer", db: "k-81 pending" }));
    shot("The person presses Pay again. The phone sends the **same key**. The unique rule says it exists, so no second charge is made.", undefined, scene({ u: "look", api: "done", db: "done" }, [link("u", "api"), link("api", "db", { tone: "done" })], [sent(2, "db", "look")], { u: "k-81 again", db: "already here" }));
    shot("The bank calls your webhook: paid. Check its **signature**, put it in a queue and answer at once. Banks repeat calls that aren't answered quickly.", undefined, scene({ g: "done", q: "look" }, [link("g", "q", { tone: "done", text: "webhook" })], [sent(3, "q", "done")], { db: "k-81 pending" }));
    shot("A worker marks it paid, but only if it was still pending. When the bank sends the same webhook again, nothing happens.", undefined, scene({ q: "done", db: "done" }, [link("q", "db", { tone: "done" })], [sent(3, "db", "done")], { db: "k-81 paid" }));
    shot("And if the webhook never comes? Every few minutes a checker looks for old pending payments and **asks the bank**. That is reconciliation.", undefined, scene({ w: "look", db: "done", g: "range" }, [link("w", "db"), link("db", "g", { dash: true })], [sent(4, "w", "look")], { w: "every 5 min" }));
    return frames;
  },
};

export const media: Viz = {
  title: "From upload to every screen",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (t: Tones, links: any[], at: any[] = [], note: Record<string, string> = {}) => [system(238, [
      part("u", 50, 40, "Creator", "user", { tone: t.u }), part("raw", 168, 40, n.bucket, "bucket", { tone: t.raw, note: note.raw ?? "originals", w: 86 }), part("q", 288, 40, n.queue, "queue", { tone: t.q }),
      part("w", 288, 172, n.transcode, "fn", { tone: t.w, note: note.w, w: 84 }), part("out", 168, 172, n.bucket, "bucket", { tone: t.out, note: note.out ?? "ready to play", w: 86 }), part("cdn", 50, 172, n.cdn, "cache", { tone: t.cdn, note: "viewers" }),
    ], links, at)];
    shot("A creator uploads a 2 GB video straight to storage with a signed link. Your servers never see the bytes.", undefined, scene({ raw: "look" }, [link("u", "raw", { tone: "range", text: "2 GB" })], [sent(1, "raw", "range")]));
    shot("Storage announces the file, and a job lands in the queue. On a busy evening jobs **wait their turn**, and nothing breaks.", undefined, scene({ raw: "done", q: "look" }, [link("raw", "q", { tone: "range" })], [sent(1, "q", "range"), sent(2, "q", "range"), sent(3, "q", "range")]));
    shot("Workers cut the video into short pieces and make each in several qualities. This can restart, so it's ideal for cheap **spot** machines.", undefined, scene({ q: "range", w: "look" }, [link("q", "w", { tone: "range" })], [sent(1, "w", "look"), sent(2, "w", "look"), sent(3, "q", "range")], { w: "360p, 720p, 1080p" }));
    shot("One worker is taken away halfway through. Its job returns to the queue, and another picks it up. Only that piece is done again.", undefined, scene({ q: "look", w: "clash" }, [link("w", "q", { tone: "clash" })], [sent(1, "w", "look"), sent(2, "q", "clash")], { w: "one is gone" }));
    shot("The finished pieces go into a second bucket. The original moves to a **cheaper class** after a month.", undefined, scene({ w: "done", out: "done", raw: "out" }, [link("w", "out", { tone: "done" })], [sent(1, "out", "done"), sent(2, "out", "done")], { raw: "cold storage" }));
    shot("Viewers stream from the CDN. The player picks a quality for each piece, so a weak connection gets a **blurrier** video instead of a frozen one.", undefined, scene({ out: "done", cdn: "done" }, [link("out", "cdn", { tone: "done" })], [sent(1, "cdn", "done"), sent(2, "cdn", "done")]));
    return frames;
  },
};

export const logs: Viz = {
  title: "From fifty servers to one search box",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (t: Tones, links: any[], at: any[] = [], note: Record<string, string> = {}) => [system(238, [
      part("s", 50, 40, "50 servers", "server", { tone: t.s, note: note.s }), part("a", 168, 40, "Collector", "gate", { tone: t.a, note: note.a ?? "Fluent Bit" }), part("st", 288, 40, n.stream, "queue", { tone: t.st, note: note.st, w: 82 }),
      part("i", 288, 172, n.logs, "chart", { tone: t.i, note: note.i ?? "last 14 days", w: 84 }), part("b", 168, 172, n.bucket, "bucket", { tone: t.b, note: note.b ?? "a year, cheap", w: 86 }), part("e", 50, 172, "Engineer", "user", { tone: t.e }),
    ], links, at)];
    shot("Fifty servers each write to their own files. When something breaks, you'd have to search all fifty. And a server that was removed took its logs with it.", undefined, scene({ s: "clash" }, [], []));
    shot("A small collector on each server reads new lines as they're written, and adds the server's name and the request ID.", undefined, scene({ s: "done", a: "look" }, [link("s", "a", { tone: "range" })], [sent(1, "a", "range"), sent(2, "a", "range")]));
    shot("It also **removes secrets** such as card numbers and tokens, here, before they're stored anywhere.", undefined, scene({ a: "look" }, [], [sent(1, "a", "look")], { a: "card: ****" }));
    shot("Lines go into a stream first. During an incident everything logs ten times more, and the stream **absorbs the burst**.", undefined, scene({ a: "done", st: "look" }, [link("a", "st", { tone: "range" })], [1, 2, 3, 4].map((i) => sent(i, "st", "range")), { st: "holds the burst" }));
    shot("From there they go two ways. Recent logs go to a search index, which is fast and expensive.", undefined, scene({ st: "done", i: "look" }, [link("st", "i", { tone: "range" })], [sent(1, "i", "range"), sent(2, "i", "range")]));
    shot("Everything also goes to object storage, compressed. It's slower to search and costs **far less**, which suits audits.", undefined, scene({ st: "done", i: "done", b: "look" }, [link("st", "b", { tone: "range" })], [sent(3, "b", "range"), sent(4, "b", "range")]));
    shot("Now one search for a request ID shows its path through every service, in order, in seconds.", undefined, scene({ i: "done", e: "done" }, [link("e", "i", { tone: "done", text: "request 7f3a" })], [sent(1, "e", "done")]));
    return frames;
  },
};
