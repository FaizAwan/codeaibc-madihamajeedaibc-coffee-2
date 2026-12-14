// Ember & Oak — UI wiring: menu render, filters, modals, cart drawer, checkout, booking, theme
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const money = (n) => "$" + n.toFixed(2);
  const esc = (s) => { const d = document.createElement("div"); d.textContent = s; return d.innerHTML; };

  /* ---------- Theme ---------- */
  const themeBtn = $("#themeToggle");
  try { if (localStorage.getItem("emberoak.theme") === "dark") document.documentElement.dataset.theme = "dark"; } catch {}
  themeBtn.addEventListener("click", () => {
    const dark = document.documentElement.dataset.theme === "dark";
    document.documentElement.dataset.theme = dark ? "" : "dark";
    try { localStorage.setItem("emberoak.theme", dark ? "light" : "dark"); } catch {}
  });

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  /* ---------- Menu ---------- */
  let activeCat = "All";
  let query = "";

  function renderFilters() {
    const row = $("#filterRow");
    row.innerHTML = "";
    CATEGORIES.forEach((c) => {
      const b = document.createElement("button");
      b.className = "chip";
      b.textContent = c;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(c === activeCat));
      b.addEventListener("click", () => { activeCat = c; renderFilters(); renderMenu(); });
      row.appendChild(b);
    });
  }

  function renderMenu() {
    const grid = $("#menuGrid");
    const status = $("#menuStatus");
    const list = MENU.filter((m) =>
      (activeCat === "All" || m.cat === activeCat) &&
      (m.name + " " + m.desc + " " + m.tag).toLowerCase().includes(query)
    );
    grid.innerHTML = "";
    status.textContent = list.length
      ? `${list.length} item${list.length > 1 ? "s" : ""} · demo menu`
      : "Nothing matches — try another search.";
    list.forEach((p) => {
      const card = document.createElement("button");
      card.className = "menu-card";
      card.setAttribute("aria-label", `${p.name}, ${money(p.price)} — view details`);
      card.innerHTML = `
        <div class="menu-card-art" style="background:${p.hue}">${p.art}</div>
        <div class="menu-card-body">
          <h3>${esc(p.name)}</h3>
          <p>${esc(p.desc)}</p>
          <div class="menu-card-foot">
            <span class="price">${money(p.price)}</span>
            <span class="tag">${esc(p.tag)}</span>
          </div>
        </div>`;
      card.addEventListener("click", () => openProduct(p));
      grid.appendChild(card);
    });
  }

  $("#menuSearch").addEventListener("input", (e) => {
    query = e.target.value.trim().toLowerCase();
    renderMenu();
  });

  /* ---------- Product modal ---------- */
  const pm = $("#productModal");
  let pmProduct = null;
  let pmQty = 1;

  function openProduct(p) {
    pmProduct = p; pmQty = 1;
    $("#pmArt").textContent = p.art;
    $("#pmArt").style.background = p.hue;
    $("#pmName").textContent = p.name;
    $("#pmDesc").textContent = p.desc;
    $("#pmPrice").textContent = money(p.price);
    $("#pmQty").textContent = "1";
    openModal(pm);
  }
  $("#pmMinus").addEventListener("click", () => { pmQty = Math.max(1, pmQty - 1); $("#pmQty").textContent = pmQty; });
  $("#pmPlus").addEventListener("click", () => { pmQty = Math.min(20, pmQty + 1); $("#pmQty").textContent = pmQty; });
  $("#pmAdd").addEventListener("click", () => {
    Cart.add(pmProduct.id, pmQty);
    closeAll();
    toast(`${pmQty} × ${pmProduct.name} added to cart`);
  });
  $("#pmClose").addEventListener("click", closeAll);

  /* ---------- Cart drawer ---------- */
  const drawer = $("#cartDrawer");
  const overlay = $("#overlay");

  function renderCart() {
    const box = $("#cartItems");
    const items = Cart.items();
    $("#cartCount").textContent = Cart.count();
    $("#cartCount").hidden = Cart.count() === 0;
    $("#cartTotal").textContent = money(Cart.total());
    $("#checkoutBtn").disabled = items.length === 0;
    box.innerHTML = "";
    if (!items.length) {
      box.innerHTML = `<p class="cart-empty">Your cart is empty.<br />Add something delicious from the menu.</p>`;
      return;
    }
    items.forEach((i) => {
      const row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML = `
        <div class="cart-item-art" style="background:${i.hue}">${i.art}</div>
        <div><h4>${esc(i.name)}</h4><span class="ci-meta">${money(i.price)} each</span></div>
        <div class="ci-qty">
          <button data-act="minus" aria-label="Decrease ${esc(i.name)}">−</button>
          <span>${i.qty}</span>
          <button data-act="plus" aria-label="Increase ${esc(i.name)}">+</button>
        </div>`;
      row.querySelectorAll("button").forEach((b) =>
        b.addEventListener("click", () =>
          Cart.setQty(i.id, i.qty + (b.dataset.act === "plus" ? 1 : -1)))
      );
      box.appendChild(row);
    });
  }

  $("#cartOpenBtn").addEventListener("click", () => { drawer.hidden = false; overlay.hidden = false; renderCart(); });
  $("#cartCloseBtn").addEventListener("click", closeAll);
  $("#checkoutBtn").addEventListener("click", () => {
    $("#ckTotal").textContent = money(Cart.total());
    closeAll();
    openModal($("#checkoutModal"));
  });

  /* ---------- Checkout ---------- */
  $("#checkoutForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#ckName");
    clearErrors(e.target);
    if (!name.value.trim()) { setErr(name, "Please tell us a name for the cup."); return; }
    const total = Cart.total();
    const n = Cart.count();
    Cart.addBeans(n); // 1 bean per drink
    const summary = `${n} item${n > 1 ? "s" : ""} · ${money(total)} · ${$("#ckMode").value} for ${name.value.trim()}`;
    Cart.clear();
    closeAll();
    $("#orderSummary").textContent = summary;
    openModal($("#orderModal"));
    startTracking();
    e.target.reset();
  });
  $("#ckClose").addEventListener("click", closeAll);

  /* ---------- Order tracking (simulated) ---------- */
  const STEPS = ["Order received ☕", "Your drink is brewing…", "Ready at the counter!"];
  let trackTimer;
  function startTracking() {
    const el = $("#orderTrack");
    let step = 0;
    el.textContent = STEPS[0];
    clearInterval(trackTimer);
    trackTimer = setInterval(() => {
      step++;
      if (step < STEPS.length) el.textContent = STEPS[step];
      else { clearInterval(trackTimer); }
    }, 2500);
  }
  $("#orderDone").addEventListener("click", closeAll);

  /* ---------- Rewards ---------- */
  function renderRewards() {
    const beans = Cart.beans();
    const row = $("#beanRow");
    row.innerHTML = "";
    for (let i = 0; i < 10; i++) {
      const b = document.createElement("span");
      b.className = "bean" + (i < beans % 10 || beans >= 10 && i < beans ? " earned" : "");
      if (i < beans) b.classList.add("earned");
      row.appendChild(b);
    }
    $("#rewardsNote").textContent = `${beans % 10} of 10 beans toward your next free drink (${beans} total earned)`;
    $("#redeemBtn").disabled = beans < 10;
  }
  $("#redeemBtn").addEventListener("click", () => {
    if (Cart.spendBeans(10)) toast("Free drink unlocked — show this at the counter!");
  });

  /* ---------- Booking ---------- */
  $("#bookingForm").addEventListener("submit", (e) => {
    e.preventDefault();
    clearErrors(e.target);
    let ok = true;
    const name = $("#bkName"), date = $("#bkDate"), time = $("#bkTime");
    if (!name.value.trim()) { setErr(name, "Please enter your name."); ok = false; }
    if (!date.value) { setErr(date, "Pick a date."); ok = false; }
    else if (new Date(date.value + "T23:59") < new Date()) { setErr(date, "Please choose a future date."); ok = false; }
    if (!time.value) { setErr(time, "Pick a time."); ok = false; }
    if (!ok) return;
    toast(`Table for ${$("#bkPeople").value} reserved on ${date.value} at ${time.value}. See you there!`);
    e.target.reset();
  });

  function setErr(input, msg) {
    const p = document.querySelector(`[data-err-for="${input.id}"]`);
    if (p) p.textContent = msg;
    input.setAttribute("aria-invalid", "true");
  }
  function clearErrors(form) {
    form.querySelectorAll(".err").forEach((p) => (p.textContent = ""));
    form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
  }

  /* ---------- Modal / drawer helpers ---------- */
  function openModal(m) { m.hidden = false; overlay.hidden = false; }
  function closeAll() {
    document.querySelectorAll(".modal").forEach((m) => (m.hidden = true));
    drawer.hidden = true;
    overlay.hidden = true;
    $("#mainNav").classList.remove("open");
    $("#navToggle").setAttribute("aria-expanded", "false");
  }
  overlay.addEventListener("click", closeAll);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAll(); });

  /* ---------- Mobile nav ---------- */
  $("#navToggle").addEventListener("click", () => {
    const nav = $("#mainNav");
    const open = nav.classList.toggle("open");
    $("#navToggle").setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll("#mainNav a").forEach((a) => a.addEventListener("click", closeAll));

  /* ---------- Animated hero counters ---------- */
  function animateCounters() {
    document.querySelectorAll("[data-count]").forEach((el) => {
      const target = +el.dataset.count;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = target; return; }
      let cur = 0;
      const step = Math.max(1, Math.round(target / 60));
      const t = setInterval(() => {
        cur += step;
        if (cur >= target) { cur = target; clearInterval(t); }
        el.textContent = cur + (target >= 100 ? "+" : "");
      }, 22);
    });
  }

  /* ---------- Init ---------- */
  renderFilters();
  renderMenu();
  renderCart();
  renderRewards();
  animateCounters();
  Cart.onChange(() => { renderCart(); renderRewards(); });
})();