import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { area, link, names, part, sent, system } from "../clouds.ts";

export const packet: Viz = {
  title: "Who can reach what inside a private network",
  code: "",
  clouds: true,
  inputs: [{ name: "try this", kind: "pick", value: "a customer opens the site", options: ["a customer opens the site", "a stranger tries the database", "a server downloads an update"] }],
  run(c: Cloud, what: string) {
    const n = names(c), { frames, shot } = film();
    const scene = (tone: Record<string, Tone>, links: any[], at: string, t: Tone = "look") => [system(318, [
      part("net", 170, 30, "Internet", "globe", { tone: tone.net }), part("lb", 92, 140, n.lb, "split", { tone: tone.lb, w: 88 }), part("nat", 248, 140, n.nat, "gate", { tone: tone.nat, w: 84 }),
      part("app", 92, 258, n.vm, "server", { tone: tone.app, note: "10.0.2.15" }), part("db", 248, 258, n.sql, "db", { tone: tone.db, note: "10.0.2.80" }),
    ], links, [sent(1, at, t)], [area(6, 64, 328, 250, `${n.network} 10.0.0.0/16`), area(18, 90, 304, 86, "public subnet 10.0.1.0/24"), area(18, 208, 304, 98, "private subnet 10.0.2.0/24")])];
    if (what.startsWith("a customer")) {
      shot("Only the load balancer has a public address. It's the one door into your network.", undefined, scene({ net: "look" }, [], "net"));
      shot("Its rule says: allow anyone, on port 443. The request comes in.", undefined, scene({ lb: "look" }, [link("net", "lb", { text: "443", tone: "done" })], "lb"));
      shot("The server's rule says: allow port 8080, but **only from the load balancer**. It matches.", undefined, scene({ lb: "done", app: "look" }, [link("net", "lb", { tone: "done" }), link("lb", "app", { text: "8080", tone: "done" })], "app"));
      shot("The database allows port 5432, **only from the server**. Each layer trusts just the one before it.", undefined, scene({ lb: "done", app: "done", db: "look" }, [link("net", "lb", { tone: "done" }), link("lb", "app", { tone: "done" }), link("app", "db", { text: "5432", tone: "done" })], "db"));
      shot("The answer goes back the same way. These rules remember connections, so replies need no rule of their own.", undefined, scene({ lb: "done", app: "done", db: "done", net: "done" }, [link("db", "app", { tone: "done" }), link("app", "lb", { tone: "done" }), link("lb", "net", { tone: "done" })], "net", "done"));
    } else if (what.startsWith("a stranger")) {
      shot("A stranger scans the internet for open databases. Thousands of bots do this all day.", undefined, scene({ net: "clash" }, [], "net", "clash"));
      shot("Your database has only a private address. **There is no route to it** from the internet, so the packet has nowhere to go.", undefined, scene({ net: "clash", db: "range" }, [link("net", "db", { tone: "clash", dash: true })], "net", "clash"));
      shot("Suppose the stranger gets into the load balancer's subnet. The database still accepts only the server, so this fails as well.", undefined, scene({ lb: "clash", db: "range" }, [link("lb", "db", { tone: "clash", dash: true })], "lb", "clash"));
      shot("Two separate things protect it: no route, and no permission. One mistake isn't enough to expose it. That is **defence in depth**.", undefined, scene({ db: "done", app: "done" }, [link("app", "db", { tone: "done", text: "only this" })], "app", "done"));
    } else {
      shot("Your server needs a security update. It has no public address, so it can't talk to the internet directly.", undefined, scene({ app: "look" }, [], "app"));
      shot(`Its route table sends outside traffic to the **${n.nat}**, which does have a public address.`, undefined, scene({ app: "done", nat: "look" }, [link("app", "nat", { tone: "range" })], "nat"));
      shot("The gateway makes the request on the server's behalf.", undefined, scene({ nat: "done", net: "look" }, [link("app", "nat", { tone: "range" }), link("nat", "net", { tone: "range" })], "net"));
      shot("The answer comes back in. A connection that **starts outside** can't get in this way, because nobody asked for it.", undefined, scene({ nat: "done", app: "done" }, [link("net", "nat", { tone: "done" }), link("nat", "app", { tone: "done" })], "app", "done"));
      shot("You pay for the gateway by the hour and for **every gigabyte** through it. For your own cloud's storage and databases, use private endpoints instead.", undefined, scene({ nat: "clash", app: "done" }, [link("app", "nat", { tone: "clash", text: "paid per GB" })], "nat", "clash"));
    }
    return frames;
  },
};

