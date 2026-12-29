import { film, type Cloud, type Tone, type Tones, type Viz } from "../types.ts";
import { chips, grid, row as cells, tint } from "../help.ts";
import { area, link, names, part, sent, system } from "../clouds.ts";

/** System design ideas that a single picture can't tell. */
const row = (values: Parameters<typeof cells>[0], o: Parameters<typeof cells>[1] = {}) => cells(values, { index: false, ...o });
const wholeRow = (r: number, n: number, tone: Tone) => Object.fromEntries(Array.from({ length: n }, (_, c) => [`${r},${c}`, tone]));
type T = Record<string, Tone>;

export const growth: Viz = {
  title: "How a system grows, one problem at a time",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (n: number, t: T = {}) => {
      const p = [part("u", 50, 110, "Users", "user", { tone: t.u }), part("a", n > 1 ? 218 : 170, n > 1 ? 45 : 110, n > 1 ? "App 1" : "App", "server", { tone: t.a, w: 66 })], l = [];
      if (n > 1) p.push(part("lb", 140, 110, "Balancer", "split", { tone: t.lb, w: 70 }), part("b", 218, 115, "App 2", "server", { tone: t.b, w: 66 }));
      p.push(part("d", 300, n > 1 ? 80 : 110, "Database", "db", { tone: t.d, w: 72 }));
      if (n > 2) p.push(part("c", 300, 195, "Cache", "cache", { tone: t.c, w: 60 }));
      if (n > 3) p.push(part("q", 160, 205, "Queue", "queue", { tone: t.q, w: 66 }), part("w", 50, 205, "Workers", "fn", { tone: t.w, w: 72 }));
      l.push(...(n > 1 ? [link("u", "lb"), link("lb", "a"), link("lb", "b"), link("a", "d"), link("b", "d")] : [link("u", "a"), link("a", "d")]));
      if (n > 2) l.push(link("b", "c"));
      if (n > 3) l.push(link("b", "q"), link("q", "w"));
      return [system(240, p, l)];
    };
    shot("Everything begins like this: one app, one database. For a thousand users that's not a weakness. It's **right**.", undefined, s(1));
    shot("One day the app server dies at noon, and everybody notices. **The problem:** a single point of failure.", undefined, s(1, { a: "clash" }));
    shot("**The answer:** two app servers, and a balancer in front. It only works if the app keeps nothing important in its own memory.", undefined, s(2, { lb: "look", b: "look" }));
    shot("More users. The database computes the same answers again and again. **The problem:** repeated reads.", undefined, s(2, { d: "clash" }));
    shot("**The answer:** a cache. And with it a new question: what if the copy is old?", undefined, s(3, { c: "look" }));
    shot("Sending an email takes two seconds, and the buyer waits for it. **The problem:** slow work inside the request.", undefined, s(3, { u: "clash", b: "clash" }));
    shot("**The answer:** a queue and workers. The buyer goes on, the email follows.", undefined, s(4, { q: "look", w: "look" }));
    shot("Each box answers **one problem that really came up**. If you can't name the problem, leave the box out.", undefined, s(4, { u: "done", lb: "done", a: "done", b: "done", c: "done", d: "done", q: "done", w: "done" }));
    return frames;
  },
};

export const sizes: Viz = {
  title: "The same feature, other numbers, another design",
  code: "",
  inputs: [{ name: "who uses it", kind: "pick", value: "one hospital", options: ["one hospital", "a whole country"] }],
  run(who: string) {
    const { frames, shot } = film(), big = who !== "one hospital";
    const c = (t: Tones, n: [string, string][]) => chips(n, { label: "requirements", tones: t });
    const small = system(120, [part("u", 60, 60, "Patients", "user"), part("a", 170, 60, "App", "server"), part("d", 280, 60, "Database", "db")], [link("u", "a"), link("a", "d")]);
    const large = system(210, [part("u", 50, 100, "Patients", "user"), part("e", 145, 100, "Balancer", "split"), part("a", 240, 40, "Apps ×20", "server"), part("c", 240, 165, "Cache", "cache", { tone: "look" }), part("d", 300, 100, "Database", "db", { w: 66 })], [link("u", "e"), link("e", "a"), link("e", "c"), link("a", "d"), link("c", "d", { dash: true })]);
    shot("**What** it does: show the free times of a doctor. That sentence is the same for both.", undefined, [c({}, [["what", "show free times"]])]);
    const n: [string, string][] = big ? [["what", "show free times"], ["readers", "20,000 a second"], ["may be old", "10 seconds"], ["may be down", "4 min a month"]] : [["what", "show free times"], ["readers", "2 a second"], ["may be old", "no"], ["may be down", "1 hour at night"]];
    shot(`Now ask **how much, how fresh, how reliable**. For ${who}: ${n[1][1]}, and ${big ? "ten seconds old is fine" : "always the newest"}.`, undefined, [c({ 1: "look", 2: "look", 3: "look" }, n)]);
    shot(big ? "Many readers, and slightly old is allowed. So most answers can come from a **cache**, and everything must exist more than once." : "Two a second is nothing. **One server and one database** do it, and every answer is fresh.", undefined, [c({ 1: "range", 2: "range", 3: "range" }, n), big ? large : small]);
    shot("The design came out of the numbers, not out of the feature. Now try the other one.", undefined, [c({ 1: "done", 2: "done", 3: "done" }, n), big ? large : small]);
    return frames;
  },
};

export const crash: Viz = {
  title: "The invoice module eats all the memory",
  code: "",
  inputs: [{ name: "built as", kind: "pick", value: "a monolith", options: ["a monolith", "microservices"] }],
  run(k: string) {
    const { frames, shot } = film(), mono = k === "a monolith", ids = ["o", "i", "s"], parts = ["Orders", "Invoices", "Search"];
    const s = (t: T, l: [string, string, Tone?, string?][] = []) => [system(200, [part("u", 50, 100, "Buyer", "user", { tone: t.u }), ...ids.map((id, n) => part(id, mono ? 235 : 250, 38 + n * 62, parts[n], "fn", { tone: t[id] }))], [...ids.map((id) => link("u", id, { tone: t[id] === "clash" ? "clash" : undefined })), ...l.map(([a, b, tone, text]) => link(a, b, { tone, text }))], [], mono ? [area(180, 4, 112, 192, "")] : [])];
    shot(mono ? "Three parts in **one program**. A call from one to the other is a normal function call." : "Three programs on **three machines**. A call from one to the other goes over the network.", undefined, s({}));
    shot("There's a mistake in the invoices. They take more and more memory.", undefined, s({ i: "look" }));
    if (mono) {
      shot("The memory belongs to all of them. The program dies, and with it orders and search. **Everything is down.**", undefined, s({ o: "clash", i: "clash", s: "clash", u: "clash" }));
      shot("But the search for the mistake is easy: one log, one program, and you can run it on your laptop. The repair is one release.", undefined, s({ o: "done", i: "look", s: "done" }));
    } else {
      shot("Only the invoices die. Orders and search go on. **That's what you pay for.**", undefined, s({ o: "done", i: "clash", s: "done" }));
      shot("But only if orders were built for it. If they call the invoices and **wait**, they stand still too. Then you have the disadvantages of both.", undefined, s({ o: "clash", i: "clash", s: "done", u: "clash" }));
    }
    shot("Neither is better. It's a question of what hurts you more, and how many teams you have.", undefined, s({}));
    return frames;
  },
};

export const chain: Viz = {
  title: "Waiting adds up",
  code: "",
  inputs: [{ name: "after the payment", kind: "pick", value: "wait for all", options: ["wait for all", "leave a message"] }],
  run(k: string) {
    const { frames, shot } = film(), sync = k === "wait for all", S: [string, number][] = [["pay", 300], ["invoice", 200], ["email", 400], ["stats", 100]];
    const s = (n: number, t: Record<number, Tone> = {}) => { let at = 0; return [{ type: "spans" as const, label: "time in ms", max: 1070, items: S.slice(0, n).map(([text, w], i) => { const from = sync || !i ? at : 320; at += w; return { from, to: from + Math.max(w, 160), text, tone: t[i] }; }) }]; };
    shot("Someone buys a lamp. Four things must happen. Paying takes 300 ms.", undefined, s(1, { 0: "look" }), { "buyer waits": "300 ms" });
    if (sync) {
      shot("Then the invoice, then the email, then the statistics. The app calls one after the other, **and the buyer waits for each**.", undefined, s(4, { 0: "done", 1: "look", 2: "look", 3: "look" }), { "buyer waits": "1,000 ms" });
      shot("And if the mail server is down? Then the purchase **fails**, although the money was taken. Four services that each work 99.9% of the time are only up together 99.6%.", undefined, s(4, { 0: "done", 1: "done", 2: "clash", 3: "out" }), { "buyer waits": "error" });
    } else {
      shot("The buyer only needs to know: is it paid? The rest goes as a **message** into a queue. 10 ms.", undefined, s(1, { 0: "done" }), { "buyer waits": "310 ms" });
      shot("Three workers take the messages, at the same time, while the buyer is already reading \"thank you\".", undefined, s(4, { 0: "done", 1: "range", 2: "range", 3: "range" }), { "buyer waits": "310 ms" });
      shot("Is the mail server down? The message **waits**, and the email comes ten minutes later. The price: for a moment, not everything is finished, and your pages must be able to say so.", undefined, s(4, { 0: "done", 1: "done", 2: "extra", 3: "done" }), { "buyer waits": "310 ms" });
    }
    return frames;
  },
};

