/* ============================================================
   JUNAK website
   ▼▼▼ PASTE YOUR SUPABASE DETAILS HERE (only these 2 lines) ▼▼▼ */
const SUPABASE_URL = "https://yqepqbyiaapsshxggrdq.supabase.co";
          // looks like https://abcd.supabase.co
const SUPABASE_KEY = "sb_publishable_G5uI6Ztxx6k-CiKGBNG0oA_LVH9jsDG";
      // starts with sb_publishable_
/* ▲▲▲ Never paste a "secret" or "service_role" key here ▲▲▲
   ============================================================ */

/* ---------- Opening screen music ----------
   Upload your song to GitHub with exactly this name (next to junak.js) */
const INTRO_MUSIC = "music.mp3";
const INTRO_VOLUME = 0.6;               // 0 = silent, 1 = full
/* ------------------------------------------ */

const BUCKET = "website-images";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_KEY.startsWith("PASTE");
const sb = configured && window.supabase ? window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Only allow safe link types */
const url = v => { v = String(v || "").trim(); if (!v) return ""; if (/^(https?:\/\/|mailto:|tel:|#)/i.test(v)) return esc(v); return /^[\w-]+(\.[\w-]+)+/.test(v) ? "https://" + esc(v) : ""; };
const ext = (href, label) => url(href) ? `<a href="${url(href)}" target="_blank" rel="noopener">${label}</a>` : "";
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const niceDate = d => d ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";

function toast(msg, bad) {
  const d = document.createElement("div");
  d.textContent = msg;
  if (bad) d.className = "err";
  $("#toast").append(d);
  setTimeout(() => d.remove(), bad ? 6000 : 3000);
}

/* Shown only before Supabase is connected */
const STARTER = {
  settings: { bandName: "JUNAK", logo: "", primary: "#d9a441", secondary: "#b4532a", accent: "#c0392b", bg: "#0c0b0a", headingFont: "Figtree", bodyFont: "Figtree" },
  hero: { eyebrow: "Assamese music band", title: "JUNAK", tagline: "Rooted in tradition. Played with fire.", image: "", video: "", btn1Text: "Listen now", btn1Link: "#music", btn2Text: "Book the band", btn2Link: "#contact" },
  sections: [["about", "About JUNAK"], ["members", "The Band"], ["music", "Music"], ["upcoming", "Upcoming Shows"], ["live", "Live Performances"], ["gallery", "Gallery"], ["contact", "Contact and Booking"]].map(([id, title]) => ({ id, title, visible: true })),
  about: { image: "", intro: "JUNAK is a music band from Assam.", philosophy: "", history: "", culture: "" },
  members: [], music: [], events: [], gallery: [], videos: [],
  contact: {}, footer: { text: "JUNAK. All rights reserved." }
};

/* Fill in any missing parts so the page never crashes */
function normalise(d) {
  d = d || {};
  const out = {};
  for (const k in STARTER) {
    const base = STARTER[k];
    out[k] = Array.isArray(base) ? (Array.isArray(d[k]) ? d[k] : structuredClone(base)) : { ...base, ...(d[k] || {}) };
  }
  return out;
}

function applyTheme(s) {
  const root = document.documentElement.style;
  for (const k of ["primary", "secondary", "accent", "bg"])
    if (/^#[0-9a-f]{6}$/i.test(s[k])) root.setProperty("--" + k, s[k]);
  const font = f => /^[A-Za-z ]+$/.test(f || "") ? `"${f}"` : "serif";
  root.setProperty("--head", font(s.headingFont) + ",system-ui,sans-serif");
  root.setProperty("--body", font(s.bodyFont) + ",system-ui,sans-serif");
}

/* ---------- YouTube / Spotify ---------- */
const ytId = u => (String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/) || [])[1];
const spotify = u => String(u || "").match(/open\.spotify\.com\/(?:intl-[\w-]+\/)?(track|album|playlist|artist|episode)\/(\w+)/);
function embed(yt, sp) {
  const y = ytId(yt), s = spotify(sp);
  if (y) return `<iframe class="embed" loading="lazy" allowfullscreen title="YouTube video" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" src="https://www.youtube-nocookie.com/embed/${y}"></iframe>`;
  if (s) return `<iframe class="embed spotify" loading="lazy" title="Spotify player" allow="encrypted-media" src="https://open.spotify.com/embed/${s[1]}/${s[2]}"></iframe>`;
  return "";
}

const ICONS = {
  home: "M3 11l9-8 9 8v10h-6v-6H9v6H3z", about: "M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2zm0-8h-2V7h2z",
  members: "M12 12a4 4 0 100-8 4 4 0 000 8zm-8 8c0-4 4-6 8-6s8 2 8 6z", music: "M9 3v11.3A4 4 0 1011 18V7h8V3z",
  upcoming: "M7 2v2H4v17h16V4h-3V2h-2v2H9V2zm11 8v9H6v-9z", live: "M12 8a4 4 0 100 8 4 4 0 000-8zM5 5a10 10 0 000 14l1.500-1.5a8 8 0 010-11zm14 0l-1.5 1.5a8 8 0 010 11L19 19a10 10 0 000-14z",
  gallery: "M3 4h18v16H3zm2 14h14l-4-6-3 4-2-2z", contact: "M3 5h18v14H3zm9 7l7-5H5z", play: "M7 4l13 8-13 8z"
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;
const playable = m => m && (ytId(m.youtube) || spotify(m.spotify));
const playBtn = (m, cls = "") => playable(m) ? `<button type="button" class="play ${cls}" data-play="${url(m.youtube)}" data-sp="${url(m.spotify)}" data-title="${esc(m.title)}" aria-label="Play ${esc(m.title)}">${icon("play")}</button>` : "";

/* ---------- Bottom music player ---------- */
const player = $("#player");
function closePlayer() { player.hidden = true; player.innerHTML = ""; document.body.classList.remove("playing"); }
document.addEventListener("click", e => {
  if (e.target.closest("[data-close]")) return closePlayer();
  const b = e.target.closest("[data-play]");
  if (!b) return;
  let frame = embed(b.dataset.play, b.dataset.sp).replace('loading="lazy"', "");
  frame = frame.replace("youtube-nocookie.com/embed/" + ytId(b.dataset.play), "$&?autoplay=1&playsinline=1").replace('allow="', 'allow="autoplay; ');
  player.innerHTML = `<div class="np"><span class="eq"><i></i><i></i><i></i><i></i></span><b>${esc(b.dataset.title)}</b><button type="button" data-close aria-label="Close player">&times;</button></div>${frame}`;
  player.hidden = false;
  document.body.classList.add("playing");
});

/* ---------- Moving sound waves behind the page ---------- */
(function waves() {
  const c = $("#waves"), g = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let last = 0;
  const size = () => { c.width = innerWidth; c.height = innerHeight; if (still) paint(0); };
  function paint(t) {
    g.clearRect(0, 0, c.width, c.height);
    g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--primary").trim();
    for (let n = 0; n < 4; n++) {
      g.globalAlpha = .20 - n * .035;
      g.beginPath();
      for (let x = 0; x <= c.width + 12; x += 12)
        g.lineTo(x, c.height * .72 + Math.sin(x / (130 + n * 45) + t / (900 + n * 300) + n) * (28 + n * 14) * Math.sin(x / 420 + t / 2400));
      g.stroke();
    }
  }
  const loop = t => { if (t - last > 33) { last = t; paint(t); } requestAnimationFrame(loop); };
  addEventListener("resize", size);
  size();
  if (!still) requestAnimationFrame(loop);
})();

/* ============================================================
   PUBLIC WEBSITE
   ============================================================ */
let lbList = [], lbIndex = 0;
const zoom = (src, caption, inner) => `<button type="button" data-zoom="${url(src)}" data-cap="${esc(caption)}" aria-label="View photo ${esc(caption)}">${inner || `<img loading="lazy" src="${url(src)}" alt="${esc(caption)}">`}</button>`;
const img = (src, alt, cls = "pic") => url(src) ? `<img class="${cls}" loading="lazy" src="${url(src)}" alt="${esc(alt)}">` : `<div class="${cls}"></div>`;

const isPast = e => e.status === "Completed" || (e.date && e.date < today());
const upcoming = d => d.events.filter(e => !isPast(e)).sort((a, b) => (a.date || "9").localeCompare(b.date || "9"));

function showRow(e) {
  const dt = e.date ? new Date(e.date + "T00:00:00") : null;
  return `<article class="show reveal">
    <div class="date">${dt ? dt.getDate() : "TBA"}<small>${dt ? dt.toLocaleDateString("en-IN", { month: "short", year: "numeric" }) : ""}</small></div>
    <div><h3>${esc(e.name)}</h3>
      <p class="meta">${esc([e.venue, e.location, e.time].filter(Boolean).join(" · "))}</p>
      <p class="pre muted">${esc(e.description)}</p>
      ${url(e.poster) ? zoom(e.poster, e.name, `<img class="poster" loading="lazy" src="${url(e.poster)}" alt="Poster: ${esc(e.name)}">`) : ""}
      ${(e.photos || []).length ? `<div class="thumbs">${e.photos.map(p => zoom(p, e.name)).join("")}</div>` : ""}
      ${embed(e.video) || ext(e.video, "Watch video")}
    </div>
    <div>${isPast(e) ? "" : `<p><span class="tag">${esc(e.status || "Upcoming")}</span></p>
      ${url(e.ticket) && !["Cancelled", "Sold Out"].includes(e.status) ? `<p style="margin-top:10px"><a class="btn small" target="_blank" rel="noopener" href="${url(e.ticket)}">Tickets</a></p>` : ""}`}</div>
  </article>`;
}

const RENDER = {
  about: d => { const a = d.about; return `<div class="two ${url(a.image) ? "" : "one"} reveal">
    <div class="prose"><p class="pre">${esc(a.intro)}</p>
    ${[["Our music", a.philosophy], ["Our story", a.history], ["Rooted in Assam", a.culture]].filter(x => x[1]).map(([h, t]) => `<h3>${h}</h3><p class="pre">${esc(t)}</p>`).join("")}
    </div>${url(a.image) ? img(a.image, d.settings.bandName, "") : ""}</div>`; },

  members: d => d.members.length && `<div class="cards">${d.members.map(m => `<article class="card reveal">
    <div class="pic-wrap">${img(m.photo, m.name)}</div><div class="in"><h3>${esc(m.name)}</h3><p class="meta">${esc(m.role)}</p><p class="pre muted">${esc(m.bio)}</p>
    <div class="links">${ext(m.instagram, "Instagram")}${ext(m.facebook, "Facebook")}${ext(m.youtube, "YouTube")}</div></div></article>`).join("")}</div>`,

  music: d => d.music.length && `<div class="cards shelf">${[...d.music].sort((a, b) => !!b.featured - !!a.featured).map(m => `<article class="card reveal">
    <div class="pic-wrap">${img(m.cover, m.title)}${playBtn(m)}</div><div class="in"><h3>${esc(m.title)}</h3>
    <p class="meta">${esc([m.featured ? "Featured" : "", m.type, niceDate(m.date)].filter(Boolean).join(" · "))}</p><p class="pre muted">${esc(m.description)}</p>
    <div class="links">${ext(m.youtube, "YouTube")}${ext(m.spotify, "Spotify")}</div></div></article>`).join("")}</div>`,

  upcoming: d => upcoming(d).map(showRow).join("") || `<p class="muted">New shows will be announced soon.</p>`,

  live: d => d.events.filter(isPast).sort((a, b) => (b.date || "").localeCompare(a.date || "")).map(showRow).join(""),

  gallery: d => {
    const photos = [...d.gallery].sort((a, b) => !!b.featured - !!a.featured);
    const vids = [...d.videos].sort((a, b) => !!b.featured - !!a.featured);
    return (photos.length ? `<div class="masonry">${photos.map(p => zoom(p.image, p.caption)).join("")}</div>` : "") +
      (vids.length ? `<div class="videos">${vids.map(v => `<article class="${v.featured ? "featured" : ""}">${embed(v.url)}<div class="in"><h3>${esc(v.title)}</h3><p class="pre muted">${esc(v.description)}</p>${ytId(v.url) ? "" : ext(v.url, "Watch video")}</div></article>`).join("")}</div>` : "");
  },

  contact: d => { const c = d.contact; return `<div class="two">
    <div><p class="muted">Send us an enquiry. It is <b>not a confirmed booking</b> until the band contacts you.</p><br>
      ${c.email ? `<p>Email: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>` : ""}
      ${c.phone ? `<p>Phone: <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></p>` : ""}
      ${c.whatsapp ? `<p>WhatsApp: <a target="_blank" rel="noopener" href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ""))}">${esc(c.whatsapp)}</a></p>` : ""}
      ${c.management ? `<p class="pre">Management: ${esc(c.management)}</p>` : ""}
      ${c.address ? `<p class="pre">${esc(c.address)}</p>` : ""}
      <div class="links">${socials(c)}</div></div>
    <form id="booking" class="form-grid">
      <label>Your name *<input name="name" required minlength="2" maxlength="100" autocomplete="name"></label>
      <label>Email *<input name="email" type="email" required maxlength="200" autocomplete="email"></label>
      <label>Phone *<input name="phone" type="tel" required maxlength="20" autocomplete="tel"></label>
      <label>Event type *<select name="event_type" required><option value="">Choose…</option>${["Festival", "Wedding", "College event", "Corporate event", "Concert", "Private party", "Other"].map(o => `<option>${o}</option>`).join("")}</select></label>
      <label>Event date *<input name="event_date" type="date" required min="${today()}"></label>
      <label>Event location *<input name="location" required minlength="2" maxlength="200"></label>
      <label class="full">Expected audience (optional)<input name="audience" maxlength="40"></label>
      <label class="full">Message *<textarea name="message" required minlength="5" maxlength="2000"></textarea></label>
      <label class="full">Additional requirements<textarea name="requirements" maxlength="2000"></textarea></label>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="full"><button class="btn">Send enquiry</button> <p id="formMsg" role="status"></p></div>
    </form></div>`; }
};

const socials = c => ["instagram", "facebook", "youtube", "spotify", "other"].map(k => ext(c[k], k === "other" ? "More" : k[0].toUpperCase() + k.slice(1))).join("");

function renderSite(d, banner) {
  applyTheme(d.settings);
  const s = d.settings, h = d.hero;
  const shown = d.sections.filter(x => x.visible && RENDER[x.id]).map(x => ({ ...x, html: RENDER[x.id](d) })).filter(x => x.html);
  const brand = `<a class="brand" href="#home">${url(s.logo) ? `<img src="${url(s.logo)}" alt="">` : ""}${esc(s.bandName)}</a>`;
  const navLinks = shown.map(x => `<li><a href="#${x.id}">${esc(x.title)}</a></li>`).join("");
  const next = upcoming(d).find(e => e.status !== "Cancelled");
  const rel = d.music.find(m => m.featured);
  const video = /^https:\/\/.+\.(mp4|webm)(\?.*)?$/i.test(h.video || "");
  const button = (t, l, cls) => t && url(l) ? `<a class="btn ${cls}" href="${url(l)}">${esc(t)}</a>` : "";

  const link = (id, title) => `<a href="#${id}" data-nav="${id}">${icon(id)}<span>${esc(title)}</span></a>`;
  const menu = link("home", "Home") + shown.map(x => link(x.id, x.title)).join("");
  const top = d.music.find(m => m.featured && playable(m)) || d.music.find(playable);

  closePlayer();
  app.innerHTML = `
  <aside class="rail">${brand}<nav>${menu}</nav></aside>
  <header class="topbar">${brand}</header>
  <nav class="tabs" aria-label="Sections">${menu}</nav>
  <div class="view">
  <main>
    <section class="hero" id="home">
      ${video ? `<video class="hero-bg" autoplay muted loop playsinline poster="${url(h.image)}" src="${url(h.video)}"></video>`
      : url(h.image) ? `<img class="hero-bg" src="${url(h.image)}" alt="">` : `<div class="hero-bg"></div>`}
      <p class="eyebrow">${esc(h.eyebrow)}</p><h1>${esc(h.title)}</h1><p class="tagline">${esc(h.tagline)}</p>
      <div class="cta">${playBtn(top, "big")}${button(h.btn1Text, h.btn1Link, "")}${button(h.btn2Text, h.btn2Link, "ghost")}</div>
    </section>
    ${next || rel ? `<div class="picks">
      ${next ? `<a class="pick" href="#upcoming">${img(next.poster, "", "mini")}<span><small>Next show</small><b>${esc(next.name)}</b><em>${esc([niceDate(next.date), next.venue].filter(Boolean).join(" · "))}</em></span></a>` : ""}
      ${rel ? `<div class="pick">${img(rel.cover, "", "mini")}<span><small>Featured release</small><b>${esc(rel.title)}</b><em>${esc(rel.type || "")}</em></span>${playBtn(rel)}</div>` : ""}
    </div>` : ""}
    ${shown.map(x => `<section class="section" id="${x.id}"><h2>${esc(x.title)}</h2>${x.html}</section>`).join("")}
  </main>
  <div class="weave" aria-hidden="true"></div>
  <footer class="footer">${brand}<div class="links">${shown.map(x => `<a href="#${x.id}">${esc(x.title)}</a>`).join("")}</div>
    <div class="links">${socials(d.contact)}</div><p>© ${new Date().getFullYear()} ${esc(d.footer.text)}</p></footer>
  </div>
  ${banner ? `<div class="notice">${banner}</div>` : ""}`;

  const gate = $("#gate");
  if (gate) { $("h2", gate).textContent = h.title; $(".tagline", gate).textContent = h.tagline; $(".eyebrow", gate).textContent = h.eyebrow; }

  document.title = `${s.bandName} | Assamese Music Band`;

  /* highlight the section being viewed */
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$("[data-nav]").forEach(x => x.classList.toggle("on", x.dataset.nav === e.target.id));
    const t = $(".tabs"), on = $("a.on", t);
    if (on) t.scrollTo({ left: on.offsetLeft - t.clientWidth / 2 + on.clientWidth / 2, behavior: "smooth" });
  }), { rootMargin: "-30% 0px -65% 0px" });
  $$("main section").forEach(s => spy.observe(s));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } }), { threshold: .05 });
  $$(".reveal").forEach(el => io.observe(el));

  const form = $("#booking");
  if (form) form.onsubmit = sendEnquiry;
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

async function sendEnquiry(ev) {
  ev.preventDefault();
  const form = ev.target, btn = $("button", form), msg = $("#formMsg");
  if (!sb) { msg.textContent = "The booking form is not connected yet."; return; }
  btn.disabled = true; msg.textContent = "Sending…";
  try {
    const { data: id, error } = await sb.rpc("submit_enquiry", { p: Object.fromEntries(new FormData(form)) });
    if (error) throw error;
    form.reset();
    msg.textContent = "Thank you! Your enquiry has been received. This is not yet a confirmed booking; we will contact you.";
    /* email alert: the enquiry is already saved even if this fails */
    sb.functions.invoke("booking-notification", { body: { id } }).catch(() => {});
  } catch (e) {
    msg.textContent = e.code === "P0001" ? e.message : "Sorry, the enquiry could not be sent. Please check your details and try again.";
  }
  btn.disabled = false;
}

/* ---------- Lightbox ---------- */
const lb = $("#lightbox");
function lbShow(i) {
  lbIndex = (i + lbList.length) % lbList.length;
  const b = lbList[lbIndex];
  $("img", lb).src = b.dataset.zoom;
  $("img", lb).alt = b.dataset.cap;
  $("figcaption", lb).textContent = b.dataset.cap;
  lb.hidden = false;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-zoom]");
  if (b) { lbList = $$("[data-zoom]", b.closest(".masonry,.thumbs") || b.parentElement); lbShow(lbList.indexOf(b)); $(".lb-close").focus(); }
});
$(".lb-close").onclick = () => lb.hidden = true;
$(".lb-prev").onclick = () => lbShow(lbIndex - 1);
$(".lb-next").onclick = () => lbShow(lbIndex + 1);
lb.onclick = e => { if (e.target === lb) lb.hidden = true; };
document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") lb.hidden = true;
  if (e.key === "ArrowLeft") lbShow(lbIndex - 1);
  if (e.key === "ArrowRight") lbShow(lbIndex + 1);
});

async function loadSite(preview) {
  if (!configured) return renderSite(normalise(STARTER), "Setup mode: Supabase is not connected yet. See README.");
  try {
    if (!sb) throw new Error("library");
    const { data, error } = await sb.from("site_content").select("data").eq("id", preview ? "draft" : "published").single();
    if (error) throw error;
    renderSite(normalise(data.data), preview ? `PREVIEW of your saved draft. Visitors cannot see this. <a style="color:#fff;text-decoration:underline" href="junak.html#admin">Back to dashboard</a>` : "");
  } catch {
    app.innerHTML = `<p class="loading">${preview ? "Please log in to the dashboard to preview." : "The website could not load. Please check your internet and refresh."}</p>`;
  }
}

/* ============================================================
   OPENING SCREEN AND MUSIC
   ============================================================ */
function openingScreen() {
  const song = new Audio(INTRO_MUSIC);
  song.loop = true; song.preload = "auto"; song.volume = INTRO_VOLUME;
  let resume = false, broken = false;

  const gate = document.createElement("div");
  gate.id = "gate";
  gate.setAttribute("role", "dialog");
  gate.setAttribute("aria-modal", "true");
  gate.setAttribute("aria-label", "Welcome");
  gate.innerHTML = `<div class="rings" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="eyebrow">Assamese music band</p><h2>JUNAK</h2><p class="tagline">Rooted in tradition. Played with fire.</p>
    <div class="bars" aria-hidden="true">${"<i></i>".repeat(9)}</div>
    <button type="button" class="btn" data-enter="music">Tap to enter</button>
    <button type="button" class="quiet" data-enter="silent">Enter without music</button>`;

  const toggle = document.createElement("button");
  toggle.type = "button"; toggle.id = "sound"; toggle.hidden = true;
  const label = () => {
    const on = !song.paused;
    toggle.classList.toggle("on", on);
    toggle.setAttribute("aria-label", on ? "Pause music" : "Play music");
    toggle.innerHTML = `<span class="eq"><i></i><i></i><i></i><i></i></span>${on ? "Music on" : "Music off"}`;
  };
  song.onplay = song.onpause = label;
  song.onerror = () => { broken = true; toggle.hidden = true; };
  const play = () => song.play().catch(() => {});
  const pause = () => { resume = false; song.pause(); };

  document.body.append(gate, toggle);
  document.body.classList.add("gated");
  app.inert = true;
  $(".btn", gate).focus();

  gate.onclick = e => {
    const b = e.target.closest("[data-enter]");
    if (!b) return;
    if (b.dataset.enter === "music") play();   // must happen on the tap itself
    app.inert = false;
    document.body.classList.remove("gated");
    gate.classList.add("gone");
    setTimeout(() => gate.remove(), 700);
    label(); toggle.hidden = broken;
  };
  toggle.onclick = () => song.paused ? play() : pause();

  /* stop the intro when the visitor plays another song or video */
  document.addEventListener("click", e => { if (e.target.closest("[data-play]")) pause(); });
  window.addEventListener("blur", () => setTimeout(() => { if (document.activeElement?.tagName === "IFRAME") pause(); }, 0));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { resume = !song.paused; song.pause(); }
    else if (resume) play();
  });
}

/* ============================================================
   ADMIN DASHBOARD
   ============================================================ */
let D, dirty = false, tab = "overview", uploading = 0, enquiries = [];
const removed = new Set();   // images to delete after next publish

const F = (key, label, type = "text", options) => ({ key, label, type, options });
const SOCIAL = [F("instagram", "Instagram link", "url"), F("facebook", "Facebook link", "url"), F("youtube", "YouTube link", "url")];
const LISTS = {
  members: { one: "member", title: "name", pic: "photo", fields: [F("name", "Name"), F("role", "Musical role"), F("photo", "Photograph", "image"), F("bio", "Biography", "textarea"), ...SOCIAL] },
  music: { one: "release", title: "title", pic: "cover", fields: [F("title", "Title"), F("type", "Type", "select", ["Song", "Album"]), F("date", "Release date", "date"), F("cover", "Cover artwork", "image"), F("youtube", "YouTube link", "url"), F("spotify", "Spotify link", "url"), F("description", "Description", "textarea"), F("featured", "Featured release", "checkbox")] },
  events: { one: "event", title: "name", pic: "poster", fields: [F("name", "Event name"), F("date", "Date", "date"), F("time", "Time", "time"), F("venue", "Venue"), F("location", "Location"), F("status", "Status", "select", ["Upcoming", "Sold Out", "Postponed", "Cancelled", "Completed"]), F("ticket", "Ticket or booking link", "url"), F("poster", "Poster", "image"), F("description", "Details", "textarea"), F("photos", "Performance photos", "images"), F("video", "Performance video (YouTube link)", "url")] },
  gallery: { one: "photo", title: "caption", pic: "image", fields: [F("image", "Photograph", "image"), F("caption", "Caption / description"), F("featured", "Featured (show first)", "checkbox")] },
  videos: { one: "video", title: "title", fields: [F("url", "YouTube link", "url"), F("title", "Title"), F("description", "Description", "textarea"), F("featured", "Featured", "checkbox")] }
};
const FORMS = {
  editor: [["Hero (top of the page)", "hero", [F("eyebrow", "Small heading"), F("title", "Big title"), F("tagline", "Tagline"), F("btn1Text", "Button 1 text"), F("btn1Link", "Button 1 link (e.g. #music)"), F("btn2Text", "Button 2 text"), F("btn2Link", "Button 2 link")]], ["Footer", "footer", [F("text", "Copyright text")]]],
  about: [["About the band", "about", [F("intro", "Introduction", "textarea"), F("philosophy", "Musical philosophy", "textarea"), F("history", "Band history", "textarea"), F("culture", "Assamese influence", "textarea"), F("image", "Photograph", "image")]]],
  contact: [["Contact information", "contact", [F("email", "Public email", "email"), F("phone", "Phone number", "tel"), F("whatsapp", "WhatsApp number (with 91)", "tel"), F("management", "Management details", "textarea"), F("address", "Address", "textarea")]]],
  social: [["Social media", "contact", [...SOCIAL, F("spotify", "Spotify link", "url"), F("other", "Other link", "url")]]],
  appearance: [["Colours", "settings", [F("primary", "Primary (buttons, highlights)", "color"), F("secondary", "Secondary (warm glow)", "color"), F("accent", "Accent (woven border)", "color"), F("bg", "Background (keep it dark)", "color")]],
  ["Fonts and images", "settings", [F("bandName", "Band name"), F("headingFont", "Heading font", "select", ["Figtree", "Cormorant Garamond", "Cinzel", "Marcellus", "Playfair Display"]), F("bodyFont", "Text font", "select", ["Figtree", "Inter", "Poppins", "Lora", "Work Sans"]), F("logo", "Logo", "image")]],
  ["Hero background", "hero", [F("image", "Background photo", "image"), F("video", "Background video (direct .mp4 link, optional)", "url")]]]
};
const TABS = { overview: "Overview", editor: "Website Editor", about: "About Section", members: "Band Members", music: "Music Manager", events: "Events Manager", gallery: "Gallery Manager", videos: "Video Manager", enquiries: "Booking Enquiries", contact: "Contact Information", social: "Social Media", appearance: "Website Appearance", account: "Account Settings", logout: "Logout" };

/* path = "hero.title" or "members.0.name" */
const get = p => p.split(".").reduce((o, k) => o?.[k], D);
const set = (p, v) => { const keys = p.split("."), last = keys.pop(); keys.reduce((o, k) => o[k], D)[last] = v; markDirty(); };
function markDirty(state = true) {
  dirty = state;
  const el = $(".state");
  if (el) { el.textContent = state ? "● Unsaved changes" : "All changes saved"; el.classList.toggle("dirty", state); }
}
window.addEventListener("beforeunload", e => { if (dirty || uploading) { e.preventDefault(); e.returnValue = ""; } });

function field(f, path) {
  const v = get(path) ?? "", a = `data-path="${path}"`;
  if (f.type === "textarea") return `<label>${f.label}<textarea ${a}>${esc(v)}</textarea></label>`;
  if (f.type === "checkbox") return `<label><input type="checkbox" ${a} ${v ? "checked" : ""}>${f.label}</label>`;
  if (f.type === "select") return `<label>${f.label}<select ${a}>${f.options.map(o => `<option ${o === v ? "selected" : ""}>${o}</option>`).join("")}</select></label>`;
  if (f.type === "image") return `<div><label>${f.label}<input type="file" accept="image/*" data-upload="${path}"></label>
    ${v ? `<img class="preview" src="${url(v)}" alt="Preview"><p><button type="button" class="btn danger small" data-act="clearimg" data-target="${path}">Remove image</button></p><br>` : ""}</div>`;
  if (f.type === "images") return `<div><label>${f.label}<input type="file" accept="image/*" multiple data-uploadmany="${path}"></label>
    <div class="row">${(v || []).map((p, i) => `<span><img class="preview" style="max-height:80px" src="${url(p)}" alt=""><button type="button" class="btn danger small" data-act="delphoto" data-target="${path}" data-i="${i}">Remove</button></span>`).join("")}</div><br></div>`;
  return `<label>${f.label}<input type="${f.type}" ${a} value="${esc(v)}"></label>`;
}

const PANELS = {
  overview: () => `<div class="stats">${[["New enquiries", enquiries.filter(e => e.status === "New").length], ["Upcoming shows", upcoming(D).length], ["Members", D.members.length], ["Releases", D.music.length], ["Photos", D.gallery.length], ["Videos", D.videos.length]].map(([l, n]) => `<div class="box"><b>${n}</b>${l}</div>`).join("")}</div>
    <div class="box"><p><b>How it works</b></p><p>1. Make your changes.<br>2. Tap <b>Save draft</b>.<br>3. Tap <b>Preview</b> to check.<br>4. Tap <b>Publish</b> so visitors can see it.</p></div>`,

  editor: () => formBoxes("editor") + `<div class="box"><p><b>Sections: titles, order and visibility</b></p><br>${D.sections.map((s, i) => `<div class="box">
    <label>Section title<input data-path="sections.${i}.title" value="${esc(s.title)}"></label>
    <div class="row"><label style="margin:0 auto 0 0"><input type="checkbox" data-path="sections.${i}.visible" ${s.visible ? "checked" : ""}>Show on website</label>
    ${moveButtons("sections", i)}</div></div>`).join("")}</div>`,

  about: () => formBoxes("about"), contact: () => formBoxes("contact"), social: () => formBoxes("social"), appearance: () => formBoxes("appearance") + `<p class="muted">Show or hide sections in Website Editor.</p>`,

  account: () => `<form class="box" id="pwForm"><p><b>Change password</b></p><br><label>New password (at least 10 characters)<input type="password" name="pw" minlength="10" required autocomplete="new-password"></label><button class="btn">Update password</button></form>`,

  enquiries: () => `<label>Show<select id="filter">${["All", "New", "Contacted", "Confirmed", "Rejected"].map(s => `<option>${s}</option>`).join("")}</select></label>
    <p><button type="button" class="btn ghost small" data-act="refresh">Refresh</button></p><br>
    ${enquiries.length ? enquiries.map(q => `<details class="box enq" data-status="${esc(q.status)}">
      <summary>${esc(q.name)} · ${esc(q.event_type)} · ${niceDate(q.event_date)} <span class="tag">${esc(q.status)}</span></summary>
      <p>Email: <a href="mailto:${esc(q.email)}">${esc(q.email)}</a><br>Phone: <a href="tel:${esc(q.phone)}">${esc(q.phone)}</a><br>Location: ${esc(q.location)}<br>Audience: ${esc(q.audience || "not given")}<br>Received: ${esc(new Date(q.created_at).toLocaleString("en-IN"))}<br>Email alert: ${q.notified_at ? "sent" : "not sent"}</p>
      <p class="pre"><b>Message:</b> ${esc(q.message)}</p><p class="pre"><b>Requirements:</b> ${esc(q.requirements || "none")}</p><br>
      <label>Status<select id="st-${esc(q.id)}">${["New", "Contacted", "Confirmed", "Rejected"].map(s => `<option ${s === q.status ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label>Private notes<textarea id="nt-${esc(q.id)}" maxlength="5000">${esc(q.notes)}</textarea></label>
      <div class="row"><button type="button" class="btn small" data-act="saveq" data-id="${esc(q.id)}">Save</button><button type="button" class="btn danger small" data-act="delq" data-id="${esc(q.id)}">Delete</button></div>
    </details>`).join("") : `<p class="muted">No enquiries yet.</p>`}`
};

const formBoxes = name => FORMS[name].map(([title, root, fields]) => `<div class="box"><p><b>${title}</b></p><br>${fields.map(f => field(f, `${root}.${f.key}`)).join("")}</div>`).join("");
const moveButtons = (list, i) => `<button type="button" class="btn ghost small" data-act="up" data-list="${list}" data-i="${i}" aria-label="Move up">↑</button><button type="button" class="btn ghost small" data-act="down" data-list="${list}" data-i="${i}" aria-label="Move down">↓</button>`;

function listPanel(name) {
  const L = LISTS[name];
  return `<p class="row"><button type="button" class="btn" data-act="add" data-list="${name}">+ Add ${L.one}</button></p><br>
  ${name === "gallery" ? `<div class="box"><label>Upload several photos at once<input type="file" accept="image/*" multiple data-gallery></label></div>` : ""}
  ${D[name].map((item, i) => `<details class="box" data-key="${name}-${i}"><summary>${L.pic && item[L.pic] ? `<img src="${url(item[L.pic])}" alt="">` : ""}${esc(item[L.title] || "Untitled " + L.one)}</summary>
    ${L.fields.map(f => field(f, `${name}.${i}.${f.key}`)).join("")}
    <div class="row">${moveButtons(name, i)}<button type="button" class="btn danger small" data-act="del" data-list="${name}" data-i="${i}">Delete ${L.one}</button></div></details>`).join("")}`;
}

function renderPanel(openKey) {
  const panel = $(".panel");
  if (!panel) return;
  const open = $$("details[open][data-key]", panel).map(d => d.dataset.key);
  if (openKey) open.push(openKey);
  panel.innerHTML = `<h2>${TABS[tab]}</h2>` + (LISTS[tab] ? listPanel(tab) : PANELS[tab]());
  open.forEach(k => $(`details[data-key="${k}"]`, panel)?.setAttribute("open", ""));
  const filter = $("#filter", panel);
  if (filter) filter.onchange = () => $$(".enq").forEach(el => el.hidden = filter.value !== "All" && el.dataset.status !== filter.value);
  const pw = $("#pwForm", panel);
  if (pw) pw.onsubmit = async e => {
    e.preventDefault();
    const { error } = await sb.auth.updateUser({ password: pw.pw.value });
    error ? toast(error.message, true) : (toast("Password updated"), pw.reset());
  };
}

/* ---------- Image upload with validation and progress ---------- */
async function shrink(file) {
  if (file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error("Could not read this image")), "image/webp", .85));
}

async function upload(file, bar) {
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) throw new Error(`${file.name}: please choose a JPG, PNG, WebP or GIF image.`);
  if (file.size > 15 * 1024 * 1024) throw new Error(`${file.name}: this photo is over 15 MB.`);
  const blob = await shrink(file);
  if (blob.size > 5 * 1024 * 1024) throw new Error(`${file.name}: still over 5 MB. Please use a smaller image.`);
  const name = `${tab}/${crypto.randomUUID()}.${blob.type.split("/")[1]}`;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) throw new Error("Please log in again.");
  await new Promise((ok, no) => {
    const x = new XMLHttpRequest();
    x.open("POST", `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${name}`);
    x.setRequestHeader("Authorization", "Bearer " + session.access_token);
    x.setRequestHeader("apikey", SUPABASE_KEY);
    x.setRequestHeader("Content-Type", blob.type);
    x.setRequestHeader("cache-control", "max-age=31536000");
    x.upload.onprogress = e => { if (e.lengthComputable) bar.value = e.loaded / e.total; };
    x.onload = () => x.status < 300 ? ok() : no(new Error("Upload failed. Check your permissions and try again."));
    x.onerror = () => no(new Error("Upload failed. Check your internet."));
    x.send(blob);
  });
  return sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
}

async function handleFiles(input) {
  const files = [...input.files];
  if (!files.length) return;
  const bar = document.createElement("progress");
  input.after(bar); input.disabled = true; uploading++;
  const { upload: single, uploadmany, gallery } = input.dataset;
  /* hold the object itself, so reordering during an upload cannot misplace the photo */
  const keys = (single || uploadmany || "").split("."), key = keys.pop();
  const owner = gallery === undefined ? keys.reduce((o, k) => o[k], D) : null;
  let done = 0;
  for (const file of files) {
    try {
      const link = await upload(file, bar);
      if (gallery !== undefined) D.gallery.push({ image: link, caption: "", featured: false });
      else if (uploadmany) owner[key] = [...(owner[key] || []), link];
      else { if (owner[key]) removed.add(owner[key]); owner[key] = link; }
      done++; markDirty();
    } catch (e) { toast(e.message || "Upload failed", true); }
  }
  uploading--;
  if (done) toast(`${done} image${done > 1 ? "s" : ""} uploaded. Now tap Save or Publish.`);
  renderPanel();
}

/* ---------- Save and publish ---------- */
async function save(publish) {
  if (uploading) return toast("Please wait for the upload to finish.", true);
  const buttons = $$(".bar button");
  buttons.forEach(b => b.disabled = true);
  try {
    const snapshot = JSON.stringify(D);
    const { data, error } = await sb.from("site_content").update({ data: JSON.parse(snapshot), updated_at: new Date().toISOString() }).eq("id", "draft").select("id");
    if (error) throw error;
    if (!data.length) throw new Error("Nothing was saved. Check your admin permission.");
    if (publish) {
      const res = await sb.rpc("publish_site");
      if (res.error) throw res.error;
      /* now safe to delete images that are no longer used anywhere */
      const marker = `/${BUCKET}/`;
      const paths = [...removed].filter(u => !snapshot.includes(u) && u.includes(marker)).map(u => u.split(marker)[1]);
      if (paths.length) await sb.storage.from(BUCKET).remove(paths);
      removed.clear();
    }
    markDirty(JSON.stringify(D) !== snapshot);
    toast(publish ? "Published! Visitors can see it now." : "Draft saved.");
  } catch (e) { toast("Could not save: " + e.message, true); }
  buttons.forEach(b => b.disabled = false);
}

function collectImages(item) {
  Object.values(item).flat().forEach(v => { if (typeof v === "string" && v.includes(`/${BUCKET}/`)) removed.add(v); });
}

async function loadEnquiries() {
  const { data, error } = await sb.from("booking_enquiries").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) toast("Could not load enquiries", true); else enquiries = data;
}

