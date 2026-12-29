import { site } from "./config.js?v=27";
import { projects } from "./projects.js?v=27";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
/* ---------- Private visit stats: track.php on your own hosting writes them, stats.php shows them ---------- */
const ownHost = !/github\.io$/.test(location.hostname) && location.protocol.startsWith("http");
const refTag = (() => { const q = new URLSearchParams(location.search); const r = q.get("ref") || q.get("utm_source") || "";
  if (r) { try { sessionStorage.setItem("uj-ref", r.slice(0, 60)); } catch (e) {} } try { return sessionStorage.getItem("uj-ref") || ""; } catch (e) { return r; } })();
const sentOnce = new Set();
function track(ev, extra = "") {
  if (!ownHost) return;
  const key = ev + "|" + extra; if (ev !== "visit" && sentOnce.has(key)) return; sentOnce.add(key);
  const body = JSON.stringify({ ev, extra: String(extra).slice(0, 60), ref: refTag, from: document.referrer ? (() => { try { return new URL(document.referrer).hostname; } catch (e) { return ""; } })() : "", mobile: innerWidth < 700 });
  try { if (navigator.sendBeacon && navigator.sendBeacon("track.php", new Blob([body], { type: "text/plain" }))) return; } catch (e) {}
  fetch("track.php", { method: "POST", body, keepalive: true, headers: { "Content-Type": "text/plain" } }).catch(() => {});
}
track("visit");
const mailHref = `mailto:${site.email}?subject=${encodeURIComponent("Let's make my product impossible to ignore")}`;

