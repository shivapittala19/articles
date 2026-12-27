import type { Block, Chips, Frame, Graph, Grid, Row, Spans, Stack, Tone, Val } from "./types.ts";

// Frames become HTML strings, so the same code draws at build time and in the browser.
const esc = (v: Val | undefined) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cls = (t?: Tone) => (t ? ` t-${t}` : "");
const label = (b: Block) => (b.label ? `<p class="b-label">${esc(b.label)}</p>` : "");

/** `code` and **bold** in captions. */
export const rich = (s: string) =>
  esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

function row(b: Row, lanes: number) {
  const n = Math.max(b.values.length, 1);
  const max = b.bars ? Math.max(...b.values.map((v) => Math.abs(Number(v))), 1) : 1;
  const seen = new Map<Val, number>();
  const cells = b.values
    .map((v, i) => {
      let k: Val = b.keys?.[i] ?? i;
      const dup = seen.get(k) ?? 0;
      seen.set(k, dup + 1);
      if (dup) k = `${k}~${dup}`;
      const bar = b.bars ? `<i style="height:${Math.max(4, Math.round((Math.abs(Number(v)) / max) * 100))}%"></i>` : "";
      return `<span class="cell${cls(b.tones?.[i])}" data-k="c${esc(k)}" style="--i:${i}">${bar}<b>${esc(v)}</b></span>`;
    })
    .join("");
  const idx = b.index === false ? "" : `<span class="idx" aria-hidden="true">${b.values.map((_, i) => `<span>${esc(Array.isArray(b.index) ? b.index[i] : i)}</span>`).join("")}</span>`;
  const band = b.band && b.band[1] >= b.band[0] ? `<span class="band" data-k="band" style="--i:${b.band[0]};--w:${b.band[1] - b.band[0] + 1}"></span>` : "";
  const names = Object.entries(b.ptr ?? {});
  const ptr = names
    .map(([name, i], lane) => (i < 0 || i >= n ? "" : `<span class="ptr ${lane % 2 ? "up" : "down"}" data-k="p${esc(name)}" style="--i:${i};--lane:${lane >> 1}"><b>${esc(name)}</b></span>`))
    .join("");
  const down = Math.ceil(lanes / 2), up = Math.floor(lanes / 2);
  return `<div class="b row${b.bars ? " bars" : ""}${idx ? "" : " no-idx"}">${label(b)}<div class="track" style="--n:${n};--down:${down};--up:${up}">${band}${cells}${idx}${ptr}</div></div>`;
}

function grid(b: Grid) {
  const cols = b.rows[0]?.length ?? 0;
  const head = b.top ? `${b.side ? "<span class='gh'></span>" : ""}${b.top.map((t) => `<span class="gh">${esc(t)}</span>`).join("")}` : "";
  const body = b.rows
    .map((r, i) => (b.side ? `<span class="gh">${esc(b.side[i])}</span>` : "") + r.map((v, j) => `<span class="gc${cls(b.tones?.[`${i},${j}`])}">${esc(v)}</span>`).join(""))
    .join("");
  return `<div class="b grid">${label(b)}<div class="cells" style="--c:${cols + (b.side ? 1 : 0)}">${head}${body}</div></div>`;
}