async function act(el) {
  const { act: a, list, i, id, target } = el.dataset, n = Number(i);
  if (a === "menu") return $(".side").classList.toggle("open");
  if (a === "save") return save(false);
  if (a === "publish") { if (confirm("Publish these changes to your live website?")) await save(true); return; }
  if (a === "preview") { if (dirty) return toast("Save the draft first, then preview.", true); location.href = "junak.html?preview=1"; return; }
  if (uploading) return toast("Please wait for the upload to finish.", true);
  if (a === "add") {
    const item = list === "events" ? { status: "Upcoming" } : list === "music" ? { type: "Song" } : {};
    D[list].unshift(item); markDirty(); return renderPanel(`${list}-0`);
  }
  if (a === "del") { if (!confirm("Delete this item?")) return; collectImages(D[list][n]); D[list].splice(n, 1); }
  else if (a === "up" || a === "down") {
    const j = n + (a === "up" ? -1 : 1);
    if (j < 0 || j >= D[list].length) return;
    [D[list][n], D[list][j]] = [D[list][j], D[list][n]];
    $$("details[data-key]").forEach(d => d.open = false);
  }
  else if (a === "clearimg") { if (!confirm("Remove this image?")) return; removed.add(get(target)); set(target, ""); }
  else if (a === "delphoto") { if (!confirm("Remove this photo?")) return; removed.add(get(target)[n]); get(target).splice(n, 1); }
  else if (a === "refresh") { await loadEnquiries(); return renderPanel(); }
  else if (a === "saveq") {
    const changes = { status: $(`#st-${id}`).value, notes: $(`#nt-${id}`).value };
    const { error } = await sb.from("booking_enquiries").update(changes).eq("id", id);
    if (error) return toast(error.message, true);
    Object.assign(enquiries.find(q => q.id === id), changes); toast("Saved"); return renderPanel();
  }
  else if (a === "delq") {
    if (!confirm("Delete this enquiry forever?")) return;
    const { error } = await sb.from("booking_enquiries").delete().eq("id", id);
    if (error) return toast(error.message, true);
    enquiries = enquiries.filter(q => q.id !== id); return renderPanel();
  }
  markDirty(); renderPanel();
}

