import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const problem = z.object({
  title: z.string(),
  url: z.url(),
  level: z.enum(["Easy", "Medium", "Hard"]),
  note: z.string().optional(),
});

// Fields every kind of writing shares. Set draft: true to keep something off the live site.
const base = z.object({
  title: z.string(),
  summary: z.string(),
  draft: z.boolean().default(false),
});

const learn = defineCollection({
  loader: glob({ base: "./content/learn", pattern: "*/*/*.mdx", generateId: ({ entry }) => entry.replace(/\.mdx$/, "") }),
  schema: base.extend({
    /** An animation to use as the picture for this lesson: file/name and which step to show. */
    cover: z.object({ viz: z.string(), step: z.number().default(0), block: z.number().default(0) }).optional(),
    /** Slugs of lessons in the same track to read first. */
    needs: z.array(z.string()).default([]),
    problems: z.array(problem).default([]),
    /** When limits, prices and names were last checked. Shown on the page. */
    checked: z.coerce.date().optional(),
  }),
});

const tracks = defineCollection({
  loader: glob({ base: "./content/learn", pattern: "*/track.yaml", generateId: ({ entry }) => entry.split("/")[0] }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number().default(99),
    parts: z.record(z.string(), z.object({ title: z.string(), summary: z.string() })).default({}),
  }),
});

const posts = (folder: string) =>
  defineCollection({
    loader: glob({ base: `./content/${folder}`, pattern: "**/*.mdx" }),
    schema: base.extend({
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      problem: problem.optional(),
    }),
  });

const cheatsheets = defineCollection({
  loader: glob({ base: "./content/cheatsheets", pattern: "**/*.mdx" }),
  schema: base.extend({ updated: z.coerce.date(), tags: z.array(z.string()).default([]) }),
});

export const collections = { learn, tracks, blog: posts("blog"), problems: posts("problems"), cheatsheets };