/* ---------- Contact details from config ---------- */
$$("[data-mail]").forEach(a => (a.href = mailHref));
$$("[data-whatsapp]").forEach(a => (a.href = site.whatsapp));
$$("[data-tel]").forEach(a => (a.href = `tel:${site.phone}`));
$$("[data-linkedin]").forEach(a => (a.href = site.linkedin));
$$("[data-email-text]").forEach(e => (e.textContent = site.email));
$$("[data-phone-text]").forEach(e => (e.textContent = site.phoneDisplay));
if (site.revisionsIncluded) $("[data-revisions]").textContent = ` ${site.revisionsIncluded} rounds of changes included.`;
if (site.turnaroundWeeks) { const t = $("[data-turnaround]"); t.textContent = `Typical turnaround: ${site.turnaroundWeeks} weeks from kickoff.`; t.hidden = false; }
if (site.replyTime) $("#contactSub").textContent = `Tell me what you’re building. I reply within ${site.replyTime}.`;
if (site.yearsExperience) $("#aboutText").textContent = `I’m Ugochukwu Joseph. I’ve worked in motion design and video for ${site.yearsExperience} years, and today I focus on one thing: helping software companies explain what they’ve built. I obsess over the details people never notice but always feel: the timing of a pop, the weight of a shadow, the moment one shape becomes the next.`;
if (site.photoUrl) {
  const img = new Image(); img.src = site.photoUrl; img.alt = "Ugochukwu Joseph, motion designer"; img.loading = "lazy";
  $(".portrait-placeholder").replaceWith(img);
  const me = new Image(); me.src = site.photoUrl; me.alt = ""; me.className = "me";
  $(".based .spark-dot").replaceWith(me);
}
if (site.showreelUrl) {
  const v = document.createElement("video");
  Object.assign(v, { src: innerWidth < 700 && site.showreelSmall ? site.showreelSmall : site.showreelUrl, muted: true, loop: true, playsInline: true, preload: "metadata" });
  if (site.showreelPoster) v.poster = site.showreelPoster;
  v.setAttribute("aria-label", "Showreel of motion design work for SaaS brands");
  $(".reel-placeholder").replaceWith(v); $(".reel-label").remove();
  const inner = $("#reelInner"), hud = $("#reelHud"), big = $("#reelBig"), now = $("#reelNow"), nowName = $("#reelNowName");
  const playBtn = $("#reelPlay"), snd = $("#soundBtn"), full = $("#reelFull"), bar = $("#reelBar"), fill = $("#reelFill"), time = $("#reelTime"), strip = $("#reelStrip"), ticks = $("#reelTicks");
  const chs = site.showreelChapters || [], tc = $("#reelTC");
  hud.hidden = false; big.hidden = false; if (chs.length) now.hidden = false;
  const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  let userPaused = false, cur = -1, stripSeen = false, dragging = false;
  const setSound = on => { v.muted = !on; snd.classList.toggle("on", on); snd.setAttribute("aria-label", on ? "Turn sound off" : "Turn sound on"); };
  const play = () => { userPaused = false; v.play().catch(() => {}); };
  const pause = () => { userPaused = true; v.pause(); };
  const seek = t => { v.currentTime = Math.max(0, Math.min(t, (v.duration || 32) - 0.05)); };
  // chapter chips and ticks
  const chips = chs.map((c, i) => {
    const b = document.createElement("button");
    b.className = "rchip"; b.setAttribute("role", "listitem");
    b.innerHTML = `<img src="media/reel/ch${i}.jpg?v=28" alt="" loading="lazy"><b>${c.name}</b><small>${fmt(c.at)}</small><i class="cp"></i>`;
    b.onclick = () => { seek(c.at + 0.05); play(); wake(); };
    strip.append(b); return b;
  });
  const placeTicks = () => { const d = v.duration; if (!d) return; ticks.innerHTML = chs.slice(1).map(c => `<i style="left:${(c.at / d * 100).toFixed(2)}%"></i>`).join(""); };
  v.addEventListener("loadedmetadata", () => { placeTicks(); time.textContent = `0:00 / ${fmt(v.duration)}`; });
  if (v.readyState >= 1) placeTicks();
  new IntersectionObserver(([e]) => { stripSeen = e.isIntersecting; }, { threshold: 0.4 }).observe(strip);
  const tick = () => {
    const d = v.duration || 0, t = v.currentTime || 0;
    if (tc) tc.textContent = `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}:${String(Math.floor((t % 1) * 30)).padStart(2, "0")}`;
    if (d) { fill.style.transform = `scaleX(${t / d})`; bar.setAttribute("aria-valuenow", Math.round(t / d * 100)); time.textContent = `${fmt(t)} / ${fmt(d)}`; }
    let k = 0; for (let i = 0; i < chs.length; i++) if (t >= chs[i].at - 0.15) k = i;
    if (chs.length) {
      const next = (chs[k + 1] ? chs[k + 1].at : d) || t + 1, p = Math.min(1, Math.max(0, (t - chs[k].at) / (next - chs[k].at)));
      chips[k].querySelector(".cp").style.transform = `scaleX(${p})`;
      if (k !== cur) {
        if (chips[cur]) { chips[cur].classList.remove("on"); chips[cur].querySelector(".cp").style.transform = "scaleX(0)"; }
        chips[k].classList.add("on"); cur = k;
        nowName.textContent = chs[k].name; nowName.classList.remove("swap"); void nowName.offsetWidth; nowName.classList.add("swap");
        if (stripSeen && !strip.matches(":hover")) strip.scrollTo({ left: chips[k].offsetLeft - strip.clientWidth / 2 + chips[k].offsetWidth / 2, behavior: reduced ? "auto" : "smooth" });
      }
    }
    if (!v.paused && reelSeen) raf = requestAnimationFrame(tick); else raf = 0;
  };
  let raf = 0, reelSeen = false;
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  v.addEventListener("play", kick); v.addEventListener("seeked", kick); v.addEventListener("timeupdate", kick);
  new IntersectionObserver(([e]) => { reelSeen = e.isIntersecting; if (reelSeen) kick(); }).observe(inner);
  kick();
  // controls
  v.addEventListener("play", () => playBtn.classList.remove("paused"));
  v.addEventListener("pause", () => playBtn.classList.add("paused"));
  playBtn.onclick = () => { (v.paused ? play : pause)(); wake(); playBtn.setAttribute("aria-label", v.paused ? "Play" : "Pause"); };
  v.onclick = () => { if (!big.classList.contains("gone")) return start(); (v.paused ? play : pause)(); wake(); };
  const start = () => { setSound(true); seek(0); play(); big.classList.add("gone"); wake(); track("reel", "with sound"); };
  big.onclick = start;
  snd.onclick = () => { setSound(v.muted); big.classList.add("gone"); play(); wake(); if (!v.muted) track("reel", "with sound"); };
  full.onclick = () => { const el = inner; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); };
  const posFrom = x => { const r = bar.getBoundingClientRect(); return Math.min(1, Math.max(0, (x - r.left) / r.width)) * (v.duration || 0); };
  bar.addEventListener("pointerdown", e => { dragging = true; bar.setPointerCapture(e.pointerId); seek(posFrom(e.clientX)); wake(); });
  bar.addEventListener("pointermove", e => { if (dragging) seek(posFrom(e.clientX)); });
  bar.addEventListener("pointerup", () => { dragging = false; });
  bar.addEventListener("keydown", e => { if (e.key === "ArrowRight") seek(v.currentTime + 2); if (e.key === "ArrowLeft") seek(v.currentTime - 2); });
  // hide the controls after a moment of stillness
  let idleT; const wake = () => { inner.classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(() => { if (!v.paused && !dragging) inner.classList.add("idle"); }, 2600); };
  inner.addEventListener("pointermove", wake); inner.addEventListener("touchstart", wake, { passive: true }); wake();
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!userPaused) v.play().catch(() => {}); } else v.pause(); }, { threshold: 0.25 }).observe(v);
}

