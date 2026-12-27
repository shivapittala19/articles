import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getPosts } from "@/content";
import { site } from "@/site";

export async function GET(ctx: APIContext) {
  const items = [...(await getPosts("blog")).map((p) => ({ p, at: "blog" })), ...(await getPosts("problems")).map((p) => ({ p, at: "problems" }))];
  return rss({
    title: `${site.title} by ${site.name}`,
    description: site.description,
    site: ctx.site!,
    items: items.map(({ p, at }) => ({ title: p.data.title, description: p.data.summary, pubDate: p.data.date, link: `/${at}/${p.id}` })),
  });
}