export const napkin: Viz = {
  title: "From people to machines, on a napkin",
  code: "",
  inputs: [{ name: "users a day, in millions", kind: "int", value: "10", min: 1, max: 999 }],
  run(m: number) {
    const { frames, shot } = film(), out: [string, string][] = [], n = (x: number) => Math.round(x).toLocaleString("en-US");
    const add = (say: string, a: string, b: string) => { out.push([a, b]); shot(say, undefined, [chips(out, { tones: { [out.length - 1]: "look" } })]); };
    add(`**${m} million** people a day. That's the only number you're given. The rest you estimate, and round.`, "people a day", `${m} million`);
    add("Each opens ten pages. You don't know that. Say it aloud, so that someone can disagree.", "requests a day", `${m * 10} million`);
    const avg = (m * 1e7) / 1e5;
    add("A day has 86,400 seconds. Call it **100,000**, and the division is only moving zeros.", "average", `${n(avg)} a second`);
    add("Nobody comes evenly. The busiest hour has perhaps **three times** as many.", "at the peak", `${n(avg * 3)} a second`);
    add("Say a server manages 1,000 a second with your code. Round up, and add one, because one may be broken.", "app servers", `${n(Math.ceil((avg * 3) / 1000) + 1)}`);
    const gb = (m * 1e6 * 0.1 * 1000) / 1e9;
    add("Every tenth person writes something, about 1 kB.", "new data", gb < 1 ? `${n(gb * 1000)} MB a day` : `${n(gb)} GB a day`);
    const tb = (gb * 365 * 5) / 1000;
    add(`Five years of it: ${tb < 5 ? "it fits on one disk. **You don't need sharding**, and now you can say why." : "too much for comfort on one machine. Now think about splitting it."}`, "in 5 years", tb < 1 ? `${n(tb * 1000)} GB` : `${n(tb)} TB`);
    return frames;
  },
};

export const journey: Viz = {
  title: "What happens in 200 milliseconds",
  code: "",
  inputs: [{ name: "visit", kind: "pick", value: "the first", options: ["the first", "a second later"] }],
  run(k: string) {
    const { frames, shot } = film(), first = k === "the first", ids = ["b", "n", "e", "a", "d"];
    const s = (at: string, tone: Tone = "look") => [system(230, [part("b", 60, 120, "Browser", "user"), part("n", 60, 30, "DNS", "globe"), part("e", 180, 120, "Balancer", "split"), part("a", 290, 120, "App", "server"), part("d", 290, 205, "Database", "db")].map((p) => ({ ...p, tone: p.id === at ? tone : undefined })), [link("b", "n", { both: true }), link("b", "e"), link("e", "a"), link("a", "d")], [sent(1, at, tone)])];
    let ms = 0;
    const say = (x: string, at: string, d: number, tone?: Tone) => { ms += d; shot(x, undefined, s(at, tone), { "so far": `${ms} ms` }); };
    say("You type an address and press enter. The browser needs a number, an **IP address**, for that name.", "b", 0);
    if (first) {
      say("It asks **DNS**, the phone book of the internet.", "n", 30);
      say("Then it opens a connection. TCP says hello: one trip there and back, 30 ms from Bengaluru to Mumbai, say.", "e", 30);
      say("And TLS agrees on a secret key, one more trip. So far, not a single byte of your page.", "e", 30);
    } else say("It still **remembers** the address, and the connection is still open. No DNS, no TCP, no TLS. That's 90 ms saved.", "b", 0, "done");
    say("Now the request itself travels, and the balancer picks a server.", "e", 15);
    say("The app checks who you are and builds the page.", "a", 10);
    say("Three questions to the database, one after the other.", "d", 15);
    say("Back to you. Then the browser reads the HTML and asks for pictures, styles and scripts, and draws.", "b", 15, "done");
    say(first ? "Your code took 25 of these milliseconds. **The rest is distance.** So keep connections open, and bring copies closer to people." : `${ms} ms instead of 145. The network was the expensive part, not your code.`, "b", 0, "done");
    return frames;
  },
};

export const askExactly: Viz = {
  title: "A small screen, and how much it loads",
  code: "",
  inputs: [{ name: "API", kind: "pick", value: "REST", options: ["REST", "GraphQL"] }],
  run(k: string) {
    const { frames, shot } = film(), rest = k === "REST", user = ["name", "photo", "email", "address", "phone", "birthday", "settings"];
    const need = { 0: "done", 1: "done" } as Tones, waste = tint({}, [2, 3, 4, 5, 6], "clash");
    shot("A phone shows a card: **name, photo, and the titles of the last three posts**. Nothing else.", undefined, [chips(["name", "photo", "3 titles"], { label: "what the screen needs", tones: { 0: "done", 1: "done", 2: "done" } })], { requests: 0 });
    if (rest) {
      shot("`GET /users/7`. The answer is always the same, for every screen. Five of seven fields travel **for nothing**.", undefined, [chips(user, { label: "/users/7", tones: { ...need, ...waste } })], { requests: 1 });
      shot("The posts are at another address. So a **second** trip, and it brings the whole texts along.", undefined, [chips(user, { label: "/users/7", tones: { ...need, ...waste } }), chips(["title", "text", "likes", "tags"], { label: "/users/7/posts", tones: { 0: "done", 1: "clash", 2: "clash", 3: "clash" } })], { requests: 2 });
      shot("Harmless on Wi-Fi, noticeable on a slow phone line. In return it's simple, and every cache in between understands a `GET`.", undefined, [chips(user, { label: "/users/7", tones: need }), chips(["title", "text", "likes", "tags"], { label: "/users/7/posts", tones: { 0: "done" } })], { requests: 2 });
    } else {
      shot("The phone sends a **list of what it wants**: `{ user(id: 7) { name photo posts(last: 3) { title } } }`.", undefined, [chips(["name", "photo", "posts → title"], { label: "the query", tones: { 0: "look", 1: "look", 2: "look" } })], { requests: 1 });
      shot("One trip, and exactly these fields come back.", undefined, [chips(["name", "photo", "title", "title", "title"], { label: "the answer", tones: { 0: "done", 1: "done", 2: "done", 3: "done", 4: "done" } })], { requests: 1 });
      shot("The work hasn't disappeared. The **server** must now collect it all. And someone can ask for friends of friends of friends, so limit how deep a query may go.", undefined, [chips(["user", "posts", "friends → friends → friends"], { label: "possible queries", tones: { 0: "done", 1: "done", 2: "clash" } })], { requests: 1 });
    }
    return frames;
  },
};

export const live: Viz = {
  title: "How does the score get to the phone?",
  code: "",
  inputs: [{ name: "method", kind: "pick", value: "polling", options: ["polling", "long polling", "SSE", "WebSocket"] }],
  run(k: string) {
    const { frames, shot } = film(), score = ["0:0", "0:0", "0:0", "1:0", "1:0", "2:0"];
    let asked = 0, shown = "–";
    const s = (i: number, text: string, tone: Tone | undefined, up: boolean, open: boolean) => [[system(120, [part("p", 60, 55, "Phone", "user", { note: shown, tone: up ? undefined : tone }), part("s", 280, 55, "Server", "server", { note: score[i] })], [up ? link("p", "s", { text, tone }) : link("s", "p", { text, tone, both: k === "WebSocket", dash: !tone && open })]), row(["1", "2", "3", "4", "5", "6"], { label: "seconds", tones: { [i]: "look" } })], { "requests sent": asked }] as const;
    const say = (x: string, [sc, v]: any) => shot(x, undefined, sc, v);
    if (k === "polling") {
      say("Every second the phone asks: anything new?", s(0, "?", undefined, true, false));
      score.forEach((v, i) => { asked++; const n = v !== shown; shown = v; if ([0, 1, 3, 5].includes(i)) say(n && i ? `Second ${i + 1}: **goal!** ${v}.` : i ? `Second ${i + 1}: nothing new. A whole request for that.` : "The first answer: 0:0.", s(i, n ? v : "nothing", n ? "done" : "clash", false, false)); });
      say("Six requests, two of them brought a goal. Simple, works everywhere, and perfectly fine if ten seconds are quick enough for you.", s(5, "?", undefined, true, false));
    } else if (k === "long polling") {
      asked = 1; shown = "0:0";
      say("The phone asks, and the server **doesn't answer yet**. It holds the question until there's something to say.", s(1, "waiting", "range", true, false));
      shown = "1:0"; say("A goal. Now it answers, at once.", s(3, "1:0", "done", false, false));
      asked = 2; say("The phone immediately asks again, and the waiting starts anew.", s(4, "waiting", "range", true, false));
      shown = "2:0"; say("Two goals, two requests. But each waiting phone keeps a connection busy.", s(5, "2:0", "done", false, false));
    } else {
      asked = 1; shown = "0:0";
      say(k === "SSE" ? "**One** normal request, and the answer never ends. The server keeps writing into it when it has something." : "One normal request, and then both agree to change the language. From now on it's an **open line in both directions**.", s(0, "open", "range", false, true));
      say("Nothing happens, and nothing is sent.", s(2, "open", undefined, false, true));
      shown = "1:0"; say("A goal. The server simply says it.", s(3, "1:0", "done", false, true));
      shown = "2:0"; say("And again.", s(5, "2:0", "done", false, true));
      say(k === "SSE" ? "If the line breaks, the browser reconnects **by itself** and says what it heard last. The phone can't talk back on this line. For scores, prices and notifications, it doesn't need to." : "The phone can talk back at any time. For chats and games you need that. In return, **you** must notice broken lines and reconnect.", s(5, "open", "range", false, true));
    }
    return frames;
  },
};

