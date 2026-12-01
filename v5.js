const CONFIG = {
  checkoutUrl: "https://canis-logic.learnhouse.io/store/offers/b713c549-f16c-4375-af9f-d47c0be27154",
  vslId: "npqgQLsX8B8",
  launchActive: true
};

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wide = () => innerWidth >= 900;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.classList.add("js");
document.body.classList.toggle("regular", !CONFIG.launchActive);

$$("[data-checkout]").forEach(a => {
  if (CONFIG.checkoutUrl) a.href = CONFIG.checkoutUrl;
  else a.addEventListener("click", e => { e.preventDefault(); if (a.id !== "offerCta") $("#ponudba .offer").scrollIntoView({ behavior: "smooth", block: "center" }); });
});

$$("[data-rise]").forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = "";
  words.forEach((word, i) => {
    const outer = document.createElement("span"), inner = document.createElement("span");
    outer.className = "w"; inner.textContent = word;
    inner.style.transitionDelay = Math.min(i * 30, 420) + "ms";
    outer.append(inner); el.append(outer, " ");
  });
});
const io = new IntersectionObserver(list => list.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { rootMargin: "0px 0px -8% 0px" });
$$("[data-rise],[data-fade]").forEach(el => calm ? el.classList.add("in") : io.observe(el));

const story = $("#story"), base = $("#pBase"), done = $("#pDone"), clip = $("#clipRect"), nose = $("#nose"), svg = $("#trail");
let samples = [];
function layout() {
  svg.setAttribute("viewBox", `0 0 ${story.clientWidth} ${story.clientHeight}`);
  const sb = story.getBoundingClientRect();
  const pts = $$(".knot", story).filter(k => k.offsetParent || k.getClientRects().length).map(k => {
    const a = k.getBoundingClientRect(); return { x: a.left - sb.left, y: a.top - sb.top };
  }).sort((a, b) => a.y - b.y);
  if (pts.length < 2) return;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dy = b.y - a.y;
    const sway = Math.abs(b.x - a.x) < 4 ? (i % 2 ? 1 : -1) * (wide() ? 14 : 5) : 0;
    d += ` C ${a.x + sway} ${a.y + dy * .5}, ${b.x + sway} ${b.y - dy * .5}, ${b.x} ${b.y}`;
  }
  base.setAttribute("d", d); done.setAttribute("d", d);
  const len = base.getTotalLength(), n = Math.ceil(len / 10);
  samples = Array.from({ length: n + 1 }, (_, i) => base.getPointAtLength(len * i / n));
  update();
}
function pointAtY(y) {
  let lo = 0, hi = samples.length - 1;
  while (lo < hi) { const m = (lo + hi) >> 1; samples[m].y < y ? lo = m + 1 : hi = m; }
  return samples[lo];
}

const header = $("#top"), dock = $("#dock"), target = $("#target"), stops = $$(".stop");
const visible = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
function update() {
  const vh = innerHeight, headY = calm ? 1e7 : vh * .62 - story.getBoundingClientRect().top;
  if (samples.length) {
    const first = samples[0].y, last = samples[samples.length - 1].y, p = pointAtY(clamp(headY, first, last));
    clip.setAttribute("height", Math.max(0, Math.min(headY, last + 10)));
    nose.style.transform = `translate(${p.x}px,${p.y}px)`;
    nose.classList.toggle("on", !calm && headY > first + 4 && headY < last - 6);
    if (calm || headY >= last - 30) target.classList.add("found");
  }
  // a module lights up once the trail reaches it and stays lit
  stops.forEach(s => { if (calm || s.getBoundingClientRect().top + s.offsetHeight / 2 < vh * .66) s.classList.add("reached"); });
  header.classList.toggle("solid", scrollY > 10);
  header.classList.toggle("cta", $(".hero__btn").getBoundingClientRect().bottom < 60);
  dock.classList.toggle("hide", $(".hero__btn").getBoundingClientRect().bottom > 0 || visible($("#offerCta")) || visible($(".close__buy .btn")));
}
let queued = false;
addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } }, { passive: true });

const setModules = () => $$(".stop details").forEach(d => d.open = wide());
let wasWide = wide(); setModules();
addEventListener("resize", () => { if (wide() !== wasWide) { wasWide = wide(); setModules(); } });
new ResizeObserver(() => layout()).observe(story);
document.fonts && document.fonts.ready.then(layout);
addEventListener("load", layout);

const video = $("#video"), pause = $("#pause");
let userPaused = calm;
const label = () => { pause.textContent = userPaused ? "Predvajaj video" : "Ustavi video"; };
new IntersectionObserver(([e]) => { if (e.isIntersecting && !userPaused) video.play().catch(() => {}); else video.pause(); }, { threshold: .35 }).observe(video);
pause.addEventListener("click", () => { userPaused = !userPaused; userPaused ? video.pause() : video.play().catch(() => {}); label(); });
label();

$("#vslPlay").addEventListener("click", e => {
  e.preventDefault();
  const f = document.createElement("iframe");
  f.src = "https://www.youtube-nocookie.com/embed/" + CONFIG.vslId + "?autoplay=1&rel=0&playsinline=1";
  f.title = "Canis Logic Nosework, video";
  f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  f.allowFullscreen = true;
  $("#vsl").replaceChildren(f);
  f.focus();
});
