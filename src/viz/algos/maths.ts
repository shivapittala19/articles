import { film, type Tones, type Viz } from "../types.ts";
import { grid, span, tint } from "../help.ts";

export const sieve: Viz = {
  title: "The Sieve of Eratosthenes",
  code: `def primes_up_to(n):
    prime = [True] * (n + 1)
    prime[0] = prime[1] = False
    for p in range(2, int(n ** 0.5) + 1):
        if prime[p]:
            for m in range(p * p, n + 1, p):
                prime[m] = False
    return [i for i, ok in enumerate(prime) if ok]`,
  run() {
    const { frames, shot } = film(), n = 48, W = 8, gone = new Set([1]);
    const rows = span(0, 5).map((r) => span(1, W).map((c) => r * W + c));
    const at = (x: number) => `${Math.floor((x - 1) / W)},${(x - 1) % W}`;
    const scene = (t: Tones) => [grid(rows, { tones: { ...tint({}, [...gone].map(at), "out"), ...t } })];
    shot("Start by assuming that every number from 2 up is prime. 1 is not a prime.", [2, 3], scene({}));
    for (let p = 2; p * p <= n; p++) {
      if (gone.has(p)) {
        shot(`${p} is already crossed out, so its multiples are too. Skip it.`, 5, scene({ [at(p)]: "clash" }));
        continue;
      }
      const hit = span(p * p, n).filter((m) => m % p === 0);
      shot(`${p} is still standing, so it's prime. Cross out its multiples from ${p} × ${p} = ${p * p}. Smaller ones were crossed out already.`, [5, 6, 7], scene({ ...tint({}, hit.map(at), "clash"), [at(p)]: "done" }));
      hit.forEach((m) => gone.add(m));
    }
    const left = span(2, n).filter((x) => !gone.has(x));
    shot(`7 × 7 = 49 is past the end, so everything left is prime: **${left.length} primes**. The cost is O(n log log n), almost linear.`, 8, scene(tint({}, left.map(at), "done")));
    return frames;
  },
};

export const gcd: Viz = {
  title: "Euclid's greatest common divisor",
  code: `def gcd(a, b):
    while b:
        a, b = b, a % b
    return a`,
  inputs: [
    { name: "a", kind: "int", value: "48", min: 1, max: 999 },
    { name: "b", kind: "int", value: "18", min: 1, max: 999 },
  ],
  run(a: number, b: number) {
    const { frames, shot } = film();
    const bars = (x: number, y: number, whole = 0, done = false) => {
      const max = Math.max(x, y);
      const items = [{ from: 0, to: x, tone: (done ? "done" : "range") as any, text: `a = ${x}` }];
      if (y) items.push({ from: 0, to: y, tone: "extra", text: `b = ${y}` });
      if (whole) items.push({ from: whole, to: x, tone: "look", text: String(x - whole) });
      return [{ type: "spans" as const, max, items }];
    };
    shot(`Find the biggest number that divides both ${a} and ${b}.`, 1, bars(a, b));
    while (b) {
      const q = Math.floor(a / b), r = a % b;
      shot(q ? `${b} fits into ${a} ${q === 1 ? "once" : `${q} times`} and leaves **${r}**. Anything that divides both a and b must divide that remainder too.` : `a is the smaller one, so this step just swaps them.`, 3, bars(a, b, q && r ? q * b : 0));
      [a, b] = [b, r];
    }
    shot(`The remainder is 0, so **${a}** is the answer. The numbers shrink fast: at most about 1.44 log₂ n steps.`, 4, bars(a, 0, 0, true));
    return frames;
  },
};
