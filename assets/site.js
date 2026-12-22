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
