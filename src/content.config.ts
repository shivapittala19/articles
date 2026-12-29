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
    /** What the reader can do afterwards, and what to remember. */
    goals: z.array(z.string()).default([]),
    takeaways: z.array(z.string()).default([]),
    /** Lessons that go well with this one. A slug, or another-track/slug. */
    related: z.array(z.string()).default([]),
    sources: z.array(z.tuple([z.string(), z.url()])).default([]),
    /** Used as the picture in lists when there is no cover. */
    icon: z.string().optional(),
    /** When limits, prices and names were last checked. Shown on the page. */
    checked: z.coerce.date().optional(),
    level: z.enum(["Beginner", "Intermediate", "Advanced"]).optional(),
    /** The versions every example on the page was run on. */
    tested: z.array(z.string()).default([]),
    /** For products I can't run here. Shown on the page, so nobody takes the examples for tested ones. */
    untested: z.string().optional(),
    /** Sample data the page starts from: a file in public/data, without .sql. */
    data: z.string().optional(),
    /** The same for graph lessons: a file in public/data, without .cypher. */
    graph: z.string().optional(),
    /** And for document lessons, without .mongodb.js. */
    documents: z.string().optional(),
  }),
});

const tracks = defineCollection({
  loader: glob({ base: "./content/learn", pattern: "*/track.yaml", generateId: ({ entry }) => entry.split("/")[0] }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number().default(99),
    /** For the header: a short name, a picture and a colour from the animations. */
    short: z.string().optional(),
    icon: z.string().default("book"),
    tone: z.enum(["look", "range", "done", "extra", "clash"]).default("done"),
    parts: z.record(z.string(), z.object({
      title: z.string(),
      summary: z.string(),
      icon: z.string().optional(),
      /** Two or three letters for a product, shown in place of the icon, such as Pg. */
      code: z.string().optional(),
      tone: z.enum(["look", "range", "done", "extra", "clash"]).optional(),
      /** Lessons of other courses that belong to this part: another-track/slug. */
      see: z.array(z.string()).default([]),
    })).default({}),
    /** For big courses: parts that belong together, such as all relational databases. */
    groups: z.array(z.object({ title: z.string(), summary: z.string(), parts: z.array(z.string()) })).default([]),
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
  schema: base.extend({
    updated: z.coerce.date(),
    /** Where it stands in the list. The groups are in src/content.ts. */
    group: z.enum(["databases", "algorithms", "system-design", "cloud"]),
    order: z.number().default(50),
    /** The tile: letters for a product, or an icon from src/viz/draw.ts. */
    code: z.string().optional(),
    icon: z.string().default("sheet"),
    /** A colour of its own. Without it, the sheet has the colour of its subject. */
    tone: z.enum(["look", "range", "done", "extra", "clash"]).optional(),
    /** The official manual, and the lessons that explain it all. */
    docs: z.tuple([z.string(), z.url()]).optional(),
    course: z.tuple([z.string(), z.string()]).optional(),
    /** Set this if it's printed in the header menu under another name. */
    short: z.string().optional(),
  }),
});

export const collections = { learn, tracks, blog: posts("blog"), problems: posts("problems"), cheatsheets };
