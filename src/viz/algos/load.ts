import { film, type Viz } from "../types.ts";
import { chips, row } from "../help.ts";
import { link, part, sent, system } from "../clouds.ts";

export const queueing: Viz = {
  title: "Why a busy server suddenly feels slow",
  code: "",
  inputs: [{ name: "work per request (ms)", kind: "int", value: "20", min: 1, max: 99 }],
  run(ms: number) {
    const { frames, shot } = film(), at = [10, 50, 70, 80, 90, 95], wait = at.map((u) => Math.round(ms / (1 - u / 100)));
    const scene = (k: number) => [row(wait.map((w, i) => (i <= k ? w : 0)), { label: "average time to answer (ms), by how busy the server is", bars: true, index: at.map((u) => `${u}%`), tones: Object.fromEntries(at.map((u, i) => [i, i > k ? "out" : i === k ? "look" : u >= 90 ? "clash" : "done"])) })];
    shot(`Each request needs **${ms} ms** of work. Requests arrive at random moments, so sometimes two arrive together and one has to wait.`, undefined, scene(-1));
    at.forEach((u, i) => shot(u === 10 ? `At ${u}% busy there's almost never a queue. An answer takes ${wait[i]} ms.` : u === 50 ? `Half busy: ${wait[i]} ms. Requests already take **twice** as long as the work itself.` : u < 90 ? `${u}% busy: ${wait[i]} ms.` : u === 90 ? `90% busy: ${wait[i]} ms, **ten times** the work. The server isn't broken. It's the queue.` : `95% busy: ${wait[i]} ms. The last 5% of traffic doubled the wait again.`, undefined, scene(i)));
    shot("So plan for about 60 to 70% at your normal peak. The empty part isn't waste. It's what keeps answers fast. (This is the simplest queue model. Real traffic comes in bursts, which is worse.)", undefined, scene(5));
    return frames;
  },
};

export const bucket: Viz = {
  title: "Token bucket",
  code: "",
  inputs: [{ name: "requests each second", kind: "ints", value: "2, 6, 3, 0, 5, 1", size: 7, min: 0, max: 12 }, { name: "bucket size", kind: "int", value: "5", min: 1, max: 9 }, { name: "refill per second", kind: "int", value: "2", min: 1, max: 9 }],
  run(come: number[], size: number, refill: number) {
    const { frames, shot } = film();
    let have = size;
    const seen: string[] = [], tone: any = {};
    const scene = (now?: number) => [chips(Array.from({ length: size }, (_, i) => (i < have ? "●" : "○")), { label: "tokens in the bucket", tones: Object.fromEntries(Array.from({ length: size }, (_, i) => [i, i < have ? "done" : "out"])) }), row(come, { label: "requests each second", index: come.map((_, i) => `${i + 1}s`), tones: { ...tone, ...(now === undefined ? {} : { [now]: "look" }) } })];
    shot(`The bucket holds ${size} tokens and starts full. Each request takes one. **${refill}** come back every second.`, undefined, scene());
    come.forEach((n, i) => {
      if (i) have = Math.min(size, have + refill);
      const ok = Math.min(n, have), no = n - ok;
      have -= ok;
      seen.push(`${ok}`);
      shot(n === 0 ? `Second ${i + 1}: nobody asks. The bucket fills up to ${have}, and that is a saved-up burst for later.` : no ? `Second ${i + 1}: ${n} requests. ${ok} get a token. **${no} get "429 Too Many Requests"**.` : `Second ${i + 1}: ${n} request${n > 1 ? "s" : ""}, and enough tokens. All pass.`, undefined, scene(i), { passed: ok, refused: no, "tokens left": have });
      tone[i] = no ? "clash" : "done";
    });
    shot(`Over time nobody gets more than ${refill} a second, but a short burst of ${size} is fine. You store just two numbers for each user: tokens, and the time of the last refill.`, undefined, scene());
    return frames;
  },
};

export const breaker: Viz = {
  title: "A circuit breaker",
  code: "",
  run() {
    const { frames, shot } = film();
    const scene = (state: string, t: any, links: any[], at: any[] = [], note = "") => [system(196, [part("a", 56, 70, "Checkout", "server", { tone: t.a }), part("b", 170, 70, state, "gate", { tone: t.b, note: "breaker" }), part("c", 284, 70, "Reviews", "server", { tone: t.c, note }), part("f", 170, 164, "No reviews", "box", { tone: t.f, note: "" })], links, at)];
    shot("Your checkout page shows reviews from another service. All is well, so the breaker is **closed**: calls go through.", undefined, scene("Closed", { b: "done", c: "done" }, [link("a", "b"), link("b", "c")], [sent(1, "c", "done")]));
    shot("Reviews becomes slow. Each call hangs for 30 seconds, holding a thread. Soon checkout has **no threads left**, for a feature nobody needs to buy something.", undefined, scene("Closed", { a: "clash", b: "done", c: "clash" }, [link("a", "b", { tone: "clash" }), link("b", "c", { tone: "clash" })], [1, 2, 3].map((i) => sent(i, "a", "clash")), "slow"));
    shot("With a breaker, 5 failures in a row are enough. It **opens**.", undefined, scene("Open", { b: "clash", c: "clash" }, [link("a", "b"), link("b", "c", { tone: "out", dash: true })], [sent(1, "b", "clash")], "slow"));
    shot("While it's open, calls fail at once, in under a millisecond, and the page shows a simple fallback. Reviews gets some peace to recover.", undefined, scene("Open", { a: "done", b: "clash", c: "clash", f: "look" }, [link("a", "b"), link("b", "f", { tone: "look" })], [sent(1, "f", "look")], "slow"));
    shot("After 30 seconds the breaker lets **one** call through to test. This is **half open**.", undefined, scene("Half open", { b: "look", c: "look" }, [link("a", "b"), link("b", "c", { tone: "look", text: "one try" })], [sent(1, "c", "look")]));
    shot("It works, so the breaker closes again. If it had failed, it would have opened for another 30 seconds.", undefined, scene("Closed", { b: "done", c: "done" }, [link("a", "b"), link("b", "c", { tone: "done" })], [sent(1, "c", "done")]));
    return frames;
  },
};

