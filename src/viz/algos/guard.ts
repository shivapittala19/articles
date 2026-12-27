import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { chips, row } from "../help.ts";
import { link, names, part, sent, system } from "../clouds.ts";

const asks: Record<string, { who: string; act: string; on: string; hit: (number | "deny")[]; end: string }> = {
  "the app reads a photo": { who: "photo app", act: "read", on: "photos/cat.jpg", hit: [0], end: "allow" },
  "the app deletes a photo": { who: "photo app", act: "delete", on: "photos/cat.jpg", hit: [], end: "none" },
  "an admin deletes a backup": { who: "admin", act: "delete", on: "backups/monday", hit: [1, 2], end: "deny" },
};
export const policy: Viz = {
  title: "How the cloud decides yes or no",
  code: "",
  inputs: [{ name: "someone asks", kind: "pick", value: "an admin deletes a backup", options: Object.keys(asks) }],
  run(ask: string) {
    const a = asks[ask], { frames, shot } = film();
    const rules = ["ALLOW  photo app  read  photos/*", "ALLOW  admin  everything  *", "DENY  anyone  delete  backups/*"];
    const scene = (tones: Record<number, Tone>, verdict?: [string, Tone]) => [chips([["who", a.who], ["action", a.act], ["on", a.on]] as [string, string][], { label: "the request" }), { type: "grid" as const, label: "the rules", rows: rules.map((r) => [r]), tones: Object.fromEntries(Object.entries(tones).map(([k, t]) => [`${k},0`, t])) }, chips(verdict ? [verdict[0]] : [], { label: "answer", empty: "not decided", tones: verdict ? { 0: verdict[1] } : {} })];
    shot("Every single request to a cloud service is checked: **who** is asking, to do **what**, on **which** thing?", undefined, scene({}));
    const seen: Record<number, Tone> = {};
    rules.forEach((_, i) => {
      const hit = a.hit.includes(i);
      shot(hit ? (i === 2 ? "This rule matches, and it says **deny**." : "This rule matches, and it says allow. Keep checking, because a deny may still turn up.") : "This rule is about something else. It doesn't apply.", undefined, scene({ ...seen, [i]: hit ? (i === 2 ? "clash" : "look") : "out" }));
      seen[i] = hit ? (i === 2 ? "clash" : "done") : "out";
    });
    shot(a.end === "deny" ? "**Refused.** One matching deny beats any number of allows, even for an administrator. Use this to protect backups and logs." : a.end === "allow" ? "**Allowed.** At least one rule says yes, and none says no." : "**Refused.** Nothing says no, but nothing says yes either. When no rule matches, the answer is always no.", undefined, scene(seen, a.end === "allow" ? ["allowed", "done"] : ["refused", "clash"]));
    return frames;
  },
};

export const envelope: Viz = {
  title: "Envelope encryption: a key for your key",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (tone: Record<string, Tone>, links: any[], store: [string, Tone][], at: any[] = [], hand: string[] = []) => [
      system(130, [part("app", 62, 40, "Your app", "server", { tone: tone.app, note: hand.join(", ") }), part("k", 278, 40, n.kms, "key", { tone: tone.k, note: "master key" })], links, at),
      chips(store.map((s) => s[0]), { label: "what is stored", empty: "nothing yet", tones: Object.fromEntries(store.map((s, i) => [i, s[1]])) }),
    ];
    shot("You want to store a 2 GB file safely. The master key **never leaves** the key service, and sending it 2 GB would be slow.", undefined, scene({ k: "range" }, [], [], [], ["2 GB file"]));
    shot("Ask for a fresh **data key**, made just for this file.", undefined, scene({ app: "look" }, [link("app", "k", { text: "new key please" })], [], [sent(1, "k", "look")], ["2 GB file"]));
    shot("Two versions come back: one you can use, and the same key **locked** by the master key.", undefined, scene({ app: "look", k: "done" }, [link("k", "app", { text: "key, locked key" })], [], [sent(1, "app", "look")], ["file, key, locked key"]));
    shot("Encrypt the file on your own machine, which is fast. Store it next to the locked key, then **forget** the usable key.", undefined, scene({ app: "done" }, [], [["encrypted file", "done"], ["locked key", "done"]], [], ["forgets the key"]));
    shot("A thief copies everything in storage. They have a scrambled file and a key they can't open. It's useless to them.", undefined, scene({}, [], [["encrypted file", "clash"], ["locked key", "clash"]]));
    shot("To read it, your app sends only the locked key. The key service checks **who is asking**, writes it in a log, and unlocks it.", undefined, scene({ app: "look", k: "look" }, [link("app", "k", { text: "locked key", both: true })], [["encrypted file", "done"], ["locked key", "done"]], [sent(1, "k", "look")]));
    shot("Take away one permission, and every file under that key becomes unreadable at once. The storage services do all of this for you when you switch encryption on.", undefined, scene({ k: "clash" }, [link("app", "k", { tone: "clash", dash: true })], [["encrypted file", "out"], ["locked key", "out"]]));
    return frames;
  },
};