function authScreen(mode = "login", message = "") {
  const reset = mode === "newpassword";
  app.innerHTML = `<form class="auth"><h1>${reset ? "Set new password" : "JUNAK Admin"}</h1>
    ${reset ? "" : `<label>Email<input type="email" name="email" required autocomplete="username"></label>`}
    <label>${reset ? "New password (at least 10 characters)" : "Password"}<input type="password" name="password" required ${reset ? 'minlength="10" autocomplete="new-password"' : 'autocomplete="current-password"'}></label>
    <button class="btn">${reset ? "Save password" : "Log in"}</button>
    ${reset ? "" : `<button type="button" class="btn ghost" id="forgot">Forgot password?</button>`}
    <p role="alert">${esc(message)}</p><p><a href="junak.html">Back to website</a></p></form>`;
  const form = $(".auth"), out = $("[role=alert]", form);
  form.onsubmit = async e => {
    e.preventDefault();
    out.textContent = "Please wait…";
    if (reset) {
      const { error } = await sb.auth.updateUser({ password: form.password.value });
      if (error) return out.textContent = error.message;
      history.replaceState(null, "", "junak.html#admin"); toast("Password changed"); return openDashboard();
    }
    const { error } = await sb.auth.signInWithPassword({ email: form.email.value.trim(), password: form.password.value });
    if (error) return out.textContent = "Login failed. Check your email and password.";
    openDashboard();
  };
  const forgot = $("#forgot");
  if (forgot) forgot.onclick = async () => {
    if (!form.email.value) return out.textContent = "Type your email first.";
    const { error } = await sb.auth.resetPasswordForEmail(form.email.value.trim(), { redirectTo: location.origin + location.pathname + "?reset=1" });
    out.textContent = error ? error.message : "If this account exists, a reset link has been emailed.";
  };
}

