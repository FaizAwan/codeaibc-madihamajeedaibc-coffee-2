/* Ember & Oak — app logic (menu, product modal, rewards, booking, theme) */
"use strict";

const $ = (sel) => document.querySelector(sel);
const money = (n) => "₹" + n.toFixed(0);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Toast */
let toastTimer = null;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

/* ---------- Menu: filters + grid ---------- */
let activeCat = "all";
let searchTerm = "";

function renderFilters() {
  const row = $("#filterRow");
  const cats = ["all", ...new Set(MENU.map((m) => m.cat))];
  row.innerHTML = "";
  cats.forEach((cat) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-chip" + (cat === activeCat ? " active" : "");
    b.textContent = cat === "all" ? "Everything" : cat;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", String(cat === activeCat));
    b.addEventListener("click", () => {
      activeCat = cat;
      renderFilters();
      renderMenu();
    });
    row.appendChild(b);
  });
}

function renderMenu() {
  const grid = $("#menuGrid");
  const status = $("#menuStatus");
  const term = searchTerm.trim().toLowerCase();
  const list = MENU.filter((m) => {
    const okCat = activeCat === "all" || m.cat === activeCat;
    const okTerm = !term || m.name.toLowerCase().includes(term) || m.desc.toLowerCase().includes(term);
    return okCat && okTerm;
  });
  grid.innerHTML = "";
  if (!list.length) {
    status.textContent = "Nothing matches that search — try another word.";
    return;
  }
  status.textContent = list.length + (list.length === 1 ? " item" : " items");
  list.forEach((item) => {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML =
      '<div class="menu-card-art" aria-hidden="true">' + esc(item.art) + "</div>" +
      '<div class="menu-card-body">' +
      '<h3>' + esc(item.name) + "</h3>" +
      '<p class="menu-desc">' + esc(item.desc) + "</p>" +
      '<div class="menu-card-foot">' +
      '<span class="tag">' + esc(item.cat) + "</span>" +
      '<span class="price">' + money(item.price) + "</span>" +
      "</div></div>";
    card.querySelector("h3").addEventListener("click", () => openProduct(item));
    card.querySelector(".menu-card-art").addEventListener("click", () => openProduct(item));
    grid.appendChild(card);
  });
}

/* ---------- Product modal (details only, no ordering) ---------- */
let pmQty = 1;

function openProduct(item) {
  pmQty = 1;
  $("#pmQty").textContent = "1";
  $("#pmArt").textContent = item.art;
  $("#pmName").textContent = item.name;
  $("#pmDesc").textContent = item.desc;
  $("#pmPrice").textContent = money(item.price);
  openModal($("#productModal"));
}

/* ---------- Rewards (info card) ---------- */
function renderRewards() {
  const row = $("#beanRow");
  const note = $("#rewardsNote");
  row.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const b = document.createElement("span");
    b.className = "bean";
    b.textContent = "🫘";
    row.appendChild(b);
  }
  note.textContent = "Collect 10 beans and your next flat white is on the house.";
}

/* ---------- Modal helpers ---------- */
function setErr(id, msg) {
  const el = $("#" + id + "Err");
  if (el) el.textContent = msg || "";
}
function clearErrors() {
  ["bkName", "bkDate", "bkTime"].forEach((id) => setErr(id, ""));
}
function openModal(el) {
  el.hidden = false;
  el.classList.add("open");
  $("#overlay").hidden = false;
  document.body.classList.add("locked");
}
function closeAll() {
  document.querySelectorAll(".modal.open").forEach((m) => { m.classList.remove("open"); m.hidden = true; });
  $("#overlay").hidden = true;
  $("#mainNav").classList.remove("open");
  $("#navToggle").setAttribute("aria-expanded", "false");
  document.body.classList.remove("locked");
}

/* ---------- Booking form ---------- */
function handleBooking(e) {
  e.preventDefault();
  clearErrors();
  const name = $("#bkName").value.trim();
  const date = $("#bkDate").value;
  const time = $("#bkTime").value;
  let ok = true;
  if (name.length < 2) { setErr("bkName", "Please enter your name."); ok = false; }
  if (!date) { setErr("bkDate", "Pick a date."); ok = false; }
  else {
    const d = new Date(date + "T00:00");
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (d < today) { setErr("bkDate", "Please pick today or a future date."); ok = false; }
  }
  if (!time) { setErr("bkTime", "Pick a time between 7:00 and 19:00."); ok = false; }
  if (!ok) return;
  toast("Table requested, " + name + " — see you on " + date + " at " + time + "!");
  e.target.reset();
}

/* ---------- Counters ---------- */
function animateCounters() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count) || 0;
    const dur = 900;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/* ---------- Wire up ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderFilters();
  renderMenu();
  renderRewards();
  animateCounters();

  $("#menuSearch").addEventListener("input", (e) => { searchTerm = e.target.value; renderMenu(); });

  $("#pmClose").addEventListener("click", closeAll);
  $("#overlay").addEventListener("click", closeAll);
  $("#pmMinus").addEventListener("click", () => { pmQty = Math.max(1, pmQty - 1); $("#pmQty").textContent = String(pmQty); });
  $("#pmPlus").addEventListener("click", () => { pmQty = Math.min(12, pmQty + 1); $("#pmQty").textContent = String(pmQty); });

  $("#navToggle").addEventListener("click", () => {
    const nav = $("#mainNav");
    const open = nav.classList.toggle("open");
    $("#navToggle").setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll("#mainNav a").forEach((a) => a.addEventListener("click", closeAll));

  $("#themeToggle").addEventListener("click", () => {
    const dark = document.documentElement.classList.toggle("dark");
    $("#themeToggle").textContent = dark ? "☀️" : "🌙";
    try { localStorage.setItem("eo-theme", dark ? "dark" : "light"); } catch (_) {}
  });
  try {
    if (localStorage.getItem("eo-theme") === "dark") {
      document.documentElement.classList.add("dark");
      $("#themeToggle").textContent = "☀️";
    }
  } catch (_) {}

  $("#bookingForm").addEventListener("submit", handleBooking);

  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });
});