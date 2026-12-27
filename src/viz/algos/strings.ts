import { film, type Viz } from "../types.ts";
import { chips, row, span, tint } from "../help.ts";

export const palindrome: Viz = {
  title: "Growing a palindrome from its centre",
  code: `def longest_palindrome(s):
    best = ""
    for c in range(len(s)):
        for l, r in ((c, c), (c, c + 1)):
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l, r = l - 1, r + 1
            if r - l - 1 > len(best):
                best = s[l + 1:r]
    return best`,
  inputs: [{ name: "s", kind: "text", value: "abacdc", size: 9 }],
  run(s: string) {
    const { frames, shot } = film(), a = [...s];
    let best = "";
    for (let c = 0; c < a.length; c++)
      for (const [l0, r0] of [[c, c], [c, c + 1]]) {
        let l = l0, r = r0;
        if (r >= a.length) continue;
        const kind = l === r ? `the letter at ${c}` : `the gap after ${c}`;
        while (l >= 0 && r < a.length && a[l] === a[r]) {
          shot(l === r ? `Centre on ${kind}. A single letter is always a palindrome.` : `\`${a[l]}\` matches \`${a[r]}\`, so \`${s.slice(l, r + 1)}\` is a palindrome. Grow outwards.`, 6, [row(a, { band: [l, r], tones: tint({}, span(l, r), "range"), ptr: l === r ? { c } : { l, r } })], { best: best || "none" });
          l--, r++;
        }
        const len = r - l - 1;
        if (len > best.length) {
          best = s.slice(l + 1, r);
          shot(`Can't grow further. \`${best}\` is the longest so far.`, [7, 8], [row(a, { band: [l + 1, r - 1], tones: tint({}, span(l + 1, r - 1), "done") })], { best });
        } else if (l0 !== r0 && len === 0) shot(`Centre on ${kind}: \`${a[l]}\` and \`${a[r]}\` differ, so nothing starts here.`, 5, [row(a, { tones: tint({}, [l, r], "clash") })], { best });
      }
    const at = s.indexOf(best);
    shot(`Longest palindrome: **${best}**. There are 2n − 1 centres and each grows at most n steps, so O(n²).`, 9, [row(a, { band: [at, at + best.length - 1], tones: tint({}, span(at, at + best.length - 1), "done") })], { best });
    return frames;
  },
};

export const anagram: Viz = {
  title: "Are these two words anagrams?",
  code: `def is_anagram(s, t):
    if len(s) != len(t):
        return False
    count = Counter(s)
    for ch in t:
        if count[ch] == 0:
            return False
        count[ch] -= 1
    return True`,
  inputs: [
    { name: "s", kind: "text", value: "listen", size: 9 },
    { name: "t", kind: "text", value: "silent", size: 9 },
  ],
  run(s: string, t: string) {
    const { frames, shot } = film(), count = new Map<string, number>();
    const S = [...s], T = [...t];
    if (S.length !== T.length) {
      shot("The lengths differ, so they can't be anagrams. Always take the cheap exit first.", [2, 3], [row(S, { label: "s", tones: tint({}, S.keys(), "clash") }), row(T, { label: "t", tones: tint({}, T.keys(), "clash") })]);
      return frames;
    }
    const bag = (ch?: string, tone: any = "look") => chips([...count], { label: "count", tones: ch ? { [ch]: tone } : {} });
    S.forEach((ch, i) => {
      count.set(ch, (count.get(ch) ?? 0) + 1);
      shot(`Count \`${ch}\` from the first word.`, 4, [row(S, { label: "s", tones: { [i]: "look" } }), row(T, { label: "t" }), bag(ch)]);
    });
    for (const [i, ch] of T.entries()) {
      if (!count.get(ch)) {
        shot(`No \`${ch}\` left to use up. **Not anagrams.**`, [6, 7], [row(S, { label: "s" }), row(T, { label: "t", tones: tint({ [i]: "clash" }, span(0, i - 1), "done") }), bag(ch, "clash")]);
        return frames;
      }
      count.set(ch, count.get(ch)! - 1);
      shot(`Use up one \`${ch}\`.`, 8, [row(S, { label: "s" }), row(T, { label: "t", tones: tint({ [i]: "look" }, span(0, i - 1), "done") }), bag(ch)]);
    }
    shot("Every count is back to zero. **They are anagrams**, found in O(n) without sorting.", 9, [row(S, { label: "s", tones: tint({}, S.keys(), "done") }), row(T, { label: "t", tones: tint({}, T.keys(), "done") }), bag()]);
    return frames;
  },
};
