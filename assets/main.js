// PhishTriage website. © 2026 Shreesh Kallihal. All rights reserved.
"use strict";

// When PhishTriage is live, paste its Chrome Web Store link between the quotes.
// Every "Add to Chrome" button on the site then points there.
const STORE_URL = "https://chromewebstore.google.com/detail/phishtriage-phishing-emai/gfbklmjfepdngamcgldplokmighlcfim";

const LINKEDIN = "https://www.linkedin.com/in/shreeshk/";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
if (reduced) root.classList.add("reduced");

// ------------------------------------------------------------ small setup
$$("[data-d]").forEach((el) => el.style.setProperty("--d", `${el.dataset.d}s`));
$$("[data-year]").forEach((el) => { el.textContent = String(new Date().getFullYear()); });

(function storeLinks() {
  $$("[data-store]").forEach((a) => {
    if (!STORE_URL) return;
    a.href = STORE_URL;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
  });
  const main = $("[data-store-main]");
  if (!main) return;
  if (STORE_URL) {
    const s = $("[data-status] span");
    if (s) s.textContent = "Live on the Chrome Web Store.";
  } else {
    main.removeAttribute("href");
    main.setAttribute("aria-disabled", "true");
    const label = $("[data-store-label]", main);
    if (label) label.textContent = "Coming to the Chrome Web Store";
  }
})();

// ------------------------------------------------------------ word splitting
function splitWords(el, wrap) {
  let i = 0;
  const walk = (node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
          frag.appendChild(wrap(p, i++, node));
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1) {
        walk(child);
      }
    });
  };
  walk(el);
  return i;
}

$$("[data-split]").forEach((el) => {
  el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
  splitWords(el, (word, i) => {
    const w = document.createElement("span");
    w.className = "w";
    w.setAttribute("aria-hidden", "true");
    const wi = document.createElement("span");
    wi.className = "wi";
    wi.textContent = word;
    wi.style.setProperty("--i", i);
    w.appendChild(wi);
    return w;
  });
});

// ------------------------------------------------------------ reveal on enter
const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    io.unobserve(e.target);
  });
}, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }) : null;
$$("[data-reveal], [data-split]").forEach((el) => (io && !reduced ? io.observe(el) : el.classList.add("in")));

// ------------------------------------------------------------ intro
(function intro() {
  if (!root.classList.contains("first")) return;
  const loader = $(".loader");
  const text = $("[data-loader-text]");
  const say = (plain, bold) => {
    if (!text) return;
    text.textContent = plain;
    if (bold) { const b = document.createElement("b"); b.textContent = bold; text.appendChild(b); }
  };
  setTimeout(() => say("Checking this page."), 350);
  setTimeout(() => say("Checking this page.."), 650);
  setTimeout(() => say("Verdict: ", "Low risk. Come in."), 1050);
  setTimeout(() => root.classList.add("loaded"), 1650);
  setTimeout(() => loader && loader.remove(), 2900);
})();

// ------------------------------------------------------------ header and menu
const head = $("[data-head]");
const toned = $$("[data-tone]");
let lastY = window.scrollY;

function updateHead() {
  if (!head) return;
  const y = window.scrollY;
  const probe = 36;
  let tone = "dark";
  for (const s of toned) {
    const r = s.getBoundingClientRect();
    if (r.top <= probe && r.bottom > probe) { tone = s.dataset.tone; break; }
  }
  head.classList.toggle("tone-light", tone === "light");
  const dy = y - lastY;
  if (Math.abs(dy) > 10 || y < 240) {
    if (!document.body.classList.contains("menu-open")) head.classList.toggle("away", dy > 0 && y > 240);
    lastY = y;
  }
}

const menuBtn = $("[data-menu-btn]");
const menu = $("[data-menu]");
$$("[data-menu] nav a").forEach((a, i) => a.style.setProperty("--i", i));
function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
  if (open) setTimeout(() => { const f = $("nav a", menu); if (f) f.focus(); }, 350);
  else menuBtn.focus({ preventScroll: true });
}
if (menuBtn && menu) {
  menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("[data-close]", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) setMenu(false);
  });
}

