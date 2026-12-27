import { film, type Tones, type Viz } from "../types.ts";
import { grid, row, span, tint } from "../help.ts";

export const robber: Viz = {
  title: "House robber: take it or skip it",
  code: `def rob(houses):
    dp = [0] * (len(houses) + 2)
    for i, money in enumerate(houses):
        take = dp[i] + money       # best up to two houses back
        skip = dp[i + 1]           # best up to the previous house
        dp[i + 2] = max(take, skip)
    return dp[-1]`,
  inputs: [{ name: "houses", kind: "ints", value: "2, 7, 9, 3, 1, 8", size: 8, min: 0 }],
  run(a: number[]) {
    const { frames, shot } = film(), dp: (number | string)[] = [0, 0, ...a.map(() => "")], n = a.length;
    const names = ["", "", ...span(0, n - 1)];
    const scene = (i: number, t: Tones) => [row(["", "", ...a], { label: "houses", index: names, tones: i >= 0 ? { [i + 2]: "look" } : {} }), row(dp, { label: "dp: the best total up to this house", index: false, tones: t })];
    shot("You can't rob two houses in a row. Two zeros in front mean the first houses need no special case.", 2, scene(-1, {}));
    a.forEach((m, i) => {
      const take = Number(dp[i]) + m, skip = Number(dp[i + 1]);
      dp[i + 2] = Math.max(take, skip);
      shot(`House ${i}: take it for ${dp[i]} + ${m} = ${take}, or skip it and keep ${skip}. **${take > skip ? "Take" : "Skip"}.**`, [4, 5, 6], scene(i, { [i]: take > skip ? "range" : undefined, [i + 1]: take > skip ? undefined : "range", [i + 2]: "done" }), { take, skip });
    });
    shot(`The answer is **${dp.at(-1)}**. Each cell looked at only two earlier ones, so two variables would be enough.`, 7, scene(-1, { [n + 1]: "done" }), { answer: dp.at(-1)! });
    return frames;
  },
};

export const coins: Viz = {
  title: "Coin change: the fewest coins",
  code: `def coin_change(coins, amount):
    dp = [0] + [inf] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] < inf else -1`,
  inputs: [
    { name: "coins", kind: "ints", value: "1, 3, 4", size: 4, min: 1, unique: true },
    { name: "amount", kind: "int", value: "6", min: 1, max: 11 },
  ],
  run(coins: number[], amount: number) {
    const { frames, shot } = film(), dp = [0, ...Array(amount).fill(Infinity)];
    const show = () => dp.map((x) => (x === Infinity ? "∞" : x));
    shot("`dp[a]` is the fewest coins that make `a`. Making 0 takes no coins. The rest is unknown.", 2, [row(show(), { label: "dp, by amount", tones: { 0: "done" } })]);
    for (let a = 1; a <= amount; a++) {
      const from = coins.filter((c) => c <= a), opts = from.map((c) => `${c} leaves ${a - c} (${dp[a - c] === Infinity ? "impossible" : `${dp[a - c]} + 1`})`);
      for (const c of from) dp[a] = Math.min(dp[a], dp[a - c] + 1);
      shot(`Amount ${a}. Last coin ${opts.length ? opts.join(", or ") : "can't be anything: all coins are too big"}. Best: **${dp[a] === Infinity ? "impossible" : dp[a]}**.`, [4, 5, 6], [row(show(), { label: "dp, by amount", tones: { ...tint({}, from.map((c) => a - c), "range"), [a]: dp[a] === Infinity ? "clash" : "done" } })], { a });
    }
    let g = amount;
    const greedy: number[] = [];
    for (const c of [...coins].sort((x, y) => y - x)) while (g >= c) (greedy.push(c), (g -= c));
    const worse = !g && greedy.length > dp[amount];
    shot(dp[amount] === Infinity ? "No combination works, so return −1." : `**${dp[amount]} coin${dp[amount] > 1 ? "s" : ""}.**${worse ? ` Always grabbing the biggest coin would give ${greedy.join(" + ")}, which is ${greedy.length} coins. Greedy fails here.` : " Every smaller amount was solved exactly once."}`, 7, [row(show(), { label: "dp, by amount", tones: { [amount]: dp[amount] === Infinity ? "clash" : "done" } })]);
    return frames;
  },
};

