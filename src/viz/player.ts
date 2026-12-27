import type { Cloud, Frame, Viz } from "./types.ts";
import { parse } from "./types.ts";
import { draw, drawVars, lanesOf, rich } from "./draw.ts";

// Each file is fetched only when a page with one of its animations is on screen.
const files = import.meta.glob<Record<string, Viz>>("./algos/*.ts");

/** Updates the old drawing in place, so cells slide and colours fade instead of blinking. */
function morph(from: Element, to: Element) {
  const old = [...from.childNodes], keyed = new Map<string, Element>();
  for (const c of old) if (c instanceof Element && c.getAttribute("data-k")) keyed.set(c.getAttribute("data-k")!, c);
  const used = new Set<ChildNode>();
  [...to.childNodes].forEach((next, i) => {
    const k = next instanceof Element ? next.getAttribute("data-k") : null;
    let match: ChildNode | undefined = k ? keyed.get(k) : old.find((o, j) => j >= i && !used.has(o) && !(o instanceof Element && o.getAttribute("data-k")) && o.nodeName === next.nodeName);
    if (match && match.nodeName !== next.nodeName) match = undefined;
    if (!match) return void from.insertBefore(next.cloneNode(true), from.childNodes[i] ?? null);
    used.add(match);
    if (from.childNodes[i] !== match) from.insertBefore(match, from.childNodes[i] ?? null);
    if (next instanceof Element && match instanceof Element) {
      for (const a of [...match.attributes]) if (!next.hasAttribute(a.name)) match.removeAttribute(a.name);
      for (const a of [...next.attributes]) if (match.getAttribute(a.name) !== a.value) match.setAttribute(a.name, a.value);
      morph(match, next);
    } else if (match.nodeValue !== next.nodeValue) match.nodeValue = next.nodeValue;
  });
  while (from.childNodes.length > to.childNodes.length) from.lastChild!.remove();
}

