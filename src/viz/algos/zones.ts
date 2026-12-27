import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { chips, row } from "../help.ts";
import { area, link, names, part, sent, system } from "../clouds.ts";

export const failure: Viz = {
  title: "Losing a zone without losing the site",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film(), X = [58, 170, 282], Z = [n.zoneA, n.zoneB, n.zoneC];
    const scene = (tone: (Tone | undefined)[], at: string[] = [], dead = -1, extra = false) => [system(262, [
      part("u", 78, 32, "Users", "user"), part("lb", 214, 32, n.lb, "split", { w: 88 }),
      ...X.map((x, i) => part(`s${i}`, x, 140, n.vm, "server", { tone: tone[i], note: dead === i ? "no power" : "" })),
      ...(extra ? [part("x1", 170, 212, n.vm, "server", { tone: "look", note: "starting" }), part("x2", 282, 212, n.vm, "server", { tone: "look", note: "starting" })] : []),
    ], [link("u", "lb"), ...X.map((_, i) => link("lb", `s${i}`, { tone: dead === i ? "out" : undefined, dash: dead === i }))], at.map((p, i) => sent(i, p, dead >= 0 && p === `s${dead}` ? "clash" : "range", i + 1)),
    X.map((x, i) => area(x - 52, 88, 104, 168, Z[i], dead === i ? "clash" : undefined)))];
    shot(`One region, three zones. Each zone is one or more data centres with its own power, cooling and network.`, undefined, scene([]));
    shot("The load balancer spreads requests across all three.", undefined, scene(["done", "done", "done"], ["s0", "s1", "s2"]));
    shot(`Cooling fails in **${Z[0]}** and its machines shut down. Request 1 is lost.`, undefined, scene(["clash", "done", "done"], ["s0", "s1", "s2"], 0));
    shot("Health checks fail a few times in a row. The load balancer stops sending anything there.", undefined, scene(["out", "done", "done"], ["lb", "s1", "s2"], 0));
    shot("The person retries, and another zone answers. Most people never notice.", undefined, scene(["out", "done", "done"], ["s1", "s1", "s2"], 0));
    shot("Two zones now carry the load of three. Autoscaling starts replacements, which only works if the region has room to spare. Run enough in each zone to **survive losing one**.", undefined, scene(["out", "done", "done"], ["s1", "s2", "s2"], 0, true));
    return frames;
  },
};

export const standby: Viz = {
  title: "A database that survives losing its zone",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (o: { p?: Tone; s?: Tone; r?: Tone; main?: "p" | "s"; at?: any[]; copy?: Tone; pn?: string; sn?: string; rn?: string }) => [system(250, [
      part("app", 170, 34, "Your app", "server"),
      part("p", 70, 138, n.sql, "db", { tone: o.p, note: o.pn ?? "primary" }), part("s", 270, 138, n.sql, "db", { tone: o.s, note: o.sn ?? "standby" }),
      part("r", 270, 212, "Read replica", "db", { tone: o.r, note: "" }),
    ], [link("app", o.main ?? "p", { tone: "range" }), ...(o.copy !== "out" ? [link("p", "s", { text: "wait for both", tone: o.copy })] : [link("p", "s", { tone: "out", dash: true })]), link(o.main ?? "p", "r", { dash: true, text: o.main === "s" ? "" : "later" })], o.at ?? [], [area(12, 84, 116, 90, n.zoneA, o.p === "clash" ? "clash" : undefined), area(212, 84, 116, 160, n.zoneB)])];
    shot("Your app talks to one address. Behind it are a primary and a **standby** in another zone.", undefined, scene({}));
    shot("A payment is written. The primary doesn't say yes yet.", undefined, scene({ p: "look", at: [sent(1, "p", "look", "₹")] }));
    shot("First the standby stores it too. This is **synchronous** copying: slightly slower writes, but nothing is lost.", undefined, scene({ p: "done", s: "done", copy: "done", at: [sent(1, "s", "done", "₹")] }));
    shot("The read replica gets it a moment **later**. Good for reports, but it can be slightly out of date.", undefined, scene({ p: "done", s: "done", r: "range", at: [sent(1, "r", "range", "₹")] }));
    shot("The first zone fails. For a short while, writes fail too.", undefined, scene({ p: "clash", s: "range", copy: "out", pn: "down", at: [sent(2, "app", "clash", "₹")] }));
    shot("The standby is promoted, and the same address now leads to it. This often takes about a minute. Your app must **reconnect and retry**.", undefined, scene({ p: "out", s: "done", copy: "out", main: "s", pn: "down", sn: "new primary", at: [sent(2, "s", "done", "₹")] }));
    return frames;
  },
};