/* ---------- Showreel heading: letters flip up, gradient line drifts ---------- */
{
  const H = $("#reelH");
  if (H) {
    let k = 0;
    $$("[data-split]", H).forEach(el => {
      const words = el.textContent.split(" ");
      el.innerHTML = words.map(w => `<span class="w">${[...w].map(c => `<span class="ch" style="--d:${(0.05 + k++ * 0.035).toFixed(3)}s">${c}</span>`).join("")}</span>`).join(" ");
    });
    const line = $(".rh-a", H);
    // gradient runs along the reading order, so it flows red to blue even when the line wraps on phones
    const paint = () => { let acc = 0; $$(".ch", line).forEach(c => { c.style.setProperty("--x", acc + "px"); acc += c.getBoundingClientRect().width; }); line.style.setProperty("--lw", Math.max(acc, 1) / 1.25 + "px"); };
    paint(); addEventListener("resize", paint); document.fonts && document.fonts.ready.then(paint);
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { paint(); H.classList.add("in"); o.disconnect(); } }, { threshold: 0.35 }).observe(H);
  }
}

/* ---------- Split headline words ---------- */
$$("[data-words]").forEach(el => {
  const words = el.textContent.split(" ");
  el.innerHTML = words.map((w, i) => `<span class="word" style="--wd:${(0.12 + i * 0.07).toFixed(2)}s">${w}</span>`).join(" ");
});
/* ---------- Pop-in headings: every word springs up as the heading scrolls in ---------- */
const contactH = $("#contactH");
$$(".pop").forEach(h => {
  let i = 0;
  const wrap = (node, grad) => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part.trim()) { frag.append(part); return; }
        const w = document.createElement("span"); w.className = grad ? "pw g" : "pw";
        w.style.setProperty("--wd", `${(i++ * 0.075).toFixed(3)}s`); w.textContent = part; frag.append(w);
      });
      node.replaceWith(frag);
    } else {
      const g = grad || (node.classList && node.classList.contains("grad-text"));
      [...node.childNodes].forEach(n => wrap(n, g));
    }
  };
  [...h.childNodes].forEach(n => wrap(n, false));
});
// one continuous gradient across the coloured words of a heading
function paintGradWords() {
  $$(".pop").forEach(h => {
    const g = $$(".pw.g", h); if (!g.length) return;
    const total = g.reduce((t, w) => t + w.offsetWidth, 0) || 1;
    let x = 0;
    g.forEach(w => { w.style.backgroundSize = `${total}px 100%`; w.style.backgroundPosition = `${-x}px 0`; x += w.offsetWidth; });
  });
}
paintGradWords();
if (document.fonts) document.fonts.ready.then(paintGradWords);
addEventListener("resize", paintGradWords);

/* ---------- Loader ---------- */
const loader = $("#loader");
const seen = sessionStorage.getItem("uj-intro");
const startPage = () => {
  loader.classList.add("done"); document.body.classList.remove("is-loading");
  requestAnimationFrame(() => document.body.classList.add("ready"));
};
if (seen || reduced) { loader.style.transition = "none"; startPage(); }
else { sessionStorage.setItem("uj-intro", "1"); setTimeout(startPage, 1650); }

