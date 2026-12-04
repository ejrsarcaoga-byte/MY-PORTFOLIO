// Ellaine Joyce Sarcaoga – Portfolio | Vanilla JS
const ACCESS_KEY = "297922ca-a66d-4a2b-8263-68954270eecd"; // Web3Forms public key (from original project)
const $ = id => document.getElementById(id);
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

/* Always start at the top, even after a refresh */
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
if (location.hash) history.replaceState(null, "", location.pathname + location.search);
scrollTo({ top: 0, behavior: "instant" });
addEventListener("pageshow", () => scrollTo({ top: 0, behavior: "instant" }));
addEventListener("beforeunload", () => scrollTo({ top: 0, behavior: "instant" }));

/* 0. Loading screen: "Laine" written in different languages, one country at a time.
   Language + progress bar follow real loading (hero image + fonts + window load),
   paced so every language is seen (min 4.8s, also when the phone has "reduce motion" / battery saver on). Failsafes: 6s forces completion, 9s removes the loader. */
const loader = $("loader");
let loaderGone = false;
function hideLoader() {                       // safe to call many times
  if (loaderGone || !loader) return;
  loaderGone = true;
  root.classList.remove("loading");           // page scrolls again, hero animations start
  scrollTo({ top: 0, behavior: "instant" });  // stay at the top when the loader finishes
  loader.setAttribute("aria-busy", "false");
  loader.classList.add("done");               // shutter reveal (see CSS)
  setTimeout(() => loader.remove(), still ? 0 : 1400);
  setTimeout(typeName, still ? 0 : 600);      // name types out right after the loader
}
let nameStarted = false;
function typeName() {                         // "Ellaine Joyce Sarcaoga" types in after every loading screen
  if (nameStarted) return;
  nameStarted = true;
  const A = "Ellaine Joyce ", B = "Sarcaoga", total = A.length + B.length;
  const a = $("nm-a"), b = $("nm-b"), caret = document.querySelector(".nm-caret");
  if (still) { a.textContent = A; b.textContent = B; caret.classList.add("off"); return startRole(); }
  let n = 0;
  (function step() {
    n++;
    a.textContent = A.slice(0, Math.min(n, A.length));
    b.textContent = B.slice(0, Math.max(0, n - A.length));
    if (n < total) return setTimeout(step, 85);
    setTimeout(() => caret.classList.add("off"), 1200);
    startRole();                              // then the role line starts typing
  })();
}
(function runLoader() {
  if (!loader) return;
  const LANGS = [
    { country: "Philippines",  text: "Laine", lang: "fil" },
    { country: "South Korea",  text: "레인",   lang: "ko" },
    { country: "Japan",        text: "レイン", lang: "ja" },
    { country: "China",        text: "莱恩",   lang: "zh" },
    { country: "Thailand",     text: "Laine", lang: "th" },
    { country: "Russia",       text: "Лейн",  lang: "ru" },
    { country: "Greece",       text: "Λέιν",  lang: "el" },
    { country: "Saudi Arabia", text: "لاين",  lang: "ar", dir: "rtl" }
  ];
  const card = $("ld-card"), name = $("ld-name"), country = $("ld-country");
  const status = $("ld-sr");
  const N = LANGS.length;

  let idx = -1;
  function render(i) {
    const l = LANGS[i];
    name.textContent = l.text; name.lang = l.lang; name.dir = l.dir || "ltr";
    country.textContent = l.country;
  }
  function go(i) {                            // fade out -> swap -> fade in
    if (i === idx) return;
    const first = idx === -1; idx = i;
    if (still || first) return render(i);
    card.classList.add("out");
    setTimeout(() => { render(i); card.classList.remove("out"); }, 300);
  }

  const MIN_MS = 4800, HOLD_MS = 900;
  const eager = [...document.images].filter(i => i.loading !== "lazy" && !i.complete);
  const tasks = eager.length + 2;             // eager images + fonts + window load
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  let doneTasks = 0, forced = false, shown = 0, last = 0, complete = false;
  const t0 = performance.now();
  const step = () => { doneTasks++; };
  eager.forEach(i => { i.addEventListener("load", step, { once: true }); i.addEventListener("error", step, { once: true }); });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(step, step);
  document.readyState === "complete" ? step() : addEventListener("load", step, { once: true });

  function paint() {
    loader.style.setProperty("--p", (shown / 100).toFixed(3));      // glow behind the card
    go(Math.min(N - 1, Math.floor(shown / 100 * N)));
  }
  function finish() {
    complete = true;
    loader.classList.add("complete");
    status.textContent = "Ready";
    setTimeout(hideLoader, HOLD_MS);
  }
  function tick(now) {
    if (loaderGone || complete) return;
    const dt = Math.min(now - (last || now), 64); last = now;
    const finished = forced || doneTasks >= tasks;
    const timeP = clamp((now - t0) / MIN_MS * 100, 0, 100);         // cinematic pace
    const realP = doneTasks / tasks * 100;                          // real loading
    let goal = finished ? timeP : Math.min(timeP, Math.max(realP * 0.9, timeP * 0.8));
    shown = shown + (goal - shown) * (1 - Math.exp(-dt / 140)) + (goal > shown ? dt * 0.008 : 0);
    if (shown > goal) shown = goal;
    if (finished && goal >= 100 && shown > 99) shown = 100;
    paint();
    if (shown >= 100) return finish();
    requestAnimationFrame(tick);
  }
  render(0); idx = 0;
  setTimeout(() => { forced = true; }, 6000);
  requestAnimationFrame(tick);
})();
setTimeout(hideLoader, 9000);                 // hard failsafe

