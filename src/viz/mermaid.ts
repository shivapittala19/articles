import { renderMermaidSVG } from "beautiful-mermaid";
import { er } from "./er.ts";

// The same colour meanings as the animations. Use them with a line such as: class DB look
const tones = ["look", "range", "done", "clash", "extra", "out"].map((t) => `classDef ${t} fill:var(--t-${t}),stroke:var(--s-${t})`);

/** The space a drawing really uses, so there's no wide empty border on a phone. */
function bounds(svg: string): [number, number, number, number] {
  const xs: number[] = [], ys: number[] = [];
  for (const [, tag, a, inner] of svg.matchAll(/<(rect|line|circle|ellipse|polyline|polygon|text|path) ([^>]*?)\/?>([^<]*)/g)) {
    const n = (k: string) => +(a.match(new RegExp(`(?:^| )${k}="(-?[\\d.]+)"`))?.[1] ?? NaN);
    const add = (x: number, y: number) => { if (!Number.isNaN(x)) xs.push(x); if (!Number.isNaN(y)) ys.push(y); };
    if (tag === "rect") { add(n("x"), n("y")); add(n("x") + n("width"), n("y") + n("height")); }
    else if (tag === "line") { add(n("x1"), n("y1")); add(n("x2"), n("y2")); }
    else if (tag === "circle") { add(n("cx") - n("r"), n("cy") - n("r")); add(n("cx") + n("r"), n("cy") + n("r")); }
    else if (tag === "ellipse") { add(n("cx") - n("rx"), n("cy") - n("ry")); add(n("cx") + n("rx"), n("cy") + n("ry")); }
    else if (tag === "text") { const half = inner.length * (n("font-size") || 12) * 0.29, end = a.includes('"middle"') ? [half, half] : a.includes('"end"') ? [2 * half, 0] : [0, 2 * half]; add(n("x") - end[0], n("y") - 8); add(n("x") + end[1], n("y") + 8); }
    else for (const [, x, y] of (a.match(/points="([^"]+)"/)?.[1] ?? "").matchAll(/(-?[\d.]+),(-?[\d.]+)/g)) add(+x, +y);
  }
  return [Math.min(...xs) - 6, Math.min(...ys) - 6, Math.max(...xs) + 6, Math.max(...ys) + 6];
}

/** Turns Mermaid text into an SVG that follows the light and dark themes. Runs at build time only. */
export function diagram(text: string): { svg: string; width: number } {
  if (/^\s*erDiagram/.test(text)) return er(text.trim());
  const flow = /^\s*(flowchart|graph)\b/.test(text);
  const raw = renderMermaidSVG(flow ? `${text.trimEnd()}\n${tones.join("\n")}` : text, { bg: "var(--surface)", fg: "var(--ink)", transparent: true, padding: 6, nodeSpacing: 20, layerSpacing: 32 });
  const [x, y, right, bottom] = bounds(raw.slice(raw.indexOf("</defs>")));
  const width = Math.ceil(right - x), height = Math.ceil(bottom - y);
  const svg = raw
    .replace(/<style>[\s\S]*?<\/style>/, "")
    .replace(/<svg [^>]*>/, `<svg viewBox="${Math.floor(x)} ${Math.floor(y)} ${width} ${height}" width="${width}" style="--w:${width}px" aria-hidden="true" focusable="false">`)
    .replace(/(<g class="(?:node|entity|class)[^>]*>\s*<rect[^>]*?) rx="0" ry="0"/g, '$1 rx="7" ry="7"')
    .replace(/class="(node|edge|edge-label|area)"/g, 'class="m-$1"')
    .replace(/(\d+\.\d{2})\d+/g, "$1")
    .replace(/\n\s*/g, "");
  return { svg, width };
}
