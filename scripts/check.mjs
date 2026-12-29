// Runs every animation, and checks that links between pages lead somewhere.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { draw, lanesOf } from "../src/viz/draw.ts";
import { diagram } from "../src/viz/mermaid.ts";
import { parse } from "../src/viz/types.ts";

let bad = 0, diagrams = 0;
const fail = (msg) => (bad++, console.error(msg));
const names = new Set();
for (const f of readdirSync("src/viz/algos")) {
  for (const [key, viz] of Object.entries(await import(`../src/viz/algos/${f}`))) {
    const name = `${f.replace(".ts", "")}/${key}`, lines = viz.code.split("\n").length;
    names.add(name);
    const picks = viz.inputs?.find((i) => i.kind === "pick")?.options ?? [null];
    for (const pick of picks) for (const cloud of viz.clouds ? ["aws", "azure", "gcp"] : [null]) {
      const { args, error } = parse(viz.inputs, (viz.inputs ?? []).map((i) => (i.kind === "pick" ? pick : i.value)));
      if (error) { fail(`${name}: ${error}`); continue; }
      const frames = cloud ? viz.run(cloud, ...args) : viz.run(...args);
      for (const x of frames) {
        // About 5.9 units a letter in an architecture picture.
        for (const b of x.scene) for (const p of b.type === "system" ? b.parts : []) if (p.text.length * 5.9 > (p.w ?? 78)) fail(`${name} (${cloud}): "${p.text}" is too long for its box`);
        if ([x.line ?? []].flat().some((l) => l < 1 || l > lines)) fail(`${name}: points at a line that doesn't exist`);
        if (/undefined|NaN/.test(draw(x.scene, lanesOf(frames)) + x.say)) fail(`${name}: "${x.say}" has a missing value`);
      }
    }
  }
}

const pages = readdirSync("content", { recursive: true }).filter((f) => f.endsWith(".mdx"));
const urls = new Set(["/learn/cloud/aws", "/learn/cloud/azure", "/learn/cloud/google-cloud", "/learn", "/blog", "/problems", "/cheatsheets"]);
for (const p of pages) {
  const parts = p.replace(".mdx", "").split("/");
  urls.add(parts[0] === "learn" ? `/learn/${parts[1]}/${parts[3].replace(/^\d+-/, "")}` : `/${parts.join("/")}`);
}
for (const p of pages) {
  const text = readFileSync(`content/${p}`, "utf8");
  for (const [, to] of text.matchAll(/\]\((\/[^)#\s]*)/g)) if (!urls.has(to) && !existsSync(`public${to}`) && !existsSync(`content${to}/track.yaml`)) fail(`${p}: links to ${to}, which doesn't exist`);
  for (const [, d] of text.matchAll(/^```mermaid.*\n([\s\S]*?)^```/gm)) {
    diagrams++;
    try {
      const { svg, width } = diagram(d);
      if (width > 600) fail(`${p}: a diagram is ${width} wide, which is hard to read on a phone: ${d.split("\n").slice(0, 2).join(" ")}`);
      const ids = new Set([...d.matchAll(/^\s*class ([\w,]+) /gm)].flatMap((m) => m[1].split(",")));
      for (const id of ids) if (!svg.includes(`data-id="${id}"`)) fail(`${p}: a diagram colours "${id}", which isn't in it`);
    } catch (e) { fail(`${p}: a diagram can't be drawn: ${e.message}`); }
  }
  let fenced = false;
  for (const l of text.split("\n")) {
    if (/^\s*```/.test(l)) fenced = !fenced;
    else if (fenced && l.startsWith("<Viz")) fail(`${p}: ${l} is inside a block of code`);
  }
  if (p.startsWith("learn/") && !text.includes("<Viz ")) fail(`${p}: has no animation. Every lesson explains its main idea in steps`);
  if (p.startsWith("cheatsheets/")) {
    if (!text.includes("<Shot ")) fail(`${p}: has no picture. Every cheatsheet shows at least one`);
    if (!/^## .+ \| /m.test(text) || !/^### /m.test(text)) fail(`${p}: needs sections ("## Name | icon tone") and cards ("### Name | icon")`);
  }
  for (const [, v] of text.matchAll(/(?:<Shot viz="|<Viz name="|viz: )([\w/]+)/g)) if (!names.has(v)) fail(`${p}: uses the animation ${v}, which doesn't exist`);
}
console.log(`${names.size} animations, ${diagrams} diagrams and ${pages.length} pages checked, ${bad} problem${bad === 1 ? "" : "s"}`);
process.exit(bad ? 1 : 0);
