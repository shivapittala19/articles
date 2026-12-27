import { film, type Cloud, type Tone, type Tones, type Viz } from "../types.ts";
import { grid, tint } from "../help.ts";
import { link, names, part, sent, system } from "../clouds.ts";

export const columns: Viz = {
  title: "Why a warehouse stores columns",
  code: "",
  run() {
    const { frames, shot } = film(), top = ["day", "user", "city", "amount"];
    const rows = [["Mon", "Asha", "BLR", 499], ["Mon", "Ravi", "DEL", 1200], ["Tue", "Meera", "BLR", 80], ["Tue", "John", "MUM", 650], ["Wed", "Asha", "BLR", 300], ["Wed", "Ravi", "DEL", 90]];
    const cells = (f: (r: number, c: number) => Tone | undefined) => Object.fromEntries(rows.flatMap((r, i) => r.map((_, j) => [`${i},${j}`, f(i, j)]))) as Tones;
    const scene = (t: Tones) => [grid(rows, { top, tones: t })];
    shot("Question: what is the total `amount`? Imagine a billion rows and a hundred columns.", undefined, scene({}));
    shot("An ordinary database keeps each **row** together, which is ideal for loading one order. To add up amounts, it must read every row in full.", undefined, scene(cells(() => "clash")), { "cells read": 24 });
    shot("A warehouse keeps each **column** together. It reads only the one it needs.", undefined, scene(cells((_, c) => (c === 3 ? "done" : "out"))), { "cells read": 6 });
    shot("Values in one column look alike, so they also shrink well. `BLR, BLR, BLR` takes hardly any space.", undefined, scene(cells((r, c) => (c === 2 ? (rows[r][2] === "BLR" ? "extra" : "range") : "out"))));
    shot("Now only Tuesday's total. If the table is **partitioned by day**, the other days aren't opened at all.", undefined, scene(cells((r, c) => (r === 2 || r === 3 ? (c === 3 ? "done" : "range") : "out"))), { "cells read": 2 });
    shot("Many warehouses charge by the data they read. `SELECT *` reads every column, so it's the most expensive habit you can have.", undefined, scene(cells(() => "clash")), { "cells read": 24 });
    return frames;
  },
};

export const rag: Viz = {
  title: "Answering from your own documents",
  code: "",
  clouds: true,
  run(c: Cloud) {
    const n = names(c), { frames, shot } = film();
    const scene = (tone: Record<string, Tone>, links: any[], at: any[] = [], note: Record<string, string> = {}) => [system(232, [part("u", 54, 40, "Employee", "user", { tone: tone.u }), part("app", 170, 40, "Your app", "server", { tone: tone.app }), part("m", 286, 40, n.model, "brain", { tone: tone.m, note: note.m }), part("docs", 54, 176, n.bucket, "bucket", { tone: tone.docs, note: "company policies", w: 84 }), part("s", 200, 176, n.search, "chart", { tone: tone.s, note: note.s ?? "meaning index", w: 84 })], links, at)];
    shot("Someone asks: how many days of paternity leave do I get? A model on its own has never seen your policy. It may **invent** a confident answer.", undefined, scene({ m: "clash" }, [link("u", "app"), link("app", "m", { tone: "clash" })], [sent(1, "m", "clash", "?")]));
    shot("Prepare first. Cut your documents into short passages, and turn each into numbers that capture its **meaning**. Store them in an index.", undefined, scene({ docs: "look", s: "look" }, [link("docs", "s", { tone: "range", text: "passages" })], [sent(2, "s", "range")]));
    shot("Now the question arrives. Turn it into numbers the same way, and find the passages closest in meaning.", undefined, scene({ app: "look", s: "look" }, [link("u", "app"), link("app", "s", { tone: "look" })], [sent(1, "s", "look", "?")]));
    shot("Fetch only passages **this person is allowed to read**. If you skip this check, your assistant becomes a leak.", undefined, scene({ s: "done", app: "range" }, [link("s", "app", { tone: "done", text: "3 passages" })], [sent(1, "app", "done", 3)]));
    shot("Send the model the question **and** the passages, and tell it to answer only from them.", undefined, scene({ app: "done", m: "look" }, [link("app", "m", { tone: "range" })], [sent(1, "m", "look", 3)], { m: "reading" }));
    shot("The answer comes back with links to the passages it used, so people can check it. When the policy changes, you update the index, not the model.", undefined, scene({ u: "done", app: "done", m: "done" }, [link("m", "app", { tone: "done" }), link("app", "u", { tone: "done" })], [sent(1, "u", "done")]));
    return frames;
  },
};
