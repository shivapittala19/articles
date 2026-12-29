/** The header's menus. One file with all links, fetched once, and shown in two ways: panes on a wide screen, folds on a phone. */
let text: Promise<string> | undefined;
export const menuText = () => (text ??= fetch("/menu").then((r) => (r.ok ? r.text() : Promise.reject(r.status))).catch((e) => ((text = undefined), Promise.reject(e))));

export type Hit = { title: string; url: string; where: string };
let hits: Hit[] | undefined;
/** Everything that can be opened directly, for the search box. */
export async function menuHits(): Promise<Hit[]> {
  if (hits) return hits;
  const doc = new DOMParser().parseFromString(await menuText(), "text/html");
  return (hits = [...doc.querySelectorAll<HTMLAnchorElement>("[data-hit], .m-lessons li a, .m-more li a")].map((a) => {
    const course = a.closest<HTMLElement>("[data-course]")!.dataset.name!, part = a.matches("li a") ? a.closest(".m-lessons")?.querySelector("p a")?.textContent : "";
    return { title: a.dataset.hit ?? a.textContent!, url: a.getAttribute("href")!, where: a.matches(".m-more a") ? "Cheatsheet" : part ? `${course}, ${part.replace(/^Level \d+: /, "")}` : course };
  }));
}

const panel = document.querySelector<HTMLElement>("#menu")!, triggers = [...document.querySelectorAll<HTMLElement>("[data-menu]")], burger = document.querySelector<HTMLElement>("[data-menu='all']")!;
const wide = matchMedia("(min-width: 1000px)"), here = location.pathname.replace(/\.html$/, "");
let open = "", timer = 0, filled = false;

async function fill() {
  if (filled) return;
  try { panel.innerHTML = await menuText(); } catch { panel.innerHTML = '<p class="m-lost">The menu couldn\'t be loaded. <a href="/learn">See all courses</a></p>'; return; }
  filled = true;
  for (const a of panel.querySelectorAll<HTMLAnchorElement>("a")) if (a.getAttribute("href") === here) a.setAttribute("aria-current", "page");
}
const choose = (b: HTMLElement, on = true) => {
  b.closest("section")!.querySelectorAll("[data-part]").forEach((x) => x.setAttribute("aria-expanded", String(x === b && on)));
};
async function show(id: string) {
  clearTimeout(timer);
  open = id;
  for (const t of triggers) t.setAttribute("aria-expanded", String(t.dataset.menu === id));
  document.documentElement.toggleAttribute("data-menu-open", id === "all");
  if (!id) return void (panel.hidden = true);
  await fill();
  if (open !== id) return;
  panel.hidden = false;
  panel.dataset.show = id;
  for (const s of panel.querySelectorAll<HTMLElement>("section")) {
    s.hidden = id !== "all" && s.dataset.course !== id;
    if (s.hidden || !wide.matches) continue;
    // Begin with the part this page belongs to, or the first one.
    const mine = s.querySelector(".m-lessons a[aria-current]")?.closest("li:has(> [data-part])")?.querySelector<HTMLElement>("[data-part]");
    choose(mine ?? s.querySelector<HTMLElement>("[data-part]")!);
  }
}
const later = (f: () => void, ms: number) => { clearTimeout(timer); timer = window.setTimeout(f, ms); };

for (const t of triggers) {
  t.addEventListener("pointerenter", (e) => { menuText().catch(() => {}); if (e.pointerType === "mouse" && t !== burger) later(() => show(t.dataset.menu!), open ? 60 : 130); });
  t.addEventListener("pointerleave", () => t !== burger && later(() => show(""), 220));
  t.addEventListener("click", (e) => {
    // The first click opens the menu, a second one follows the link to the course.
    if (open === t.dataset.menu && t !== burger) return;
    e.preventDefault();
    show(open === t.dataset.menu ? "" : t.dataset.menu!);
  });
}
panel.addEventListener("pointerenter", () => clearTimeout(timer));
panel.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && open !== "all" && later(() => show(""), 260));
panel.addEventListener("pointerover", (e) => {
  const b = (e.target as Element).closest<HTMLElement>("[data-part]");
  if (b && wide.matches && e.pointerType === "mouse") choose(b);
});
panel.addEventListener("click", (e) => {
  const t = e.target as Element, b = t.closest<HTMLElement>("[data-part]"), f = t.closest<HTMLElement>("[data-fold]");
  if (b) choose(b, wide.matches || b.getAttribute("aria-expanded") !== "true");
  if (f) f.setAttribute("aria-expanded", String(f.getAttribute("aria-expanded") !== "true"));
  // A link to another place on this same page doesn't load anything, so close the menu.
  if (t.closest("a")) show("");
});
panel.addEventListener("focusin", (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-part]"); if (b && wide.matches) choose(b); });
document.addEventListener("click", (e) => open && !(e.target as Element).closest("#menu, [data-menu]") && show(""));
addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { const t = triggers.find((x) => x.dataset.menu === open); show(""); t?.focus(); } });
wide.addEventListener("change", () => show(""));
