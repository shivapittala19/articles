import { film, type Viz } from "../types.ts";
import { row, span, tint } from "../help.ts";

export const kmp: Viz = {
  title: "KMP never re-reads the text",
  code: `def find(text, pat):
    fail = build_fail(pat)
    k = 0                           # letters matched so far
    for i, ch in enumerate(text):
        while k and pat[k] != ch:
            k = fail[k - 1]         # fall back
        if pat[k] == ch:
            k += 1
        if k == len(pat):
            return i - k + 1
    return -1`,
  inputs: [
    { name: "text", kind: "text", value: "ababcabcab", size: 11 },
    { name: "pattern", kind: "text", value: "abcab", size: 6 },
  ],
  run(text: string, pat: string) {
    const { frames, shot } = film(), n = text.length, m = pat.length, fail = Array(m).fill(0);
    for (let i = 1, k = 0; i < m; i++) {
      while (k && pat[k] !== pat[i]) k = fail[k - 1];
      if (pat[k] === pat[i]) k++;
      fail[i] = k;
    }
    // The pattern is drawn under the text, shifted so that it lines up.
    const line = (at: number) => Array.from({ length: n }, (_, i) => (i >= at && i < at + m ? pat[i - at] : ""));
    const scene = (i: number, k: number, tone: any) => {
      const at = i - k;
      return [row([...text], { label: "text", ptr: { i }, tones: { ...tint({}, span(at, i - 1), "range"), [i]: tone } }), row(line(at), { label: "pattern", index: false, tones: { ...tint({}, span(at, i - 1), "range"), [i]: tone } }), row(fail, { label: "fail: longest start of the pattern that is also an end", index: [...pat], tones: k ? { [k - 1]: "extra" } : {} })];
    };
    shot("First study the pattern. `fail` says how much of a partial match survives when the next letter is wrong.", 2, [row([...text], { label: "text" }), row(line(0), { label: "pattern", index: false }), row(fail, { label: "fail: longest start of the pattern that is also an end", index: [...pat], tones: tint({}, fail.keys(), "extra") })]);
    let k = 0;
    for (let i = 0; i < n; i++) {
      while (k && pat[k] !== text[i]) {
        shot(`\`${text[i]}\` isn't the \`${pat[k]}\` we wanted. The last ${fail[k - 1] || "0"} matched letter${fail[k - 1] === 1 ? "" : "s"} still fit${fail[k - 1] === 1 ? "s" : ""}, so slide the pattern. \`i\` doesn't move back.`, [5, 6], scene(i, k, "clash"), { k });
        k = fail[k - 1];
      }
      const hit = pat[k] === text[i];
      shot(hit ? `\`${text[i]}\` matches. That makes ${k + 1} of ${m}.` : `\`${text[i]}\` doesn't start the pattern. Move on.`, hit ? [7, 8] : 7, scene(i, k, hit ? "look" : "clash"), { k: hit ? k + 1 : k });
      if (hit) k++;
      if (k === m) {
        const at = i - m + 1;
        shot(`**Found** at position ${at}. The text was read once from left to right: O(n + m).`, [9, 10], [row([...text], { label: "text", tones: tint({}, span(at, i), "done") }), row(line(at), { label: "pattern", index: false, tones: tint({}, span(at, i), "done") })], { k });
        return frames;
      }
    }
    shot("The text ended before the pattern was complete. Not found, after a single pass.", 11, [row([...text], { label: "text", tones: tint({}, span(0, n - 1), "out") })]);
    return frames;
  },
};