export const hook: Viz = {
  title: "A webhook that arrives twice",
  code: "",
  inputs: [{ name: "your code", kind: "pick", value: "works first, answers later", options: ["works first, answers later", "saves, answers, works later"] }],
  run(k: string) {
    const { frames, shot } = film(), good = k.startsWith("saves"), done: string[] = [];
    const s = (at: string, tone: Tone, text: string, t: T = {}, back = false) => [system(110, [part("p", 60, 55, "Payments", "globe", { tone: t.p }), part("y", 280, 55, "Your shop", "server", { tone: t.y })], [back ? link("y", "p", { tone, text }) : link("p", "y", { tone, text })], [sent(1, at, tone)]), chips(done, { label: "parcels sent for order 7", empty: "none", tones: { 0: "done", 1: "clash" } })];
    shot("The payment company tells your shop: \"event 55, order 7 is paid\". **They** call **you**.", undefined, s("y", "look", "event 55", { y: "look" }));
    if (good) {
      shot("You check the signature, write down `event 55`, and answer 200. That takes ten milliseconds.", undefined, s("p", "done", "200 OK", { y: "done" }, true));
      done.push("parcel");
      shot("The parcel is packed afterwards, by a worker.", undefined, s("y", "range", "", { y: "range" }));
      shot("The network swallows your answer. So they send event 55 **again**. They must, they can't know.", undefined, s("y", "look", "event 55", { y: "look" }));
      shot("You look: 55 is written down already. Answer 200, do nothing. **One parcel.**", undefined, s("p", "done", "200 OK", { y: "done" }, true));
    } else {
      done.push("parcel");
      shot("You send the parcel, write the invoice, mail the customer. That takes twelve seconds.", undefined, s("y", "range", "waiting…", { y: "range", p: "extra" }));
      shot("They wait ten seconds, then give up: **no answer, so it failed**. And they send it again.", undefined, s("y", "clash", "event 55", { p: "clash" }));
      done.push("parcel");
      shot("You pack a **second parcel**. Everyone did what they should. Try the other order.", undefined, s("y", "clash", "", { y: "clash" }));
    }
    return frames;
  },
};

export const gate: Viz = {
  title: "One door for many services",
  code: "",
  inputs: [{ name: "a request", kind: "pick", value: "with a valid token", options: ["with a valid token", "without a token", "the 101st this minute"] }],
  run(k: string) {
    const { frames, shot } = film(), asks = ["token valid?", "under the limit?", "which service?"], stop = k.startsWith("without") ? 0 : k.startsWith("the 101") ? 1 : 9;
    const s = (at: string, i: number, tone: Tone = "look") => [system(170, [part("u", 50, 85, "Phone", "user"), part("g", 165, 85, "Gateway", "gate", { tone: at === "g" ? tone : undefined }), part("o", 290, 30, "Orders", "server", { tone: at === "o" ? "done" : undefined }), part("p", 290, 140, "Profile", "server")], [link("u", "g", { tone: at === "g" ? tone : undefined }), link("g", "o", { tone: at === "o" ? "done" : undefined }), link("g", "p")], [sent(1, at, tone)]), chips(asks, { label: "the gateway asks", tones: { ...tint({}, Array.from({ length: Math.max(0, i) }, (_, j) => j), "done"), ...(i >= 0 && i < 3 ? { [i]: tone } : {}) } })];
    shot(`The phone knows **one address**. It doesn't know how many services there are behind it. A request arrives, ${k}.`, undefined, s("u", -1));
    shot(stop === 0 ? "Who is it? No token. **401**, and the request never reaches a service." : "Who is it? The token is genuine and hasn't expired.", undefined, s("g", 0, stop === 0 ? "clash" : "look"));
    if (stop > 0) shot(stop === 1 ? "How often did this person come? 100 a minute are allowed, and this is number 101. **429**, come back later." : "How often did this person come? 12 times this minute. Fine.", undefined, s("g", 1, stop === 1 ? "clash" : "look"));
    if (stop > 1) {
      shot("`/orders/7` belongs to the order service.", undefined, s("g", 2));
      shot("The service gets it, together with \"this is user 42\". It didn't have to do any of the checks itself.", undefined, s("o", 3, "done"));
    }
    shot("Without the gateway, **every** service would need this code, in its own language, and one of them would forget it. But keep business rules out of it, or it becomes the new monolith.", undefined, s("g", 3, "range"));
    return frames;
  },
};

export const staleRace: Viz = {
  title: "How an old price gets stuck in the cache",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (db: number, ca: string, r: string, w: string, t: Tones = {}, x: Tones = {}) => [chips([["database", String(db)], ["cache", ca]], { label: "price of the lamp", tones: t }), chips([["reader", r], ["writer", w]], { tones: x })];
    shot("The usual way: read from the cache. If it's empty, take it from the database and put it in. After a change, delete it from the cache.", undefined, s(100, "empty", "–", "–"));
    shot("A reader finds the cache empty and gets **100** from the database. Then it's interrupted for a moment.", undefined, s(100, "empty", "has 100", "–", {}, { 0: "look" }));
    shot("Exactly now the price becomes 120.", undefined, s(120, "empty", "has 100", "writes 120", { 0: "look" }, { 0: "range", 1: "look" }));
    shot("And the writer deletes the entry in the cache. It's empty anyway.", undefined, s(120, "empty", "has 100", "deleted it", {}, { 0: "range", 1: "done" }));
    shot("The reader wakes up and puts its **100** into the cache.", undefined, s(120, "100", "stores 100", "–", { 1: "clash" }, { 0: "clash" }));
    shot("From now on everyone sees the old price, and nobody will delete it. Both programs were right.", undefined, s(120, "100", "–", "–", { 0: "done", 1: "clash" }));
    shot("That's why **every** entry gets a time limit, even if you delete carefully. Then the mistake heals itself after five minutes.", undefined, s(120, "gone after 5 min", "–", "–", { 0: "done", 1: "done" }));
    return frames;
  },
};

export const thirdAnswer: Viz = {
  title: "Yes, no, and silence",
  code: "",
  inputs: [{ name: "what really happened", kind: "pick", value: "the request was lost", options: ["the request was lost", "the server crashed", "the answer was lost"] }],
  run(k: string) {
    const { frames, shot } = film(), n = k.includes("request") ? 0 : k.includes("crashed") ? 1 : 2;
    const s = (see: boolean, t: T, l: any[], at: any[] = [], paid = "") => [system(130, [part("c", 60, 60, "Your app", "server", { tone: t.c }), part("b", 280, 60, see ? "Bank" : "?", "db", { tone: t.b, note: see ? paid : "" })], l, at)];
    shot("Your app asks the bank to pay ₹500.", undefined, s(false, { c: "look" }, [link("c", "b", { text: "pay 500", tone: "look" })]));
    shot("Then: **nothing**. No yes, no no. After five seconds the app gives up waiting.", undefined, s(false, { c: "clash" }, [link("c", "b", { text: "…", dash: true })]));
    shot("Now look behind the curtain. " + ["The request never arrived. **Not paid.**", "The bank got it and crashed in the middle of the work. **Perhaps paid.**", "The bank paid, and its answer got lost. **Paid.**"][n], undefined, s(true, { c: "extra", b: n === 1 ? "clash" : n === 2 ? "done" : undefined }, n === 0 ? [link("c", "b", { text: "lost", tone: "clash", dash: true })] : n === 1 ? [link("c", "b", { text: "pay 500" })] : [link("b", "c", { text: "lost", tone: "clash", dash: true })], [], ["not paid", "unknown", "paid"][n]));
    shot("Your app sees the **same silence** in all three cases. Try the others: the first two pictures don't change.", undefined, s(false, { c: "clash" }, [link("c", "b", { text: "…", dash: true })]));
    shot("So a timeout never means \"it didn't happen\". It means \"I don't know\". Ask again with the **same number**, and make the bank notice that it's the same.", undefined, s(true, { c: "done", b: "done" }, [link("c", "b", { text: "pay 500, #81", tone: "done" })], [], "paid once"));
    return frames;
  },
};