const R = 17;
function graph(b: Graph) {
  const at = new Map(b.nodes.map((n) => [n.id, n]));
  const edges = b.edges
    .map((e) => {
      const p = at.get(e.a), q = at.get(e.b);
      if (!p || !q) return "";
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
      const ux = dx / d, uy = dy / d, bend = e.bend ?? 0;
      const mx = (p.x + q.x) / 2 - uy * bend, my = (p.y + q.y) / 2 + ux * bend;
      // Aim each end at the bend point, and stop at the edge of the node.
      const trim = (nx: number, ny: number, gap: number) => {
        const l = Math.hypot(mx - nx, my - ny) || 1;
        return [nx + ((mx - nx) / l) * gap, ny + ((my - ny) / l) * gap];
      };
      const [x1, y1] = trim(p.x, p.y, R), [x2, y2] = trim(q.x, q.y, R + (e.arrow ? 5 : 0));
      const head = e.arrow ? headAt(x2, y2, mx, my) : "";
      const tx = (p.x + q.x) / 2 - uy * bend * 0.5, ty = (p.y + q.y) / 2 + ux * bend * 0.5;
      const text = e.text !== undefined ? `<rect x="${f(tx - 10)}" y="${f(ty - 9)}" width="20" height="18" rx="5"/><text x="${f(tx)}" y="${f(ty)}">${esc(e.text)}</text>` : "";
      return `<g class="edge${cls(e.tone)}" data-k="e${esc(e.a)}-${esc(e.b)}"><path d="M${f(x1)} ${f(y1)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}"/>${head}${text}</g>`;
    })
    .join("");
  const nodes = b.nodes
    .map((n) => {
      const shape = n.box ? `<rect x="-17" y="-15" width="34" height="30" rx="6"/>` : `<circle r="${R}"/>`;
      return `<g class="node${cls(n.tone)}" data-k="n${esc(n.id)}" style="transform:translate(${f(n.x)}px,${f(n.y)}px)">${shape}<text>${esc(n.text ?? n.id)}</text>${n.note !== undefined && n.note !== "" ? `<text class="note" x="${f(n.nx ?? 0)}" y="${f(n.ny ?? 29)}">${esc(n.note)}</text>` : ""}</g>`;
    })
    .join("");
  return `<div class="b graph">${label(b)}<svg viewBox="0 0 340 ${b.h}" aria-hidden="true">${edges}${nodes}</svg></div>`;
}
const f = (n: number) => Math.round(n * 10) / 10;
function headAt(x: number, y: number, fromX: number, fromY: number) {
  const a = Math.atan2(y - fromY, x - fromX), s = 8;
  const p = (t: number) => `${f(x - s * Math.cos(a + t))} ${f(y - s * Math.sin(a + t))}`;
  return `<path class="head" d="M${p(0.45)}L${f(x + 3 * Math.cos(a))} ${f(y + 3 * Math.sin(a))}L${p(-0.45)}Z"/>`;
}

function stack(b: Stack) {
  const items = b.items.map((v, i) => `<span class="si${cls(b.tones?.[i])}" data-k="s${i}">${esc(v)}</span>`).join("");
  return `<div class="b stack">${label(b)}<div class="well">${items || `<em>${esc(b.empty ?? "empty")}</em>`}</div></div>`;
}
function chips(b: Chips) {
  const items = b.items
    .map((v, i) => `<span class="chip${cls(b.tones?.[Array.isArray(v) ? v[0] : i] ?? b.tones?.[i])}">${Array.isArray(v) ? `<b>${esc(v[0])}</b><i>${esc(v[1])}</i>` : `<b>${esc(v)}</b>`}</span>`)
    .join("");
  return `<div class="b chips">${label(b)}<div>${items || `<em>${esc(b.empty ?? "empty")}</em>`}</div></div>`;
}
function spans(b: Spans) {
  const items = b.items.map((s) => `<span class="span${cls(s.tone)}" style="--from:${(s.from / b.max) * 100}%;--to:${(s.to / b.max) * 100}%"><b>${esc(s.text ?? `${s.from}–${s.to}`)}</b></span>`).join("");
  const now = b.at !== undefined ? `<span class="now" data-k="now" style="--from:${(b.at / b.max) * 100}%"></span>` : "";
  return `<div class="b spans">${label(b)}<div class="lane">${items}${now}</div></div>`;
}

export function draw(scene: Block[], lanes = 0): string {
  return scene
    .map((b) => {
      switch (b.type) {
        case "row": return row(b, Math.max(lanes, Object.keys(b.ptr ?? {}).length) * (b.ptr ? 1 : 0));
        case "grid": return grid(b);
        case "graph": return graph(b);
        case "stack": return stack(b);
        case "chips": return chips(b);
        case "spans": return spans(b);
      }
    })
    .join("");
}
export const drawVars = (v: Frame["vars"]) =>
  Object.entries(v ?? {}).map(([k, x]) => `<span class="var"><i>${esc(k)}</i><b>${esc(x)}</b></span>`).join("");
export const lanesOf = (frames: Frame[]) => Math.max(0, ...frames.flatMap((x) => x.scene.map((b) => (b.type === "row" ? Object.keys(b.ptr ?? {}).length : 0))));
