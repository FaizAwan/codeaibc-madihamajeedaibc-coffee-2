// Ember & Oak — app logic (menu, filters, modal, booking, theme, counters)
"use strict";

const $ = (sel, root = document) => root.querySelector(sel);
const money = (n) => "£" + n.toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- toast ----------
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
}

// ---------- filters + search ----------
let activeCat = "all";
let query = "";

function renderFilters() {
  const row = $("#filterRow");
  row.innerHTML = "";
  CATEGORIES.forEach((c) => {
    const btn = document.createElement("button");
    btn.className = "chip" + (c.id === activeCat ? " active" : "");
    btn.type = "button";
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(c.id === activeCat));
    btn.textContent = c.label;
    btn.addEventListener("click", () => {
      activeCat = c.id;
      renderFilters();
      renderMenu();
    });
    row.appendChild(btn);
  });
}

function renderMenu() {
  const grid = $("#menuGrid");
  const status = $("#menuStatus");
  const q = query.trim().toLowerCase();
  const items = MENU.filter((m) =>
    (activeCat === "all" || m.cat === activeCat) &&
    (!q || (m.name + " " + m.desc + " " + m.tag).toLowerCase().includes(q))
  );

  grid.innerHTML = "";
  if (!items.length) {
    status.textContent = "Nothing matches that — try another word or category.";
    return;
  }
  status.textContent = "";

  items.forEach((item, i) => {
    const card = document.createElement("article");
    card.className = "menu-card reveal";
    card.style.transitionDelay = Math.min(i * 60, 300) + "ms";
    card.innerHTML = `
      <button type="button" class="menu-card-btn" data-id="${item.id}"
              aria-label="View details for ${esc(item.name)}">
        <figure class="menu-card-art">
          <img src="${esc(item.img)}" alt="${esc(item.alt)}" width="800" height="600" loading="lazy">
        </figure>
        <div class="menu-card-body">
          <span class="tag">${esc(item.tag)}</span>
          <h3>${esc(item.name)}</h3>
          <p>${esc(item.desc)}</p>
        </div>
        <div class="menu-card-foot">
          <span class="price">${money(item.price)}</span>
          <span class="view-link">Details →</span>
        </div>
      </button>`;
    card.querySelector(".menu-card-btn").addEventListener("click", () => openProduct(item));
    grid.appendChild(card);
  });
  observeReveal();
}

// ---------- product modal ----------
let pmQty = 1;
let pmItem = null;

function openProduct(item) {
  pmItem = item;
  pmQty = 1;
  $("#pmTag").textContent = item.tag;
  $("#pmName").textContent = item.name;
  $("#pmDesc").textContent = item.desc;
  $("#pmMeta").textContent = item.meta;
  $("#pmQty").textContent = "1";
  $("#pmPrice").textContent = money(item.price);
  const art = $("#pmArt");
  art.innerHTML = `<img src="${esc(item.img)}" alt="${esc(item.alt)}" width="800" height="600">`;
  openModal($("#productModal"));
}

function updatePmPrice() {
  $("#pmQty").textContent = pmQty;
  if (pmItem) $("#pmPrice").textContent = money(pmItem.price * pmQty);
}

function openModal(modal) {
  closeAll();
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add("open"));
  $("#overlay").hidden = false;
  document.body.style.overflow = "hidden";
  const close = $("#pmClose");
  if (close) close.focus();
}

function closeAll() {
  document.querySelectorAll(".modal.open").forEach((m) => { m.classList.remove("open"); m.hidden = true; });
  $("#overlay").hidden = true;
  document.body.style.overflow = "";
}

// ---------- form errors ----------
function setErr(id, msg) {
  const p = document.querySelector(`.err[data-for="${id}"]`);
  if (p) p.textContent = msg;
  const input = document.getElementById(id);
  if (input) input.setAttribute("aria-invalid", msg ? "true" : "false");
}

function clearErrors() {
  ["bkName", "bkDate", "bkTime"].forEach((id) => setErr(id, ""));
}

// ---------- rewards (info only) ----------
function renderRewards() {
  const row = $("#beanRow");
  row.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const bean = document.createElement("span");
    bean.className = "bean" + (i < 9 ? " full" : "");
    bean.textContent = "●";
    row.appendChild(bean);
  }
  $("#rewardsNote").textContent = "9 stamps to go until your free cup — stamps never expire.";
}

// ---------- counters ----------
function animateCounters() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const t0 = performance.now();
    const dur = 1400;
    const step = (now) => {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// ---------- reveal on scroll ----------
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

function observeReveal() {
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => revealObserver.observe(el));
}

// ---------- init ----------
document.addEventListener("DOMContentLoaded", () => {
  $("#year").textContent = new Date().getFullYear();
  renderFilters();
  renderMenu();
  renderRewards();
  observeReveal();

  // hero counters once hero is visible
  const heroStats = $(".hero-stats");
  if (heroStats) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { animateCounters(); io.disconnect(); }
    }, { threshold: 0.4 });
    io.observe(heroStats);
  }

  // search
  $("#menuSearch").addEventListener("input", (e) => {
    query = e.target.value;
    renderMenu();
  });

  // modal controls
  $("#pmMinus").addEventListener("click", () => { if (pmQty > 1) { pmQty--; updatePmPrice(); } });
  $("#pmPlus").addEventListener("click", () => { if (pmQty < 9) { pmQty++; updatePmPrice(); } });
  $("#pmClose").addEventListener("click", closeAll);
  $("#overlay").addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  // sticky header
  const head = $("#siteHead");
  const onScroll = () => head.classList.toggle("scrolled", window.scrollY > 24);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // mobile nav
  const navToggle = $("#navToggle");
  const nav = $("#mainNav");
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll(".nav-links a").forEach((a) =>
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }));

  // theme toggle
  const root = document.documentElement;
  const saved = localStorage.getItem("eo-theme");
  if (saved) root.dataset.theme = saved;
  $("#themeToggle").addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("eo-theme", next); } catch (_) { /* storage unavailable */ }
  });

  // booking form
  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();
    const name = $("#bkName").value.trim();
    const date = $("#bkDate").value;
    const time = $("#bkTime").value;
    let ok = true;
    if (name.length < 2) { setErr("bkName", "Please tell us your name."); ok = false; }
    if (!date) { setErr("bkDate", "Pick a date."); ok = false; }
    if (!time) { setErr("bkTime", "Pick a time."); ok = false; }
    if (!ok) return;
    toast(`Table for ${$("#bkGuests").value} reserved on ${date} at ${time} — see you soon, ${name}!`);
    e.target.reset();
  });
});