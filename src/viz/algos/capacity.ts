import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { chips, row, span, tint } from "../help.ts";

export const elastic: Viz = {
  title: "Buying servers against renting them",
  code: "",
  inputs: [{ name: "visitors each hour (thousands)", kind: "ints", value: "2, 2, 3, 5, 9, 14, 8, 3", size: 10, min: 0, max: 40 }, { name: "servers you bought", kind: "int", value: "8", min: 1, max: 40 }],
  run(load: number[], own: number) {
    const { frames, shot } = film();
    let lost = 0, idle = 0, rented = 0;
    const tones: Record<number, Tone> = {};
    shot(`One server handles a thousand visitors an hour. You bought **${own} servers** before you knew how busy the day would be.`, undefined, [row(load, { label: "servers needed, hour by hour", bars: true })], { bought: own });
    load.forEach((n, i) => {
      rented += Math.max(1, n);
      if (n > own) (lost += n - own), (tones[i] = "clash");
      else (idle += own - n), (tones[i] = "range");
      shot(n > own ? `Hour ${i}: ${n} needed, ${own} available. **${n - own} thousand people** see an error page.` : `Hour ${i}: ${n} needed, ${own} available. ${own - n ? `${own - n} servers sit idle, and you've already paid for them.` : "A perfect fit, by luck."}`, undefined, [row(load, { label: "servers needed, hour by hour", bars: true, tones: { ...tones, [i]: n > own ? "clash" : "look" } })], { "idle hours": idle, "lost visitors": `${lost}k` });
    });
    shot(`Owning ${own} servers meant paying for ${own * load.length} server-hours${lost ? `, and still turning away ${lost} thousand people` : ""}. Renting what each hour needed takes **${rented}**.`, undefined, [row(load, { label: "rented, hour by hour", bars: true, tones: tint({}, load.keys(), "done") })], { owned: own * load.length, rented });
    return frames;
  },
};

export const autoscale: Viz = {
  title: "Autoscaling reacts, but not instantly",
  code: "",
  inputs: [{ name: "requests each minute (hundreds)", kind: "ints", value: "2, 2, 6, 10, 10, 9, 4, 2, 2, 2", size: 12, min: 0, max: 30 }],
  run(load: number[]) {
    const { frames, shot } = film(), each = 2, boot = 2;
    let ready = 1;
    const starting: number[] = [], count: number[] = [];
    let calm = 0;
    shot("Each server handles 200 requests a minute. The rule: run one server for every 200 requests, and never fewer than one. A new server takes **2 minutes** to start.", undefined, [row(load, { label: "requests (hundreds)", bars: true })]);
    load.forEach((n, t) => {
      while (starting.length && starting[0] <= t) (starting.shift(), ready++);
      const want = Math.max(1, Math.ceil(n / each)), have = ready + starting.length, room = ready * each * 100, over = n > ready * each;
      let what = "Nothing to change.";
      if (want > have) {
        for (let i = have; i < want; i++) starting.push(t + boot);
        what = `Start ${want - have} more. They'll be ready in minute ${t + boot}.`;
        calm = 0;
      } else if (want < ready) {
        calm++;
        if (calm >= 2) (what = `Quiet for two minutes, so remove one.`), ready--;
        else what = "Fewer are needed, but wait a little in case the traffic comes back.";
      } else calm = 0;
      count.push(ready);
      shot(`Minute ${t}: ${n * 100} requests, room for ${room}.${over ? " **Overloaded**: people wait or see errors." : ""} ${what}`, undefined, [
        row(load, { label: "requests (hundreds)", bars: true, tones: { ...tint({}, span(0, t - 1), "range"), [t]: over ? "clash" : "look" } }),
        chips([...span(1, ready).map(() => "ready"), ...starting.map(() => "starting")], { label: "servers", tones: { ...tint({}, span(0, ready - 1), "done"), ...tint({}, span(ready, ready + starting.length - 1), "look") } }),
      ], { ready, starting: starting.length });
    });
    shot("The gap between needing a server and having one is where people get errors. Keep spare room, scale **before** a known peak, and make servers start quickly.", undefined, frames.at(-1)!.scene);
    return frames;
  },
};

export const commitment: Viz = {
  title: "When does a commitment pay off?",
  code: "",
  inputs: [{ name: "hours you'll really use, each day", kind: "int", value: "24", min: 1, max: 24 }, { name: "discount for committing (%)", kind: "int", value: "40", min: 5, max: 75 }],
  run(hours: number, off: number) {
    const { frames, shot } = film(), rate = 10, days = 30;
    const plan = { demand: hours * days * rate, commit: Math.round(24 * days * rate * (1 - off / 100)), spot: Math.round(hours * days * rate * 0.3) };
    const even = 24 * (1 - off / 100);
    const scene = (n: number) => [row(Object.values(plan).slice(0, n), { label: `monthly bill in rupees, for a server at ₹${rate} an hour`, bars: true, index: Object.keys(plan).slice(0, n), tones: { [n - 1]: "look" } })];
    shot(`**On demand**: ₹${rate} for every hour you use. ${hours} hours a day for ${days} days is ₹${plan.demand.toLocaleString("en-IN")}.`, undefined, scene(1));
    shot(`**Commitment**: ${off}% off, but you pay for all 24 hours, used or not. That is ₹${plan.commit.toLocaleString("en-IN")}.`, undefined, scene(2));
    shot(`**Spot**: spare capacity, here at 70% off. ₹${plan.spot.toLocaleString("en-IN")}, but the platform can take it back with little warning.`, undefined, scene(3));
    shot(`The break-even point is **${Math.round(even * 10) / 10} hours a day**. You use ${hours}, so ${hours > even ? "committing is cheaper" : "stay on demand, or switch the server off at night"}. Use spot for work that can restart.`, undefined, [row(Object.values(plan), { label: `monthly bill in rupees, for a server at ₹${rate} an hour`, bars: true, index: Object.keys(plan), tones: { [hours > even ? 1 : 0]: "done", 2: "extra" } })]);
    return frames;
  },
};