export const heartbeat: Viz = {
  title: "Dead, or just slow?",
  code: "",
  inputs: [{ name: "declared dead after (missed beats)", kind: "int", value: "3", min: 1, max: 6 }, { name: "the server", kind: "pick", value: "is only slow for 4 s", options: ["is only slow for 4 s", "is really dead"] }],
  run(limit: number, k: string) {
    const { frames, shot } = film(), slow = k.startsWith("is only"), beats: string[] = [];
    let missed = 0, dead = false;
    const s = () => [row([...beats, ...Array(9 - beats.length).fill("")], { label: "one heartbeat a second", tones: Object.fromEntries(beats.map((b, i) => [i, b === "♥" ? "done" : "clash"])) as Tones }), chips([["missed", missed], ["verdict", dead ? "dead" : missed ? "hmm" : "alive"]], { tones: { 1: dead ? "clash" : missed ? "extra" : "done" } })];
    shot(`A server says "I'm here" every second. After **${limit}** missed beat${limit === 1 ? "" : "s"}, we call it dead and give its work to another.`, undefined, s());
    for (let i = 0; i < 9; i++) {
      const ok = i < 2 || (slow && i > 5);
      beats.push(ok ? "♥" : "–");
      const was = dead;
      if (ok) missed = 0; else missed++;
      if (missed >= limit) dead = true;
      if (i === 1) shot("All is well.", undefined, s());
      else if (!ok && missed === 1 && limit > 1) shot("A beat is missing. That happens.", undefined, s());
      else if (dead && !was) shot(`${missed} missing. **Verdict: dead.** Its work moves to another server.${slow ? "" : " This time that's right."}`, undefined, s());
      else if (ok && i === 6) { shot(dead ? "But there it is again! It was only busy cleaning its memory. Now **two** servers believe they have the job. That's worse than a short break." : "There it is again. Good that we waited.", undefined, s()); if (!dead) break; else break; }
    }
    shot(slow ? (dead ? "A higher limit would have waited. But then a **really** dead server is noticed later." : "The price of this patience: a really dead server stays unnoticed for as long.") : `It took ${limit} second${limit === 1 ? "" : "s"} to notice. A lower limit is quicker, and wrong more often. Try the slow one.`, undefined, s());
    return frames;
  },
};

export const onlyOnce: Viz = {
  title: "The second click",
  code: "",
  inputs: [{ name: "the request carries", kind: "pick", value: "nothing", options: ["nothing", "a key"] }],
  run(k: string) {
    const { frames, shot } = film(), key = k === "a key";
    const s = (paid: number, keys: [string, string][], text: string, tone: Tone, back = false, dash = false) => [system(110, [part("p", 60, 50, "Phone", "user"), part("s", 280, 50, "Payment", "server")], [back ? link("s", "p", { text, tone, dash }) : link("p", "s", { text, tone })]), chips([["taken from the card", `₹${paid}`]], { tones: { 0: paid > 500 ? "clash" : paid ? "done" : undefined } }), ...(key ? [chips(keys, { label: "keys the server has seen", empty: "none", tones: { 0: "range" } })] : [])];
    shot(key ? "Before the first try, the phone makes up a random **key**, `a81`, and sends it along." : "Someone pays ₹500.", undefined, s(0, [], key ? "pay 500, a81" : "pay 500", "look"));
    shot(key ? "The server takes the money, and writes down the key **with the answer**, in the same transaction." : "The server takes the money.", undefined, s(500, [["a81", "ok, 500"]], key ? "pay 500, a81" : "pay 500", "done"));
    shot("The answer is lost in a tunnel. The phone shows a spinning wheel.", undefined, s(500, [["a81", "ok, 500"]], "ok", "clash", true, true));
    shot("So the phone, or the impatient thumb, tries again.", undefined, s(500, [["a81", "ok, 500"]], key ? "pay 500, a81" : "pay 500", "look"));
    if (key) shot("The server knows `a81`. It does nothing and gives the **stored answer**. Paid once, however often it's sent.", undefined, s(500, [["a81", "ok, 500"]], "ok, 500", "done", true));
    else shot("For the server that's a new payment. **₹1,000.** It couldn't know. Try it with a key.", undefined, s(1000, [], "ok", "clash", true));
    return frames;
  },
};

export const merge: Viz = {
  title: "Two phones, one shopping list, no network",
  code: "",
  inputs: [{ name: "on conflict", kind: "pick", value: "the last one wins", options: ["the last one wins", "merge"] }],
  run(k: string) {
    const { frames, shot } = film(), lww = k !== "merge";
    const s = (a: string[], b: string[], t: Tones = {}, x: Tones = {}) => [chips(a, { label: "Asha's phone", tones: t }), chips(b, { label: "Ravi's phone", tones: x })];
    shot("Asha and Ravi share a list. Both are in a shop without network.", undefined, s(["milk"], ["milk"]));
    shot("Asha adds eggs, a minute later Ravi adds bread. Each phone accepts it at once. Waiting for the other one isn't possible.", undefined, s(["milk", "eggs"], ["milk", "bread"], { 1: "look" }, { 1: "look" }));
    if (lww) {
      shot("Back online. The rule: **the newer list wins**. Ravi's was later.", undefined, s(["milk", "eggs"], ["milk", "bread"], { 1: "clash" }, { 0: "done", 1: "done" }));
      shot("Both show the same now. That was the promise. But the **eggs are gone**, and nobody was told. For a profile picture that's fine, for a list it isn't.", undefined, s(["milk", "bread"], ["milk", "bread"]));
    } else {
      shot("Back online. They don't exchange lists, but **what was added**, each entry with its own number.", undefined, s(["milk", "eggs", "bread"], ["milk", "bread", "eggs"], { 2: "look" }, { 2: "look" }));
      shot("Put together, in any order, twice or once: the result is always the same. **Nothing is lost.** Data made like this is called a CRDT.", undefined, s(["bread", "eggs", "milk"], ["bread", "eggs", "milk"], { 0: "done", 1: "done", 2: "done" }, { 0: "done", 1: "done", 2: "done" }));
      shot("It doesn't work for everything. If only one seat is left, two people can't both have it, however cleverly you merge.", undefined, s(["seat 12: Asha"], ["seat 12: Ravi"], { 0: "clash" }, { 0: "clash" }));
    }
    return frames;
  },
};

export const ack: Viz = {
  title: "The worker dies in the middle of a job",
  code: "",
  inputs: [{ name: "the worker says \"done\"", kind: "pick", value: "when it takes the job", options: ["when it takes the job", "when the job is finished"] }],
  run(k: string) {
    const { frames, shot } = film(), early = k.startsWith("when it");
    const s = (q: string[], a: string, b: string, sent_: string[], t: Tones = {}, x: Tones = {}) => [row([...q, ...Array(3 - q.length).fill("")], { label: "queue", tones: t }), chips([["worker 1", a], ["worker 2", b]], { tones: x }), chips(sent_, { label: "emails sent", empty: "none", tones: { 0: "done" } })];
    shot("Three emails wait in the queue.", undefined, s(["A", "B", "C"], "idle", "idle", []));
    if (early) {
      shot("Worker 1 takes A and confirms at once. The queue **forgets** A.", undefined, s(["B", "C"], "has A", "idle", [], {}, { 0: "look" }));
      shot("Then its machine loses power.", undefined, s(["B", "C"], "dead, had A", "idle", [], {}, { 0: "clash" }));
      shot("Worker 2 goes on with B and C. **A is gone.** No error, no trace, only a customer who waits.", undefined, s([], "dead", "done", ["B", "C"], {}, { 0: "clash", 1: "done" }));
      shot("That's the default in Celery. For jobs that matter, set `acks_late=True`.", undefined, s([], "dead", "done", ["B", "C"], {}, { 0: "clash" }));
    } else {
      shot("Worker 1 takes A. The queue lends it out, but **keeps** it.", undefined, s(["A lent", "B", "C"], "has A", "idle", [], { 0: "range" }, { 0: "look" }));
      shot("Its machine loses power. The confirmation never comes.", undefined, s(["A lent", "B", "C"], "dead, had A", "idle", [], { 0: "clash" }, { 0: "clash" }));
      shot("So the queue offers A again, and worker 2 takes it.", undefined, s(["A lent", "B", "C"], "dead", "has A", [], { 0: "range" }, { 0: "clash", 1: "look" }));
      shot("All three are sent. But if worker 1 had died **after** sending and before confirming, A would go out twice. So a job must be able to bear a second run.", undefined, s([], "dead", "done", ["A", "B", "C"], {}, { 1: "done" }));
    }
    return frames;
  },
};

export const poison: Viz = {
  title: "One bad message blocks the road",
  code: "",
  inputs: [{ name: "on failure", kind: "pick", value: "try it again at once", options: ["try it again at once", "move it aside"] }],
  run(k: string) {
    const { frames, shot } = film(), block = k.startsWith("try"), all = ["1", "2", "3", "4", "5"];
    const s = (done: number[], cur: number, tone: Tone, side: string[] = [], tries = 0) => [[row(all, { label: "messages, in order", tones: { ...tint({}, done, "done"), [cur]: tone } }), ...(block ? [] : [chips(side, { label: "retry later", empty: "empty", tones: { 0: "extra" } })])], { tries, "messages waiting": 5 - done.length - side.length }] as const;
    const say = (x: string, [sc, v]: any) => shot(x, undefined, sc, v);
    say("Messages are handled strictly in order. Number 1 works.", s([0], 0, "done", [], 1));
    say("Number 2 fails. Its customer doesn't exist.", s([0], 1, "clash", [], 1));
    if (block) {
      say("Try again. Fails again, of course. The customer still doesn't exist.", s([0], 1, "clash", [], 50));
      say("Behind it, 3, 4 and 5 wait. Tomorrow it'll be a million. **One bad message has stopped everything.**", s([0], 1, "clash", [], 100000));
    } else {
      say("It's put into a second line: **try again in a minute**. The road is free.", s([0], 1, "extra", ["2"], 1));
      say("3, 4 and 5 go through.", s([0, 2, 3, 4], 1, "extra", ["2"], 1));
      say("After a few tries it lands with the **dead letters**, where a person looks at it. An alarm tells them.", s([0, 2, 3, 4], 1, "out", ["2 → dead letters"], 4));
      say("The price: 3 was handled **before** 2. If both belong to the same order, that may be wrong. Then hold back all messages with that order's key, and only those.", s([0, 2, 3, 4], 1, "out", ["2 → dead letters"], 4));
    }
    return frames;
  },
};

