import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { chips } from "../help.ts";
import { area, link, names, part, sent, system } from "../clouds.ts";

export const rolling: Viz = {
  title: "Releasing a new version without downtime",
  code: "",
  clouds: true,
  inputs: [{ name: "the new version", kind: "pick", value: "works", options: ["works", "is broken"] }],
  run(c: Cloud, state: string) {
    const n = names(c), { frames, shot } = film(), good = state === "works";
    type Copy = { id: number; x: number; v: string; tone?: Tone; note: string };
    const copies: Copy[] = [{ id: 0, x: 46, v: "v1", tone: "done", note: "serving" }, { id: 1, x: 128, v: "v1", tone: "done", note: "serving" }, { id: 2, x: 210, v: "v1", tone: "done", note: "serving" }];
    const scene = () => [system(214, [part("lb", 170, 34, n.lb, "split", { w: 88 }), ...copies.map((k) => part(`c${k.id}`, k.x, 142, `${n.containers.split(" ")[0]} ${k.v}`, "box", { tone: k.tone, note: k.note, w: 74 }))], copies.filter((k) => k.note === "serving").map((k) => link("lb", `c${k.id}`)), copies.filter((k) => k.note === "serving").map((k, i) => sent(i, `c${k.id}`, "range")), [area(6, 92, 328, 112, "your service: keep 3 healthy")])];
    shot("Three copies of version 1 are serving. You ask for version 2.", undefined, scene());
    let next = 3;
    const slots = [292, 46, 128];
    for (let i = 0; i < 3; i++) {
      const fresh: Copy = { id: next++, x: slots[i], v: "v2", tone: "look", note: "checking" };
      copies.push(fresh);
      shot(i ? `Start copy ${i + 1} of version 2 and check it.` : "Start **one** copy of version 2 next to the others. It gets no traffic until it answers the health check.", undefined, scene());
      if (!good) {
        fresh.tone = "clash";
        fresh.note = "failing";
        shot("The health check keeps failing. The release **stops here**. Version 1 never went away, so nobody noticed.", undefined, scene());
        copies.pop();
        shot("Remove the broken copy and you're back where you started. Without a health check, this release would have gone out to everyone.", undefined, scene());
        return frames;
      }
      fresh.tone = "done";
      fresh.note = "serving";
      const old = copies.find((k) => k.v === "v1")!;
      old.tone = "out";
      old.note = "finishing";
      shot("It's healthy, so it joins in. One old copy stops taking new requests and **finishes** the ones it has.", undefined, scene());
      copies.splice(copies.indexOf(old), 1);
    }
    shot("All three copies run version 2. For a few minutes both versions ran **side by side**, so your database changes must work with both.", undefined, scene());
    return frames;
  },
};

export const coldStart: Viz = {
  title: "Cold starts, and how many requests share a copy",
  code: "",
  clouds: true,
  inputs: [{ name: "requests per copy", kind: "pick", value: "1", options: ["1", "4"] }],
  run(c: Cloud, per: string) {
    const n = names(c), { frames, shot } = film(), max = Number(per);
    const copies: { load: number; tone?: Tone; cold: boolean }[] = [];
    let cold = 0, id = 0;
    const X = [50, 130, 210, 290];
    let live: { id: number; at: number }[] = [];
    const scene = () => [system(196, [part("u", 170, 32, "Requests", "user"), ...copies.map((k, i) => part(`f${i}`, X[i], 134, n.fn, "fn", { w: 72, tone: k.tone, note: k.cold ? "cold start" : k.load ? "warm" : "idle" }))], copies.map((_, i) => link("u", `f${i}`)), live.map((l) => sent(l.id, `f${l.at}`, copies[l.at].cold ? "clash" : "range", l.id)))];
    shot(`Nobody is using your function, so **nothing is running** and you pay nothing.${max > 1 ? " Each copy may handle 4 requests at a time." : " Each copy handles one request at a time."}`, undefined, scene());
    const arrive = (k: number, say: (c: number, w: number) => string) => {
      let nc = 0, nw = 0;
      copies.forEach((x) => (x.cold = false));
      for (let i = 0; i < k; i++) {
        let at = copies.findIndex((x) => x.load < max);
        if (at < 0) (copies.push({ load: 0, cold: true }), (at = copies.length - 1), nc++, cold++);
        else if (!copies[at].cold) nw++;
        copies[at].load++;
        copies[at].tone = copies[at].cold ? "look" : "done";
        live.push({ id: ++id, at });
      }
      shot(say(nc, nw), undefined, scene(), { "cold starts": cold, copies: copies.length });
    };
    const finish = () => (copies.forEach((x) => ((x.load = 0), (x.tone = undefined), (x.cold = false))), (live = []));
    arrive(1, () => "The first request arrives. The platform fetches your code, starts it, runs your setup, and only then answers. That is a **cold start**.");
    finish();
    arrive(1, () => "A second request a moment later finds the copy still warm, and is answered straight away.");
    finish();
    arrive(4, (nc, nw) => max === 1 ? `Four arrive together. One finds the warm copy. The other ${nc} each need a **new copy**, so ${nc} more people wait.` : `Four arrive together, and the one warm copy takes them all. **No cold starts**, but they share its memory, and your code must be safe to run in parallel.`);
    finish();
    shot("It goes quiet, and later the idle copies are removed. You're back to paying nothing, and the next visitor gets a cold start.", undefined, [system(196, [part("u", 170, 32, "Requests", "user")])], { "cold starts": cold });
    shot("To avoid it, keep a few copies always ready (you pay for them), keep your code small, and do slow setup once, outside the handler.", undefined, [system(196, [part("u", 170, 32, "Requests", "user"), part("f0", 170, 134, n.fn, "fn", { tone: "done", note: "always ready" })], [link("u", "f0")])]);
    return frames;
  },
};
