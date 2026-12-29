import type { Block, Chips, Frame, Graph, Grid, Icon, Node, Row, Spans, Stack, System, Tone, Val } from "./types.ts";

// Frames become HTML strings, so the same code draws at build time and in the browser.
const esc = (v: Val | undefined) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cls = (t?: Tone) => (t ? ` t-${t}` : "");
const label = (b: Block) => (b.label ? `<p class="b-label">${esc(b.label)}</p>` : "");

/** `code`, **bold** and [links](/somewhere) in captions and tables. */
export const rich = (s: string) =>
  esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2">$1</a>');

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
/** Half the width of a box, so that its text always fits. */
const boxHalf = (n: Node) => Math.max(17, String(n.text ?? n.id).length > 4 ? 26 : 0, String(n.text ?? n.id).length * 3.6 + 6);
/** How far a line stays away from the middle of a node, coming from (x, y). */
const reach = (n: Node, x: number, y: number) => {
  if (!n.box) return R;
  const d = Math.hypot(x - n.x, y - n.y) || 1;
  return Math.min(boxHalf(n) / (Math.abs(x - n.x) / d || 1e-6), 15 / (Math.abs(y - n.y) / d || 1e-6)) + 1;
};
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
      const [x1, y1] = trim(p.x, p.y, reach(p, mx, my)), [x2, y2] = trim(q.x, q.y, reach(q, mx, my) + (e.arrow ? 5 : 0));
      const head = e.arrow ? headAt(x2, y2, mx, my) : "";
      const tx = (p.x + q.x) / 2 - uy * bend * 0.5, ty = (p.y + q.y) / 2 + ux * bend * 0.5;
      const tw = Math.max(20, String(e.text ?? "").length * 6.4 + 6);
      const text = e.text !== undefined ? `<rect x="${f(tx - tw / 2)}" y="${f(ty - 9)}" width="${f(tw)}" height="18" rx="5"/><text x="${f(tx)}" y="${f(ty)}">${esc(e.text)}</text>` : "";
      return `<g class="edge${cls(e.tone)}" data-k="e${esc(e.a)}-${esc(e.b)}"><path d="M${f(x1)} ${f(y1)}Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}"/>${head}${text}</g>`;
    })
    .join("");
  const nodes = b.nodes
    .map((n) => {
      const shape = n.box ? ((w) => `<rect x="${-w}" y="-15" width="${2 * w}" height="30" rx="6"/>`)(f(boxHalf(n))) : `<circle r="${R}"/>`;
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

// Small line drawings, 16 units wide, centred on 0,0.
const icons: Record<Icon, string> = {
  user: "M0-1a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM-6 7c0-3.500 2.500-5.500 6-5.500S6 3.500 6 7",
  server: "M-7-6H7V-1H-7ZM-7 1H7V6H-7ZM-4-3.500h.1M-4 3.500h.1",
  db: "M-6-4.500c0-3.300 12-3.300 12 0s-12 3.300-12 0v9c0 3.300 12 3.300 12 0v-9M-6 0c0 3.300 12 3.300 12 0",
  bucket: "M-7-5H7L5 7H-5ZM-7-5c0-2.500 14-2.500 14 0",
  queue: "M-8-4h4v8h-4ZM-2-4h4v8h-4ZM4-4h4v8H4Z",
  fn: "M-5 7 0-3M-5-7h2.500L5 7",
  lock: "M-5.500-1h11v8h-11ZM-3.500-1v-3a3.500 3.500 0 0 1 7 0v3",
  globe: "M0-7a7 7 0 1 0 0 14A7 7 0 0 0 0-7ZM-7 0H7M0-7c4 4 4 10 0 14M0-7c-4 4-4 10 0 14",
  split: "M-7 0h5M-2 0 6-5M-2 0 6 5M-2 0h8",
  box: "M0-7 7-3.500v7L0 7-7 3.500v-7ZM-7-3.500 0 0l7-3.500M0 0v7",
  bell: "M-5.500 4c1.500-1.500 1.500-3 1.500-5a4 4 0 0 1 8 0c0 2 0 3.500 1.500 5ZM-1.500 7h3",
  chart: "M-7-7V7H7M-3 4V0M1 4v-7M5 4v-4",
  brain: "M0-7l1.800 5.200L7 0 1.800 1.800 0 7l-1.800-5.200L-7 0l5.200-1.800Z",
  key: "M-3 4a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM.500.500H8M5 .500v3",
  cache: "M1-7-5 1H0l-1 6 6-8H0Z",
  gate: "M-7 6v-9L0-7l7 4v9M-3 6V0h6v6",
  cloud: "M-4 5a3.500 3.500 0 0 1-.5-7A5 5 0 0 1 5-3a4 4 0 0 1-.5 8Z",
  tree: "M0-3.500V0M-5 3V0H5v3M-2-7.500h4v4h-4ZM-7 3h4v4h-4ZM3 3h4v4H3Z",
  array: "M-8-3h16v6h-16ZM-2.700-3v6M2.700-3v6",
  chain: "M-8-2.500h5v5h-5ZM3-2.500h5v5H3ZM-3 0h6M1-2l2 2-2 2",
  sort: "M-6 6V2M-2 6v-6M2 6v-9M6 6V-7",
  net: "M-4.500-3.500-1 4M4.500-3.500 1 4M-3-5h6M-7-5a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM3-5a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM-2 5.500a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z",
  path: "M-7 6h5V0h5v-6h4M4-8.500 7-6 4-3.500",
  star: "M0-7l2 4.700 5 .5-3.800 3.300L4.400 7 0 4.200-4.400 7l1.200-5.500L-7-1.800l5-.5Z",
  layers: "M0-7 7-3 0 1-7-3ZM-7 .500 0 4.500 7 .500M-7 3.800 0 7.800 7 3.800",
  shield: "M0-7.500 6-5v5c0 4-3 6-6 7.500C-3 6-6 4-6 0v-5ZM-2.500 0-.5 2l3.500-4",
  wave: "M-8 0h3l2-6 4 12 2-6h5",
  book: "M0-5C-2-7-5-7-7-6v11c2-1 5-1 7 1 2-2 5-2 7-1V-6c-2-1-5-1-7 1ZM0-5V6",
  flag: "M-5 8V-7H6L3-3l3 4H-5",
  ruler: "M-8-3h16v6h-16ZM-5-3v3M-2-3v2M1-3v3M4-3v2",
  sheet: "M-5-7.500h7l3 3V7.500H-5ZM-2-1h4M-2 2h4M-2 5h2",
};
/** One icon by itself, for lists. */
export const icon = (name = "box") => `<svg viewBox="-9 -9 18 18" width="40" height="40"><path d="${icons[name as Icon] ?? icons.box}"/></svg>`;
const H = 25;
function system(b: System) {
  const at = new Map(b.parts.map((p) => [p.id, p]));
  const half = (p: { w?: number }) => (p.w ?? 78) / 2;
  // Where a line from the middle of a box leaves its edge.
  const edge = (p: { x: number; y: number; w?: number }, tx: number, ty: number, gap: number) => {
    const dx = tx - p.x, dy = ty - p.y, k = Math.min((half(p) + gap) / (Math.abs(dx) || 1e-6), (H + gap) / (Math.abs(dy) || 1e-6));
    return [p.x + dx * k, p.y + dy * k];
  };
  const areas = (b.areas ?? []).map((a) => `<g class="area${cls(a.tone)}"><rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="10"/></g>`).join("");
  // Names go above the lines, so that nothing is drawn through them.
  const areaNames = (b.areas ?? []).map((a) => `<text class="area-name" x="${a.x + 9}" y="${a.y + 13}">${esc(a.text)}</text>`).join("");
  const links = (b.links ?? [])
    .map((l) => {
      const p = at.get(l.a), q = at.get(l.b);
      if (!p || !q) return "";
      const [x1, y1] = edge(p, q.x, q.y, l.both ? 5 : 1), [x2, y2] = edge(q, p.x, p.y, 5);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, w = String(l.text ?? "").length * 5.6 + 8;
      return `<g class="edge${cls(l.tone)}" data-k="l${esc(l.a)}-${esc(l.b)}"><path d="M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}"${l.dash ? ' stroke-dasharray="4 4"' : ""}/>${headAt(x2, y2, x1, y1)}${l.both ? headAt(x1, y1, x2, y2) : ""}${l.text ? `<rect x="${f(mx - w / 2)}" y="${f(my - 8)}" width="${f(w)}" height="16" rx="4"/><text x="${f(mx)}" y="${f(my)}">${esc(l.text)}</text>` : ""}</g>`;
    })
    .join("");
  const parts = b.parts
    .map((p) => `<g class="part-box${cls(p.tone)}" data-k="b${esc(p.id)}" style="transform:translate(${f(p.x)}px,${f(p.y)}px)"><rect x="${-half(p)}" y="${-H}" width="${half(p) * 2}" height="${H * 2}" rx="8"/><path d="${icons[p.icon ?? "server"]}" transform="translate(0 -9)"/><text y="13">${esc(p.text)}</text>${p.note ? `<text class="note" y="35">${esc(p.note)}</text>` : ""}</g>`)
    .join("");
  // Several requests in one place line up along the top edge of the box.
  const count: Record<string, number> = {};
  const packets = (b.packets ?? [])
    .map((k) => {
      const p = at.get(k.at);
      if (!p) return "";
      const i = (count[k.at] = (count[k.at] ?? -1) + 1);
      return `<g class="packet${cls(k.tone)}" data-k="k${esc(k.id)}" style="transform:translate(${f(p.x + half(p) - 9 - i * 16)}px,${f(p.y - H)}px)"><circle r="8"/><text>${esc(k.text ?? "")}</text></g>`;
    })
    .join("");
  return `<div class="b system">${label(b)}<svg viewBox="0 0 340 ${b.h}" aria-hidden="true">${areas}${links}${areaNames}${parts}${packets}</svg></div>`;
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
        case "system": return system(b);
      }
    })
    .join("");
}
export const drawVars = (v: Frame["vars"]) =>
  Object.entries(v ?? {}).map(([k, x]) => `<span class="var"><i>${esc(k)}</i><b>${esc(x)}</b></span>`).join("");
export const lanesOf = (frames: Frame[]) => Math.max(0, ...frames.flatMap((x) => x.scene.map((b) => (b.type === "row" ? Object.keys(b.ptr ?? {}).length : 0))));