// ------------------------------------------------------------ hero lens
(function lens() {
  const sp = $("[data-lens]");
  if (!sp) return;
  let w = 0, h = 0, x = 0, y = 0, r = 0, tx = 0, ty = 0;
  let pointer = false, visible = true, raf = 0;
  const t0 = performance.now();
  const size = () => { w = sp.offsetWidth; h = sp.offsetHeight; };
  const radius = () => clamp(w * 0.235, 70, 138);
  size();
  x = tx = w * 0.42; y = ty = h * 0.14;
  window.addEventListener("resize", size);

  const move = (e) => {
    const b = sp.getBoundingClientRect();
    tx = clamp(e.clientX - b.left, 0, w);
    ty = clamp(e.clientY - b.top, 0, h);
    pointer = true;
    sp.classList.add("touched");
  };
  sp.addEventListener("pointermove", move);
  sp.addEventListener("pointerdown", move);
  sp.addEventListener("pointerleave", () => { pointer = false; });

  const frame = (now) => {
    if (!pointer && !reduced) {
      const t = (now - t0) / 1000;
      tx = w * (0.5 + 0.3 * Math.sin(t * 0.5));
      ty = h * (0.48 + 0.34 * Math.sin(t * 0.83 + 1.2));
    }
    const k = reduced ? 1 : 0.11;
    x += (tx - x) * k;
    y += (ty - y) * k;
    r += (radius() - r) * (reduced ? 1 : 0.06);
    sp.style.setProperty("--lx", `${x.toFixed(1)}px`);
    sp.style.setProperty("--ly", `${y.toFixed(1)}px`);
    sp.style.setProperty("--lr", `${r.toFixed(1)}px`);
    raf = visible ? requestAnimationFrame(frame) : 0;
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    }).observe(sp);
  }
  raf = requestAnimationFrame(frame);
})();

// ------------------------------------------------------------ statement fill
const fill = $("[data-fill]");
let fillWords = [];
if (fill) {
  fill.setAttribute("aria-label", fill.textContent.replace(/\s+/g, " ").trim());
  splitWords(fill, (word, i, parent) => {
    const s = document.createElement("span");
    s.className = parent.classList && parent.classList.contains("red") ? "fw red" : "fw";
    s.setAttribute("aria-hidden", "true");
    s.textContent = word;
    return s;
  });
  fillWords = $$(".fw", fill);
}
function updateFill(vh) {
  if (!fill || reduced) return;
  const r = fill.getBoundingClientRect();
  const p = clamp((vh * 0.82 - r.top) / (r.height + vh * 0.3));
  const lit = Math.round(p * fillWords.length);
  fillWords.forEach((wd, i) => wd.classList.toggle("lit", i < lit));
}

// ------------------------------------------------------------ facts (sticky)
const facts = $("[data-facts]");
const factsLens = $("[data-facts-lens]");
const factNums = facts ? $$(".facts-num span", facts) : [];
const factItems = facts ? $$("[data-facts-list] li", facts) : [];
const factBars = facts ? $$(".facts-progress i", facts) : [];
let factIdx = 0;
function showFact(i) {
  if (i === factIdx) return;
  factIdx = i;
  factNums.forEach((n, j) => { n.classList.toggle("on", j === i); n.classList.toggle("gone", j < i); });
  factItems.forEach((li, j) => li.classList.toggle("on", j === i));
}
// Scroll sets a target; the lens eases towards it every frame, so a wheel
// notch or a quick swipe never makes it jump.
let fTarget = 0, fCur = 0, fRaf = 0;
function applyFacts(p) {
  const m = reduced ? 0 : 0.5 - 0.5 * Math.cos(p * Math.PI * 2);
  if (factsLens) factsLens.style.setProperty("--m", m.toFixed(4));
  factBars.forEach((b, j) => b.style.setProperty("--p", clamp(p * 4 - j).toFixed(4)));
  showFact(Math.min(3, Math.floor(p * 4)));
}
function factsFrame() {
  fCur += (fTarget - fCur) * 0.12;
  if (Math.abs(fTarget - fCur) < 0.0004) fCur = fTarget;
  applyFacts(fCur);
  fRaf = fCur === fTarget ? 0 : requestAnimationFrame(factsFrame);
}
function updateFacts(vh) {
  if (!facts) return;
  const r = facts.getBoundingClientRect();
  fTarget = clamp(-r.top / Math.max(1, r.height - vh));
  const near = r.top < vh * 1.5 && r.bottom > -vh * 0.5;
  if (reduced || !near) { fCur = fTarget; applyFacts(fCur); return; }
  if (!fRaf) fRaf = requestAnimationFrame(factsFrame);
}

// ------------------------------------------------------------ one scroll loop
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const vh = window.innerHeight;
    updateHead();
    updateFill(vh);
    updateFacts(vh);
    updateProgress();
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
onScroll();

