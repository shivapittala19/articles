// Creates a new file from a template.
//   npm run new blog "How we cut log costs"
//   npm run new problem "Two Sum"
//   npm run new cheatsheet "Docker"
//   npm run new lesson system-design/01-basics "Load balancing"
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const help = `Use one of:
  npm run new blog "Title"
  npm run new problem "Title"
  npm run new cheatsheet "Title"
  npm run new lesson <track>/<part> "Title"     for example system-design/01-basics`;
const [kind, ...rest] = process.argv.slice(2);
const folders = { blog: "blog", problem: "problems", cheatsheet: "cheatsheets" };
const stop = (msg) => (console.error(msg), process.exit(1));

const where = kind === "lesson" ? rest.shift() : "";
const title = rest.join(" ").trim();
if (!title || !(kind in folders || kind === "lesson")) stop(help);
if (kind === "lesson" && !/^[\w-]+\/\d+-[\w-]+$/.test(where)) stop(help);

const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const dir = `content/${kind === "lesson" ? `learn/${where}` : folders[kind]}`;
if (kind === "lesson" && !existsSync(`content/learn/${where.split("/")[0]}/track.yaml`)) stop(`There is no track called ${where.split("/")[0]}. Create content/learn/${where.split("/")[0]}/track.yaml first.`);
mkdirSync(dir, { recursive: true });

let name = slug;
if (kind === "lesson") {
  // Lessons are numbered across the whole track, so the order is the file order.
  const track = `content/learn/${where.split("/")[0]}`;
  const used = readdirSync(track, { recursive: true }).map((f) => +(/(\d+)-[^/]+\.mdx$/.exec(f)?.[1] ?? 0));
  name = `${String(Math.max(0, ...used) + 1).padStart(2, "0")}-${slug}`;
}
const file = `${dir}/${name}.mdx`;
if (existsSync(file)) stop(`${file} already exists.`);
const today = new Date().toLocaleDateString("en-CA");
writeFileSync(file, readFileSync(`templates/${kind}.mdx`, "utf8").replaceAll("{{title}}", title.replaceAll('"', '\\"')).replaceAll("{{date}}", today));
console.log(`Created ${file}\nIt is a draft: npm run dev shows it, the live site doesn't. Remove "draft: true" when it's ready.`);