const plans: Record<string, { back: string; lose: string; cost: string; now: Tone[]; say: string }> = {
  "backup and restore": { back: "hours to a day", lose: "since the last backup", cost: "lowest", now: ["out", "out", "done"], say: "Only copies of the data live in the second region. After a disaster you build everything again, then restore." },
  "pilot light": { back: "tens of minutes", lose: "seconds to minutes", cost: "low", now: ["out", "done", "done"], say: "The database is always copying. Servers are defined but switched off." },
  "warm standby": { back: "minutes", lose: "seconds", cost: "medium", now: ["range", "done", "done"], say: "A small but complete copy is always running. In a disaster it only has to grow." },
  "active in both": { back: "close to zero", lose: "close to zero", cost: "highest", now: ["done", "done", "done"], say: "Both regions serve real users all the time. The hard part is two places changing the same data." },
};
export const disaster: Viz = {
  title: "Four ways to be ready for losing a region",
  code: "",
  clouds: true,
  inputs: [{ name: "plan", kind: "pick", value: "warm standby", options: Object.keys(plans) }],
  run(c: Cloud, plan: string) {
    const n = names(c), p = plans[plan], { frames, shot } = film(), both = plan === "active in both";
    const scene = (dead: boolean, tones: (Tone | undefined)[], to: string[], notes = ["", ""]) => [
      system(240, [part("u", 170, 30, "Users", "user"), part("a1", 82, 128, n.vm, "server", { tone: dead ? "clash" : "done" }), part("a2", 82, 196, n.sql, "db", { tone: dead ? "clash" : "done" }), part("b1", 258, 128, n.vm, "server", { tone: tones[0], note: notes[0] }), part("b2", 258, 198, tones[1] === "out" ? n.bucket : n.sql, tones[1] === "out" ? "bucket" : "db", { tone: tones[1] === "out" ? "done" : tones[1], w: 88, note: tones[1] === "out" ? "backups" : notes[1] })],
        [...to.map((t) => link("u", t, { tone: "range" })), link("a2", "b2", { dash: true, tone: dead ? "out" : undefined })], to.map((t, i) => sent(i, t, dead && t === "a1" ? "clash" : "range")), [area(18, 72, 128, 162, n.region, dead ? "clash" : undefined), area(194, 72, 128, 162, n.region2)]),
      chips([["time to recover", p.back], ["data you may lose", p.lose], ["cost", p.cost]] as [string, string][]),
    ];
    shot(`**${plan[0].toUpperCase()}${plan.slice(1)}.** ${p.say}`, undefined, scene(false, p.now, both ? ["a1", "b1"] : ["a1"]));
    shot("The whole first region stops answering. This is rare, but it happens.", undefined, scene(true, p.now, both ? ["a1", "b1"] : ["a1"]));
    if (plan === "backup and restore") shot("Create servers and a database from code, then load the latest backup. Everything since that backup is gone.", undefined, scene(true, ["look", "look"], [], ["creating", "restoring"]));
    if (plan === "pilot light") shot("The data is already here. Start the servers, make this database the main one, and point users across.", undefined, scene(true, ["look", "look"], [], ["starting", "promoting"]));
    if (plan === "warm standby") shot("Point users across at once, and add servers to take the full load.", undefined, scene(true, ["look", "done"], ["b1"], ["growing", "promoted"]));
    shot(`Users are back. Time to recover: **${p.back}**. Data lost: **${p.lose}**. ${both ? "You paid for two of everything, every day." : "Practise it, because a plan nobody has tried rarely works on the day."}`, undefined, scene(true, ["done", "done"], ["b1"]));
    return frames;
  },
};
