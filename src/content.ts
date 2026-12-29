import { getCollection, type CollectionEntry } from "astro:content";

const live = (e: { data: { draft: boolean } }) => import.meta.env.DEV || !e.data.draft;
/** The live build asks for the same lists on every page, so keep the first answer. */
const once = <T,>(make: () => Promise<T>) => { let p: Promise<T> | undefined; return () => (import.meta.env.PROD ? (p ??= make()) : make()); };
const words = (s = "") => s.replace(/<[^>]+>|```[\s\S]*?```/g, " ").split(/\s+/).length;
export const minutes = (e: { body?: string }) => Math.max(2, Math.round(words(e.body) / 200) + 2);

export type Lesson = { entry: CollectionEntry<"learn">; slug: string; url: string; part: string; title: string; summary: string; minutes: number };
export type Part = { id: string; title: string; summary: string; icon?: string; see: string[]; lessons: Lesson[] };
export type Group = { title: string; summary: string; parts: Part[] };
export type Track = { id: string; url: string; title: string; summary: string; parts: Part[]; groups: Group[]; lessons: Lesson[] };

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
      const parts: Part[] = ids.map((id) => ({ id, title: m.data.parts[id]?.title ?? id.replace(/^\d+-/, "").replace(/-/g, " "), summary: m.data.parts[id]?.summary ?? "", icon: m.data.parts[id]?.icon, see: m.data.parts[id]?.see ?? [], lessons: lessons.filter((l) => l.part === id) }));
      const groups = m.data.groups.map((g) => ({ ...g, parts: parts.filter((p) => g.parts.includes(p.id)) })).filter((g) => g.parts.length);
      return {
        id: m.id, url: `/learn/${m.id}`, title: m.data.title, summary: m.data.summary, lessons,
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

/** Sections with nothing in them yet stay out of the menu. */
export async function getNav() {
  return [
    { href: "/learn", label: "Learn", on: (await getTracks()).length },
    { href: "/blog", label: "Blog", on: (await getPosts("blog")).length },
    { href: "/problems", label: "Problems", on: (await getPosts("problems")).length },
    { href: "/cheatsheets", label: "Cheatsheets", on: (await getSheets()).length },
  ].filter((n) => n.on);
}
export const day = (d: Date) => d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
