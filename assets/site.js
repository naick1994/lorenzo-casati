// Paste the form service URL here (Formspree, Web3Forms...). While it is empty, forms open the visitor's email app.
const FORM_ENDPOINT = "";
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
    num.style.setProperty("--n", still ? 1 : Math.min(1, Math.max(0, (p - .14) / .1)));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  const load = i => { const m = new Image(); m.onload = ask; m.src = `assets/jump/${String(i + 1).padStart(3, "0")}.webp`; fr[i] = m; };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); if (still) load(PEAK); else for (let i = 0; i < N; i++) load(i); } }, { rootMargin: "150% 0px" }).observe(jump);
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); draw();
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
    form.reset(); note.textContent = "Message sent. We'll reply as soon as possible.";
  } catch { note.textContent = `The message was not sent. Try again, or write to ${FORM_EMAIL}.`; }
  btn.disabled = false;
}));
