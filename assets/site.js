// Paste the form service URL here (Formspree, Web3Forms...). While it is empty, forms open the visitor's email app.
const FORM_ENDPOINT = "https://formspree.io/f/xzegkzzl";
// Everyone who sends a form joins list 1 ("Newsletter") in Odoo Email Marketing. Empty = off.
const NEWSLETTER = "https://shop.lorenzocasati.com/website/form/mailing.contact", NEWSLETTER_LIST = "1";
const FORM_EMAIL = "info@lorenzocasati.com";

const menu = document.querySelector(".menu");
const setMenu = open => { document.documentElement.classList.toggle("open", open); menu.setAttribute("aria-expanded", open); menu.textContent = open ? "Close" : "Menu"; };
menu.addEventListener("click", () => setMenu(!document.documentElement.classList.contains("open")));
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// YouTube loads only after a click, so no third-party cookies on page load
document.querySelectorAll("[data-yt]").forEach(b => b.addEventListener("click", () => {
  const box = document.createElement("div"), f = document.createElement("iframe");
  box.className = "frame"; f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`;
  f.title = b.getAttribute("aria-label"); f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true;
  f.referrerPolicy = "strict-origin-when-cross-origin";
  box.append(f); b.replaceWith(box); f.focus();
}));

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Background films: load and play only while visible
document.querySelectorAll("video[data-src]").forEach(v => {
  const b = v.nextElementSibling; let stopped = still;
  const label = () => { b.textContent = v.paused ? "Play video" : "Pause video"; };
  const play = () => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
  v.addEventListener("play", label); v.addEventListener("pause", label); label();
  b.addEventListener("click", () => { stopped = !v.paused; stopped ? v.pause() : play(); });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!stopped) play(); }, { threshold: .15 }).observe(v);
});

// The 32.3 m jump: scroll position picks the frame
const jump = document.querySelector(".jump");
if (jump) {
  const N = 126, PEAK = 48, cv = jump.querySelector("canvas"), cx = cv.getContext("2d"), num = jump.querySelector(".num"), fr = [];
  let shown = -1, queued = false;
  const draw = () => {
    queued = false;
    const r = jump.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight || 1)));
    let want = still ? PEAK : Math.round(p * (N - 1)), i = want;
    while (i > 0 && !(fr[i] && fr[i].complete && fr[i].naturalWidth)) i--;
    if (i !== shown && fr[i] && fr[i].naturalWidth) { cx.drawImage(fr[i], 0, 0, 580, 1280); shown = i; }
    // follow the rider: sea in view at take-off and landing, only sky at the top of the loop
    const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const pan = still ? 0 : Math.max(1 - ease(p / .22), ease((p - .6) / .25));
    cv.style.setProperty("--pan", -pan * (cv.offsetHeight - innerHeight) * .62 + "px");
    num.style.setProperty("--n", still ? 1 : Math.min(1, Math.max(0, (p - .08) / .06)));
    num.textContent = (still ? 32.3 : 32.3 * ease((p - .08) / .3)).toFixed(1) + "\u00a0m";
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  const load = i => { const m = new Image(); m.onload = ask; m.src = `assets/jump/${String(i + 1).padStart(3, "0")}.webp`; fr[i] = m; };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (still) load(PEAK); else for (let i = 0; i < N; i++) load(i); } }, { rootMargin: "150% 0px" }).observe(jump);
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); draw();
}

// Motion on scroll. Everything here is skipped with reduced motion.
if (!still) {
  const $ = q => [...document.querySelectorAll(q)], root = document.documentElement;
  $("main h2, .head h1").forEach(h => {
    if (h.children.length || h.closest(".prose")) return;
    const words = h.textContent.split(" ");
    h.replaceChildren(...words.flatMap((t, i) => { const w = document.createElement("span"), n = document.createElement("i"); w.className = "w"; n.textContent = t; n.style.setProperty("--i", i); w.append(n); return i ? [" ", w] : [w]; }));
  });
  // Lorenzo's own words light up as you read down
  const voices = $(".voice blockquote").map(q => {
    q.replaceChildren(...q.textContent.split(" ").flatMap((t, i) => { const w = document.createElement("span"); w.textContent = t; return i ? [" ", w] : [w]; }));
    return [q, [...q.querySelectorAll("span")]];
  });
  const pars = $(".split>img, .bleed>img, .voice>img"); pars.forEach(i => i.classList.add("par"));
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { rootMargin: "0px 0px -14% 0px" });
  $("main h2, .head h1, .year li").forEach(x => seen.observe(x));
  // a wiped photo has no visible area of its own, so watch its section
  const photos = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.querySelector(".par").classList.add("in"); photos.unobserve(e.target); } }), { rootMargin: "0px 0px -22% 0px" });
  pars.forEach(i => photos.observe(i.parentElement));

  const hero = document.querySelector(".hero"), top = document.querySelector(".top"), head = document.querySelector(".head"), film = document.querySelector(".film-bleed"), gear = $(".gear li");
  let last = scrollY, tx = 0, ty = 0, mx = 0, my = 0, live = false;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  if (hero && matchMedia("(hover:hover)").matches) hero.addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; wake(); });
  const tick = () => {
    const y = scrollY, d = y - last, vh = innerHeight; last = y;
    mx += (tx - mx) * .07; my += (ty - my) * .07;
    const front = hero || head;
    if (front && y < vh * 1.2) { front.style.setProperty("--y", y); if (hero) { hero.style.setProperty("--mx", mx.toFixed(4)); hero.style.setProperty("--my", my.toFixed(4)); } }
    if (!root.classList.contains("open")) {
      if (y < 120) top.classList.remove("stuck", "off");
      else if (d > 1) { top.classList.remove("stuck"); top.classList.add("off"); }
      else if (d < -3) { top.classList.remove("off"); top.classList.add("stuck"); }
    }
    pars.forEach(i => { const r = i.parentElement.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) i.style.setProperty("--k", (clamp((r.top + r.height / 2 - vh / 2) / vh, -1, 1) * -6).toFixed(2)); });
    voices.forEach(([q, ws]) => { const r = q.getBoundingClientRect(); if (r.bottom > -vh && r.top < vh * 1.5) { const t = (vh * .88 - r.top) / (vh * .5 + r.height * .4) * (ws.length + 4); ws.forEach((w, i) => w.style.opacity = clamp(t - i, 0, 4) / 4 * .78 + .22); } });
    if (film) { const r = film.getBoundingClientRect(); film.style.setProperty("--p", clamp(1 - r.top / (vh * .85), 0, 1).toFixed(4)); }
    gear.forEach((g, i) => { const r = g.getBoundingClientRect(); if (r.bottom > -vh && r.top < vh * 1.5) { const t = clamp((r.top - vh * .3) / (vh * .75), 0, 1); g.style.setProperty("--g", t.toFixed(4)); } });
    live = Math.abs(tx - mx) > .002 || Math.abs(ty - my) > .002;
    if (live) requestAnimationFrame(tick);
  };
  const wake = () => { if (!live) { live = true; requestAnimationFrame(tick); } };
  addEventListener("scroll", wake, { passive: true }); addEventListener("resize", wake); tick();
}

// Opening photos take turns; the visitor can stop them, and reduced motion keeps the first one
{
  const box = document.querySelector(".hero"), shots = box ? [...box.querySelectorAll(":scope>img")] : [], b = box && box.querySelector(".pause");
  if (shots.length > 1 && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    let n = 0, on = true;
    shots[0].classList.add("on"); box.classList.add("run"); b.hidden = false;
    b.addEventListener("click", () => { on = !on; b.textContent = on ? "Pause photos" : "Play photos"; });
    setInterval(() => {
      const next = (n + 1) % shots.length;
      if (!on || document.hidden || scrollY > innerHeight || !shots[next].complete || !shots[next].naturalWidth) return;
      shots[n].classList.remove("on"); shots[n = next].classList.add("on");
    }, 5000);
  }
}

const dlg = document.querySelector("dialog");
if (dlg) {
  document.querySelectorAll(".gal button").forEach(b => b.addEventListener("click", () => {
    const i = dlg.querySelector("img"); i.src = b.dataset.full; i.alt = b.querySelector("img").alt; dlg.showModal();
  }));
  dlg.addEventListener("click", () => dlg.close());
}

document.querySelectorAll("form").forEach(form => form.addEventListener("submit", async e => {
  e.preventDefault();
  const note = form.querySelector(".note"), btn = form.querySelector(".btn"), data = new FormData(form);
  if (data.get("_gotcha")) return;
  if (!FORM_ENDPOINT) {
    const body = [...data].filter(([k, v]) => v && k[0] !== "_").map(([k, v]) => `${k}: ${v}`).join("\n");
    location.href = `mailto:${FORM_EMAIL}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = `Your email app should open with the message ready. If it doesn't, write to ${FORM_EMAIL}.`;
    return;
  }
  data.append("_subject", form.dataset.subject); btn.disabled = true; note.textContent = "Sending…";
  try {
    const r = await fetch(FORM_ENDPOINT, { method: "POST", body: data, headers: { Accept: "application/json" } });
    if (!r.ok) throw 0;
    if (NEWSLETTER && data.get("Newsletter")) {
      const c = new FormData(); c.append("name", data.get("Name")); c.append("email", data.get("email")); c.append("list_ids", NEWSLETTER_LIST);
      // the message has already gone through Formspree, so a failure here must not alarm the visitor
      fetch(NEWSLETTER, { method: "POST", body: c, mode: "no-cors", credentials: "omit", keepalive: true }).catch(() => {});
    }
    form.reset(); note.textContent = "Message sent. We'll reply as soon as possible.";
  } catch { note.textContent = `The message was not sent. Try again, or write to ${FORM_EMAIL}.`; }
  btn.disabled = false;
}));