export const jitter: Viz = {
  title: "Retrying together, and apart",
  code: "",
  inputs: [{ name: "strategy", kind: "pick", value: "at once", options: ["at once", "backoff", "backoff and jitter"] }],
  run(how: string) {
    const { frames, shot } = film(), n = 24, slots = 10, cap = 6;
    const hits = Array(slots).fill(0);
    const rand = (i: number, a: number) => ((i * 7919 + a * 104729 + 13) % 997) / 997;
    let left = n, wave: number[] = Array(n).fill(0);
    const scene = (now: number) => [row(hits, { label: "calls arriving each second. The service can answer 6.", bars: true, index: hits.map((_, i) => i), tones: Object.fromEntries(hits.map((h, i) => [i, h > cap ? "clash" : i === now ? "look" : h ? "done" : undefined])) })];
    shot("The service was down for a moment. 24 clients failed at the same time, and all of them will try again.", undefined, scene(-1), { waiting: left });
    const due: number[][] = Array.from({ length: slots }, () => []);
    const tries = Array(n).fill(0);
    wave.forEach((_, i) => due[0].push(i));
    for (let t = 0; t < slots; t++) {
      hits[t] = due[t].length;
      // Overload hurts everyone: past the limit, only a few get through.
      const ok = due[t].length <= cap ? due[t].length : Math.max(1, cap - Math.floor((due[t].length - cap) / 4));
      due[t].forEach((c, k) => {
        if (k < ok) { left--; return; }
        tries[c]++;
        const base = how === "at once" ? 1 : 2 ** tries[c] - 1;
        const wait = how === "backoff and jitter" ? 1 + Math.floor(rand(c, tries[c]) * (2 ** tries[c] + 3)) : base;
        if (t + wait < slots) due[t + wait].push(c);
      });
      if (due[t].length || t < 4) shot(due[t].length > cap ? `Second ${t}: **${due[t].length} calls**. Too many, so only ${ok} succeed. The rest will be back.` : due[t].length ? `Second ${t}: ${due[t].length} calls, and all succeed.` : `Second ${t}: quiet.`, undefined, scene(t), { waiting: left });
    }
    shot(how === "at once" ? "Everyone retries every second. The service spends second after second drowning in the **same** 24 clients, at the very moment it needed peace to recover." : how === "backoff" ? `Waiting longer each time gives the service quiet seconds. But everybody waits the **same** time, so they still arrive as one crowd${left ? `, and ${left} are still waiting` : ""}.` : `A random wait spreads the crowd out${left ? `, and only ${left} still wait` : ", and **everyone is served**"}. This is called jitter.`, undefined, scene(-1), { waiting: left });
    return frames;
  },
};

export const pressure: Viz = {
  title: "A queue that's allowed to be full",
  code: "",
  inputs: [{ name: "arriving per second", kind: "int", value: "5", min: 1, max: 9 }, { name: "handled per second", kind: "int", value: "3", min: 1, max: 9 }, { name: "queue limit", kind: "int", value: "6", min: 2, max: 10 }],
  run(come: number, done: number, limit: number) {
    const { frames, shot } = film();
    let q = 0, lost = 0;
    const scene = (full = false) => [system(110, [part("p", 50, 50, "Producer", "server", { tone: full ? "clash" : undefined, note: `${come} a second` }), part("w", 290, 50, "Worker", "fn", { tone: "done", note: `${done} a second` })], [link("p", "w", { text: "queue", tone: full ? "clash" : undefined })]), row(Array.from({ length: limit }, (_, i) => (i < q ? "■" : "")), { label: `the queue, at most ${limit}`, tones: Object.fromEntries(Array.from({ length: limit }, (_, i) => [i, i < q ? (full ? "clash" : "range") : undefined])) })];
    shot(`${come} jobs arrive each second and ${done} are finished. The queue holds at most ${limit}.`, undefined, scene(), { waiting: q, "sent back": lost });
    for (let t = 1; t <= 6; t++) {
      q = q + come - done; const extra = Math.max(0, q - limit); q = Math.max(0, Math.min(limit, q)); lost += extra;
      shot(extra ? `Second ${t}: full. ${extra} job${extra > 1 ? "s are" : " is"} refused **now**, so the producer knows at once and can slow down, retry later or drop it.` : q ? `Second ${t}: the queue grows to ${q}.` : `Second ${t}: the worker keeps up. The queue is empty.`, undefined, scene(!!extra), { waiting: q, "sent back": lost });
    }
    shot(come > done ? `Without a limit, the queue would grow by ${come - done} a second for ever, until memory runs out. A limit turns a slow disaster into a clear "not now". The wait stays under ${Math.ceil(limit / done)} s.` : "The worker is fast enough. The queue only absorbs small bursts, which is its real job.", undefined, scene(come > done), { waiting: q, "sent back": lost });
    return frames;
  },
};