async function openDashboard() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return authScreen();
  /* The database (RLS) enforces this too; this check is for a clear message */
  const { data: admin, error } = await sb.from("admins").select("user_id").eq("user_id", session.user.id).maybeSingle();
  if (error || !admin) { await sb.auth.signOut(); return authScreen("login", "This account is not an administrator."); }
  const res = await sb.from("site_content").select("data").eq("id", "draft").single();
  if (res.error) return authScreen("login", "Could not load content. Did you run the SQL file?");
  D = normalise(res.data.data);
  await loadEnquiries();

  closePlayer();
  app.innerHTML = `<div class="admin">
    <aside class="side"><div class="brand">JUNAK</div>${Object.entries(TABS).map(([k, v]) => `<button type="button" data-tab="${k}">${v}</button>`).join("")}</aside>
    <div class="work"><div class="bar"><button type="button" class="btn ghost small menu-btn" data-act="menu">☰ Menu</button><span class="state"></span>
      <button type="button" class="btn ghost small" data-act="save">Save draft</button><button type="button" class="btn ghost small" data-act="preview">Preview</button><button type="button" class="btn small" data-act="publish">Publish</button></div>
      <div class="panel"></div></div></div>`;
  const root = $(".admin");
  const select = k => { tab = k; $$(".side [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === k)); $(".side").classList.remove("open"); $(".panel").innerHTML = ""; renderPanel(); window.scrollTo(0, 0); };
  root.onclick = async e => {
    const t = e.target.closest("[data-tab]"), a = e.target.closest("[data-act]");
    if (t) {
      if (uploading) return toast("Please wait for the upload to finish.", true);
      if (t.dataset.tab !== "logout") return select(t.dataset.tab);
      if (dirty && !confirm("You have unsaved changes. Log out anyway?")) return;
      dirty = false; await sb.auth.signOut(); return authScreen();
    }
    if (a) act(a);
  };
  root.oninput = e => {
    const p = e.target.dataset.path;
    if (p) set(p, e.target.type === "checkbox" ? e.target.checked : e.target.value);
  };
  root.onchange = e => { if (e.target.type === "file") handleFiles(e.target); };
  tab = "overview"; markDirty(false); select("overview");
}

/* ============================================================
   START
   ============================================================ */
(function start() {
  const query = new URLSearchParams(location.search);
  const isReset = query.has("reset");
  if (location.hash === "#admin" || isReset) {
    if (!sb) return app.innerHTML = `<p class="loading">Add your Supabase URL and key at the top of junak.js first.</p>`;
    if (!isReset) return openDashboard();
    let shown = false;
    const show = session => { if (shown) return; shown = true; session ? authScreen("newpassword") : authScreen("login", "That reset link has expired. Request a new one."); };
    sb.auth.getSession().then(({ data }) => show(data.session));
  } else {
    if (!query.has("preview")) openingScreen();
    loadSite(query.has("preview"));
  }

  window.addEventListener("hashchange", () => {
    if (location.hash === "#admin" && !$(".admin") && !$(".auth")) location.reload();
  });
})();
