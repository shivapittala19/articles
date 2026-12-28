import { getPosts, getSheets, getTracks } from "@/content";

/** Everything here, as [title, address, section, summary]. The search on shivapittala.com reads it. */
export async function GET() {
  const tracks = await getTracks();
  const list = [
    ...tracks.map((t) => [t.title, t.url, "Course", t.summary]),
    ...tracks.flatMap((t) => t.lessons.map((l) => [l.title, l.url, t.title, l.summary])),
    ...(await getPosts("blog")).map((p) => [p.data.title, `/blog/${p.id}`, "Post", p.data.summary]),
    ...(await getPosts("problems")).map((p) => [p.data.title, `/problems/${p.id}`, "Problem", p.data.summary]),
    ...(await getSheets()).map((s) => [s.data.title, `/cheatsheets/${s.id}`, "Cheatsheet", s.data.summary]),
  ];
  return new Response(JSON.stringify(list), { headers: { "Content-Type": "application/json" } });
}
