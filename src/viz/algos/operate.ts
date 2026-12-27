import { film, type Tone, type Viz } from "../types.ts";
import { chips } from "../help.ts";

export const trace: Viz = {
  title: "Following one slow request",
  code: "",
  run() {
    const { frames, shot } = film();
    const S: [string, number, number][] = [["checkout 930 ms", 0, 930], ["check login", 20, 170], ["read cart", 180, 400], ["price × 5", 410, 850], ["save", 860, 920]];
    const spans = (n: number, t: Record<number, Tone> = {}) => [{ type: "spans" as const, label: "one request, from left to right", max: 930, items: S.slice(0, n).map(([text, from, to], i) => ({ text, from, to, tone: t[i] })) }];
    shot("An alert: checkout is slow for 1 in 20 people. The **metric** tells you something is wrong, but not what.", undefined, spans(1, { 0: "clash" }));
    shot("Open a **trace** of one slow request. Every service it touched adds a bar with its start and end.", undefined, spans(5));
    shot("Login and reading the cart are quick enough. Rule them out.", undefined, spans(5, { 1: "out", 2: "out", 4: "out" }));
    shot("The price service takes 440 ms, almost half the total. That's where to look.", undefined, spans(5, { 1: "out", 2: "out", 3: "look", 4: "out" }));
    const z = (t: Tone) => [{ type: "spans" as const, label: "inside the price step", max: 440, items: [0, 1, 2, 3, 4].map((i) => ({ text: "query", from: i * 88, to: i * 88 + 82, tone: t })) }];
    shot("Zoom in: five queries, **one after another**, one for each item in the cart. People with small carts never noticed.", undefined, z("clash"));
    shot("The **logs** carry the same request ID. They show the query, and a release at 14:10 that added the loop.", undefined, [...z("clash"), chips(["request 7f3a", "14:12:09", "SELECT price WHERE id = 18"], { label: "log lines for this request" })]);
    shot("Ask for all five prices in one query. The step drops from 440 to 90 ms. Metric, trace, log: **that something is wrong, where, and why**.", undefined, [{ type: "spans", label: "after the fix", max: 930, items: [{ text: "checkout 580 ms", from: 0, to: 580, tone: "done" }, { text: "check login", from: 20, to: 170 }, { text: "read cart", from: 180, to: 400 }, { text: "price", from: 410, to: 500, tone: "done" }, { text: "save", from: 510, to: 570 }] }]);
    return frames;
  },
};

export const plan: Viz = {
  title: "Plan, apply, and what happens when someone clicks",
  code: `resource "aws_instance" "web" {
  count         = 2
  instance_type = "t3.small"
}

resource "aws_db_instance" "main" {
  instance_class = "db.t3.medium"
  multi_az       = true
}`,
  run() {
    const { frames, shot } = film();
    type C = [string, string, Tone?];
    const scene = (real: C[], todo: [string, Tone][]) => [chips(real.map(([a, b]) => [a, b] as [string, string]), { label: "what really exists", empty: "nothing", tones: Object.fromEntries(real.map((r) => [r[0], r[2]])) }), chips(todo.map((t) => t[0]), { label: "the plan", empty: "no changes", tones: Object.fromEntries(todo.map((t, i) => [i, t[1]])) })];
    shot("The file says what you **want**, not the steps to get there. Right now nothing exists.", undefined, scene([], []));
    shot("`terraform plan` compares the file with reality and lists the differences. Nothing has changed yet.", [1, 6], scene([], [["+ web 1", "done"], ["+ web 2", "done"], ["+ database", "done"]]));
    shot("`terraform apply` makes them. Run it again straight away and there's nothing to do, because reality already matches.", undefined, scene([["web 1", "t3.small", "done"], ["web 2", "t3.small", "done"], ["database", "two zones", "done"]], []));
    shot("At 2 a.m. someone fixes a problem by hand: they make `web 1` bigger in the console, and tell nobody.", undefined, scene([["web 1", "t3.large", "clash"], ["web 2", "t3.small"], ["database", "two zones"]], []));
    shot("The next plan notices. This is **drift**. Either put the change in the file, or let the plan undo it. The surprise is gone either way.", [3], scene([["web 1", "t3.large", "clash"], ["web 2", "t3.small"], ["database", "two zones"]], [["~ web 1: t3.large to t3.small", "look"]]));
    shot("Now a small-looking edit to the database shows `-/+`. That means **destroy and create again**, and your data goes with it.", [7], scene([["web 1", "t3.small"], ["web 2", "t3.small"], ["database", "two zones"]], [["-/+ database (must be replaced)", "clash"]]));
    shot("This is why a person reads the plan before anyone applies it. Protect databases with `prevent_destroy`, and the tool will refuse.", undefined, scene([["web 1", "t3.small"], ["web 2", "t3.small"], ["database", "protected", "done"]], [["refused: prevent_destroy", "done"]]));
    return frames;
  },
};
