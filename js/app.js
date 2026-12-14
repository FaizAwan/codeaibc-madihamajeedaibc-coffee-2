/* Ember & Oak — app logic (menu, product modal, cart drawer, rewards, booking) */
"use strict";

const $ = (sel) => document.querySelector(sel);
const money = (n) => "$" + n.toFixed(2);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- toast ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- menu filters + grid ---------- */
let activeFilter = "All";
let searchTerm = "";

function renderFilters() {
  const row = $("#filterRow");
  const cats = ["All", ...new Set(MENU.map((m) => m.category))];
  row.innerHTML = "";
  cats.forEach((cat) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (cat === activeFilter ? " active" : "");
    b.textContent = cat;
    b.addEventListener("click", () => {
      activeFilter = cat;
      renderFilters();
      renderMenu();
    });
    row.appendChild(b);
  });
}

function renderMenu() {
  const grid = $("#menuGrid");
  const status = $("#menuStatus");
  const list = MENU.filter((m) => {
    const okCat = activeFilter === "All" || m.category === activeFilter;
    const okSearch = m.name.toLowerCase().includes(searchTerm) || m.desc.toLowerCase().includes(searchTerm);
    return okCat && okSearch;
  });
  grid.innerHTML = "";
  if (!list.length) {
    status.textContent = "Nothing matches that search — try another word.";
    return;
  }
  status.textContent = list.length + " item" + (list.length > 1 ? "s" : "");
  list.forEach((item) => {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML =
      '<div class="menu-card-art" aria-hidden="true"></div>' +
      '<div class="menu-card-body">' +
        "<h3>" + esc(item.name) + "</h3>" +
        '<p class="tag">' + esc(item.category) + (item.vegan ? " · vegan" : "") + "</p>" +
        '<p class="menu-desc">' + esc(item.desc) + "</p>" +
      "</div>" +
      '<div class="menu-card-foot">' +
        '<span class="price">' + money(item.price) + "</span>" +
        '<button class="btn btn-small" type="button">View</button>' +
      "</div>";
    card.querySelector(".menu-card-art").style.background = item.swatch;
    card.querySelector("button").addEventListener("click", () => openProduct(item));
    grid.appendChild(card);
  });
}

/* ---------- product modal ---------- */
let pmItem = null;
let pmQty = 1;

function openProduct(item) {
  pmItem = item;
  pmQty = 1;
  $("#pmArt").style.background = item.swatch;
  $("#pmName").textContent = item.name;
  $("#pmDesc").textContent = item.desc;
  $("#pmPrice").textContent = money(item.price);
  $("#pmQty").textContent = "1";
  openModal($("#productModal"));
}

/* ---------- cart drawer ---------- */
function renderCart() {
  const items = Cart.items();
  const box = $("#cartItems");
  box.innerHTML = "";
  if (!items.length) {
    box.innerHTML = '<p class="cart-empty">Your tray is empty — the espresso is waiting.</p>';
  } else {
    items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        '<div class="cart-item-art" aria-hidden="true"></div>' +
        '<div class="ci-meta"><strong>' + esc(it.name) + "</strong>" +
        '<span class="ci-price">' + money(it.price * it.qty) + "</span></div>" +
        '<div class="ci-qty">' +
          '<button class="icon-btn ci-minus" type="button" aria-label="Decrease">−</button>' +
          "<span>" + it.qty + "</span>" +
          '<button class="icon-btn ci-plus" type="button" aria-label="Increase">+</button>' +
        "</div>";
      row.querySelector(".cart-item-art").style.background = it.swatch;
      row.querySelector(".ci-minus").addEventListener("click", () => Cart.setQty(it.id, it.qty - 1));
      row.querySelector(".ci-plus").addEventListener("click", () => Cart.setQty(it.id, it.qty + 1));
      box.appendChild(row);
    });
  }
  $("#cartCount").textContent = Cart.count();
  $("#cartTotal").textContent = money(Cart.total());
}

/* ---------- rewards ---------- */
function renderRewards() {
  const beans = Cart.beans();
  const row = $("#beanRow");
  row.innerHTML = "";
  for (let i = 0; i < 10; i++) {
    const bean = document.createElement("span");
    bean.className = "bean" + (i < beans ? " earned" : "");
    bean.setAttribute("aria-hidden", "true");
    row.appendChild(bean);
  }
  const note = $("#rewardsNote");
  const btn = $("#redeemBtn");
  if (beans >= 10) {
    note.textContent = "You have a free coffee waiting.";
    btn.disabled = false;
  } else {
    note.textContent = (10 - beans) + " more orders until a free coffee.";
    btn.disabled = true;
  }
}

