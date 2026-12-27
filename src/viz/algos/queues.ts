import { film, type Viz } from "../types.ts";
import { chips, row, span, tint } from "../help.ts";

export const ring: Viz = {
  title: "A queue inside a fixed array",
  code: `def enqueue(x):
    data[(head + size) % cap] = x
    size += 1

def dequeue():
    x = data[head]
    head = (head + 1) % cap
    size -= 1
    return x`,
  run() {
    const { frames, shot } = film(), cap = 5, d: string[] = Array(cap).fill("");
    let head = 0, size = 0;
    const scene = (at?: number, t: any = "look") => {
      const used = span(0, size - 1).map((i) => (head + i) % cap);
      return [row(d, { ptr: { head, tail: (head + size) % cap }, tones: { ...tint({}, used, "range"), ...(at !== undefined ? { [at]: t } : {}) } })];
    };
    const put = (x: string, more = "") => {
      const at = (head + size) % cap;
      d[at] = x;
      size++;
      shot(`Add ${x} at the tail, position ${at}.${more}`, [2, 3], scene(at), { size });
    };
    const take = (more = "") => {
      const x = d[head], at = head;
      d[at] = "";
      head = (head + 1) % cap;
      size--;
      shot(`Take ${x} from the head. Nothing else has to move.${more}`, [6, 7, 8], scene(at, "done"), { size });
    };
    shot("An empty queue. `head` is where we take from, `tail` is where the next item goes.", undefined, scene(), { size });
    put("A"); put("B"); put("C"); take(" That is the whole point: shifting a normal list would cost O(n)."); take(); put("D"); put("E", " We reached the end of the array."); put("F", " `% cap` wrapped the tail back to the front, reusing the space A left.");
    take();
    shot("Head and tail chase each other round the array. Both operations are always **O(1)**.", undefined, scene(), { size });
    return frames;
  },
};

export const windowMax: Viz = {
  title: "Sliding window maximum with a deque",
  code: `def max_sliding(nums, k):
    dq, out = deque(), []     # positions, values falling
    for r, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(r)
        if dq[0] <= r - k:
            dq.popleft()
        if r >= k - 1:
            out.append(nums[dq[0]])
    return out`,
  inputs: [
    { name: "nums", kind: "ints", value: "4, 3, 1, 5, 2, 1, 0", size: 10 },
    { name: "k", kind: "int", value: "3", min: 1, max: 10 },
  ],
  run(nums: number[], k: number) {
    k = Math.min(k, nums.length);
    const { frames, shot } = film(), dq: number[] = [], out: number[] = [];
    const scene = (r: number, t: any = {}) => [row(nums, { band: [Math.max(0, r - k + 1), r], ptr: { r }, tones: { ...tint({}, dq, "range"), [r]: "look", ...t } }), chips(dq.map((i) => nums[i]), { label: "deque, front to back" }), chips(out, { label: "answers", tones: tint({}, out.keys(), "done") })];
    for (const [r, x] of nums.entries()) {
      while (dq.length && nums[dq.at(-1)!] <= x) {
        const j = dq.pop()!;
        shot(`${x} arrives. ${nums[j]} is older and not bigger, so it can never be the maximum again. Drop it.`, [4, 5], scene(r, { [j]: "clash" }));
      }
      dq.push(r);
      let gone = "";
      if (dq[0] <= r - k) gone = ` ${nums[dq.shift()!]} has slid out of the window, so remove it from the front.`;
      if (r >= k - 1) out.push(nums[dq[0]]);
      shot(`${x} joins the back.${gone}${r >= k - 1 ? ` The front, ${nums[dq[0]]}, is the largest in this window.` : " The window isn't full yet."}`, r >= k - 1 ? [6, 10] : 6, scene(r, r >= k - 1 ? { [dq[0]]: "done" } : {}));
    }
    shot(`Maximums: **${out.join(", ")}**. Each number enters and leaves the deque once, so O(n) in total.`, 11, [row(nums), chips(out, { label: "answers", tones: tint({}, out.keys(), "done") })]);
    return frames;
  },
};