// ------------------------------------------------------------ spot the phish
(function game() {
  const g = $("[data-game]");
  if (!g) return;
  const FLAGS = {
    sender: ["A lookalike sender", "swiftp0st has a zero where the o should be."],
    pay: ["A payment request", "Real couriers don’t ask you to pay a fee through an email link."],
    rush: ["A deadline to rush you", "Twelve hours is there so you don’t stop and think."],
    link: ["A link that goes elsewhere", "The button leads to swiftpost.ie.parcel-fees.xyz. The real owner is parcel-fees.xyz."],
    file: ["A risky attachment", "An .html file can open a fake login page right on your computer."],
  };
  const EXTRA = [
    ["The reply goes elsewhere", "Reply-To is billing@quickpay-help.top. You couldn’t see that one."],
    ["The server wasn’t allowed", "SPF failed for swiftpost.ie. Invisible in Gmail, obvious to PhishTriage."],
  ];
  const spots = $$(".spot", g);
  const found = new Set();
  const count = $("[data-found]", g);
  const clues = $("[data-clues]", g);
  const checkBtn = $("[data-check]", g);
  const resetBtn = $("[data-reset]", g);
  const resultText = $("[data-result-text]", g);
  const stampNum = $("[data-stamp-num]", g);
  let done = false;

  const clue = (key, cls) => {
    const [t, n] = Array.isArray(key) ? key : FLAGS[key];
    const li = document.createElement("li");
    if (cls) li.className = cls;
    const b = document.createElement("span");
    b.textContent = t;
    const em = document.createElement("em");
    em.textContent = n;
    b.appendChild(em);
    li.appendChild(b);
    clues.appendChild(li);
  };

  const press = (s) => {
    if (done) return;
    const k = s.dataset.flag;
    if (found.has(k)) return;
    found.add(k);
    s.classList.add("found");
    s.setAttribute("aria-pressed", "true");
    clue(k);
    count.textContent = String(found.size);
    if (found.size === 5) checkBtn.textContent = "All five? Check it anyway";
  };
  spots.forEach((s) => {
    s.addEventListener("click", () => press(s));
    s.addEventListener("keydown", (e) => {
      if (s.tagName === "BUTTON") return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(s); }
    });
  });

  checkBtn.addEventListener("click", () => {
    if (done) return;
    done = true;
    checkBtn.disabled = true;
    g.classList.add("scanning");
    setTimeout(() => {
      g.classList.remove("scanning");
      g.classList.add("done");
      spots.forEach((s) => { if (!found.has(s.dataset.flag)) { s.classList.add("missed"); clue(s.dataset.flag, "missed"); } });
      EXTRA.forEach((e) => clue(e, "extra"));
      const n = found.size;
      resultText.textContent =
        n === 5 ? "All five. Sharp eyes. PhishTriage also found two more in the headers, where nobody looks."
        : n >= 3 ? `You spotted ${n} of 5. Good, but PhishTriage caught all five, plus two hiding in the headers.`
        : n > 0 ? `You spotted ${n} of 5. That’s normal on a busy day. PhishTriage caught all five, plus two you couldn’t see.`
        : "None spotted, and that's exactly why it exists. PhishTriage caught all five, plus two hiding in the headers.";
      let v = 0;
      const target = 183;
      const step = () => {
        v = Math.min(target, v + Math.ceil((target - v) / 6));
        stampNum.textContent = String(v);
        if (v < target) requestAnimationFrame(step);
      };
      if (reduced) stampNum.textContent = String(target); else requestAnimationFrame(step);
      checkBtn.hidden = true;
      resetBtn.hidden = false;
    }, reduced ? 0 : 1300);
  });

  resetBtn.addEventListener("click", () => {
    done = false;
    found.clear();
    g.classList.remove("done", "scanning");
    spots.forEach((s) => { s.classList.remove("found", "missed"); s.removeAttribute("aria-pressed"); });
    clues.replaceChildren();
    count.textContent = "0";
    checkBtn.disabled = false;
    checkBtn.hidden = false;
    checkBtn.textContent = "Check it with PhishTriage";
    resetBtn.hidden = true;
    spots[0].focus();
  });
})();

// ------------------------------------------------------------ tabs
(function tabs() {
  const list = $("[data-tabs]");
  if (!list) return;
  const tabs = $$("[role=tab]", list);
  const show = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute("aria-controls"));
      if (!p) return;
      p.hidden = !on;
      if (on) {
        $$(".rule", p).forEach((r, i) => r.style.setProperty("--i", i));
        p.classList.remove("enter");
        void p.offsetWidth;
        p.classList.add("enter");
      }
    });
    if (focus) tab.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      const k = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: tabs.length - 1 - i }[e.key];
      if (k === undefined) return;
      e.preventDefault();
      show(tabs[(i + k + tabs.length) % tabs.length], true);
    });
  });
})();

