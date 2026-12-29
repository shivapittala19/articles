// What you've read and solved. It stays in this browser and is never sent anywhere.
const read = (k: string): string[] => { try { return JSON.parse(localStorage.getItem(k) ?? "[]"); } catch { return []; } };
const write = (k: string, v: string[]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const flip = (k: string, id: string, on: boolean) => write(k, on ? [...new Set([...read(k), id])] : read(k).filter((x) => x !== id));

// The lesson that was open last, so that the start page can lead back to it.
const finish = document.querySelector<HTMLElement>("[data-finish]");
if (finish) try { localStorage.setItem("last", JSON.stringify([finish.dataset.finish, document.querySelector("h1")!.textContent])); } catch {}
const resume = document.querySelector<HTMLAnchorElement>("[data-resume]");
if (resume) try { const [url, title] = JSON.parse(localStorage.getItem("last") ?? "[]"); if (url) (resume.href = url), (resume.querySelector("strong")!.textContent = title), (resume.hidden = false); } catch {}

function paint() {
  const done = new Set(read("done")), solved = new Set(read("solved"));
  document.querySelectorAll<HTMLElement>("[data-lesson]").forEach((el) => el.classList.toggle("is-done", done.has(el.dataset.lesson!)));
  document.querySelectorAll<HTMLInputElement>("[data-solved]").forEach((el) => (el.checked = solved.has(el.dataset.solved!)));
  document.querySelectorAll<HTMLButtonElement>("[data-finish]").forEach((el) => {
    const on = done.has(el.dataset.finish!);
    el.setAttribute("aria-pressed", String(on));
    el.querySelector("span")!.textContent = on ? "Finished" : "Mark as finished";
  });
  document.querySelectorAll<HTMLElement>("[data-track]").forEach((el) => {
    const urls: string[] = JSON.parse(el.dataset.track!), n = urls.filter((u) => done.has(u)).length;
    el.querySelector<HTMLElement>(".meter i")?.style.setProperty("width", `${(n / urls.length) * 100}%`);
    const text = el.querySelector("[data-count]");
    if (text) text.textContent = `${n} of ${urls.length} lessons finished`;
    const go = el.querySelector<HTMLAnchorElement>("[data-continue]"), next = urls.find((u) => !done.has(u));
    if (go && n && next) (go.href = next), (go.textContent = "Continue learning");
  });
}
document.addEventListener("change", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.dataset?.solved) flip("solved", t.dataset.solved, t.checked), paint(), document.dispatchEvent(new Event("solved"));
});
document.addEventListener("click", (e) => {
  const b = (e.target as Element).closest<HTMLElement>("[data-finish]");
  if (b) flip("done", b.dataset.finish!, b.getAttribute("aria-pressed") !== "true"), paint();
});
paint();
