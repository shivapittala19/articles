import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

/** Lets a page use ordinary ```mermaid blocks, which GitHub can show too. */
const mermaid = {
  name: "mermaid-blocks",
  enforce: "pre",
  transform: (code, id) => (id.split("?")[0].endsWith(".mdx") && code.includes("```mermaid") ? { code: code.replace(/^```mermaid[ \t]*(.*)\n([\s\S]*?)^```/gm, (_, caption, text) => `<Diagram text={${JSON.stringify(text)}} caption={${JSON.stringify(caption.trim() || undefined)}} />`), map: null } : undefined),
};

/**
 * Cheatsheets are plain Markdown. "## Name | icon tone" starts a section, "### Name | wide icon" a card.
 * Here the headings become the boxes, so that nobody has to write tags.
 */
const tones = ["look", "range", "done", "extra", "clash"];
const cards = {
  name: "cheatsheet-cards",
  enforce: "pre",
  transform(code, id) {
    if (!id.split("?")[0].match(/content\/cheatsheets\/.*\.mdx$/)) return;
    const [, front, body] = code.match(/^(---\n[\s\S]*?\n---\n)([\s\S]*)$/) ?? [];
    if (body === undefined) return; // another tool asks for a different form of the file
    let fence = false, part = false, card = false, run = -1, n = 0;
    const out = [], close = () => { if (card) out.push("", "</Card>", ""); card = false; };
    // Small cards that follow each other share a row of columns, as many as there are cards.
    const end = () => { close(); if (run >= 0) { out[run] = `<div class="s-run" data-n="${Math.min(n, 3)}">`; out.push("</div>", ""); } run = -1; n = 0; };
    for (const line of body.split("\n")) {
      if (/^```/.test(line)) fence = !fence;
      const m = !fence && line.match(/^(##|###) (.+?)(?: \| ([\w ]+))?$/);
      if (!m) { out.push(line); continue; }
      const words = (m[3] ?? "").split(" ").filter(Boolean), icon = words.find((w) => w !== "wide" && !tones.includes(w)), tone = words.find((w) => tones.includes(w)), wide = words.includes("wide");
      const props = [`title={${JSON.stringify(m[2])}}`, icon && `icon="${icon}"`, tone && `tone="${tone}"`, wide && "wide"].filter(Boolean).join(" ");
      if (m[1] === "##") { end(); if (part) out.push("</Part>", ""); part = true; out.push(`<Part ${props}>`, ""); continue; }
      if (wide) end(); else { close(); n++; if (run < 0) { run = out.length; out.push("", ""); } }
      card = true;
      out.push(`<Card ${props}>`, "");
    }
    end();
    if (part) out.push("</Part>", "");
    return { code: front + out.join("\n"), map: null };
  },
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
  vite: { plugins: [cards, mermaid] },
  markdown: { shikiConfig: { theme: "css-variables", langAlias: { redis: "shellscript" }, transformers: [results] } },
});