export const listeners: Viz = {
  title: "Adding one more thing after an order",
  code: "",
  inputs: [{ name: "services talk by", kind: "pick", value: "calls", options: ["calls", "events"] }],
  run(k: string) {
    const { frames, shot } = film(), calls = k === "calls";
    const s = (n: number, t: T = {}) => { const p = [["i", "Invoices"], ["m", "Email"], ["l", "Loyalty"]].slice(0, n); return [system(210, [part("o", 55, 105, "Orders", "server", { tone: t.o }), ...(calls ? [] : [part("b", 170, 105, "order placed", "queue", { tone: t.b, w: 86 })]), ...p.map(([id, x], i) => part(id, 285, 35 + i * 70, x, "fn", { tone: t[id] }))], [...(calls ? [] : [link("o", "b")]), ...p.map(([id]) => (calls ? link("o", id) : link("b", id, { tone: t[id] === "done" ? "done" : undefined })))])]; };
    shot(calls ? "After an order, the order service **calls** invoices and email. It knows both, their addresses and their forms." : "After an order, the order service only says **\"order placed\"**. It doesn't know who listens.", undefined, s(2));
    shot("Now marketing wants loyalty points.", undefined, s(3, { l: "look" }));
    if (calls) {
      shot("The **order team** must change its code, test it and release it, for something that isn't its business. Next month it's the statistics.", undefined, s(3, { o: "clash", l: "look" }));
      shot("And if loyalty is down, the order hangs. The most important service depends on the least important one.", undefined, s(3, { o: "clash", l: "clash" }));
    } else {
      shot("The loyalty team subscribes. **Nobody else changes a line.**", undefined, s(3, { l: "done", o: "done" }));
      shot("Is loyalty down? The events wait for it. Orders notice nothing.", undefined, s(3, { l: "clash", b: "range", o: "done" }));
      shot("The other side: \"what happens after an order?\" is no longer written **anywhere** in one place. Draw it, and give every order a number that you can follow.", undefined, s(3, { b: "extra" }));
    }
    return frames;
  },
};

export const replay: Viz = {
  title: "Keep what happened, compute what is",
  code: "",
  inputs: [{ name: "balance after event", kind: "int", value: "4", min: 1, max: 6 }],
  run(n: number) {
    const { frames, shot } = film(), e: [string, number][] = [["opened", 0], ["paid in", 500], ["paid out", -120], ["paid in", 80], ["fee", -10], ["fee undone", 10]];
    const s = (hi: number, bal: any, tone: Tone = "range") => [grid(e.map(([a, b], i) => [i + 1, a, b]), { top: ["no.", "event", "amount"], label: "events, only ever added at the end", tones: Object.assign({}, ...e.map((_, i) => (i < hi ? wholeRow(i, 3, i === hi - 1 ? "look" : tone) : wholeRow(i, 3, "out")))) }), chips([["balance", bal]], { tones: { 0: "done" } })];
    shot("An ordinary table stores the balance: 460. **How** it came about, it has forgotten. Here we store each event, and no balance at all.", undefined, [s(6, "?")[0]]);
    let b = 0;
    for (let i = 0; i < n; i++) { b += e[i][1]; shot(i ? `Event ${i + 1}, ${e[i][0]}: ${e[i][1] > 0 ? "+" : ""}${e[i][1]}. The balance is **${b}**.` : "Start at zero and play them one after the other.", undefined, s(i + 1, b)); }
    shot(`After event ${n}: ${b}. You can ask for **any** moment in the past.${n < 5 ? " Try 6." : " The fee was a mistake. It wasn't deleted. A second event takes it back, like in a bookkeeper's ledger."}`, undefined, s(n, b));
    shot("With a million events, you'd wait. So save the balance now and then as a **snapshot**, and play only what came after it.", undefined, s(n, b));
    return frames;
  },
};

export const plug: Viz = {
  title: "The core doesn't know its database",
  code: "",
  inputs: [{ name: "today we need", kind: "pick", value: "PostgreSQL", options: ["PostgreSQL", "a quick test", "another provider"] }],
  run(k: string) {
    const { frames, shot } = film(), name = k === "PostgreSQL" ? "PostgreSQL" : k === "a quick test" ? "A dict" : "DynamoDB";
    const s = (a: string, t: T = {}, wrong = false) => [system(200, [part("w", 50, 100, "Web", "globe", { tone: t.w, w: 66 }), part("c", 160, 65, "Rules", "brain", { tone: t.c, w: 90 }), part("p", 160, 150, "Port: save()", "gate", { tone: t.p, w: 90 }), part("d", 285, 150, a, "db", { tone: t.d, w: 86 })], [link("w", "c"), link("c", "p"), ...(wrong ? [] : [link("d", "p", { tone: t.d ? "look" : undefined })])], [], [area(104, 14, 112, 178, "core")])];
    shot("In the middle: the rules of your business. \"A booking may not overlap.\" No SQL, no HTTP.", undefined, s("", { c: "look" }, true).map((b: any) => ({ ...b, parts: b.parts.filter((x: any) => x.id === "c" || x.id === "w"), links: b.links.slice(0, 1) })));
    shot("The core must store something. It says **what it needs**, not how: `save(booking)`. That's a port, a socket in the wall.", undefined, s("", { p: "look" }, true).map((b: any) => ({ ...b, parts: b.parts.filter((x: any) => x.id !== "d") })));
    shot(`Outside, someone builds a **plug** that fits. Today: ${k === "a quick test" ? "a simple dictionary in memory" : name}. The arrow points **inwards**: the plug knows the core, not the other way round.`, undefined, s(name, { d: "look" }));
    shot(k === "a quick test" ? "The tests of the rules now run in milliseconds, without any database." : k === "another provider" ? "One new plug, and the rules weren't touched. Honestly: that happens rarely. The quick tests are the everyday gain." : "Change a table, and you change the plug. The rules don't notice.", undefined, s(name, { c: "done", d: "done", p: "done" }));
    shot("For a small app that only reads and writes rows, this is too much. It pays when there **are** rules worth protecting.", undefined, s(name, { c: "range" }));
    return frames;
  },
};

export const words: Viz = {
  title: "One word, three meanings",
  code: "",
  run() {
    const { frames, shot } = film(), g = (rows: any[], label: string, t: Tones = {}) => grid(rows, { label, tones: t });
    shot("Everyone in the company says \"product\". So we build **one** product class.", undefined, [chips(["number", "name", "photo", "price", "tax", "discount", "weight", "shelf", "supplier"], { label: "Product", tones: {} })]);
    shot("Sales changes the discount, and the warehouse's label printer breaks. **Everybody depends on everything.**", undefined, [chips(["number", "name", "photo", "price", "tax", "discount", "weight", "shelf", "supplier"], { label: "Product", tones: { 5: "look", 6: "clash", 7: "clash" } })]);
    shot("Listen to people. In the **shop**, a product is something with a photo and a description.", undefined, [g([["number", "name", "photo"]], "product in the shop", wholeRow(0, 3, "look"))]);
    shot("In the **warehouse**, it's something heavy on a shelf. For **billing**, it's a price with a tax rate.", undefined, [g([["number", "name", "photo"]], "product in the shop"), g([["number", "weight", "shelf"]], "product in the warehouse", wholeRow(0, 3, "look")), g([["number", "price", "tax"]], "product in billing", wholeRow(0, 3, "extra"))]);
    shot("Three models, each small and complete. Only the **number** is shared. These borders are called bounded contexts, and they're good borders for modules and teams.", undefined, [g([["number", "name", "photo"]], "product in the shop", { "0,0": "done" }), g([["number", "weight", "shelf"]], "product in the warehouse", { "0,0": "done" }), g([["number", "price", "tax"]], "product in billing", { "0,0": "done" })]);
    return frames;
  },
};

export const strangler: Viz = {
  title: "Replacing an old system while it runs",
  code: "",
  run() {
    const { frames, shot } = film(), parts = ["search", "cart", "orders", "users"];
    const s = (moved: number, t: Tones = {}, proxy = true, u: Tones = {}) => [...(proxy ? [chips([["proxy", `${moved} of 4 go to the new one`]], { tones: { 0: "range" } })] : []), row(parts.map((p, i) => (i < moved ? "" : p)), { label: "old system", tones: t }), row(parts.map((p, i) => (i < moved ? p : "")), { label: "new system", tones: u })];
    shot("An old shop, ten years old, that nobody likes to touch. The dream: write it again and switch over on one day.", undefined, s(0, {}, false).slice(0, 1));
    shot("That dream often ends after two years: the old one has moved on meanwhile, and the switch is one huge risk.", undefined, s(0, { 0: "clash", 1: "clash", 2: "clash", 3: "clash" }, false).slice(0, 1));
    shot("Instead: put a **proxy** in front. At first it sends everything to the old one. Nothing changes, and that's the point.", undefined, s(0));
    shot("Build **one** part anew, the search. Send 1% of the visitors there, compare, then all of them.", undefined, s(1, {}, true, { 0: "look" }));
    shot("It goes wrong? One line in the proxy, and the old search is back.", undefined, s(1, {}, true, { 0: "extra" }));
    shot("The next part. At **every** step the shop works, and you could stop here and still have gained something.", undefined, s(2, {}, true, { 0: "done", 1: "look" }));
    shot("At the end nobody calls the old one any more. Switch it off. That's the step many forget.", undefined, s(4, {}, true, { 0: "done", 1: "done", 2: "done", 3: "done" }));
    return frames;
  },
};

