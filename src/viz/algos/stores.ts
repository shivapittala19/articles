import { film, type Cloud, type Tone, type Viz } from "../types.ts";
import { chips, row } from "../help.ts";
import { link, names, part, sent, system } from "../clouds.ts";

export const upload: Viz = {
  title: "Uploading straight to storage",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (tone: Record<string, Tone>, links: any[], at: any[] = []) => [system(232, [part("u", 62, 52, "Phone", "user", { tone: tone.u }), part("api", 278, 52, "Your API", "server", { tone: tone.api }), part("b", 62, 180, n.bucket, "bucket", { tone: tone.b, w: 88 }), part("fn", 278, 180, n.fn, "fn", { tone: tone.fn, note: "makes thumbnails" })], links, at)];
    shot("The obvious way: send the 8 MB photo to your API, which passes it on. Every byte goes through your server **twice**.", undefined, scene({ api: "clash" }, [link("u", "api", { tone: "clash", text: "8 MB" }), link("api", "b", { tone: "clash", text: "8 MB" })], [sent(1, "api", "clash")]));
    shot("A better way. The phone asks your API: may I upload a photo?", undefined, scene({ api: "look" }, [link("u", "api", { text: "tiny request" })], [sent(1, "api", "look")]));
    shot("Your API checks who is asking and signs a link that allows **one file, in one place, for a few minutes**.", undefined, scene({ u: "look", api: "done" }, [link("api", "u", { text: "signed link" })], [sent(1, "u", "look")]));
    shot("The phone uploads directly. Your servers don't touch the photo, so a thousand uploads at once are no problem.", undefined, scene({ b: "look" }, [link("u", "b", { tone: "range", text: "8 MB" })], [sent(1, "b", "range")]));
    shot("Storage announces the new file. A function wakes up, makes the thumbnails and stops.", undefined, scene({ b: "done", fn: "look" }, [link("b", "fn", { text: "new file" })], [sent(1, "fn", "look")]));
    shot("The thumbnails go back into storage. Put them somewhere that doesn't trigger the function, or it will **call itself for ever**.", undefined, scene({ b: "done", fn: "done" }, [link("fn", "b", { tone: "done", text: "thumbnails" })], [sent(1, "b", "done")]));
    return frames;
  },
};

export const hotKeys: Viz = {
  title: "A good key spreads the load",
  code: "",
  inputs: [{ name: "partition key", kind: "pick", value: "date", options: ["date", "user", "date and a number"] }],
  run(key: string) {
    const { frames, shot } = film(), load = [0, 0, 0, 0], cap = 5;
    const users = [17, 42, 8, 23, 99, 31, 64, 75, 12, 50, 86, 5];
    const value = (i: number) => (key === "date" ? "28 Dec" : key === "user" ? `user ${users[i]}` : `28 Dec, ${i % 4}`);
    const slot = (i: number) => (key === "date" ? 2 : key === "user" ? users[i] % 4 : i % 4);
    let refused = 0;
    const scene = (at = -1) => [row(load, { label: "writes on each partition this second", bars: true, index: ["A", "B", "C", "D"], tones: Object.fromEntries(load.map((l, i) => [i, l > cap ? "clash" : i === at ? "look" : l ? "range" : undefined])) })];
    shot(`Twelve orders arrive in the same second. The key decides the partition. Here, each partition can take **${cap} writes a second**.`, undefined, scene());
    for (let i = 0; i < 12; i++) {
      const s = slot(i);
      load[s]++;
      if (load[s] > cap) refused++;
      if (i < 3 || load[s] === cap + 1 || i === 11) shot(load[s] > cap ? `Order ${i + 1} has the key \`${value(i)}\` and goes to ${"ABCD"[s]}, which is already full. **Refused.** The other partitions have nothing to do.` : `Order ${i + 1} has the key \`${value(i)}\`, which leads to partition ${"ABCD"[s]}.`, undefined, scene(s), { refused });
    }
    shot(key === "date" ? `**${refused} of 12 refused**, while three quarters of what you pay for sits idle. This is a hot partition.` : key === "user" ? "Many different users means many different keys, so the load spreads by itself. Finding all of today's orders now needs an **index**." : "Adding a number from 0 to 3 spreads one busy day over four partitions. The price: reading the day back takes **four queries**.", undefined, scene(), { refused });
    return frames;
  },
};

export const aside: Viz = {
  title: "A cache in front of a database",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    let hits = 0, misses = 0;
    const scene = (tone: Record<string, Tone>, links: any[], at: any[] = [], held = "empty") => [system(212, [part("app", 62, 104, "Your app", "server", { tone: tone.app }), part("k", 262, 48, n.cache, "cache", { tone: tone.k, w: 86, note: held }), part("d", 262, 164, n.sql, "db", { tone: tone.d })], links, at)];
    const say = (s: string, scn: any) => shot(s, undefined, scn, { hits, misses });
    say("Someone opens the product page. Is the price in the cache?", scene({ k: "look" }, [link("app", "k")], [sent(1, "k", "look")]));
    misses++;
    say("No. That is a **miss**. Ask the database, which takes longer.", scene({ d: "look" }, [link("app", "d")], [sent(1, "d", "look")]));
    say("Keep a copy in the cache for 60 seconds, then answer.", scene({ k: "done" }, [link("app", "k", { text: "₹499, 60 s" })], [sent(1, "k", "done")], "₹499"));
    hits += 3;
    say("The next visitors get it from memory. The database hears nothing at all.", scene({ k: "done" }, [link("k", "app", { tone: "done" })], [sent(2, "app", "done"), sent(3, "app", "done"), sent(4, "app", "done")], "₹499"));
    say("The price changes to ₹399 in the database. The cache still says ₹499. For up to a minute, people see the **old price**.", scene({ d: "look", k: "clash" }, [link("app", "d", { text: "₹399" })], [sent(5, "d", "look")], "₹499, out of date"));
    say("So when you write, delete the cached copy too. The next read fetches the new price.", scene({ d: "done", k: "range" }, [link("app", "k", { text: "delete" })], [sent(5, "k", "range")], "empty"));
    misses += 4;
    say("One more danger. A very popular item expires, and thousands miss **at the same moment**. They all hit the database together.", scene({ d: "clash" }, [link("app", "d", { tone: "clash" })], [6, 7, 8, 9].map((i) => sent(i, "d", "clash")), "empty"));
    say("Let one request refill the cache while the rest wait or get the slightly old value. Also vary expiry times, so items don't all run out together.", scene({ k: "done", d: "done" }, [link("app", "k", { tone: "done" })], [6, 7, 8, 9].map((i) => sent(i, "k", "done")), "₹399"));
    return frames;
  },
};
