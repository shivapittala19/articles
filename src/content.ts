import { getCollection, type CollectionEntry } from "astro:content";

const live = (e: { data: { draft: boolean } }) => import.meta.env.DEV || !e.data.draft;
/** The live build asks for the same lists on every page, so keep the first answer. */
const once = <T,>(make: () => Promise<T>) => { let p: Promise<T> | undefined; return () => (import.meta.env.PROD ? (p ??= make()) : make()); };
const words = (s = "") => s.replace(/<[^>]+>|```[\s\S]*?```/g, " ").split(/\s+/).length;
export const minutes = (e: { body?: string }) => Math.max(2, Math.round(words(e.body) / 200) + 2);

export type Lesson = { entry: CollectionEntry<"learn">; slug: string; url: string; part: string; title: string; summary: string; minutes: number };
export type Part = { id: string; title: string; summary: string; icon?: string; code?: string; url: string; see: string[]; lessons: Lesson[] };
export type Group = { title: string; summary: string; parts: Part[] };
export type Tone = "look" | "range" | "done" | "extra" | "clash";
export type Track = { id: string; url: string; title: string; short: string; icon: string; tone: Tone; summary: string; parts: Part[]; groups: Group[]; lessons: Lesson[] };

export const anchor = (id: string) => id.replace(/^\d+-/, "");

/** Tracks and lessons in reading order. The numbers in file names set the order and stay out of the URL. */
export const getTracks = once(async (): Promise<Track[]> => {
  const metas = await getCollection("tracks");
  const all = (await getCollection("learn", live)).sort((a, b) => a.id.localeCompare(b.id));
  return metas
    .sort((a, b) => a.data.order - b.data.order)
    .map((m) => {
      const lessons = all
        .filter((e) => e.id.startsWith(`${m.id}/`))
        .map((entry) => {
          const [, part, file] = entry.id.split("/");
          const slug = file.replace(/^\d+-/, "");
          return { entry, slug, part, url: `/learn/${m.id}/${slug}`, title: entry.data.title, summary: entry.data.summary, minutes: minutes(entry) };
        });
      const ids = [...new Set(lessons.map((l) => l.part))];
      const parts: Part[] = ids.map((id) => ({ id, title: m.data.parts[id]?.title ?? id.replace(/^\d+-/, "").replace(/-/g, " "), summary: m.data.parts[id]?.summary ?? "", icon: m.data.parts[id]?.icon, code: m.data.parts[id]?.code, url: `/learn/${m.id}#${anchor(id)}`, see: m.data.parts[id]?.see ?? [], lessons: lessons.filter((l) => l.part === id) }));
      const groups = m.data.groups.map((g) => ({ ...g, parts: parts.filter((p) => g.parts.includes(p.id)) })).filter((g) => g.parts.length);
      return {
        id: m.id, url: `/learn/${m.id}`, title: m.data.title, short: m.data.short ?? m.data.title, icon: m.data.icon, tone: m.data.tone, summary: m.data.summary, lessons,
        parts, groups,
      };
    })
    .filter((t) => t.lessons.length); // A track appears as soon as it has one lesson.
});

/** Finds lessons by "slug" or "another-track/slug". A wrong name stops the build. */
export async function findLessons(names: string[], from: string, where: string) {
  const tracks = await getTracks();
  return names.map((n) => {
    const [t, slug] = n.includes("/") ? n.split("/") : [from, n];
    const found = tracks.find((x) => x.id === t)?.lessons.find((l) => l.slug === slug);
    if (!found) throw new Error(`${where} points to "${n}", which doesn't exist.`);
    return found;
  });
}

type Dated = "blog" | "problems";
const load = (c: Dated) => async () => (await getCollection(c, live)).sort((a, b) => +b.data.date - +a.data.date);
const loaders = { blog: once(load("blog")), problems: once(load("problems")) };
export const getPosts = (c: Dated) => loaders[c]();
export const getSheets = once(async () => (await getCollection("cheatsheets", live)).sort((a, b) => a.data.title.localeCompare(b.data.title)));

/** Whatever isn't a course. Sections with nothing in them yet stay out of the menu. */
export async function getMore() {
  return [
    { href: "/cheatsheets", label: "Cheatsheets", icon: "sheet", on: (await getSheets()).length },
    { href: "/blog", label: "Blog", icon: "book", on: (await getPosts("blog")).length },
    { href: "/problems", label: "Problems", icon: "star", on: (await getPosts("problems")).length },
  ].filter((n) => n.on);
}

/** The three platforms. Each has a page that shows the cloud course with its own names only. */
export const platforms = [
  { id: "aws", code: "AWS", name: "AWS", full: "Amazon Web Services", summary: "The oldest and largest of the three, with the most services.", known: ["EC2", "S3", "Lambda", "RDS", "DynamoDB"] },
  { id: "azure", code: "Az", name: "Azure", full: "Microsoft Azure", summary: "At home where a company already works with Microsoft.", known: ["Virtual Machines", "Blob Storage", "Functions", "Azure SQL", "Cosmos DB"] },
  { id: "gcp", code: "GC", name: "Google Cloud", full: "Google Cloud", summary: "Strong with data, containers and a network that spans the world.", known: ["Compute Engine", "Cloud Storage", "Cloud Run", "BigQuery", "GKE"] },
].map((p) => ({ ...p, url: `/learn/cloud/${p.id === "gcp" ? "google-cloud" : p.id}` }));
export type Platform = (typeof platforms)[number];

/** What a cloud lesson calls each thing on one platform, read from its own tables: [need, name]. */
export function servicesOf(l: Lesson, platform: string): [string, string][] {
  const i = ["aws", "azure", "gcp"].indexOf(platform) + 1;
  return [...(l.entry.body ?? "").matchAll(/<Services[^>]*?rows=\{(\[\[[\s\S]*?\]\])\}/g)].flatMap((m) => (new Function(`return ${m[1]}`)() as string[][]).map((r): [string, string] => [r[0], r[i]])).filter(([, v]) => v && v !== "–");
}

/** Products with lessons of their own: the platforms, and parts of courses that have a code. */
export async function getProducts() {
  const parts = (await getTracks()).flatMap((t) => t.parts.filter((p) => p.code).map((p) => ({ code: p.code!, name: p.title.replace(" Database", ""), url: p.url, tone: t.tone })));
  return [...platforms.map((p) => ({ code: p.code, name: p.name, url: p.url, tone: "range" as Tone })), ...parts];
}
export const day = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