/* ---------- Hero: floating glass MacBook with clips orbiting it ---------- */
const stage = $("#macStage"), orbit = $("#orbit"), macVideo = $("#macVideo");
const small = matchMedia("(max-width: 700px)").matches;
const clipSet = [
  { slug: "hook", video: true, glow: "rgba(255,59,48,.85)" },
  { slug: "prompt-box", video: true, glow: "rgba(255,90,70,.75)" },
  { slug: "social27", video: true, glow: "rgba(143,211,255,.8)" },
  { slug: "kobopot", video: true, glow: "rgba(140,90,255,.8)" },
  { slug: "knot-to-line", video: true, glow: "rgba(255,59,48,.8)" },
  { slug: "dpeithoros", video: true, glow: "rgba(47,123,255,.85)" },
  { slug: "3d-products", video: true, glow: "rgba(255,59,48,.85)" },
  { slug: "film-wall", video: true, glow: "rgba(255,170,90,.7)" },
];
const clips = small ? [clipSet[0], clipSet[2], clipSet[3], clipSet[5], clipSet[6]] : clipSet;
orbit.innerHTML = clips.map((c, i) => {
  const a = (360 / clips.length) * i;
  const media = c.video && !reduced
    ? `<video src="media/orbit/${c.slug}.mp4?v=28" poster="media/orbit/${c.slug}.jpg?v=28" muted loop playsinline preload="none"></video>`
    : `<img src="media/orbit/${c.slug}.jpg?v=28" alt="" loading="lazy" />`;
  return `<div class="clip" style="--a:${a}deg"><div class="clip-face" style="--glow:${c.glow};--cd:${(2.6 + (i % 3) * 0.5).toFixed(1)}s">${media}<span class="rec"><i></i>${c.video ? "PLAY" : "4K"}</span><span class="bar"></span></div></div>`;
}).join("");
function sizeMac() {
  const w = stage.clientWidth, h = stage.clientHeight;
  const mw = Math.round(Math.min(460, w * (small ? 0.58 : 0.7), h * 0.7));
  const r = Math.round(mw * (small ? 0.8 : 0.8));
  stage.style.setProperty("--mw", `${mw}px`);
  stage.style.setProperty("--r", `${r}px`);
}
sizeMac(); addEventListener("resize", sizeMac);
if (site.showreelTimeline) {
  macVideo.src = small && site.showreelTimelineSmall ? site.showreelTimelineSmall : site.showreelTimeline;
  if (site.showreelTimelinePoster) macVideo.poster = site.showreelTimelinePoster;
  macVideo.classList.add("tl");
} else if (site.showreelUrl) macVideo.src = site.showreelSmall || site.showreelUrl;
const heroVideos = () => [macVideo, ...$$("video", orbit)];
new IntersectionObserver(([e]) => {
  heroVideos().forEach(v => { if (e.isIntersecting && !reduced) v.play().catch(() => {}); else v.pause(); });
}, { threshold: 0.05 }).observe(stage);

/* ---------- Cursor glow ---------- */
const glow = $("#cursorGlow");
let mx = innerWidth / 2, my = innerHeight / 2, gx = mx, gy = my;
if (finePointer && !reduced) {
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; glow.classList.add("on"); }, { passive: true });
  document.addEventListener("pointerleave", () => glow.classList.remove("on"));
  document.addEventListener("pointerover", e => glow.classList.toggle("ring", !!e.target.closest("a,button,.wcard,input,textarea,.tilt")));
  let gRaf = 0;
  const gLoop = () => { gx += (mx - gx) * 0.2; gy += (my - gy) * 0.2; glow.style.transform = `translate(${gx}px,${gy}px)`;
    gRaf = Math.abs(mx - gx) + Math.abs(my - gy) > 0.5 ? requestAnimationFrame(gLoop) : 0; };
  addEventListener("pointermove", () => { if (!gRaf) gRaf = requestAnimationFrame(gLoop); }, { passive: true });
}