/* ---------- booking form ---------- */
function setErr(id, msg) {
  const el = $("#" + id + "Err");
  if (el) el.textContent = msg || "";
}

function clearErrors() {
  ["bkName", "bkDate", "bkTime", "bkPeople"].forEach((id) => setErr(id, ""));
}

/* ---------- modal / drawer plumbing ---------- */
function openModal(el) {
  el.hidden = false;
  el.classList.add("open");
  $("#overlay").hidden = false;
  el.setAttribute("aria-hidden", "false");
}

function closeAll() {
  document.querySelectorAll(".modal.open").forEach((m) => {
    m.classList.remove("open");
    m.hidden = true;
    m.setAttribute("aria-hidden", "true");
  });
  $("#cartDrawer").classList.remove("open");
  $("#cartDrawer").setAttribute("aria-hidden", "true");
  $("#mainNav").classList.remove("open");
  $("#navToggle").setAttribute("aria-expanded", "false");
  $("#overlay").hidden = true;
}

/* ---------- counters ---------- */
function animateCounters() {
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    let n = 0;
    const step = Math.max(1, Math.round(target / 24));
    const t = setInterval(() => {
      n = Math.min(target, n + step);
      el.textContent = n;
      if (n >= target) clearInterval(t);
    }, 40);
  });
}

/* ---------- wire up ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderFilters();
  renderMenu();
  renderCart();
  renderRewards();
  animateCounters();

  $("#menuSearch").addEventListener("input", (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    renderMenu();
  });

  $("#cartOpenBtn").addEventListener("click", () => {
    $("#cartDrawer").classList.add("open");
    $("#cartDrawer").setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false;
  });
  $("#cartCloseBtn").addEventListener("click", closeAll);
  $("#overlay").addEventListener("click", closeAll);
  $("#cartClearBtn").addEventListener("click", () => {
    if (Cart.count() === 0) return;
    if (confirm("Clear everything from your tray?")) {
      Cart.clear();
      toast("Tray cleared.");
    }
  });

  $("#pmClose").addEventListener("click", closeAll);
  $("#pmMinus").addEventListener("click", () => {
    pmQty = Math.max(1, pmQty - 1);
    $("#pmQty").textContent = pmQty;
  });
  $("#pmPlus").addEventListener("click", () => {
    pmQty = Math.min(20, pmQty + 1);
    $("#pmQty").textContent = pmQty;
  });
  $("#pmAdd").addEventListener("click", () => {
    if (!pmItem) return;
    Cart.add(pmItem, pmQty);
    closeAll();
    toast(pmItem.name + " added to your tray.");
  });

  $("#redeemBtn").addEventListener("click", () => {
    Cart.spendBeans(10);
    renderRewards();
    toast("Free coffee redeemed — show this at the counter.");
  });

  $("#themeToggle").addEventListener("click", () => {
    document.documentElement.classList.toggle("dark");
    const dark = document.documentElement.classList.contains("dark");
    try { localStorage.setItem("eo-theme", dark ? "dark" : "light"); } catch (e) {}
    $("#themeToggle").textContent = dark ? "☀" : "☾";
  });
  try {
    if (localStorage.getItem("eo-theme") === "dark") {
      document.documentElement.classList.add("dark");
      $("#themeToggle").textContent = "☀";
    }
  } catch (e) {}

  $("#navToggle").addEventListener("click", () => {
    const nav = $("#mainNav");
    const open = nav.classList.toggle("open");
    $("#navToggle").setAttribute("aria-expanded", String(open));
  });
  $("#mainNav").addEventListener("click", (e) => {
    if (e.target.tagName === "A") closeAll();
  });

  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors();
    const name = $("#bkName").value.trim();
    const date = $("#bkDate").value;
    const time = $("#bkTime").value;
    let ok = true;
    if (!name) { setErr("bkName", "Please tell us your name."); ok = false; }
    if (!date) { setErr("bkDate", "Pick a date."); ok = false; }
    if (!time) { setErr("bkTime", "Pick a time."); ok = false; }
    if (!ok) return;
    toast("Table requested for " + name + " — we'll confirm by phone.");
    e.target.reset();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAll();
  });

  Cart.onChange(() => {
    renderCart();
    renderRewards();
  });
});