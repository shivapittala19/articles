// Writes a README.md into each folder of a course, so that it can be read on GitHub too.
// Run it after adding or renaming lessons: npm run readmes
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { load } from "js-yaml";

const track = "databases", root = `content/learn/${track}`, site = `https://handbook.shivapittala.com/learn/${track}`;
const meta = load(readFileSync(`${root}/track.yaml`, "utf8"));
const parts = readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
const lessons = (part) => readdirSync(`${root}/${part}`).filter((f) => f.endsWith(".mdx")).sort().map((file) => {
  const data = load(readFileSync(`${root}/${part}/${file}`, "utf8").split(/^---$/m)[1]);
  return { file, slug: file.replace(/^\d+-|\.mdx$/g, ""), ...data };
});
const line = (l, dir = "") => `| [${l.title}](${dir}${l.file}) | ${l.summary.replaceAll("|", "\\|")} | ${l.level ?? ""} |`;
const table = "| Lesson | What it's about | Level |\n|---|---|---|";
const all = parts.map((p) => ({ id: p, ...meta.parts[p], lessons: lessons(p) }));
const files = {};

for (const p of all) {
  const g = meta.groups.find((x) => x.parts.includes(p.id)), tested = [...new Set(p.lessons.flatMap((l) => l.tested ?? []))];
  files[`${root}/${p.id}/README.md`] = `# ${p.title}

${p.summary}

Part of [Databases](../README.md), under "${g.title}". Nicer to read, with drawings and search: [${site.replace("https://", "")}](${site}#${p.id.replace(/^\d+-/, "")})

${table}
${p.lessons.map((l) => line(l)).join("\n")}
${tested.length ? `\nExamples were run on: ${tested.join(", ")}.\n` : ""}${p.lessons.some((l) => l.untested) ? "\nThis database can't be run here. The examples follow the official documentation and weren't executed.\n" : ""}${p.see?.length ? `\nRelated lessons in other courses: ${p.see.map((s) => `[${s.split("/")[1].replaceAll("-", " ")}](https://handbook.shivapittala.com/learn/${s})`).join(", ")}.\n` : ""}`;
}
const plan = existsSync(`${root}/PLAN.md`) ? readFileSync(`${root}/PLAN.md`, "utf8") : "";
files[`${root}/README.md`] = `# ${meta.title}

${meta.summary}

Read it at [${site.replace("https://", "")}](${site}). This file is made by \`npm run readmes\`.

${all.reduce((n, p) => n + p.lessons.length, 0)} lessons so far.
${meta.groups.map((g) => {
  const mine = all.filter((p) => g.parts.includes(p.id));
  return mine.length ? `\n## ${g.title}\n\n${g.summary}\n\n${mine.map((p) => `### [${p.title}](${p.id}/README.md)\n\n${p.summary}\n\n${p.lessons.map((l) => `- [${l.title}](${p.id}/${l.file})`).join("\n")}`).join("\n\n")}\n` : "";
}).join("")}
${plan}`;

const old = Object.entries(files).filter(([f, text]) => !existsSync(f) || readFileSync(f, "utf8") !== text);
if (process.argv.includes("--check")) {
  if (old.length) { console.error(`Out of date, run npm run readmes: ${old.map(([f]) => f).join(", ")}`); process.exit(1); }
} else for (const [f, text] of old) writeFileSync(f, text);
console.log(`${Object.keys(files).length} README files, ${process.argv.includes("--check") ? "all current" : `${old.length} written`}`);
