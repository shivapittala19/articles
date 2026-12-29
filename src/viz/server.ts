import type { Viz } from "./types.ts";
import { parse } from "./types.ts";

const files = import.meta.glob<Record<string, Viz>>("./algos/*.ts", { eager: true });

/** Runs an animation with its starting input, for drawing at build time. */
export function shoot(name: string, own?: string[]) {
  const [file, key] = name.split("/"), viz = files[`./algos/${file}.ts`]?.[key];
  if (!viz) throw new Error(`There is no animation called "${name}". Look in src/viz/algos.`);
  const { args, error } = parse(viz.inputs, viz.inputs?.map((i, n) => own?.[n] || i.value) ?? []);
  if (!args) throw new Error(`${name}: ${error}`);
  return { viz, frames: viz.clouds ? viz.run("aws", ...args) : viz.run(...args) };
}