/* ---------- Torch headline ---------- */
const torch = $("#torch");
const setTorch = (x, y) => { torch.style.setProperty("--tx", `${x}px`); torch.style.setProperty("--ty", `${y}px`); };
{
  let tw = 0, th = 0, heroOn = true, tRaf = 0;
  const measure = () => { const r = torch.getBoundingClientRect(); tw = r.width; th = r.height; };
  measure(); addEventListener("resize", measure);
  if (reduced) { setTorch(9999, 9999); torch.querySelector(".torch-base").style.color = "var(--paper)"; }
  else {
    let tx = -400, ty = -400, cx = tx, cy = ty, active = false;
    if (finePointer) $("#hero").addEventListener("pointermove", e => { const r = torch.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; active = true; });
    const loop = () => {
      const t = performance.now() / 1000;
      if (finePointer) {
        if (!active) { tx = tw * (0.5 + Math.sin(t * 0.5) * 0.4); ty = th * (0.5 + Math.cos(t * 0.7) * 0.35); }
        cx += (tx - cx) * 0.14; cy += (ty - cy) * 0.14; setTorch(cx, cy);
      } else setTorch(tw * (0.5 + Math.sin(t * 0.45) * 0.42), th * (0.45 + Math.cos(t * 0.6) * 0.35));
      tRaf = heroOn ? requestAnimationFrame(loop) : 0;
    };
    new IntersectionObserver(([en]) => { heroOn = en.isIntersecting; if (heroOn && !tRaf) { measure(); tRaf = requestAnimationFrame(loop); } }).observe(torch);
  }
}

/* ---------- Work grid ---------- */
const coverHTML = (p, i, big = false) => {
  const [h1, h2] = p.hue;
  const c1 = `hsl(${h1} 95% 56%)`, c2 = `hsl(${h2} 95% 58%)`;
  const ang = (i * 47) % 360;
  return `<div class="cover" style="background:linear-gradient(${ang}deg,#0d0d14,#12121c)">
    <i class="cb" style="width:60%;height:90%;left:${8 + (i * 13) % 30}%;top:${-10 + (i * 7) % 20}%;background:${c1};--dur:${10 + i}s;--mx:${20 + i * 3}%;--my:${-10 - i * 2}%"></i>
    <i class="cb" style="width:55%;height:85%;left:${40 + (i * 9) % 20}%;top:${15 + (i * 5) % 20}%;background:${c2};opacity:.85;--dur:${13 - i * 0.5}s;--mx:-${25 + i * 2}%;--my:${12}%"></i>
    <i class="ctile" style="width:34%;height:44%;left:${14 + (i * 11) % 30}%;top:16%;--tx2:${12 + i}px;--ty2:-16px;--tr:${(i % 2 ? -1 : 1) * 5}deg"></i>
    <i class="ctile" style="width:18%;height:28%;left:${58 + (i * 5) % 18}%;top:${22 + (i * 6) % 18}%;border-radius:50%;--tx2:-14px;--ty2:12px;--tr:0deg;animation-delay:-3s"></i>
    ${p.poster ? `<img class="poster" src="${p.poster}" alt="" loading="lazy" />` : ""}
    ${p.videoUrl && !big ? `<video src="${p.videoUrl}" muted loop playsinline preload="none"></video>` : ""}
    ${big ? "" : `<span class="watch">Watch the film</span>`}
    <span class="cname">${p.name}</span>
  </div>`;
};
const grid = $("#workGrid");
grid.innerHTML = projects.map((p, i) => `
  <a class="wcard glass grow" href="#/work/${p.slug}" data-slug="${p.slug}" style="--gd:${(i % 2) * 0.1}s;--sweep-delay:${i * 0.7}s">
    ${coverHTML(p, i)}
    <div class="wmeta"><div><h3>${p.name}</h3>${p.description ? `<p>${p.description}</p>` : ""}</div><span class="tag">${p.tag}</span></div>
  </a>`).join("");
$$(".wcard").forEach(card => {
  const v = card.querySelector("video");
  if (!v) return;
  card.addEventListener("mouseenter", () => v.play().catch(() => {}));
  card.addEventListener("mouseleave", () => v.pause());
});