/* 1. Dark / light mode */
const themeBtn = $("theme");
const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
function paintThemeBtn() {
  themeBtn.textContent = isDark() ? "Light" : "Dark";
  themeBtn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode");
}
if (store.get("theme")) root.dataset.theme = store.get("theme");
themeBtn.addEventListener("click", () => {
  root.dataset.theme = isDark() ? "light" : "dark";
  store.set("theme", root.dataset.theme);
  paintThemeBtn();
});
paintThemeBtn();

/* 2. Typing effect */
const roles = ["BSIT Student", "Figma Designer", "Future Networking"];
const typed = $("typed");
let ri = 0, ci = 0, deleting = false;
function type() {
  const word = roles[ri];
  typed.textContent = word.slice(0, ci);
  if (!deleting && ci === word.length) { deleting = true; return setTimeout(type, 1500); }
  if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; }
  ci += deleting ? -1 : 1;
  setTimeout(type, deleting ? 40 : 90);
}
function startRole() { still ? (typed.textContent = roles[0]) : type(); }

/* 3. Mobile navigation */
const nav = $("nav"), burger = $("burger");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.textContent = open ? "Close" : "Menu";
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", e => {
  if (nav.classList.contains("open") && !nav.contains(e.target) && !burger.contains(e.target)) setMenu(false);
});

/* 4. Smooth scrolling is handled in CSS (scroll-behavior, disabled for reduced motion) */

/* 5. Scroll reveal */
const reveals = document.querySelectorAll(".reveal");
if (still || !("IntersectionObserver" in window)) reveals.forEach(el => el.classList.add("in"));
else {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
}

/* 6 + 9. Back-to-top, progress bar, active nav indicator */
const links = [...nav.querySelectorAll("a")];
const sections = links.map(a => document.querySelector(a.getAttribute("href")));
const totop = $("totop"), progress = $("progress");
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
  totop.classList.toggle("show", scrollY > 500);
  let cur = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * 0.35) cur = i; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = sections.length - 1;
  links.forEach((a, i) => { a.classList.toggle("on", i === cur); i === cur ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
onScroll();
totop.addEventListener("click", () => scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }));

/* 7. Gallery lightbox */
const viewer = $("viewer"), vImg = $("v-img"), vCap = $("v-cap");
const shots = [...document.querySelectorAll(".shot")];
let cur = 0;
function showShot(i) {
  cur = (i + shots.length) % shots.length;
  const img = shots[cur].querySelector("img");
  vImg.src = img.currentSrc || img.src;
  vImg.alt = img.alt;
  vCap.textContent = shots[cur].dataset.caption;
}
shots.forEach((b, i) => b.addEventListener("click", () => { showShot(i); viewer.showModal(); }));
$("v-prev").addEventListener("click", () => showShot(cur - 1));
$("v-next").addEventListener("click", () => showShot(cur + 1));
$("v-close").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") showShot(cur - 1);
  if (e.key === "ArrowRight") showShot(cur + 1);
});
let startX = 0;
vImg.addEventListener("touchstart", e => { startX = e.changedTouches[0].clientX; }, { passive: true });
vImg.addEventListener("touchend", e => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 50) showShot(cur + (dx < 0 ? 1 : -1));
}, { passive: true });

/* 8. Contact form: validation + real submission via Web3Forms */
const form = $("form"), msg = $("msg"), count = $("count"), field = form.elements;
const say = (t, cls = "") => { msg.textContent = t; msg.className = cls; };
const valid = f => f.value.trim() !== "" && f.validity.valid;
["name", "email", "message"].forEach(k => {
  const f = field[k];
  const check = () => f.setAttribute("aria-invalid", String(!valid(f)));
  f.addEventListener("blur", check);
  f.addEventListener("input", () => { if (f.getAttribute("aria-invalid") === "true") check(); });
});
field.message.addEventListener("input", () => { count.textContent = field.message.value.length + " / 500"; });

let lastSent = 0;
form.addEventListener("submit", async e => {
  e.preventDefault();
  const bad = ["name", "email", "message"].filter(k => !valid(field[k]));
  ["name", "email", "message"].forEach(k => field[k].setAttribute("aria-invalid", String(bad.includes(k))));
  if (bad.length) { field[bad[0]].focus(); return say("Please enter your name, a valid email, and a message.", "err"); }
  if (Date.now() - lastSent < 30000) return say("Please wait a moment before sending another message.", "err");
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Sending…"; say("Sending…");
  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: ACCESS_KEY, subject: "New message from your portfolio", from_name: "Portfolio contact form",
        name: field.name.value.trim(), email: field.email.value.trim(), message: field.message.value.trim(),
        botcheck: field.botcheck.checked
      })
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.message || "Submission failed");
    say("Message sent! Thank you.", "ok");   // shown only after the service confirms
    lastSent = Date.now();
    form.reset(); count.textContent = "0 / 500";
  } catch (err) {
    say("Couldn't send your message: " + (err.message || "network error") + ". Please try again.", "err");
  } finally {
    btn.disabled = false; btn.textContent = "Send message";
  }
});

/* 10. Dynamic footer year */
$("yr").textContent = new Date().getFullYear();