// ------------------------------------------------------------ plan cards
// Checkout links are fixed in the HTML and only ever point at Polar's own
// checkout. This guard refuses anything else, so a tampered link can't send
// someone to a lookalike payment page.
const CHECKOUT_HOSTS = new Set(["buy.polar.sh", "polar.sh"]);
function safeCheckout(href) {
  try { const u = new URL(href); return u.protocol === "https:" && CHECKOUT_HOSTS.has(u.hostname); } catch (e) { return false; }
}
(function plans() {
  const cards = $$("[data-tilt]");
  if (!cards.length) return;
  $$("[data-checkout]").forEach((a) => {
    if (!safeCheckout(a.href)) { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    a.addEventListener("click", (e) => { if (!safeCheckout(a.href)) e.preventDefault(); });
  });
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  cards.forEach((card) => {
    const cta = $(".plan-cta", card);
    // The whole card picks the plan, unless you are selecting text or pressing a link.
    card.addEventListener("click", (e) => {
      if (!cta || e.target.closest("a, button")) return;
      const sel = window.getSelection && String(window.getSelection());
      if (sel) return;
      cta.click();
    });
    if (!fine || reduced) return;
    let raf = 0, px = 0, py = 0;
    const paint = () => {
      raf = 0;
      const b = card.getBoundingClientRect();
      const x = clamp((px - b.left) / b.width), y = clamp((py - b.top) / b.height);
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      card.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
      card.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
    };
    card.addEventListener("pointerenter", () => { card.classList.add("tilting"); });
    card.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(paint); });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilting");
      if (raf) cancelAnimationFrame(raf), raf = 0;
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
})();

// ------------------------------------------------------------ reading progress
const bar = document.createElement("div");
bar.className = "progress";
bar.setAttribute("aria-hidden", "true");
document.body.appendChild(bar);
function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  bar.style.setProperty("--p", max > 0 ? clamp(window.scrollY / max).toFixed(4) : "0");
}

// ------------------------------------------------------------ legal pages: where am I
(function spy() {
  const links = $$(".legal aside a[href^='#']");
  if (!links.length || !("IntersectionObserver" in window)) return;
  const byId = new Map(links.map((a) => [decodeURIComponent(a.getAttribute("href").slice(1)), a]));
  const seen = new Map();
  const ob = new IntersectionObserver((entries) => {
    entries.forEach((e) => seen.set(e.target.id, e.isIntersecting));
    const first = [...byId.keys()].find((id) => seen.get(id));
    if (!first) return;
    links.forEach((a) => a.classList.toggle("here", a === byId.get(first)));
  }, { rootMargin: "-100px 0px -55% 0px" });
  byId.forEach((a, id) => { const h = document.getElementById(id); if (h) ob.observe(h); });
})();

// ------------------------------------------------------------ toast
const toastEl = $("[data-toast]");
let toastTimer = 0;
function toast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 4200);
}

// ------------------------------------------------------------ a small secret
(function school() {
  let typed = "";
  const FISH = '<svg viewBox="0 0 64 30" aria-hidden="true"><path d="M2 15c10-12 30-14 44-4l12-9-4 13 4 13-12-9C32 29 12 27 2 15z" fill="currentColor"/><circle cx="14" cy="13" r="2.2" fill="#0b1a33"/></svg>';
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
    if (/^(input|textarea|select)$/i.test(e.target.tagName)) return;
    typed = (typed + e.key.toLowerCase()).slice(-5);
    if (typed !== "phish") return;
    typed = "";
    toast("You found the school. Now go and find the phish in your inbox.");
    if (reduced) return;
    const box = document.createElement("div");
    box.className = "school";
    for (let i = 0; i < 11; i++) {
      const f = document.createElement("div");
      f.className = "fish";
      f.innerHTML = FISH;
      f.style.top = `${8 + Math.random() * 80}vh`;
      f.style.setProperty("--t", `${4 + Math.random() * 3.5}s`);
      f.style.setProperty("--dy", `${(Math.random() * 2 - 1) * 12}vh`);
      f.style.animationDelay = `${Math.random() * 1.4}s`;
      f.style.width = `${38 + Math.random() * 52}px`;
      box.appendChild(f);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 9500);
  });
})();

// ------------------------------------------------------------ for the curious
try {
  console.log(
    "%cPhishTriage%c\nReading the source? You’d make a good analyst.\nType the word phish anywhere on this page.\nSay hello: " + LINKEDIN,
    "font: 600 22px Georgia, serif; color: #ff5143;",
    "font: 13px system-ui; color: inherit;"
  );
} catch (e) { /* no console */ }