export const paths: Viz = {
  title: "Counting paths through a grid",
  code: `def unique_paths(grid):
    dp = [[0] * cols for _ in range(rows)]
    dp[0][0] = 1
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "#":
                dp[r][c] = 0
            else:
                if r: dp[r][c] += dp[r - 1][c]
                if c: dp[r][c] += dp[r][c - 1]
    return dp[-1][-1]`,
  run() {
    const { frames, shot } = film(), R = 4, C = 5, wall = new Set(["1,2", "2,1"]);
    const dp: (number | string)[][] = Array.from({ length: R }, (_, r) => Array.from({ length: C }, (_, c) => (wall.has(`${r},${c}`) ? "✕" : "")));
    const walls = tint({}, wall, "out"), val = (r: number, c: number) => Number(dp[r]?.[c]) || 0;
    const scene = (t: Tones) => [grid(dp, { tones: { ...walls, ...t } })];
    dp[0][0] = 1;
    shot("Move only right or down, from the top left to the bottom right. ✕ is a wall. There is 1 way to be at the start.", 3, scene({ "0,0": "done" }));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      if (!r && !c) continue;
      if (wall.has(`${r},${c}`)) {
        shot("A wall. No path can stand here, so it counts as 0.", [6, 7], scene({ [`${r},${c}`]: "clash" }));
        continue;
      }
      const up = val(r - 1, c), left = val(r, c - 1);
      dp[r][c] = up + left;
      const t: Tones = { [`${r},${c}`]: "done" };
      if (r) t[`${r - 1},${c}`] = "range";
      if (c) t[`${r},${c - 1}`] = "range";
      shot(`You can only arrive from above (${up}) or from the left (${left}). ${up} + ${left} = ${up + left}.`, [9, 10], scene(t));
    }
    shot(`**${dp[R - 1][C - 1]} paths.** Each cell needs two others, so O(rows × columns).`, 11, scene({ [`${R - 1},${C - 1}`]: "done" }));
    return frames;
  },
};

export const knapsack: Viz = {
  title: "0/1 knapsack",
  code: `def knapsack(items, cap):
    dp = [[0] * (cap + 1) for _ in range(len(items) + 1)]
    for i, (weight, value) in enumerate(items, 1):
        for w in range(cap + 1):
            dp[i][w] = dp[i - 1][w]                 # skip it
            if weight <= w:                         # or take it
                dp[i][w] = max(dp[i][w],
                               dp[i - 1][w - weight] + value)
    return dp[-1][cap]`,
  run() {
    const { frames, shot } = film(), items = [[1, 1], [3, 4], [4, 5]], cap = 7;
    const dp: (number | string)[][] = [Array(cap + 1).fill(0), ...items.map(() => Array(cap + 1).fill(""))];
    const side = ["none", ...items.map(([w, v]) => `${w}kg ₹${v}`)];
    const scene = (t: Tones) => [grid(dp, { top: span(0, cap), side, tones: t, label: "best value, by items allowed and capacity" })];
    shot("Each row allows one more item. Each column is a bag that can carry that many kilos. With no items, the value is 0.", 2, scene(tint({}, span(0, cap).map((w) => `0,${w}`), "done")));
    for (let i = 1; i <= items.length; i++) for (let w = 0; w <= cap; w++) {
      const [kg, v] = items[i - 1], skip = Number(dp[i - 1][w]), take = kg <= w ? Number(dp[i - 1][w - kg]) + v : -1;
      dp[i][w] = Math.max(skip, take);
      if (kg > w) {
        if (w === kg - 1) shot(`The ${kg} kg item doesn't fit in bags this small. Copy the row above.`, 5, scene(tint({}, span(0, w).map((x) => `${i},${x}`), "look")));
        continue;
      }
      shot(`Room for ${w} kg. Skip: ${skip}. Take: ${v} plus the best use of the other ${w - kg} kg, ${dp[i - 1][w - kg]}, makes ${take}. Keep **${dp[i][w]}**.`, [5, 6, 7, 8], scene({ [`${i - 1},${w}`]: "range", [`${i - 1},${w - kg}`]: "extra", [`${i},${w}`]: "done" }), { skip, take });
    }
    shot(`The bottom right corner is the answer: **₹${dp[items.length][cap]}**, using the 3 kg and 4 kg items.`, 9, scene({ [`${items.length},${cap}`]: "done" }));
    return frames;
  },
};

export const lcs: Viz = {
  title: "Longest common subsequence",
  code: `def lcs(a, b):
    dp = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[-1][-1]`,
  inputs: [
    { name: "a", kind: "text", value: "cat", size: 5 },
    { name: "b", kind: "text", value: "chart", size: 6 },
  ],
  run(a: string, b: string) {
    const { frames, shot } = film(), n = a.length, m = b.length;
    const dp: (number | string)[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i && j ? "" : 0)));
    const scene = (t: Tones) => [grid(dp, { top: ["–", ...b], side: ["–", ...a], tones: t })];
    shot("Each cell compares the start of one word with the start of the other. Against an empty word, the answer is 0.", 2, scene({ ...tint({}, span(0, m).map((j) => `0,${j}`), "done"), ...tint({}, span(0, n).map((i) => `${i},0`), "done") }));
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      const same = a[i - 1] === b[j - 1];
      dp[i][j] = same ? Number(dp[i - 1][j - 1]) + 1 : Math.max(Number(dp[i - 1][j]), Number(dp[i][j - 1]));
      shot(same ? `\`${a[i - 1]}\` = \`${b[j - 1]}\`. A match extends the answer from the **diagonal**: ${dp[i - 1][j - 1]} + 1.` : `\`${a[i - 1]}\` and \`${b[j - 1]}\` differ. Drop one letter from either word and keep the better result.`, same ? [5, 6] : [7, 8], scene(same ? { [`${i - 1},${j - 1}`]: "range", [`${i},${j}`]: "done" } : { [`${i - 1},${j}`]: "range", [`${i},${j - 1}`]: "range", [`${i},${j}`]: "look" }));
    }
    const back: string[] = [];
    let i = n, j = m, word = "";
    while (i && j) {
      if (a[i - 1] === b[j - 1]) (back.push(`${i},${j}`), (word = a[i - 1] + word), i--, j--);
      else if (Number(dp[i - 1][j]) >= Number(dp[i][j - 1])) i--;
      else j--;
    }
    shot(word ? `Length **${dp[n][m]}**. Walk back from the corner and collect the matches to read the word itself: **${word}**.` : "These words share no letters, so the answer is 0.", 9, scene(tint({}, back, "done")));
    return frames;
  },
};