export const sidecar: Viz = {
  title: "What a sidecar takes off your hands",
  code: "",
  run() {
    const { frames, shot } = film();
    const s = (on: boolean, t: T = {}, l: any = {}, text = "") => [system(230, [part("a", 70, 60, "Orders", "server", { tone: t.a }), part("b", 270, 60, "Payments", "server", { tone: t.b }), ...(on ? [part("x", 70, 175, "Sidecar", "gate", { tone: t.x }), part("y", 270, 175, "Sidecar", "gate", { tone: t.y })] : [])], on ? [link("a", "x"), link("x", "y", { text, ...l }), link("y", "b")] : [link("a", "b", { text, ...l })], [], on ? [area(18, 8, 104, 214, "one pod"), area(218, 8, 104, 214, "one pod")] : [])];
    shot("Orders calls Payments. A simple call, but in real life it needs encryption, time limits, retries, and numbers for the dashboard.", undefined, s(false, {}, {}, "call"));
    shot("So this code goes into **every** service. In Python, in Go, in Java, each a bit different, and one team forgets it.", undefined, s(false, { a: "clash", b: "clash" }, { tone: "clash" }, "call"));
    shot("The idea: put a small **proxy** next to each service. The service speaks plain HTTP to its neighbour, on the same machine.", undefined, s(true, { x: "look", y: "look" }));
    shot("The two sidecars talk to each other: **encrypted**, and each has proved who it is.", undefined, s(true, { x: "done", y: "done" }, { tone: "done" }, "mTLS"));
    shot("Payments doesn't answer? The sidecar waits as long as you've set, tries once more, and counts. Orders notices none of it.", undefined, s(true, { x: "look", y: "clash", b: "clash" }, { tone: "look" }, "retry"));
    shot("The price: two more stops for each call, memory for every sidecar, and one more system to understand. With five services, a library is enough.", undefined, s(true, { x: "extra", y: "extra" }));
    return frames;
  },
};

export const regions: Viz = {
  title: "Two regions: who may write?",
  code: "",
  inputs: [{ name: "shape", kind: "pick", value: "one active, one waiting", options: ["one active, one waiting", "each for its own people", "both write everything"] }],
  run(k: string) {
    const { frames, shot } = film(), n = k.startsWith("one") ? 0 : k.startsWith("each") ? 1 : 2;
    const s = (t: T, l: any[], notes: [string, string] = ["", ""]) => [system(190, [part("i", 60, 40, "In India", "user"), part("e", 280, 40, "In Europe", "user"), part("m", 60, 145, "Mumbai", "db", { tone: t.m, note: notes[0] }), part("f", 280, 145, "Frankfurt", "db", { tone: t.f, note: notes[1] })], l)];
    if (n === 0) {
      shot("All writes go to Mumbai. Frankfurt copies along and waits.", undefined, s({ m: "done", f: "range" }, [link("i", "m"), link("e", "m"), link("m", "f", { text: "copy", dash: true })]));
      shot("There's one truth, so no conflicts. But every click from Europe travels to India and back: **over 100 ms**, each time.", undefined, s({ m: "done", f: "range" }, [link("i", "m"), link("e", "m", { tone: "clash", text: "far" }), link("m", "f", { dash: true })]));
      shot("Mumbai fails. Frankfurt takes over within minutes. What hadn't been copied yet is lost. And **practise it**: a second region that never worked for real rarely works in an emergency.", undefined, s({ m: "clash", f: "done" }, [link("i", "f", { tone: "look" }), link("e", "f", { tone: "look" })]));
    } else if (n === 1) {
      shot("Each customer has a **home**. Asha's data lives in Mumbai, Lena's in Frankfurt.", undefined, s({ m: "done", f: "done" }, [link("i", "m", { tone: "done" }), link("e", "f", { tone: "done" })], ["Asha", "Lena"]));
      shot("Everyone writes close by, and still each row has only one master. It also helps with laws that say where data must stay.", undefined, s({ m: "done", f: "done" }, [link("i", "m", { tone: "done" }), link("e", "f", { tone: "done" })], ["Asha", "Lena"]));
      shot("It becomes difficult when Asha sends something **to Lena**, or moves to Berlin.", undefined, s({ m: "look", f: "look" }, [link("i", "m"), link("m", "f", { tone: "clash", text: "?", both: true }), link("e", "f")], ["Asha", "Lena"]));
    } else {
      shot("Both regions accept every write and tell each other afterwards. Quick for all, and one may fail without anyone noticing.", undefined, s({ m: "done", f: "done" }, [link("i", "m"), link("e", "f"), link("m", "f", { both: true, dash: true })]));
      shot("Then two people change **the same** row at the same moment, before the regions have talked.", undefined, s({ m: "look", f: "look" }, [link("i", "m", { tone: "look" }), link("e", "f", { tone: "look" }), link("m", "f", { both: true, dash: true })], ["price 100", "price 90"]));
      shot("Who's right? The database can't know. You need a rule for **every** kind of data. Use this only where you have one.", undefined, s({ m: "clash", f: "clash" }, [link("m", "f", { tone: "clash", text: "?", both: true })], ["price 100", "price 90"]));
    }
    return frames;
  },
};

export const token: Viz = {
  title: "Why nobody can change a token",
  code: "",
  inputs: [{ name: "Asha", kind: "pick", value: "uses her token", options: ["uses her token", "makes herself admin"] }],
  run(k: string) {
    const { frames, shot } = film(), bad = k.startsWith("makes");
    const s = (role: string, sig: string, server: string, t: Tones = {}, x?: Tone) => [chips([["user", "asha"], ["role", role], ["valid until", "15:00"], ["signature", sig]], { label: "the token. Anyone can read it", tones: t }), chips([["server", server]], { tones: { 0: x } })];
    shot("Asha logs in. The server writes down who she is, and **signs** it with a secret key that only it knows.", undefined, s("user", "9f3c", "signs it", { 3: "look" }, "look"));
    shot("It gives her the token and **forgets** it. Nothing is stored. Asha sends it along with every request.", undefined, s("user", "9f3c", "–"));
    if (bad) {
      shot("The text isn't secret, only coded. So Asha changes `user` into `admin`. That takes a minute.", undefined, s("admin", "9f3c", "–", { 1: "clash" }));
      shot("The server computes the signature again, from what's written there now: `b27e`. In the token it says `9f3c`.", undefined, s("admin", "9f3c", "expects b27e", { 1: "clash", 3: "clash" }, "look"));
      shot("They differ. **Refused.** For a matching signature she'd need the secret key.", undefined, s("admin", "9f3c", "401", { 3: "clash" }, "clash"));
    } else {
      shot("The server computes the signature again: `9f3c`. It matches, so nobody has touched the text. **No question to the database.**", undefined, s("user", "9f3c", "ok, it's asha", { 3: "done" }, "done"));
      shot("At 14:10 Asha is fired. The token is genuine and valid until 15:00, so she still gets in. **You can't call it back.**", undefined, s("user", "9f3c", "ok, it's asha", { 2: "clash" }, "clash"));
      shot("So let it live only for minutes, and give it out again with a second token that **is** checked in the database.", undefined, s("user", "9f3c", "15 minutes only", { 2: "done" }, "done"));
    }
    return frames;
  },
};

export const ranges: Viz = {
  title: "One table on many machines",
  code: "",
  run() {
    const { frames, shot } = film(), top = ["node 1", "node 2", "node 3", "node 4"];
    const s = (r: string[][], side: string[], t: Tones = {}) => [grid(r, { top, side, label: "* leads the range, the others hold copies", tones: t })];
    shot("A table is cut into **ranges** by its key: a to m, n to z. You don't see it. To you, it's one table with SQL.", undefined, s([["*", "+", "+", ""], ["", "+", "*", "+"]], ["a–m", "n–z"]));
    shot("Each range has three copies on different machines, and one of them **leads**.", undefined, s([["*", "+", "+", ""], ["", "+", "*", "+"]], ["a–m", "n–z"], { "0,0": "look", "1,2": "look", "0,1": "range", "0,2": "range", "1,1": "range", "1,3": "range" }));
    shot("A write for `kiran` goes to the leader of a–m. It's valid as soon as **two of three** have it. That's one trip over the network for each commit.", undefined, s([["*", "+", "+", ""], ["", "+", "*", "+"]], ["a–m", "n–z"], { "0,0": "done", "0,1": "done", "0,2": "extra" }));
    shot("The range a–m gets too large. It **splits by itself**, and the new part moves to a machine with room.", undefined, s([["*", "+", "+", ""], ["+", "", "+", "*"], ["", "+", "*", "+"]], ["a–f", "g–m", "n–z"], { ...wholeRow(0, 4, "look"), ...wholeRow(1, 4, "look") }));
    shot("Node 1 fails. Each range still has two copies, so a new leader is chosen, and new copies are made elsewhere.", undefined, s([["", "*", "+", "+"], ["", "+", "+", "*"], ["", "+", "*", "+"]], ["a–f", "g–m", "n–z"], { "0,0": "clash", "1,0": "clash", "2,0": "clash", "0,1": "done", "0,3": "done", "1,1": "done" }));
    shot("What stays expensive: a transaction that touches **several** ranges, and keys that only grow, because then all new rows go to the last range.", undefined, s([["", "*", "+", "+"], ["", "+", "+", "*"], ["", "+", "*", "+"]], ["a–f", "g–m", "n–z"], wholeRow(2, 4, "clash")));
    return frames;
  },
};

