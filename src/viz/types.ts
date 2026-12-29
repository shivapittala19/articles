/**
 * Every picture on this site is made of "frames". A frame is plain data: what to draw,
 * one sentence about it, and which line of code is running. See draw.ts for the drawing.
 */

/** Colour always means the same thing: see the legend in global.css. */
export type Tone = "look" | "range" | "done" | "clash" | "extra" | "out";
export type Tones = Record<string | number, Tone | undefined>;
export type Val = string | number;

export interface Row {
  type: "row";
  label?: string;
  values: Val[];
  /** Stable ids, so a value that moves slides to its new place. */
  keys?: Val[];
  tones?: Tones;
  /** Pointer name to index, for example { left: 0, right: 7 }. */
  ptr?: Record<string, number>;
  /** Highlight a range, both ends included. */
  band?: [number, number] | null;
  /** Draw numbers as bars. */
  bars?: boolean;
  /** Show positions under the cells. An array replaces 0, 1, 2… */
  index?: boolean | Val[];
}
export interface Grid {
  type: "grid";
  label?: string;
  rows: Val[][];
  /** Keyed "r,c". */
  tones?: Tones;
  top?: Val[];
  side?: Val[];
}
export interface Node { id: Val; x: number; y: number; text?: Val; tone?: Tone; note?: Val; box?: boolean;
  /** Where the note goes, measured from the middle of the node. */
  nx?: number; ny?: number }
export interface Edge { a: Val; b: Val; tone?: Tone; text?: Val; arrow?: boolean; bend?: number }
/** x runs from 0 to 340. h is the height in the same units. */
export interface Graph { type: "graph"; label?: string; h: number; nodes: Node[]; edges: Edge[] }
export interface Stack { type: "stack"; label?: string; items: Val[]; tones?: Tones; empty?: string }
export interface Chips { type: "chips"; label?: string; items: (Val | [Val, Val])[]; tones?: Tones; empty?: string }
export interface Spans { type: "spans"; label?: string; max: number; items: { from: number; to: number; tone?: Tone; text?: string }[]; at?: number }

/** Services, the areas they sit in, and requests moving between them. x runs from 0 to 340. */
export interface Part { id: string; x: number; y: number; text: string; icon?: Icon; tone?: Tone; note?: string; w?: number }
export type Icon = "user" | "server" | "db" | "bucket" | "queue" | "fn" | "lock" | "globe" | "split" | "box" | "bell" | "chart" | "brain" | "key" | "cache" | "gate"
  // Only for menus and lists.
  | "cloud" | "tree" | "array" | "chain" | "sort" | "net" | "path" | "star" | "layers" | "shield" | "wave" | "book" | "flag" | "ruler" | "sheet";
export interface Area { x: number; y: number; w: number; h: number; text: string; tone?: Tone }
export interface Link { a: string; b: string; tone?: Tone; text?: string; both?: boolean; dash?: boolean }
/** A request. It slides when `at` changes to another part. */
export interface Packet { id: Val; at: string; tone?: Tone; text?: Val }
export interface System { type: "system"; label?: string; h: number; areas?: Area[]; parts: Part[]; links?: Link[]; packets?: Packet[] }

export type Block = Row | Grid | Graph | Stack | Chips | Spans | System;

/** The three platforms. An animation with clouds: true gets the reader's choice as its first argument. */
export type Cloud = "aws" | "azure" | "gcp";

export interface Frame { say: string; line?: number | number[]; vars?: Record<string, Val>; scene: Block[] }

export interface Input {
  name: string;
  kind: "ints" | "int" | "text" | "pick";
  value: string;
  /** ints: how many at most. text: how long at most. */
  size?: number;
  min?: number;
  max?: number;
  sorted?: boolean;
  unique?: boolean;
  options?: string[];
}
export interface Viz { title: string; code: string; clouds?: boolean; inputs?: Input[]; run: (...args: any[]) => Frame[] }

/** Collects frames while an algorithm runs. */
export function film() {
  const frames: Frame[] = [];
  const shot = (say: string, line: number | number[] | undefined, scene: Block[], vars?: Record<string, Val>) => {
    frames.push(structuredClone({ say, line, scene, vars }));
  };
  return { frames, shot };
}

/** Turns what someone typed into arguments, or explains what to fix. */
export function parse(inputs: Input[] = [], raw: string[]): { args?: any[]; error?: string } {
  const args: any[] = [];
  for (const [i, f] of inputs.entries()) {
    const text = (raw[i] ?? "").trim();
    const { min = -99, max = 99, size = 12 } = f;
    if (f.kind === "text") {
      if (!text) return { error: `Type something for ${f.name}.` };
      if (text.length > size) return { error: `Keep ${f.name} to ${size} characters so it fits on screen.` };
      args.push(text);
    } else if (f.kind === "pick") {
      args.push(text);
    } else {
      const parts = text.split(/[\s,]+/).filter(Boolean);
      const nums = parts.map(Number);
      if (!nums.length || nums.some((n) => !Number.isInteger(n))) return { error: `Use whole numbers for ${f.name}${f.kind === "ints" ? ", separated by commas" : ""}.` };
      if (nums.some((n) => n < min || n > max)) return { error: `Keep ${f.name} between ${min} and ${max}.` };
      if (f.kind === "int") {
        if (nums.length > 1) return { error: `${f.name} is a single number.` };
        args.push(nums[0]);
      } else {
        if (nums.length > size) return { error: `Use at most ${size} numbers so they fit on screen.` };
        if (f.unique && new Set(nums).size < nums.length) return { error: `Each number in ${f.name} should appear once.` };
        if (f.sorted) nums.sort((a, b) => a - b);
        args.push(nums);
      }
    }
  }
  return { args };
}
