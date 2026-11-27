// Ellaine Joyce Sarcaoga – Portfolio | Vanilla JS
const ACCESS_KEY = "297922ca-a66d-4a2b-8263-68954270eecd"; // Web3Forms public key (from original project)
const $ = id => document.getElementById(id);
const root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};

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
still ? (typed.textContent = roles[0]) : type();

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

/* =====================================================================
   NEW FEATURES (added): 11) Digital clock  12) Theme color switcher  13) Welcome popup
   ===================================================================== */

/* 11. Digital clock: updates every second */
const clockTime = $("clock-time"), clockH = $("c-h"), clockM = $("c-m"), clockS = $("c-s");
const clockAmPm = $("c-ap"), clockDay = $("c-day"), clockDate = $("c-date");
const pad2 = n => String(n).padStart(2, "0");
function tickClock() {
  const now = new Date();
  const h = now.getHours();
  clockH.textContent = pad2(h % 12 || 12);
  clockM.textContent = pad2(now.getMinutes());
  clockS.textContent = pad2(now.getSeconds());
  clockAmPm.textContent = h < 12 ? "AM" : "PM";
  clockTime.setAttribute("datetime", pad2(h) + ":" + pad2(now.getMinutes()) + ":" + pad2(now.getSeconds()));
  clockDay.textContent = now.toLocaleDateString("en-US", { weekday: "long" });
  clockDate.textContent = now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  setTimeout(tickClock, 1000 - now.getMilliseconds() + 15); // stay in sync with the real second
}
tickClock();

/* 12. Theme color switcher (accent colors, saved in localStorage) */
const accentBtn = $("accent-btn"), palette = $("palette"), accentName = $("accent-name");
const swatches = [...palette.querySelectorAll(".sw")];
const metaTheme = document.querySelector('meta[name="theme-color"]');
let fadeTimer;
function applyAccent(name, animate) {
  if (!swatches.some(s => s.dataset.accent === name)) name = "violet";
  if (animate && !still) {                       // smooth color transition
    root.classList.add("accent-fade");
    clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => root.classList.remove("accent-fade"), 700);
  }
  if (name === "violet") root.removeAttribute("data-accent"); // violet = your original colors
  else root.setAttribute("data-accent", name);
  swatches.forEach(s => {
    const on = s.dataset.accent === name;
    s.setAttribute("aria-pressed", String(on));
    if (on) accentName.textContent = s.getAttribute("aria-label");
  });
  if (metaTheme) metaTheme.content = getComputedStyle(root).getPropertyValue("--ac1-l").trim() || "#5B3BD6";
}
function setPalette(open) {
  palette.classList.toggle("open", open);
  accentBtn.setAttribute("aria-expanded", String(open));
}
swatches.forEach(s => s.addEventListener("click", () => {
  applyAccent(s.dataset.accent, true);
  store.set("accent", s.dataset.accent);
}));
accentBtn.addEventListener("click", () => setPalette(!palette.classList.contains("open")));
document.addEventListener("click", e => {
  if (palette.classList.contains("open") && !palette.contains(e.target) && !accentBtn.contains(e.target)) setPalette(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && palette.classList.contains("open")) { setPalette(false); accentBtn.focus(); }
});
applyAccent(store.get("accent") || "violet", false);

/* 13. Welcome popup: fades in/out, shown on every page load or refresh */
const welcome = $("welcome");
const fadeMs = still ? 0 : 400;      // must match the CSS transition time

/* Random welcome messages: edit, add or remove entries here (keep at least 2 so they can vary) */
const welcomeMessages = [
  { title: "Hello, there!",          text: "Thanks for stopping by my little corner of the web." },
  { title: "Hey, welcome!",          text: "Grab a seat and take a look at what I've been building." },
  { title: "Glad you're here!",      text: "I'm Ellaine, a BSIT student who loves clean designs and solid networks." },
  { title: "Welcome aboard!",        text: "Come explore my projects, my skills, and the places I dream of visiting." },
  { title: "Hi, friend!",            text: "There's a bit of design, code, and wanderlust waiting inside." },
  { title: "Good to see you!",       text: "Let me show you what I've learned on my BSIT journey so far." },
  { title: "Welcome to my space!",   text: "Figma frames, VLANs, and a few dream destinations await you." },
  { title: "Hey there, explorer!",   text: "Ready to see what I've been working on in design and networking?" },
  { title: "Nice to meet you!",      text: "I'm Ellaine, and I'm so happy you dropped by." },
  { title: "Hello, and welcome!",    text: "Every great project starts with curiosity. See what you find here!" },
  { title: "Welcome, visitor!",      text: "Take your time, click around, and make yourself at home." },
  { title: "Hi, I'm Ellaine!",       text: "Designing, networking, and learning something new every day." }
];
/* To avoid repeating the last message after a refresh, its number is kept in window.name
   (it is not localStorage/sessionStorage and it never blocks the popup from showing). */
const MSG_TAG = "welcomeMsg:";
function pickWelcomeMessage() {
  let last = -1;
  try { if (window.name.indexOf(MSG_TAG) === 0) last = parseInt(window.name.slice(MSG_TAG.length), 10); } catch (e) {}
  let i;
  do { i = Math.floor(Math.random() * welcomeMessages.length); }
  while (welcomeMessages.length > 1 && i === last);
  try { if (window.name === "" || window.name.indexOf(MSG_TAG) === 0) window.name = MSG_TAG + i; } catch (e) {}
  return welcomeMessages[i];
}
function showWelcomeMessage() {
  const m = pickWelcomeMessage();
  $("w-title").textContent = m.title;
  $("w-text").textContent = m.text;
}
let welcomeClosing = false;
function openWelcome() {
  if (typeof welcome.showModal !== "function") return;
  showWelcomeMessage();                 // random message on every load
  welcome.showModal();
  requestAnimationFrame(() => requestAnimationFrame(() => welcome.classList.add("show"))); // fade in
}
function closeWelcome() {
  if (!welcome.open || welcomeClosing) return;
  welcomeClosing = true;
  welcome.classList.remove("show");                                                        // fade out
  setTimeout(() => { welcome.close(); welcomeClosing = false; }, fadeMs);
}
$("w-go").addEventListener("click", closeWelcome);
$("w-close").addEventListener("click", closeWelcome);
welcome.addEventListener("click", e => { if (e.target === welcome) closeWelcome(); });      // click outside
welcome.addEventListener("cancel", e => { e.preventDefault(); closeWelcome(); });           // Esc key
setTimeout(openWelcome, still ? 0 : 500);   // always open on load