/* ---------- Case page overlay ---------- */
const caseEl = $("#case"), caseBody = $("#caseBody");
let lastScroll = 0;
function openCase(slug) {
  const i = projects.findIndex(p => p.slug === slug); if (i < 0) return closeCase(true);
  const p = projects[i], next = projects[(i + 1) % projects.length];
  const stills = (p.stills && p.stills.length
    ? p.stills.map(src => `<div class="cover"><img class="poster" src="${src}" alt="A frame from the ${p.name} film" loading="lazy" /></div>`)
    : [0, 1, 2].map(k => coverHTML({ ...p, name: "", poster: "", hue: [p.hue[(k + 1) % 2], p.hue[k % 2]] }, i + k + 3, true))).join("");
  caseBody.innerHTML = `
    <div class="case-hero glass">${p.videoUrl ? `<div class="cover"><video src="${p.videoUrl}" ${p.poster ? `poster="${p.poster}"` : ""} controls playsinline preload="metadata" style="opacity:1"></video></div>` : coverHTML(p, i, true)}</div>
    <p class="eyebrow" style="margin-top:40px"><span class="dot"></span>${p.tag}</p>
    <h2 class="case-title" id="caseTitle">${p.name}</h2>
    ${p.description ? `<p class="sub" style="max-width:40rem">${p.description}</p>` : ""}
    ${p.brief || p.idea ? `<div class="case-grid">
      ${p.brief ? `<div class="case-block glass"><h3>The brief</h3><p>${p.brief}</p></div>` : ""}
      ${p.idea ? `<div class="case-block glass"><h3>The idea</h3><p>${p.idea}</p></div>` : ""}
    </div>` : ""}
    <div class="stills">${stills}</div>
    <a class="next glass" href="#/work/${next.slug}"><small>Next project</small><b>${next.name} →</b></a>`;
  if (caseEl.hidden) { lastScroll = scrollY; caseEl.hidden = false; document.body.style.overflow = "hidden"; requestAnimationFrame(() => caseEl.classList.add("open")); }
  $(".case-scroll").scrollTo(0, 0);
  const hero = $(".case-hero");
  hero.animate([{ transform: "scale(.7) translateY(40px)", opacity: 0, borderRadius: "60px" }, { transform: "none", opacity: 1, borderRadius: "34px" }], { duration: reduced ? 1 : 800, easing: "cubic-bezier(.16,1,.3,1)" });
  document.title = `${p.name} | Ugochukwu Joseph`;
  $("#caseClose").focus({ preventScroll: true });
}
function closeCase(replace) {
  if (caseEl.hidden) return;
  caseEl.classList.remove("open"); document.body.style.overflow = "";
  $$("video", caseEl).forEach(v => v.pause());
  setTimeout(() => (caseEl.hidden = true), 400);
  document.title = "Ugochukwu Joseph | SaaS Motion Designer and Explainer Videos";
  if (replace !== false && location.hash.startsWith("#/work/")) history.replaceState(null, "", "#work");
  scrollTo({ top: lastScroll, behavior: "instant" });
}
function route() {
  const m = location.hash.match(/^#\/work\/([\w-]+)/);
  if (m) { openCase(m[1]); track("film", m[1]); } else closeCase(false);
}
addEventListener("hashchange", route); route();
$("#caseClose").onclick = () => closeCase(true);
addEventListener("keydown", e => { if (e.key === "Escape") closeCase(true); });

/* ---------- Nav ---------- */
const nav = $("#nav");
const toggle = $("#navToggle"), menu = $("#mobileMenu");
toggle.onclick = () => { const open = menu.hidden; menu.hidden = !open; toggle.setAttribute("aria-expanded", String(open)); };
$$("a", menu).forEach(a => a.addEventListener("click", () => { menu.hidden = true; toggle.setAttribute("aria-expanded", "false"); }));
const navLinks = $$(".nav-bar a");

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
$$(".blur-in, .flip").forEach(el => io.observe(el));
const popIO = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); popIO.unobserve(e.target); }
}), { threshold: 0.35, rootMargin: "0px 0px -6% 0px" });
$$(".pop").forEach(el => popIO.observe(el));
// Panels that grow from a dot are clipped while hidden, which hides them from IntersectionObserver,
// so they are revealed from their box position on scroll instead.
let pendingGrow = $$(".grow");
function revealGrow() {
  if (!pendingGrow.length) return;
  const vh = innerHeight;
  pendingGrow = pendingGrow.filter(el => {
    if (el.offsetParent === null && !el.closest("#case")) return true;
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.92 && r.bottom > 0) { el.classList.add("in"); setTimeout(() => el.classList.add("done"), 1100); return false; }
    return true;
  });
}
const contactIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $("#contact").classList.add("in"); contactIO.disconnect(); } }, { threshold: 0.25 });
contactIO.observe(contactH);

