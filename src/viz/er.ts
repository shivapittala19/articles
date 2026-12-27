/** Draws a Mermaid erDiagram from top to bottom, so that it fits a phone. */
type Table = { name: string; cols: { type: string; name: string; key: string }[] };
type Tie = { a: string; b: string; left: string; right: string; text: string };
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const W = 236, ROW = 22, HEAD = 30, GAP = 46;

export function er(text: string): { svg: string; width: number } {
  const tables = new Map<string, Table>(), ties: Tie[] = [];
  const table = (name: string) => tables.get(name) ?? (tables.set(name, { name, cols: [] }), tables.get(name)!);
  let open: Table | null = null;
  for (const raw of text.split("\n").slice(1)) {
    const line = raw.trim();
    if (!line) continue;
    const tie = line.match(/^(\w+)\s+([|}o]{2})(?:--|\.\.)([|{o]{2})\s+(\w+)\s*:\s*"?([^"]*)"?$/);
    if (tie) { table(tie[1]); table(tie[4]); ties.push({ a: tie[1], left: tie[2], right: tie[3], b: tie[4], text: tie[5] }); continue; }
    if (line === "}") { open = null; continue; }
    const start = line.match(/^(\w+)\s*\{$/);
    if (start) { open = table(start[1]); continue; }
    const col = line.match(/^(\w+)\s+(\w+)\s*(PK|FK|UK)?/);
    if (!open || !col) throw new Error(`can't read "${line}"`);
    open.cols.push({ type: col[1], name: col[2], key: col[3] ?? "" });
  }
  const list = [...tables.values()], top = new Map<string, number>(), tall = (t: Table) => HEAD + Math.max(1, t.cols.length) * ROW + 6;
  let y = 2;
  for (const t of list) { top.set(t.name, y); y += tall(t) + GAP; }
  const at = (n: string) => list.findIndex((t) => t.name === n);
  // One end of a line: a bar means one, a fork means many, a circle means there may be none.
  const end = (x: number, y: number, dx: number, dy: number, sign: string) => {
    const p = (along: number, side: number) => `${x + dx * along + dy * side} ${y + dy * along + dx * side}`;
    const many = /[{}]/.test(sign), none = sign.includes("o");
    return `<path d="${many ? `M${p(10, 0)}L${p(0, 6)}M${p(10, 0)}L${p(0, -6)}` : `M${p(6, 6)}L${p(6, -6)}`}"/>${none ? `<circle cx="${x + dx * 14}" cy="${y + dy * 14}" r="3.5" fill="var(--surface)"/>` : `<path d="M${p(13, 6)}L${p(13, -6)}"/>`}`;
  };
  let lanes = 0, lines = "";
  const used = new Map<string, number>();
  for (const r of ties) {
    const [i, j] = [at(r.a), at(r.b)], down = i < j, [hi, lo] = down ? [r.a, r.b] : [r.b, r.a], [s1, s2] = down ? [r.left, r.right] : [r.right, r.left];
    const pair = `${hi}-${lo}`, first = !used.has(pair);
    used.set(pair, 1);
    if (Math.abs(i - j) === 1 && first) {
      const x = W / 2, y1 = top.get(hi)! + tall(tables.get(hi)!), y2 = top.get(lo)!;
      lines += `<path d="M${x} ${y1}V${y2}"/>${end(x, y1, 0, 1, s1)}${end(x, y2, 0, -1, s2)}<text x="${x + 14}" y="${(y1 + y2) / 2}">${esc(r.text)}</text>`;
    } else {
      const x = W + 18 + lanes++ * 16, y1 = top.get(hi)! + HEAD / 2 + 4, y2 = top.get(lo)! + HEAD / 2 - 4;
      lines += `<path d="M${W} ${y1}H${x}V${y2}H${W}"/>${end(W, y1, 1, 0, s1)}${end(W, y2, 1, 0, s2)}`;
    }
  }
  const boxes = list.map((t) => `<g transform="translate(0 ${top.get(t.name)})"><rect width="${W}" height="${tall(t)}" rx="8" fill="var(--raised)" stroke="var(--edge)" stroke-width="1.4"/><path d="M0 ${HEAD}H${W}" stroke="var(--edge)"/><text class="er-name" x="12" y="${HEAD / 2}">${esc(t.name.toLowerCase())}</text>${t.cols.map((c, k) => `<text x="12" y="${HEAD + 14 + k * ROW}">${esc(c.name)}</text><text class="er-soft" x="${W - 12}" y="${HEAD + 14 + k * ROW}" text-anchor="end">${esc(c.type)}${c.key ? `, ${c.key}` : ""}</text>`).join("")}</g>`).join("");
  const width = W + 12 + lanes * 16;
  return { width, svg: `<svg viewBox="-2 0 ${width + 4} ${y - GAP + 4}" width="${width}" style="--w:${width}px" class="er" aria-hidden="true" focusable="false">${boxes}<g fill="none" stroke="var(--_line)" stroke-width="1.4">${lines}</g></svg>` };
}
