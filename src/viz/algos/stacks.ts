import { film, type Viz } from "../types.ts";
import { row, span, stack, tint } from "../help.ts";

export const brackets: Viz = {
  title: "Matching brackets with a stack",
  code: `def is_valid(s):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
  inputs: [{ name: "s (brackets only)", kind: "text", value: "{[()]}()", size: 10 }],
  run(s: string) {
    const { frames, shot } = film(), a = [...s].filter((c) => "()[]{}".includes(c)), st: string[] = [];
    const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
    const scene = (i: number, t: any = "look", top?: any) => [row(a, { ptr: i < a.length ? { i } : {}, tones: tint({ [i]: t }, span(0, i - 1), "out") }), stack(st, { label: "stack", tones: top ? { [st.length - 1]: top } : {} })];
    for (const [i, ch] of a.entries()) {
      if (!pairs[ch]) {
        st.push(ch);
        shot(`\`${ch}\` opens. Push it and wait for its partner.`, 9, scene(i, "look", "look"));
        continue;
      }
      if (!st.length || st.at(-1) !== pairs[ch]) {
        shot(st.length ? `\`${ch}\` needs \`${pairs[ch]}\` on top, but the top is \`${st.at(-1)}\`. **Not valid.**` : `\`${ch}\` closes, but nothing is open. **Not valid.**`, [6, 7], scene(i, "clash", "clash"));
        return frames;
      }
      shot(`\`${ch}\` must close the most recent open bracket. The top is \`${pairs[ch]}\`, a match.`, 6, scene(i, "done", "done"));
      st.pop();
    }
    shot(st.length ? `The string ended with ${st.length} bracket${st.length > 1 ? "s" : ""} still open. **Not valid.**` : "The stack is empty, so every bracket found its partner. **Valid.**", 10, scene(a.length));
    return frames;
  },
};

export const nextGreater: Viz = {
  title: "Next greater element with a monotonic stack",
  code: `def next_greater(nums):
    answer = [-1] * len(nums)
    stack = []              # positions still waiting
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            answer[stack.pop()] = x
        stack.append(i)
    return answer`,
  inputs: [{ name: "nums", kind: "ints", value: "5, 3, 1, 4, 2, 8", size: 9, min: 0 }],
  run(nums: number[]) {
    const { frames, shot } = film(), st: number[] = [], ans: (number | string)[] = nums.map(() => "?");
    const scene = (i: number, t: any = {}) => [row(nums, { bars: true, ptr: i < nums.length ? { i } : {}, tones: { ...tint({}, st, "range"), ...(i < nums.length ? { [i]: "look" } : {}), ...t } }), row(ans, { label: "answer", index: false, tones: tint({}, ans.keys().filter((j) => ans[j] !== "?"), "done") }), stack(st.map((j) => nums[j]), { label: "waiting" })];
    for (const [i, x] of nums.entries()) {
      while (st.length && nums[st.at(-1)!] < x) {
        const j = st.pop()!;
        ans[j] = x;
        shot(`${x} is bigger than ${nums[j]}, which was waiting on top. So the answer for ${nums[j]} is ${x}. Pop it.`, [5, 6], scene(i, { [j]: "done" }));
      }
      st.push(i);
      shot(`${x} doesn't know its answer yet, so it joins the stack.${st.length > 1 ? " Values on the stack only ever go down." : ""}`, 7, scene(i));
    }
    for (const j of st) ans[j] = -1;
    st.length = 0;
    shot("Whatever is still waiting never met a bigger number, so it stays −1. Each item is pushed and popped at most once: **O(n)**.", 8, scene(nums.length));
    return frames;
  },
};