/* ---------- Tilt cards ---------- */
if (finePointer && !reduced) {
  $$(".tilt").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
}

/* ---------- Scroll-linked motion ---------- */
const heroObj = $("#heroObject"), heroCopy = $("#heroCopy"), reelFrame = $("#reelFrame");
const lineFill = $("#lineFill"), timeline = $("#timeline"), steps = $$(".step");
const marquee = $("#marquee"), sections = ["work", "process", "about", "contact"].map(id => document.getElementById(id));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
let ticking = false;
function onScroll() {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  nav.classList.toggle("small", y > 60);
  revealGrow();
  // hero: glass object shrinks and fades as the reel frame grows from it
  const hp = clamp(y / vh);
  if (!reduced) {
    heroObj.style.transform = `translateY(${hp * 120}px) scale(${1 - hp * 0.45}) rotate(${hp * -8}deg)`;
    heroObj.style.opacity = String(1 - hp * (innerWidth < 700 ? 0.7 : 1.1));
    const nw = innerWidth < 700;
    heroCopy.style.transform = `translateY(${-hp * (nw ? 30 : 80)}px)`; heroCopy.style.opacity = String(1 - hp * (nw ? 0.55 : 1.2));
    // reel morph: from a rounded glass blob into a flat 16:9 frame
    const r = reelFrame.getBoundingClientRect();
    const narrow = innerWidth < 700;
    const rp = narrow ? clamp(1 - (r.top - vh * 0.2) / (vh * 0.5)) : clamp(1 - (r.top - vh * 0.15) / (vh * 0.85));
    const inset = (1 - rp) * (narrow ? 6 : 30), round = (narrow ? 24 : 34) + (1 - rp) * (narrow ? 26 : 160);
    reelFrame.style.clipPath = `inset(${inset}% ${inset * 0.6}% round ${round}px)`;
    reelFrame.style.transform = `rotateX(${(1 - rp) * 22}deg) scale(${0.85 + rp * 0.15})`;
    // marquee drift + focus
    const mr = marquee.getBoundingClientRect();
    const mp = (vh - mr.top) / (vh + mr.height);
    marquee.style.transform = `translateX(${-mp * 40}%)`;
    marquee.style.setProperty("--mb", `${Math.abs(mp - 0.5) * 10}px`);
  }
  // process line
  const tr = timeline.getBoundingClientRect();
  const tp = clamp((vh * 0.72 - tr.top) / tr.height);
  lineFill.style.height = `${tp * 100}%`;
  const fillY = tr.top + tp * tr.height;
  steps.forEach(s => { const sr = s.getBoundingClientRect(); s.classList.toggle("lit", fillY >= sr.top + sr.height / 2 - 4 || reduced && sr.top < vh); });
  // active nav link
  let active = -1; sections.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.4) active = i; });
  navLinks.forEach((a, i) => a.classList.toggle("active", i === active));
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener("resize", onScroll); onScroll();

/* ---------- Brief form -> Joseph's inbox (FormSubmit) ---------- */
const form = $("#briefForm"), note = $("#formNote"), sendBtn = $("#briefSend"), sendLabel = sendBtn.querySelector("span");
const val = n => (form.elements[n].value || "").trim();
const briefText = () => `Name: ${val("name")}\nEmail: ${val("email")}\nCompany: ${val("company")}\nWebsite: ${val("website")}\n\nWhat they need:\n${val("what")}`;
const briefSubject = () => `New brief from ${val("name")}${val("company") ? `, ${val("company")}` : ""}`;
const mailBackup = () => `mailto:${site.email}?subject=${encodeURIComponent(briefSubject())}&body=${encodeURIComponent(briefText())}`;
// On your own hosting (ugojoe.studio) briefs go through send.php and your mailbox; on GitHub Pages, through FormSubmit.
const ownMailer = !!site.formEndpoint && !/github\.io$/.test(location.hostname);
const endpoint = ownMailer ? site.formEndpoint : `https://formsubmit.co/ajax/${site.formEmail || site.email}`;
// warm up the connection as soon as the form comes near the screen, so the send itself is quick
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect();
  const l = document.createElement("link"); l.rel = "preconnect"; l.href = ownMailer ? location.origin : "https://formsubmit.co"; document.head.append(l);
}, { rootMargin: "2000px" }).observe(form);