export const balance: Viz = {
  title: "A load balancer reads the request and picks a server",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const S: [string, number, string][] = [["w1", 48, "Web"], ["w2", 128, "Web"], ["a1", 212, "API"], ["a2", 292, "API"]];
    const scene = (tone: Record<string, Tone>, at: any[], note: Record<string, string> = {}, hot: string[] = []) => [system(236, [part("u", 62, 34, "Users", "user"), part("lb", 214, 34, n.lb, "split", { tone: tone.lb, w: 88 }), ...S.map(([id, x, t]) => part(id, x, 170, t, "server", { tone: tone[id] ?? "done", w: 66, note: note[id] ?? "" }))], [link("u", "lb"), ...S.map(([id]) => link("lb", id, { tone: tone[id] === "clash" || tone[id] === "out" ? "out" : hot.includes(id) ? "range" : undefined }))], at, [area(8, 118, 160, 108, "everything else"), area(174, 118, 158, 108, "/api/...")])];
    shot("Four servers in two groups. The load balancer knows the rules and keeps a list of who is healthy.", undefined, scene({}, []));
    shot("Someone asks for `/home`. No special rule matches, so it goes to the web group.", undefined, scene({ lb: "look" }, [sent(1, "w1", "range", 1)], {}, ["w1"]));
    shot("Someone asks for `/api/cart`. The path rule sends it to the API group.", undefined, scene({ lb: "look" }, [sent(1, "w1", "range", 1), sent(2, "a1", "range", 2)], {}, ["a1"]));
    shot("Two more API calls. The first server is busy, so they go to the one with the **fewest open requests**.", undefined, scene({}, [sent(2, "a1", "range", 2), sent(3, "a2", "range", 3)], {}, ["a2"]));
    shot("Every few seconds it asks each server: `/health`? One API server stops answering.", undefined, scene({ a1: "clash" }, [sent(2, "a1", "clash", 2)], { a1: "no answer" }));
    shot("After a few failures it's taken off the list. New requests go to the healthy one, and it's retried in the background.", undefined, scene({ a1: "out" }, [sent(2, "a2", "range", 2), sent(4, "a2", "range", 4)], { a1: "removed" }, ["a2"]));
    shot("It recovers, passes a few checks in a row and rejoins. Nobody had to be woken up.", undefined, scene({}, [sent(5, "a1", "done", 5)], { a1: "back" }, ["a1"]));
    return frames;
  },
};

export const edge: Viz = {
  title: "A copy near every reader",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (tone: Record<string, Tone>, links: any[], at: any[] = [], note: Record<string, string> = {}) => [system(226, [part("u1", 48, 46, "Bengaluru", "user", { tone: tone.u1, w: 74 }), part("u2", 48, 172, "London", "user", { tone: tone.u2, w: 74 }), part("e1", 172, 46, n.cdn, "cache", { tone: tone.e1, note: note.e1 ?? "near Bengaluru" }), part("e2", 172, 172, n.cdn, "cache", { tone: tone.e2, note: note.e2 ?? "near London" }), part("o", 294, 108, "Your server", "server", { tone: tone.o, w: 74, note: "in Mumbai" })], links, at)];
    shot("Your server is in Mumbai. A reader in London is thousands of kilometres away, and every round trip costs over a tenth of a second.", undefined, scene({}, [link("u2", "o", { dash: true })]));
    shot("With a CDN, the London reader connects to a building **nearby** instead. It doesn't have the photo yet.", undefined, scene({ e2: "look" }, [link("u2", "e2", { tone: "range" })], [sent(1, "e2", "look")]));
    shot("So it fetches the photo from Mumbai, once.", undefined, scene({ e2: "look", o: "look" }, [link("u2", "e2"), link("e2", "o", { tone: "look" })], [sent(1, "o", "look")]));
    shot("It answers the reader and **keeps a copy**, for as long as your `Cache-Control` header allows.", undefined, scene({ e2: "done", u2: "done" }, [link("e2", "u2", { tone: "done" })], [sent(1, "u2", "done")], { e2: "has a copy" }));
    shot("The next thousand readers in London are answered in milliseconds. Your server doesn't hear about them.", undefined, scene({ e2: "done", u2: "done" }, [link("e2", "u2", { tone: "done" })], [1, 2, 3].map((i) => sent(i, "u2", "done")), { e2: "has a copy" }));
    shot("Each location keeps its own copies. The first reader in Bengaluru is still a miss there.", undefined, scene({ e1: "look", e2: "done" }, [link("u1", "e1"), link("e1", "o", { tone: "look" })], [sent(4, "e1", "look")], { e2: "has a copy" }));
    shot("You publish a new photo **under the same name**. Both locations go on serving the old one. Put a version in the name instead, such as `photo.9f2c.jpg`.", undefined, scene({ e1: "clash", e2: "clash", o: "done" }, [link("e1", "u1", { tone: "clash" }), link("e2", "u2", { tone: "clash" })], [sent(4, "u1", "clash"), sent(1, "u2", "clash")], { e1: "old copy", e2: "old copy" }));
    return frames;
  },
};