export class Player {
  frames: Frame[] = [];
  at = 0;
  timer = 0;
  lanes = 0;
  $: Record<string, HTMLElement>;
  raw: string[] = [];
  constructor(public el: HTMLElement, public viz: Viz) {
    const q = (s: string) => el.querySelector<HTMLElement>(s)!;
    this.$ = { stage: q(".v-stage"), say: q(".v-say"), vars: q(".v-vars"), play: q("[data-do=play]"), back: q("[data-do=back]"), next: q("[data-do=next]"), seek: q("input[type=range]"), count: q(".v-count"), form: q("form"), error: q(".v-error") };
    this.load(viz.inputs?.map((i) => i.value) ?? []);
    this.$.play.onclick = () => (this.timer ? this.stop() : this.play());
    this.$.back.onclick = () => this.step(-1);
    this.$.next.onclick = () => this.step(1);
    this.$.seek.oninput = () => (this.stop(), this.show(+(this.$.seek as HTMLInputElement).value));
    el.addEventListener("keydown", (e) => {
      if ((e.target as HTMLElement).matches("input,select,button,summary") && !(e.target as HTMLElement).matches(".v-bar *")) return;
      if (e.key === "ArrowRight") (e.preventDefault(), this.step(1));
      if (e.key === "ArrowLeft") (e.preventDefault(), this.step(-1));
    });
    this.$.form?.addEventListener("submit", (e) => {
      e.preventDefault();
      this.stop();
      this.load([...this.$.form.querySelectorAll<HTMLInputElement>("[name]")].map((i) => i.value));
    });
    // The reader picked another platform: relabel, and stay on the same step.
    if (viz.clouds) document.addEventListener("cloud", () => { const at = this.at; this.stop(); this.load(this.raw); this.show(at); });
    let width = el.offsetWidth;
    new ResizeObserver(() => el.offsetWidth !== width && ((width = el.offsetWidth), this.measure())).observe(el);
    document.fonts?.ready.then(() => this.measure());
    new IntersectionObserver(([e]) => !e.isIntersecting && this.stop()).observe(el);
  }
  load(raw: string[]) {
    const { args, error } = parse(this.viz.inputs, raw);
    if (this.$.error) this.$.error.textContent = error ?? "";
    if (!args) return;
    this.raw = raw;
    this.frames = this.viz.clouds ? this.viz.run((document.documentElement.dataset.cloud ?? "aws") as Cloud, ...args) : this.viz.run(...args);
    this.lanes = lanesOf(this.frames);
    (this.$.seek as HTMLInputElement).max = String(this.frames.length - 1);
    this.measure();
    this.show(0);
  }
  /** Reserve room for the tallest step, so the buttons never move under your thumb. */
  measure() {
    for (const [box, html] of [[this.$.stage, (x: Frame) => draw(x.scene, this.lanes)], [this.$.say, (x: Frame) => rich(x.say)], [this.$.vars, (x: Frame) => drawVars(x.vars)]] as const) {
      const ghost = box.cloneNode() as HTMLElement;
      ghost.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${box.offsetWidth}px`;
      ghost.removeAttribute("aria-live");
      box.parentElement!.append(ghost);
      let max = 0;
      for (const x of this.frames) (ghost.innerHTML = html(x)), (max = Math.max(max, ghost.offsetHeight));
      ghost.remove();
      box.style.minHeight = `${max}px`;
    }
  }
  show(i: number) {
    this.at = Math.max(0, Math.min(this.frames.length - 1, i));
    const x = this.frames[this.at], t = document.createElement("template");
    t.innerHTML = `<div>${draw(x.scene, this.lanes)}</div>`;
    morph(this.$.stage, t.content.firstElementChild!);
    this.$.say.innerHTML = rich(x.say);
    this.$.vars.innerHTML = drawVars(x.vars);
    const on = new Set([x.line ?? []].flat());
    this.el.querySelectorAll(".v-code .line").forEach((l, n) => l.classList.toggle("on", on.has(n + 1)));
    const seek = this.$.seek as HTMLInputElement;
    seek.value = String(this.at);
    seek.style.setProperty("--p", `${(this.at / Math.max(1, this.frames.length - 1)) * 100}%`);
    seek.setAttribute("aria-valuetext", `Step ${this.at + 1} of ${this.frames.length}`);
    this.$.count.textContent = `${this.at + 1} / ${this.frames.length}`;
    (this.$.back as HTMLButtonElement).disabled = this.at === 0;
    (this.$.next as HTMLButtonElement).disabled = this.at === this.frames.length - 1;
  }
  step(d: number) {
    this.stop();
    this.show(this.at + d);
  }
  play() {
    if (this.at === this.frames.length - 1) this.show(0);
    this.el.classList.add("playing");
    this.$.play.setAttribute("aria-label", "Pause");
    const tick = () => {
      if (this.at >= this.frames.length - 1) return this.stop();
      this.show(this.at + 1);
      // Longer sentences stay up longer.
      this.timer = window.setTimeout(tick, 900 + this.frames[this.at].say.length * 22);
    };
    this.timer = window.setTimeout(tick, 350);
  }
  stop() {
    clearTimeout(this.timer);
    this.timer = 0;
    this.el.classList.remove("playing");
    this.$.play.setAttribute("aria-label", "Play");
  }
}

const near = new IntersectionObserver(
  (seen) => {
    for (const { isIntersecting, target } of seen) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      const el = target as HTMLElement, [file, name] = el.dataset.viz!.split("/");
      files[`./algos/${file}.ts`]().then((m) => {
        const p = new Player(el, m[name]);
        el.classList.add("ready");
        if (el.hasAttribute("data-autoplay") && !matchMedia("(prefers-reduced-motion: reduce)").matches) p.play();
      });
    }
  },
  { rootMargin: "400px" },
);
document.querySelectorAll("[data-viz]").forEach((el) => near.observe(el));