// FormSubmit can take a while to answer even though the mail is already on its way,
// so wait long, read any 200 as sent, and never resend on our own (that made double briefs).
async function postBrief() {
  const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 45000);
  try {
    const res = await fetch(endpoint, {
      method: "POST", signal: ctrl.signal, mode: "cors",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(ownMailer
        ? { name: val("name"), email: val("email"), company: val("company"), website: val("website"), what: val("what"), _honey: val("_honey") }
        : {
          _subject: briefSubject(), _template: "table", _replyto: val("email"), _captcha: "false",
          Name: val("name"), Email: val("email"), email: val("email"), Company: val("company"), Website: val("website"),
          "What they need": val("what"),
        }),
    });
    const data = await res.json().catch(() => ({}));
    if (ownMailer) return res.ok && data.ok === true ? "sent" : "failed";
    if (res.ok && String(data.success) !== "false") return "sent";
    return "failed";
  } catch (err) {
    // the request left the browser but no answer came back in time: most likely delivered
    return err && err.name === "AbortError" ? "unsure" : "failed";
  } finally { clearTimeout(timer); }
}

/* ---------- "Request sent" pop-up ---------- */
function showSendFailed(backup) {
  modal.classList.add("failed");
  $("#sentTitle").innerHTML = 'It didn’t go through. <span class="grad-text">Please try again.</span>';
  $("#sentText").innerHTML = `Your connection dropped before it reached me. Send it once more, or <a href="${backup}">email it to me instead</a>.`;
  note.innerHTML = `It didn’t send. Please try again, or <a href="${backup}">email it to me instead</a>.`;
  if (modal.hidden) { modal.hidden = false; document.body.classList.add("modal-open"); }
}
const modal = $("#sentModal");
let lastFocus = null;
function openSent(name, email) {
  modal.classList.remove("failed");
  $("#sentTitle").innerHTML = 'Your request has been <span class="grad-text">sent successfully.</span>';
  $("#sentText").innerHTML = 'Thanks<span id="sentName"></span>. Your brief is in my inbox, and I’ll reply to <b id="sentEmail">your email</b> personally.';
  $("#sentName").textContent = name ? `, ${name.split(/\s+/)[0]}` : "";
  $("#sentEmail").textContent = email || "your email";
  lastFocus = document.activeElement;
  modal.hidden = false; modal.classList.remove("closing"); document.body.classList.add("modal-open");
  setTimeout(() => $(".sm-ok", modal).focus({ preventScroll: true }), 50);
}
function closeSent() {
  if (modal.hidden || modal.classList.contains("closing")) return;
  modal.classList.add("closing");
  setTimeout(() => { modal.hidden = true; modal.classList.remove("closing"); document.body.classList.remove("modal-open"); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }, reduced ? 0 : 340);
}
$$("[data-close]", modal).forEach(b => b.addEventListener("click", closeSent));
addEventListener("keydown", e => { if (e.key === "Escape") closeSent(); });
// preview: add #sent to the page address to see the pop-up without sending anything
if (location.hash === "#sent") openSent("Joseph", "you@example.com");

form.addEventListener("input", e => e.target.classList.remove("bad"));
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (form.classList.contains("sending")) return;
  if (val("_honey")) return; // bots fill hidden fields
  const missing = ["name", "email", "what"].filter(n => !val(n) || !form.elements[n].checkValidity());
  missing.forEach(n => form.elements[n].classList.add("bad"));
  if (missing.length) { note.textContent = "Please add your name, your email and what you need."; form.elements[missing[0]].focus(); return; }
  // show the thank-you at once; the brief is handed to the mail service in the background
  const who = val("name"), mail = val("email"), backup = mailBackup();
  const saved = ["name", "email", "company", "website", "what"].map(n => [n, form.elements[n].value]);
  const sending = postBrief();
  openSent(who, mail);
  form.reset(); sendLabel.textContent = "Send it over"; note.textContent = "Sent. Thanks, I’ll reply by email.";
  const result = await sending.catch(() => "failed");
  if (result !== "failed") track("brief");
  if (result === "failed") { saved.forEach(([n, v]) => (form.elements[n].value = v)); sendLabel.textContent = "Try again"; showSendFailed(backup); }
});
