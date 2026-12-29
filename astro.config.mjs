import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

/** Lets a page use ordinary ```mermaid blocks, which GitHub can show too. */
const mermaid = {
  name: "mermaid-blocks",
  enforce: "pre",
  transform: (code, id) => (id.split("?")[0].endsWith(".mdx") && code.includes("```mermaid") ? { code: code.replace(/^```mermaid[ \t]*(.*)\n([\s\S]*?)^```/gm, (_, caption, text) => `<Diagram text={${JSON.stringify(text)}} caption={${JSON.stringify(caption.trim() || undefined)}} />`), map: null } : undefined),
};

/** An "out" block holds what the database answered. It's drawn as part of the query above it. */
const results = {
  name: "results",
  pre(node) { if (/^out\b/.test(this.options.meta?.__raw ?? "")) this.addClassToHast(node, "result"); },
};

export default defineConfig({
  site: "https://handbook.shivapittala.com",
  trailingSlash: "never",
  build: { format: "file" },
  integrations: [mdx(), sitemap({ filter: (url) => !url.endsWith("/menu") })],
  vite: { plugins: [mermaid] },
  markdown: { shikiConfig: { theme: "css-variables", transformers: [results] } },
});
