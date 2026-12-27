/** Capacity estimates: a few guesses, and sums that follow from them. */
export type Ask = [id: string, name: string, value: string, unit?: string];
export type Step = [id: string, name: string, sum: string, unit?: string];

const size: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9, t: 1e12, kb: 1e3, mb: 1e6, gb: 1e9, tb: 1e12, pb: 1e15 };
/** Reads "50M", "1.5 KB" or "0.2". */
export function read(s: string): number {
  const m = s.trim().toLowerCase().replace(/,/g, "").match(/^(\d*\.?\d+)\s*([a-z]*)$/);
  return m && (!m[2] || size[m[2]]) ? +m[1] * (m[2] ? size[m[2]] : 1) : NaN;
}
// Three digits are plenty for a guess, and rounding every line keeps the sums easy to follow.
const short = (n: number) => +n.toPrecision(3);
const trim = (n: number) => short(n).toLocaleString("en-US");
/** Writes a number the way people say it: 1.2 million, 40 GB. */
export function write(n: number, unit = ""): string {
  if (unit.startsWith("bytes")) {
    const u = ["bytes", "KB", "MB", "GB", "TB", "PB", "EB"], i = n < 1000 ? 0 : Math.min(6, Math.floor(Math.log10(n) / 3 + 1e-9));
    return `${trim(n / 1000 ** i)} ${u[i]}${unit.slice(5)}`;
  }
  const big = n >= 1e12 ? [1e12, " trillion"] : n >= 1e9 ? [1e9, " billion"] : n >= 1e6 ? [1e6, " million"] : [1, ""];
  return `${trim(n / (big[0] as number))}${big[1]}${unit ? ` ${unit}` : ""}`;
}
/** Works out each step. The sums may use +, -, *, /, brackets and ids from earlier lines. */
export function solve(asks: Ask[], steps: Step[], values: number[]) {
  const known: Record<string, number> = {}, units: Record<string, string> = {};
  asks.forEach(([id, , , unit = ""], i) => ((known[id] = values[i]), (units[id] = unit)));
  return steps.map(([id, , sum, unit = ""]) => {
    const at = (w: string) => { if (!(w in known)) throw new Error(`${id}: "${w}" isn't defined yet`); return known[w]; };
    if (/[^\w\s.+\-*/()]/.test(sum)) throw new Error(`${id}: can't read "${sum}"`);
    const value = short(Function(`return (${sum.replace(/[a-zA-Z_]\w*/g, (w) => `(${at(w)})`)})`)() as number);
    const shown = sum.replace(/[a-zA-Z_]\w*/g, (w) => write(known[w], units[w].startsWith("bytes") ? units[w] : "")).replace(/\b(86400|2592000|31536000)\b/g, (d) => (+d).toLocaleString("en-US")).replace(/\s*\*\s*/g, " × ").replace(/(\S)\s*\/\s*(?=[\d(])/g, "$1 ÷ ").replace(/\s*\+\s*/g, " + ");
    known[id] = value; units[id] = unit;
    return { id, value, shown, text: write(value, unit) };
  });
}
