import { film, type Viz } from "../types.ts";
import { link, part, sent, system } from "../clouds.ts";
import type { Spans, Tone } from "../types.ts";

export const handshake: Viz = {
  title: "Opening a secure connection",
  code: "",
  inputs: [{ name: "round trip (ms)", kind: "int", value: "40", min: 1, max: 300 }],
  run(rtt: number) {
    const { frames, shot } = film();
    let t = 0;
    const scene = (text: string, back: boolean, tone: Tone, done = "") => [system(118, [part("c", 56, 50, "Browser", "user", { tone: "range" }), part("s", 284, 50, "Server", "server", { tone: done ? "done" : undefined, note: done })], [link(back ? "s" : "c", back ? "c" : "s", { tone, text })], [sent(1, back ? "c" : "s", tone)])];
    const say = (s: string, x: any) => shot(s, undefined, x, { "time so far": `${t} ms` });
    say("**TCP first.** The browser sends SYN: can we talk?", scene("SYN", false, "look")); t += rtt / 2;
    say("The server answers SYN-ACK: yes, and can you hear me?", scene("SYN-ACK", true, "look")); t += rtt / 2;
    say("The browser says ACK. The connection is open after **one round trip**, and nothing useful has been sent yet.", scene("ACK", false, "range"));
    say("**Now TLS 1.3.** With the ACK, the browser sends the methods it knows and its half of a key.", scene("ClientHello + key half", false, "look")); t += rtt / 2;
    say("The server sends its half of the key, its certificate, and proof that it owns that certificate. Everything after the key is already encrypted.", scene("key half + certificate", true, "look")); t += rtt / 2;
    say("Both sides now work out the same secret. Someone listening saw both halves and still can't. The browser checks the certificate.", scene("finished", false, "range"));
    say("The first real request goes out in the same moment.", scene("GET /", false, "done")); t += rtt;
    say(`The first bytes arrive after **${t} ms**: three round trips, plus the server's own work. If the server were next door it would take almost nothing. That's why a [CDN](/learn/cloud/cdn-and-dns) near the user helps even for pages it can't cache.`, scene("page", true, "done", "secure"));
    return frames;
  },
};

export const lanes: Viz = {
  title: "One lost packet, three versions of HTTP",
  code: "",
  inputs: [{ name: "version", kind: "pick", value: "HTTP/1.1", options: ["HTTP/1.1", "HTTP/2", "HTTP/3"] }],
  run(v: string) {
    const { frames, shot } = film();
    const files = ["page.css", "app.js", "logo.png"], max = 13;
    const bar = (items: Spans["items"], label: string): Spans => ({ type: "spans", label, max, items });
    const show = (rows: [number, number, Tone, string][][]) => files.map((f, i) => bar(rows[i].map(([from, to, tone, text]) => ({ from, to, tone, text })), f));
    if (v === "HTTP/1.1") {
      shot("The page needs three files. On one HTTP/1.1 connection, answers come **one after another**.", undefined, show([[[0, 3, "range", ""]], [[3, 6, "range", ""]], [[6, 9, "range", ""]]]));
      shot("A packet of the first file is lost and has to be sent again.", undefined, show([[[0, 2, "range", ""], [2, 5, "clash", "lost"], [5, 6, "range", ""]], [[6, 9, "range", ""]], [[9, 12, "range", ""]]]));
      shot("Everything behind it waits. Browsers work around this by opening about 6 connections to each site, and each one needs its own handshake.", undefined, show([[[0, 2, "done", ""], [2, 5, "clash", "wait"], [5, 6, "done", ""]], [[6, 9, "out", ""]], [[9, 12, "out", ""]]]));
    } else if (v === "HTTP/2") {
      shot("HTTP/2 cuts all three files into pieces and mixes them on **one** connection. They arrive side by side.", undefined, show([[[0, 6, "range", ""]], [[0, 7, "range", ""]], [[0, 8, "range", ""]]]));
      shot("A packet is lost. It belonged only to page.css.", undefined, show([[[0, 2, "range", ""], [2, 5, "clash", "lost"]], [[0, 2, "range", ""]], [[0, 2, "range", ""]]]));
      shot("But TCP promises bytes **in order**, and it doesn't know about files. It holds back everything until the gap is filled. All three wait. On a bad mobile network this can be worse than HTTP/1.1.", undefined, show([[[0, 2, "done", ""], [2, 5, "clash", "wait"], [5, 9, "done", ""]], [[0, 2, "done", ""], [2, 5, "clash", "wait"], [5, 10, "done", ""]], [[0, 2, "done", ""], [2, 5, "clash", "wait"], [5, 11, "done", ""]]]));
    } else {
      shot("HTTP/3 runs on QUIC, which runs on UDP. Each file is a **separate stream**, and QUIC knows it.", undefined, show([[[0, 6, "range", ""]], [[0, 7, "range", ""]], [[0, 8, "range", ""]]]));
      shot("The same packet of page.css is lost.", undefined, show([[[0, 2, "range", ""], [2, 5, "clash", "lost"]], [[0, 5, "range", ""]], [[0, 5, "range", ""]]]));
      shot("Only page.css waits. The other two carry on. QUIC also joins its handshake with TLS, so it saves a round trip at the start.", undefined, show([[[0, 2, "done", ""], [2, 5, "clash", "wait"], [5, 9, "done", ""]], [[0, 7, "done", ""]], [[0, 8, "done", ""]]]));
    }
    return frames;
  },
};
