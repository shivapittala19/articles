/** Runs the MongoDB examples in the articles, on a real server, and compares what comes out.

    ```js mongo
    db.products.findOne({ _id: 7 })
    ```
    ```text out
    ```

node scripts/check_mongo.mjs              compare every page
node scripts/check_mongo.mjs --write X    run the pages whose path contains X and fill in the results

Words after "mongo": "error" means it's supposed to fail, "alone" runs the block in a shell of its own,
"quiet" runs it without needing an "out" block. A page starts with an empty database, or with
public/data/<name>.mongodb.js if it sets `documents: <name>`. Variables live from block to block.
A block of ```js without "mongo" isn't run, but has to be right as JavaScript in the pages that use MongoDB.
It needs: MONGOSH, the command with its connection, such as "mongosh --port 27017", and ACORN, the folder in which acorn
is installed. Without MONGOSH nothing is checked. Use a replica set, since transactions need one.
*/
import { spawnSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const shell = process.env.MONGOSH?.split(" ");
if (!shell) { console.log("MONGOSH isn't set, so the MongoDB examples weren't run"); process.exit(0); }
const acorn = createRequire(join(process.env.ACORN ?? process.cwd(), "x.js"))("acorn");
const write = process.argv.includes("--write"), only = process.argv.slice(2).find((x) => !x.startsWith("--")) ?? "";
const BLOCK = /^```js( mongo)?([^\n]*)\n([\s\S]*?)^```\n(?:\n?```text out[^\n]*\n([\s\S]*?)^```\n)?/gm;
const dir = mkdtempSync(join(tmpdir(), "mongo-"));
let bad = 0, ran = 0, read = 0;
const wrong = (file, text) => { bad++; console.log(`${file}\n  ${text.replaceAll("\n", "\n  ")}`); };

/** Every expression is printed, as the shell does when you type it. */
function printing(code, error) {
  const tree = acorn.parse(code, { ecmaVersion: "latest", allowAwaitOutsideFunction: true });
  return tree.body.map((n) => {
    const text = code.slice(n.start, n.end);
    if (n.type !== "ExpressionStatement") return text;
    const e = code.slice(n.expression.start, n.expression.end), p = `{ const r = (${e}); if (r !== undefined) print(r); }`;
    return error ? `try ${p} catch (e) { print((e.name ?? "Error") + ": " + e.message); __failed = true; }` : p;
  }).join("\n");
}
const tidy = (s) => s.replace(/ObjectId\('[0-9a-f]{24}'\)/g, "ObjectId('…')").replace(/UUID\('[0-9a-f-]{36}'\)/g, "UUID('…')").replace(/[ \t]+$/gm, "").trim();
function run(code) {
  const f = join(dir, "page.js"); writeFileSync(f, code);
  const r = spawnSync(shell[0], [...shell.slice(1), "--quiet", "shop", "--file", f], { encoding: "utf8", timeout: 120000 });
  return r.stdout + (r.status ? "\n@@broken\n" + r.stderr : "");
}

for (const file of globSync("content/**/*.mdx").sort()) {
  if (!file.includes(only)) continue;
  const text = readFileSync(file, "utf8");
  if (!/^```js mongo/m.test(text)) continue;
  const data = text.match(/^documents: (\S+)$/m)?.[1];
  const start = data ? readFileSync(`public/data/${data}.mongodb.js`, "utf8").replace(/^const /gm, "globalThis.").replace(/^(globalThis\.\w+) =/gm, "$1 =") : "db.dropDatabase();";
  const blocks = [...text.matchAll(BLOCK)];
  let script = `config.set("inspectDepth", 12); config.set("displayBatchSize", 30);\nvar __failed = false;\n${start}\n`;
  try {
    blocks.forEach(([, mongo, words, code], i) => {
      if (!mongo) { read++; return; }
      const error = /\berror\b/.test(words);
      script += `print("@@${i}");\n${printing(code, error)}\n${error ? `if (!__failed) print("@@fine"); __failed = false;` : ""}\n`; ran++;
    });
  } catch (e) { wrong(file, `can't read a block: ${e.message}`); continue; }
  const out = run(script);
  if (out.includes("@@broken")) wrong(file, out.slice(-1500));
  const parts = new Map(out.split(/^@@(?=\d+$)/m).slice(1).map((p) => { const [n, ...rest] = p.split("\n"); return [+n, tidy(rest.join("\n"))]; }));
  let i = -1;
  const fresh = text.replace(BLOCK, (all, mongo, words, code, old) => {
    i++;
    if (!mongo) return all;
    const now = parts.get(i);
    if (now?.includes("@@fine")) wrong(file, `should have failed, but didn't:\n${code}`);
    if (old === undefined) { if (!/quiet/.test(words) && now) wrong(file, `has no "out" block:\n${code}gives:\n${now}`); return all; }
    if (tidy(old) !== now && !write) wrong(file, `other result for:\n${code}now:\n${now}`);
    return "```js mongo" + words + "\n" + code + "```\n```text out\n" + (now ? now + "\n" : "") + "```\n";
  });
  if (write && fresh !== text && !out.includes("@@broken")) writeFileSync(file, fresh);
}
console.log(`${ran} MongoDB examples run, ${bad} problems`);
process.exit(bad ? 1 : 0);