export const nines: Viz = {
  title: "In a row it gets worse, side by side it gets better",
  code: "",
  inputs: [{ name: "each part is up, %", kind: "pick", value: "99", options: ["99", "99.9"] }],
  run(p: string) {
    const { frames, shot } = film(), a = Number(p) / 100, t = (x: number) => { const h = (1 - x) * 8760; return h > 48 ? `${Math.round(h / 24)} days` : h >= 1 ? `${h.toFixed(1)} hours` : h * 60 >= 1 ? `${Math.round(h * 60)} minutes` : `${Math.round(h * 3600)} seconds`; }, pc = (x: number) => `${Number((x * 100).toFixed(4))}%`;
    const s = (cols: string[][], x: number, tones: T = {}) => [system(170, cols.flatMap((c, i) => c.map((id, j) => part(id, 60 + (i * 220) / Math.max(1, cols.length - 1), c.length > 1 ? 45 + j * 80 : 85, id.replace(/\d/, ""), i === cols.length - 1 && cols.length > 1 ? "db" : i ? "server" : "split", { tone: tones[id] }))), cols.slice(1).flatMap((c, i) => cols[i].flatMap((x) => c.map((y) => link(x, y))))), chips([["up", pc(x)], ["down in a year", t(x)]], { tones: { 1: x < a ? "clash" : "done" } })];
    shot(`One part that works ${p}% of the time. Sounds good. In a year it's down for **${t(a)}**.`, undefined, s([["App"]], a));
    shot(`Three parts in a row, and all are needed: ${p}% × ${p}% × ${p}%. Every part that you add to the row makes it **worse**.`, undefined, s([["Balancer"], ["App"], ["DB"]], a ** 3));
    const b = 1 - (1 - a) ** 2;
    shot(`Now each of them **twice**. A pair is only down when both are: ${pc(1 - a)} of ${pc(1 - a)} of the time.`, undefined, s([["Balancer1", "Balancer2"], ["App1", "App2"], ["DB1", "DB2"]], b ** 3, { Balancer2: "look", App2: "look", DB2: "look" }));
    shot("The sum has a catch: it only holds if they fail **independently**. Two servers with the same bad release, or on the same power line, fall together.", undefined, s([["Balancer1", "Balancer2"], ["App1", "App2"], ["DB1", "DB2"]], b ** 3, { App1: "clash", App2: "clash" }));
    return frames;
  },
};

export const chat: Viz = {
  title: "One tick, two ticks",
  code: "",
  inputs: [{ name: "Ravi is", kind: "pick", value: "online", options: ["online", "in a tunnel"] }],
  run(k: string) {
    const { frames, shot } = film(), on = k === "online";
    const s = (at: string, tone: Tone, ticks: string, t: T, l: any[] = []) => [system(220, [part("a", 55, 45, "Asha", "user", { note: ticks }), part("s1", 170, 45, "Server 1", "server", { tone: t.s1 }), part("d", 170, 170, "Messages", "db", { tone: t.d }), part("s2", 285, 110, "Server 2", "server", { tone: t.s2 }), part("r", 285, 190, "Ravi", "user", { tone: t.r })], [link("a", "s1"), link("s1", "d"), link("s1", "s2"), link("s2", "r", { dash: !on }), ...l], [sent(1, at, tone)])];
    shot("Asha writes \"hi\". Her phone holds an open line to server 1.", undefined, s("s1", "look", "", { s1: "look" }));
    shot("First of all, the message is **stored**. Only then does she get one tick: ✓ it can't get lost any more.", undefined, s("d", "done", "✓", { d: "done" }));
    shot("Where's Ravi? His phone hangs on **another** server. A small table knows which one, and server 1 passes it on.", undefined, s("s2", "look", "✓", { s2: "look" }));
    if (on) {
      shot("Server 2 sends it down his line. His phone confirms, and Asha gets the second tick ✓✓.", undefined, s("r", "done", "✓✓", { r: "done" }));
      shot("The quick way through the servers is only an extra. **The truth is in the store.**", undefined, s("r", "done", "✓✓", { d: "done" }));
    } else {
      shot("The line is dead. Nothing gets through, and **that's all right**.", undefined, s("s2", "clash", "✓", { s2: "clash", r: "out" }));
      shot("Ravi comes out of the tunnel. His phone connects, perhaps to a different server, and asks: \"the last one I have is number 41. What came after it?\"", undefined, s("d", "look", "✓", { d: "look", r: "look" }, [link("r", "d", { tone: "look", text: "after 41?" })]));
      shot("He gets everything he missed, in the right order. Asha sees ✓✓. The same question also repairs every other kind of gap.", undefined, s("r", "done", "✓✓", { d: "done", r: "done" }, [link("d", "r", { tone: "done", text: "42, 43" })]));
    }
    return frames;
  },
};

export const lagGame: Viz = {
  title: "A game with 100 milliseconds of delay",
  code: "",
  inputs: [{ name: "your phone", kind: "pick", value: "waits for the server", options: ["waits for the server", "moves at once"] }],
  run(k: string) {
    const { frames, shot } = film(), guess = k !== "waits for the server";
    const line = (label: string, at: number, tone: Tone, wall = -1) => row(Array.from({ length: 8 }, (_, i) => (i === at ? "●" : i === wall ? "▮" : "")), { label, tones: { [at]: tone, ...(wall >= 0 ? { [wall]: "out" as Tone } : {}) } });
    const s = (me: number, sv: number, t: Tone, u: Tone = "done", wall = -1) => [line("what you see", me, t, guess ? -1 : wall), line("what's true, on the server", sv, u, wall)];
    shot("You press \"right\". The press travels 50 ms to the server, and its answer 50 ms back.", undefined, s(2, 2, "look"), { time: "0 ms" });
    if (guess) {
      shot("Your phone **doesn't wait**. It knows the rules too, and moves you immediately. It feels like a game on your own machine.", undefined, s(3, 2, "done"), { time: "1 ms" });
      shot("The server gets the press, checks it, and moves you as well.", undefined, s(4, 3, "done"), { time: "50 ms" });
      shot("Usually both agree, and you never notice. But here stands a wall that someone has just built. The server says: you're at 3.", undefined, s(5, 3, "look", "clash", 4), { time: "100 ms" });
      shot("The server is always right. Your phone goes back to 3 and replays what you've pressed since then. A tiny jerk, and it's true again.", undefined, s(3, 3, "clash", "done", 4), { time: "101 ms" });
    } else {
      shot("The server moves you. You see nothing of it yet.", undefined, s(2, 3, "clash"), { time: "50 ms" });
      shot("Now it arrives, and you move. A **tenth of a second** after pressing. Everyone can feel that, it's like walking through honey.", undefined, s(3, 3, "done"), { time: "100 ms" });
      shot("Then trust the phone alone? No. Then someone writes a phone that says \"I'm at the finish\". Try the other one.", undefined, s(7, 3, "clash"), { time: "100 ms" });
    }
    return frames;
  },
};

export const shortCode: Viz = {
  title: "From a number to a short code",
  code: "",
  inputs: [{ name: "number of the link", kind: "int", value: "125000000", min: 0, max: 999999999 }],
  run(n: number) {
    const { frames, shot } = film(), abc = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", out: string[] = [];
    const s = (x: number, hot = false) => [chips([["left to convert", x.toLocaleString("en-US")]], {}), row(out.length ? out : [""], { label: "the code, from the back", tones: hot ? { 0: "look" } : {} })];
    shot(`The database numbers every link. This is number ${n.toLocaleString("en-US")}. Too long to type. We have 62 signs: digits, small and capital letters.`, undefined, s(n));
    let x = n;
    do { const r = x % 62, q = Math.floor(x / 62); out.unshift(abc[r]); shot(`${x.toLocaleString("en-US")} ÷ 62 = ${q.toLocaleString("en-US")}, remainder **${r}**. Sign number ${r} is \`${abc[r]}\`.`, undefined, s(q, true)); x = q; } while (x);
    shot(`\`sho.rt/${out.join("")}\`. No two numbers give the same code, so there's **nothing to check** and no collision. Seven signs are enough for 3.5 million million links.`, undefined, [row(out, { tones: Object.fromEntries(out.map((_, i) => [i, "done"])) as Tones })]);
    shot("The catch: the next link has the neighbouring code. If nobody should be able to guess, mix up the number first, or use a random code.", undefined, [row(out, { tones: { [out.length - 1]: "clash" } })]);
    return frames;
  },
};