export const lis: Viz = {
  title: "Longest increasing subsequence",
  code: `def lis(nums):
    dp = [1] * len(nums)
    for i in range(len(nums)):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)`,
  inputs: [{ name: "nums", kind: "ints", value: "4, 1, 6, 2, 5, 3, 7", size: 9 }],
  run(a: number[]) {
    const { frames, shot } = film(), dp = a.map(() => 1), from = a.map(() => -1);
    const show = (i: number) => dp.map((x, k) => (k <= i ? x : ""));
    for (let i = 0; i < a.length; i++) {
      const smaller = span(0, i - 1).filter((j) => a[j] < a[i]);
      for (const j of smaller) if (dp[j] + 1 > dp[i]) (dp[i] = dp[j] + 1), (from[i] = j);
      shot(smaller.length ? `What can ${a[i]} come after? ${smaller.map((j) => a[j]).join(", ")}. The longest run among those is ${dp[i] - 1}, so ${a[i]} makes it **${dp[i]}**.` : `Nothing before ${a[i]} is smaller. It starts a run of length 1.`, smaller.length ? [4, 5, 6] : 2, [row(a, { label: "nums", tones: { ...tint({}, smaller, "range"), [i]: "look" } }), row(show(i), { label: "dp: longest run ending here", index: false, tones: { ...tint({}, smaller, "range"), [i]: "done" } })]);
    }
    const best = Math.max(...dp), picks: number[] = [];
    for (let i = dp.indexOf(best); i >= 0; i = from[i]) picks.unshift(i);
    shot(`Longest run: **${best}** (${picks.map((i) => a[i]).join(", ")}). This is O(n²). The lesson shows an O(n log n) version.`, 7, [row(a, { label: "nums", tones: tint({}, picks, "done") }), row(dp, { label: "dp: longest run ending here", index: false, tones: tint({}, picks, "done") })]);
    return frames;
  },
};

export const palSub: Viz = {
  title: "Interval DP fills diagonal by diagonal",
  code: `def longest_pal_subseq(s):
    n = len(s)
    dp = [[0] * n for _ in range(n)]
    for i in range(n):
        dp[i][i] = 1
    for length in range(2, n + 1):
        for i in range(n - length + 1):
            j = i + length - 1
            if s[i] == s[j]:
                dp[i][j] = dp[i + 1][j - 1] + 2
            else:
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])
    return dp[0][n - 1]`,
  inputs: [{ name: "s", kind: "text", value: "bacab", size: 6 }],
  run(s: string) {
    const { frames, shot } = film(), n = s.length, dp: (number | string)[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : "")));
    const low = Object.fromEntries(span(0, n - 1).flatMap((i) => span(0, i - 1).map((j) => [`${i},${j}`, "out" as const])));
    const scene = (t: Tones) => [grid(dp, { top: [...s], side: [...s], tones: { ...low, ...t } })];
    shot("Row i, column j is the answer for the piece from i to j. One letter alone is a palindrome of length 1.", [4, 5], scene(tint({}, span(0, n - 1).map((i) => `${i},${i}`), "done")));
    for (let len = 2; len <= n; len++) for (let i = 0; i + len <= n; i++) {
      const j = i + len - 1, same = s[i] === s[j], mid = len > 2 ? Number(dp[i + 1][j - 1]) : 0;
      dp[i][j] = same ? mid + 2 : Math.max(Number(dp[i + 1][j]), Number(dp[i][j - 1]));
      shot(same ? `\`${s.slice(i, j + 1)}\`: both ends are \`${s[i]}\`. They wrap around the best of the inside: ${mid} + 2 = **${dp[i][j]}**.` : `\`${s.slice(i, j + 1)}\`: the ends differ. Drop one end and keep the better: **${dp[i][j]}**.`, same ? [9, 10] : [11, 12], scene({ ...(same ? (len > 2 ? { [`${i + 1},${j - 1}`]: "range" as const } : {}) : { [`${i + 1},${j}`]: "range" as const, [`${i},${j - 1}`]: "range" as const }), [`${i},${j}`]: "done" }), { length: len });
    }
    shot(`The top right corner covers the whole word: **${dp[0][n - 1]}**. Short pieces first, because long ones depend on them.`, 13, scene({ [`0,${n - 1}`]: "done" }));
    return frames;
  },
};
