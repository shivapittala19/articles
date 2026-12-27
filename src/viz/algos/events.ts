import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { chips, row, span, tint } from "../help.ts";
import { link, names, part, sent, system } from "../clouds.ts";

export const queue: Viz = {
  title: "A queue: retries, and a place for messages that never work",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    type M = { id: string; t?: Tone };
    const scene = (q: M[], work: M[], dead: M[], tone: Record<string, Tone> = {}, note: Record<string, string> = {}) => [
      system(200, [part("p", 48, 52, "Orders API", "server", { tone: tone.p }), part("q", 170, 52, n.queue, "queue", { tone: tone.q, note: note.q }), part("w", 292, 52, "Worker", "fn", { tone: tone.w, note: note.w }), part("d", 170, 156, "Dead letters", "bell", { tone: tone.d })],
        [link("p", "q"), link("q", "w"), link("q", "d", { dash: true })], [...q.map((m) => sent(m.id, "q", m.t, m.id)), ...work.map((m) => sent(m.id, "w", m.t ?? "look", m.id)), ...dead.map((m) => sent(m.id, "d", "clash", m.id))]),
    ];
    const A = { id: "A" }, B = { id: "B" }, C = { id: "C" };
    shot("Three orders arrive. The API puts each one in the queue and answers the customer **at once**. Sending the emails can wait.", undefined, scene([A, B, C], [], [], { p: "done" }));
    shot("A worker takes A. The message isn't deleted yet. It's only **hidden** from other workers for a while.", undefined, scene([B, C], [A], [], { w: "look" }, { w: "working" }));
    shot("The email is sent, so the worker deletes A. Only now is it gone.", undefined, scene([B, C], [], [], { w: "done" }, { w: "done, delete A" }));
    shot("It takes B, but crashes halfway. Nobody deletes B.", undefined, scene([C], [B], [], { w: "clash" }, { w: "crashed" }));
    shot("The hiding time runs out and B **appears again** by itself. Nothing was lost. But if the email did go out before the crash, the customer now gets two.", undefined, scene([{ id: "B", t: "look" }, C], [], [], { q: "look" }, { q: "B is back" }));
    shot("So workers must be safe to run twice. Remember which orders are finished, and skip them the second time.", undefined, scene([C], [B], [], { w: "done" }, { w: "seen B? no, go on" }));
    shot("C has a broken address. It fails, returns, fails again. Without a limit it would go round **for ever**.", undefined, scene([], [{ id: "C", t: "clash" }], [], { w: "clash" }, { w: "3rd failure" }));
    shot("After a set number of tries it moves to the dead-letter queue. The rest keeps flowing, and an alert tells you to take a look.", undefined, scene([], [], [C], { w: "done", d: "clash" }));
    return frames;
  },
};

export const fanout: Viz = {
  title: "One event, several listeners",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film(), L: [string, string][] = [["e", "Email"], ["s", "Stock"], ["r", "Reports"]];
    const scene = (o: { got?: string[]; down?: string; extra?: boolean; at?: string[]; pub?: Tone }) => [system(250, [part("o", 60, 124, "Order placed", "server", { tone: o.pub, w: 82 }), part("t", 174, 124, n.topic, "bell", { tone: o.at?.[0] === "t" ? "look" : undefined }), ...[...L, ...(o.extra ? [["f", "Fraud check"]] : [])].map(([id, t], i, all) => part(id, 290, 32 + i * (186 / (all.length - 1)), t, id === "f" ? "brain" : "fn", { tone: o.down === id ? "clash" : o.got?.includes(id) ? "done" : undefined, note: o.down === id ? "down, queued" : "" }))],
      [link("o", "t"), ...[...L.map((l) => l[0]), ...(o.extra ? ["f"] : [])].map((id) => link("t", id, { tone: o.got?.includes(id) ? "done" : undefined }))], (o.at ?? []).map((a, i) => sent(i, a, o.down === a ? "clash" : "range")))];
    shot("When an order is placed, email, stock and reports all need to know. If the order service calls each one, it must know them all, and wait for them all.", undefined, scene({}));
    shot("Instead it announces one thing: **an order was placed**. It doesn't know or care who listens.", undefined, scene({ pub: "done", at: ["t"] }));
    shot("Every subscriber gets **its own copy**, at the same time.", undefined, scene({ got: ["e", "s", "r"], at: ["e", "s", "r"] }));
    shot("The stock service is down. The others carry on. With a queue in front of each subscriber, its copy waits until it returns.", undefined, scene({ got: ["e", "r"], down: "s", at: ["e", "s", "r"] }));
    shot("Next month you add a fraud check. It subscribes, and **nobody touches the order service**.", undefined, scene({ got: ["e", "s", "r", "f"], extra: true, at: ["e", "s", "r", "f"] }));
    return frames;
  },
};

export const stream: Viz = {
  title: "A stream keeps everything, in order",
  code: "",
  run() {
    const { frames, shot } = film(), P: string[][] = [[], []];
    const ev: [string, number][] = [["Asha: open", 0], ["Ravi: open", 1], ["Asha: add", 0], ["Asha: pay", 0], ["Ravi: leave", 1]];
    const pos: Record<string, number[]> = { billing: [0, 0], analytics: [0, 0] };
    const pad = (p: string[]) => [...p, ...Array(4 - p.length).fill("")];
    const scene = (hot?: [number, number], who?: string) => [
      ...P.map((p, i) => row(pad(p), { label: `partition ${i}`, tones: hot?.[0] === i ? { [hot[1]]: "look" } : who ? tint({}, span(0, pos[who][i] - 1), "done") : {} })),
      chips(Object.entries(pos).map(([k, v]) => [k, `read ${v[0]} and ${v[1]}`] as [string, string]), { label: "how far each reader has got" }),
    ];
    shot("A stream is a list you can only add to. It's split into **partitions** so that many machines can share the work.", undefined, scene());
    for (const [e, p] of ev) {
      P[p].push(e);
      if (P[0].length + P[1].length <= 3 || e.includes("leave")) shot(`\`${e}\` goes to partition ${p}. Everything about ${e.split(":")[0]} always lands in the **same** partition, so it stays in order.`, undefined, scene([p, P[p].length - 1]));
    }
    pos.billing = [3, 2];
    shot("The billing service reads to the end and remembers its position. Reading doesn't remove anything.", undefined, scene(undefined, "billing"));
    pos.analytics = [1, 0];
    shot("Analytics started late and is far behind. That's fine. It has **its own position** and slows nobody down.", undefined, scene(undefined, "analytics"));
    pos.billing = [0, 0];
    shot("You find a bug in last night's billing. Move its position back to the start and **run it all again**. A queue can't do this, because it deletes what has been handled.", undefined, scene(undefined, "billing"));
    return frames;
  },
};
