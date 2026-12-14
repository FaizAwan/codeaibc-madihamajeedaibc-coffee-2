// Ember & Oak — app logic: filters, search, modal, booking, theme, reveals
(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const money = (n) => "Rs " + n.toLocaleString("en-PK");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- Toast ----
  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => (el.hidden = true), 300);
    }, 2600);
  }

  // ---- Theme ----
  const savedTheme = localStorage.getItem("eo-theme");
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  $("#themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("eo-theme", next);
  });

  // ---- Mobile nav ----
  const nav = $("#mainNav"), navToggle = $("#navToggle");
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { nav.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }
  });

  // ---- Filters + search ----
  let activeCat = "all", query = "";
  function renderFilters() {
    const row = $("#filterRow");
    row.innerHTML = "";
    CATEGORIES.forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = c.label;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(c.id === activeCat));
      b.addEventListener("click", () => { activeCat = c.id; renderFilters(); renderMenu(); });
      row.appendChild(b);
    });
  }

  function renderMenu() {
    const grid = $("#menuGrid"), status = $("#menuStatus");
    const q = query.trim().toLowerCase();
    const items = MENU.filter((m) =>
      (activeCat === "all" || m.cat === activeCat) &&
      (!q || m.name.toLowerCase().includes(q) || m.desc.toLowerCase().includes(q))
    );
    grid.innerHTML = "";
    if (!items.length) {
      status.textContent = q
        ? 'Nothing matches "' + q + '" — try "latte" or "croissant".'
        : "Nothing in this category yet.";
      return;
    }
    status.textContent = items.length + (items.length === 1 ? " item" : " items") + (q ? " matching “" + q + "”" : "");
    items.forEach((m) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "menu-card reveal";
      card.setAttribute("aria-label", m.name + ", " + money(m.price) + " — view details");
      card.innerHTML =
        '<div class="menu-card-art" style="background:linear-gradient(145deg,' + esc(m.hue) + ',' + esc(m.hue) + 'cc)">' + (ART[m.art] || ART.latte) + "</div>" +
        '<div class="menu-card-body"><h3>' + esc(m.name) + "</h3><p>" + esc(m.desc) + "</p></div>" +
        '<div class="menu-card-foot"><span class="tag">' + esc((CATEGORIES.find((c) => c.id === m.cat) || {}).label || "") + '</span><span class="price">' + money(m.price) + "</span></div>";
      card.addEventListener("click", () => openProduct(m));
      grid.appendChild(card);
      observeReveal(card);
    });
  }

  $("#menuSearch").addEventListener("input", (e) => { query = e.target.value; renderMenu(); });

  // ---- Product modal ----
  let pmQty = 1;
  function openProduct(m) {
    pmQty = 1;
    $("#pmQty").textContent = "1";
    $("#pmTag").textContent = (CATEGORIES.find((c) => c.id === m.cat) || {}).label || "";
    $("#pmName").textContent = m.name;
    $("#pmDesc").textContent = m.desc;
    $("#pmMeta").textContent = m.meta;
    $("#pmPrice").textContent = money(m.price);
    const art = $("#pmArt");
    art.style.background = "linear-gradient(145deg," + m.hue + "," + m.hue + "cc)";
    art.innerHTML = ART[m.art] || ART.latte;
    openModal($("#productModal"));
  }
  $("#pmMinus").addEventListener("click", () => { pmQty = Math.max(1, pmQty - 1); $("#pmQty").textContent = pmQty; });
  $("#pmPlus").addEventListener("click", () => { pmQty = Math.min(12, pmQty + 1); $("#pmQty").textContent = pmQty; });
  $("#pmClose").addEventListener("click", closeAll);

  function openModal(modal) {
    $("#overlay").hidden = false;
    modal.hidden = false;
    requestAnimationFrame(() => { $("#overlay").classList.add("open"); modal.classList.add("open"); });
    document.body.style.overflow = "hidden";
  }
  function closeAll() {
    $("#overlay").classList.remove("open");
    document.querySelectorAll(".modal.open").forEach((m) => m.classList.remove("open"));
    setTimeout(() => {
      document.querySelectorAll(".modal").forEach((m) => (m.hidden = true));
      $("#overlay").hidden = true;
    }, 250);
    document.body.style.overflow = "";
  }
  $("#overlay").addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  // ---- Booking form ----
  function setErr(id, msg) {
    const el = $("#err-" + id);
    if (el) el.textContent = msg || "";
    const input = $("#" + id);
    if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  function clearErrors() { ["bkName", "bkDate", "bkTime"].forEach((id) => setErr(id, "")); }

  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();
    const name = $("#bkName").value.trim();
    const date = $("#bkDate").value;
    const time = $("#bkTime").value;
    let ok = true;
    if (name.length < 2) { setErr("bkName", "Please tell us your name."); ok = false; }
    if (!date) { setErr("bkDate", "Pick a date."); ok = false; }
    else {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      if (new Date(date + "T00:00") < today) { setErr("bkDate", "That date has already passed."); ok = false; }
    }
    if (!time) { setErr("bkTime", "Pick a time."); ok = false; }
    else if (time < "06:30" || time > "22:00") { setErr("bkTime", "We're open 6:30 am – 10 pm."); ok = false; }
    if (!ok) return;
    const guests = $("#bkGuests").value;
    const nice = new Date(date + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    toast("Table for " + guests + " reserved, " + name.split(" ")[0] + " — " + nice + " at " + time + ". See you there!");
    e.target.reset();
  });

  // ---- Loyalty beans (static full-card display) ----
  function renderRewards() {
    const row = $("#beanRow");
    row.innerHTML = "";
    const beanSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(30 12 12)"/><path d="M9 6c3 3 3 9 0 12" transform="rotate(30 12 12)"/></svg>';
    for (let i = 0; i < 9; i++) {
      const b = document.createElement("span");
      b.className = "bean full";
      b.innerHTML = beanSvg;
      row.appendChild(b);
    }
    $("#rewardsNote").textContent = "A full card: nine beans, one free pour. We stamp yours in-store.";
  }

  // ---- Counters ----
  function animateCounters() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = +el.dataset.count;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = target.toLocaleString(); return; }
      const start = performance.now(), dur = 1400;
      function step(now) {
        const p = Math.min(1, (now - start) / dur);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // ---- Scroll reveals ----
  const io = ("IntersectionObserver" in window)
    ? new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
      }, { threshold: 0.12 })
    : null;
  function observeReveal(el) {
    if (io) io.observe(el); else el.classList.add("in");
  }
  document.querySelectorAll(".section-head, .story-copy, .rewards-copy, .rewards-visual, .visit-info, .book-form").forEach((el) => {
    el.classList.add("reveal");
    observeReveal(el);
  });

  // ---- Header shadow ----
  window.addEventListener("scroll", () => {
    $("#siteHead").classList.toggle("scrolled", window.scrollY > 8);
  }, { passive: true });

  // ---- Init ----
  $("#year").textContent = new Date().getFullYear();
  renderFilters();
  renderMenu();
  renderRewards();
  animateCounters();
})();