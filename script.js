(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- language ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  let lang = store.get("lang") || ((navigator.language || "nl").toLowerCase().startsWith("nl") ? "nl" : "en");
  const setLang = (l) => {
    lang = l; root.lang = l; store.set("lang", l);
    document.title = l === "nl" ? "Bowen Liang | Elektronica-ICT portfolio" : "Bowen Liang | Electronics-ICT portfolio";
    restartTyping();
  };
  document.getElementById("lang").addEventListener("click", () => setLang(lang === "nl" ? "en" : "nl"));

  /* ---------- typewriter ---------- */
  const typeEl = document.getElementById("type");
  let typeTimer;
  function restartTyping() {
    clearTimeout(typeTimer);
    const words = (typeEl.dataset[lang] || "").split("|");
    if (reduce) { typeEl.textContent = words[0]; return; }
    let w = 0, i = 0, del = false;
    typeEl.textContent = "";
    const tick = () => {
      const word = words[w];
      i += del ? -1 : 1;
      typeEl.textContent = word.slice(0, i);
      let wait = del ? 38 : 75;
      if (!del && i === word.length) { del = true; wait = 1900; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; wait = 350; }
      typeTimer = setTimeout(tick, wait);
    };
    typeTimer = setTimeout(tick, 900);
  }
  setLang(lang);

  /* ---------- header, progress, active nav, timeline ---------- */
  const top = document.querySelector(".top");
  const bar = document.querySelector(".progress");
  const tl = document.getElementById("timeline");
  const tlItems = [...document.querySelectorAll(".tl-item")];
  const navLinks = [...document.querySelectorAll(".nav a")];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute("href")));
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    top.classList.toggle("is-solid", y > 30);
    bar.style.setProperty("--p", h > 0 ? (y / h).toFixed(4) : 0);
    // timeline current
    const r = tl.getBoundingClientRect();
    const mid = innerHeight * 0.62;
    const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    tl.style.setProperty("--tl", p.toFixed(4));
    tlItems.forEach(li => li.classList.toggle("is-lit", li.getBoundingClientRect().top + 14 < mid));
    // active nav
    let cur = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle("is-here", i === cur));
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- mobile menu ---------- */
  const menu = document.getElementById("menu"), nav = document.getElementById("nav");
  menu.addEventListener("click", () => {
    const open = menu.getAttribute("aria-expanded") !== "true";
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  });
  nav.addEventListener("click", e => {
    if (e.target.closest("a")) { menu.setAttribute("aria-expanded", "false"); nav.classList.remove("is-open"); }
  });

  /* ---------- reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el, i) => {
    if (el.parentElement && (el.parentElement.classList.contains("skills") || el.parentElement.classList.contains("minis") || el.parentElement.classList.contains("certs"))) {
      el.style.transitionDelay = (([...el.parentElement.children].indexOf(el) % 3) * 90) + "ms";
    }
    io.observe(el);
  });

  /* ---------- skill icons fallback ---------- */
  document.querySelectorAll("img.b-ico").forEach(img => {
    const swap = () => {
      const s = document.createElement("span");
      s.className = "b-mono"; s.textContent = img.dataset.mono || "?";
      s.style.setProperty("--c", img.dataset.color || "#1F3D2C");
      img.replaceWith(s);
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener("error", swap, { once: true });
  });

  /* ---------- slideshows ---------- */
  document.querySelectorAll("[data-slideshow]").forEach(ss => {
    const slides = [...ss.querySelectorAll(".slide")];
    const dots = [...ss.querySelectorAll(".dot")];
    if (slides.length < 2) return;
    let n = 0, timer = null, visible = false;
    const show = k => {
      n = (k + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("is-active", i === n));
      dots.forEach((d, i) => d.classList.toggle("is-active", i === n));
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => { stop(); if (!reduce && visible) timer = setInterval(() => show(n + 1), 5000); };
    ss.querySelector(".ss-prev").addEventListener("click", () => { show(n - 1); start(); });
    ss.querySelector(".ss-next").addEventListener("click", () => { show(n + 1); start(); });
    dots.forEach((d, i) => d.addEventListener("click", () => { show(i); start(); }));
    ss.addEventListener("mouseenter", stop);
    ss.addEventListener("mouseleave", start);
    let x0 = null;
    ss.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive: true });
    ss.addEventListener("touchend", e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { show(n + (dx < 0 ? 1 : -1)); start(); }
      x0 = null;
    });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); }, { threshold: 0.4 }).observe(ss);
  });

  /* ---------- lightbox ---------- */
  const lb = document.getElementById("lightbox");
  if (lb && lb.showModal) {
    const lbImg = lb.querySelector("img"), lbCap = lb.querySelector(".lb-cap");
    document.querySelectorAll(".slide img").forEach(img => {
      img.addEventListener("click", () => {
        lbImg.src = img.src; lbImg.alt = img.alt;
        const cap = img.closest(".slide").querySelector(`figcaption [lang="${lang}"]`);
        lbCap.textContent = cap ? cap.textContent : "";
        lb.showModal();
      });
    });
    lb.querySelector(".lb-close").addEventListener("click", () => lb.close());
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
  }

  /* ---------- copy email ---------- */
  const copy = document.getElementById("copy");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.mail);
      copy.querySelector(".copy-label").hidden = true;
      copy.querySelector(".copy-done").hidden = false;
      setTimeout(() => { copy.querySelector(".copy-label").hidden = false; copy.querySelector(".copy-done").hidden = true; }, 2000);
    } catch (e) { window.location.href = "mailto:" + copy.dataset.mail; }
  });

  /* ---------- GitHub repos ---------- */
  const LANG_COLORS = { C: "#555555", "C++": "#f34b7d", Python: "#3572A5", JavaScript: "#f1e05a", HTML: "#e34c26", "C#": "#178600", VHDL: "#adb2cb", Verilog: "#b2b7f8", Tcl: "#e4cc98", Shell: "#89e051", CSS: "#563d7c", "Jupyter Notebook": "#DA5B0B", Assembly: "#6E4C13" };
  const box = document.getElementById("repos");
  const fallback = () => {
    box.innerHTML = lang === "nl"
      ? '<p class="repos-wait">GitHub antwoordt nu niet. Bekijk mijn repositories rechtstreeks via de knop hieronder.</p>'
      : '<p class="repos-wait">GitHub is not responding right now. See my repositories directly with the button below.</p>';
  };
  const ctrl = "AbortController" in window ? new AbortController() : null;
  const to = setTimeout(() => ctrl && ctrl.abort(), 7000);
  fetch("https://api.github.com/users/BowenS123/repos?sort=pushed&per_page=30", ctrl ? { signal: ctrl.signal } : {})
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(list => {
      clearTimeout(to);
      const repos = list.filter(r => !r.fork && r.name.toLowerCase() !== "bowens123.github.io" && r.name !== "BowenS123").slice(0, 6);
      if (!repos.length) return fallback();
      const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
      box.innerHTML = repos.map((r, i) => {
        const d = new Date(r.pushed_at).toLocaleDateString(lang === "nl" ? "nl-BE" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
        const lg = r.language ? `<span><span class="lang-dot" style="background:${LANG_COLORS[r.language] || "#8C978E"}"></span>${esc(r.language)}</span>` : "";
        return `<a class="repo" style="--i:${i}" href="${esc(r.html_url)}" target="_blank" rel="noopener"><strong>${esc(r.name)}</strong><p>${esc(r.description) || "&nbsp;"}</p><span class="repo-meta">${lg}<span>${d}</span></span></a>`;
      }).join("");
    })
    .catch(() => { clearTimeout(to); fallback(); });
})();