export const mayISend: Viz = {
  title: "Should this message really go out?",
  code: "",
  inputs: [{ name: "message", kind: "pick", value: "your parcel is here", options: ["your parcel is here", "20% off shoes", "your login code"] }],
  run(m: string) {
    const { frames, shot } = film(), q = ["seen already?", "wanted?", "at night?", "too many?"], kind = m.includes("%") ? 1 : m.includes("code") ? 2 : 0;
    const s = (i: number, tone: Tone, verdict: string, v?: Tone) => [chips(q, { label: `"${m}", 23:15`, tones: { ...tint({}, Array.from({ length: Math.max(0, i) }, (_, j) => j), "done"), ...(i >= 0 && i < 4 ? { [i]: tone } : {}) } }), chips([["verdict", verdict]], { tones: { 0: v } })];
    shot(`A service wants to tell Asha: **${m}**. It's 23:15. Sending is easy. The questions before it are the real work.`, undefined, s(-1, "look", "–"));
    shot("Was exactly this event handled before? Messages come twice sometimes. Its number is new, so go on.", undefined, s(0, "done", "–"));
    if (kind === 1) { shot("Does Asha want this kind? She has switched off **advertising**. Stop. Ignoring that costs you her permission for everything, and in many countries a fine.", undefined, s(1, "clash", "not sent", "clash")); }
    else {
      shot(kind ? "Login codes can't be switched off. She's waiting for it right now." : "Does Asha want this kind? Yes, messages about orders are on.", undefined, s(1, "done", "–"));
      if (kind) { shot("At night? For a code that doesn't count. **At once**, through its own quick lane, past all the advertising.", undefined, s(2, "done", "sent at once", "done")); shot("It's worthless after five minutes. So if the SMS provider hangs, try the second one after ten seconds, not after an hour.", undefined, s(4, "done", "sent at once", "done")); }
      else { shot("It's 23:15 where she lives, and the parcel isn't urgent. **Keep it until 8:00.**", undefined, s(2, "extra", "tomorrow, 8:00", "extra")); shot("In the morning there are three messages about the same order. Send **one** that says everything.", undefined, s(4, "done", "1 instead of 3", "done")); }
    }
    return frames;
  },
};

export const storageKinds: Viz = {
  title: "Three ways to keep a file",
  code: "",
  inputs: [{ name: "kind", kind: "pick", value: "disk", options: ["disk", "shared files", "objects"] }],
  run(k: string) {
    const { frames, shot } = film(), icon = k === "disk" ? "db" : k === "shared files" ? "box" : "bucket", n = k === "disk" ? 1 : 3;
    const s = (t: T, links: number, tone?: Tone, text?: string) => [system(200, [...["Server 1", "Server 2", "Server 3"].map((x, i) => part(`s${i}`, 60 + i * 110, 45, x, "server", { tone: t[`s${i}`] })), part("d", 170, 155, { disk: "Disk", "shared files": "File share", objects: "Bucket" }[k]!, icon, { tone: t.d })], Array.from({ length: links }, (_, i) => link(`s${i}`, "d", { tone, text: i === 0 ? text : undefined })))];
    if (k === "disk") {
      shot("A **disk** belongs to one server, like the one in your laptop. Only it's connected by a network.", undefined, s({ s0: "look", d: "look" }, 1));
      shot("It's the quickest of the three: under a millisecond, and you can change 4 kB in the middle of a file. **Databases need that.**", undefined, s({ s0: "done", d: "done" }, 1, "done", "4 kB"));
      shot("Server 2 wants the same files? Not possible, as a rule. And you pay for the size you ordered, also for the empty part.", undefined, s({ s0: "done", d: "done", s1: "clash", s2: "clash" }, 1));
    } else if (k === "shared files") {
      shot("A **file share** is a folder that many servers open at the same time.", undefined, s({ d: "look" }, n));
      shot("Server 1 writes, and server 3 sees it. Your old program doesn't notice that it's not a local disk.", undefined, s({ s0: "look", d: "done", s2: "done" }, n, "done"));
      shot("Every opening of a file takes a trip over the network. Ten thousand tiny files become slow, and it costs several times as much as a bucket.", undefined, s({ d: "clash" }, n, "clash"));
    } else {
      shot("A **bucket** holds whole objects under a name. You reach it by HTTP, from anywhere. No folders, no opening and closing.", undefined, s({ d: "look" }, n, undefined, "GET"));
      shot("As much as you like, for a few cents per GB and month, and you pay only for what's in it. Copies lie in several data centres.", undefined, s({ d: "done" }, n, "done", "GET"));
      shot("To change one letter you upload the **whole object** again. Fine for photos, backups and videos, impossible for a database's files.", undefined, s({ s0: "look", d: "clash" }, n, "clash", "PUT"));
    }
    shot("First ask: does one server need it, do several, or the whole world? Then the kind is usually clear.", undefined, s({}, n));
    return frames;
  },
};

export const waste: Viz = {
  title: "Find the waste, then the technique",
  code: "",
  inputs: [{ name: "numbers", kind: "ints", value: "8, 3, 11, 5, 2, 7", size: 8, min: 1, max: 30 }, { name: "way", kind: "pick", value: "brute force", options: ["brute force", "with a memory"] }],
  run(a: number[], way: string) {
    const { frames, shot } = film(), target = a.length > 1 ? a[a.length - 1] + a[a.length - 2] : a[0], brute = way === "brute force";
    let looks = 0, hit: number[] | null = null;
    const seen: number[] = [], s = (t: Tones, m = false) => [cells(a, { label: `which two add up to ${target}?`, tones: t }), ...(m ? [chips(seen, { label: "seen so far", empty: "nothing" })] : [])];
    shot(`Find two numbers that add up to **${target}**. ${brute ? "Start with what surely works: try every pair." : "In the brute force we asked again and again: *is there a partner?* That searching is the waste. So **remember** what we've seen.".replace(/\*is there a partner\?\*/, "\"is there a partner?\"")}`, undefined, s({}, !brute), { looks });
    for (let i = 0; i < a.length && !hit; i++) {
      if (brute) {
        const from = looks;
        for (let j = i + 1; j < a.length; j++) { looks++; if (a[i] + a[j] === target) { hit = [i, j]; break; } }
        shot(hit ? `${a[i]} + ${a[hit[1]]} = ${target}. Found.` : `${a[i]} with everyone after it: ${looks - from} look${looks - from === 1 ? "" : "s"}, no luck.`, undefined, s(hit ? { [hit[0]]: "done", [hit[1]]: "done" } : { ...tint({}, Array.from({ length: a.length - i - 1 }, (_, q) => i + 1 + q), "range"), [i]: "look" }), { looks });
      } else {
        looks++;
        const want = target - a[i], at = seen.indexOf(want);
        if (at >= 0) { hit = [at, i]; shot(`${a[i]} needs ${want}. **We've seen it.** Done, in one pass.`, undefined, s({ [at]: "done", [i]: "done" }, true), { looks }); }
        else { shot(`${a[i]} needs ${want}. Not seen yet. Remember ${a[i]}.`, undefined, s({ [i]: "look" }, true), { looks }); seen.push(a[i]); }
      }
    }
    shot(brute ? `${looks} looks for ${a.length} numbers. For 100,000 numbers it's five thousand million. **What was repeated?** For each number we searched the whole rest. Now try it with a memory.` : `${looks} looks. For 100,000 numbers, at most 100,000. The technique came from asking what the slow way does twice.`, undefined, s(hit ? { [hit[0]]: "done", [hit[1]]: "done" } : {}, !brute), { looks });
    return frames;
  },
};

export const sameShop: Viz = {
  title: "One shop, three sets of names",
  code: "",
  clouds: true,
  run(cloud: Cloud) {
    const { frames, shot } = film(), n = names(cloud);
    const s = (k: number, t: T = {}) => [system(290, [part("u", 60, 45, "Buyers", "user"), ...(k > 0 ? [part("lb", 170, 45, n.lb, "split", { tone: t.lb, w: 92 })] : []), ...(k > 1 ? [part("vm", 170, 145, n.vm, "server", { tone: t.vm, w: 92 })] : []), ...(k > 2 ? [part("db", 280, 145, n.sql, "db", { tone: t.db, w: 84 })] : []), ...(k > 3 ? [part("b", 60, 145, n.bucket, "bucket", { tone: t.b, w: 96 })] : []), ...(k > 4 ? [part("q", 170, 245, n.queue, "queue", { tone: t.q, w: 84 }), part("f", 280, 245, n.fn, "fn", { tone: t.f, w: 84 })] : [])],
      [...(k > 0 ? [link("u", "lb")] : []), ...(k > 1 ? [link("lb", "vm")] : []), ...(k > 2 ? [link("vm", "db")] : []), ...(k > 3 ? [link("vm", "b")] : []), ...(k > 4 ? [link("vm", "q"), link("q", "f")] : [])])];
    shot("Let's build the same small shop. Choose a platform above, and watch what changes.", undefined, s(0));
    shot(`Something spreads the visitors over the servers: **${n.lb}**.`, undefined, s(1, { lb: "look" }));
    shot(`Servers that you rent by the second: **${n.vm}**.`, undefined, s(2, { vm: "look" }));
    shot(`A database that somebody else patches and backs up: **${n.sql}**.`, undefined, s(3, { db: "look" }));
    shot(`The photos lie in **${n.bucket}**.`, undefined, s(4, { b: "look" }));
    shot(`Emails go through a queue, **${n.queue}**, to code that only runs when needed: **${n.fn}**.`, undefined, s(5, { q: "look", f: "look" }));
    shot("Now switch the platform. **The boxes and arrows stay the same.** Only the names change. Learn the idea once, and look up the name.", undefined, s(5, { lb: "done", vm: "done", db: "done", b: "done", q: "done", f: "done" }));
    return frames;
  },
};
