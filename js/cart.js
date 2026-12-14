// Cart + loyalty state, persisted in localStorage (browser only — demo data)
const Cart = (() => {
  const KEY = "emberoak.cart";
  const BEANS_KEY = "emberoak.beans";
  let items = load(KEY, []);
  let beans = load(BEANS_KEY, 0);
  let listeners = [];

  function load(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(items));
      localStorage.setItem(BEANS_KEY, String(beans));
    } catch { /* storage unavailable — cart stays in memory */ }
  }
  function emit() { listeners.forEach(fn => fn()); save(); }

  return {
    onChange(fn) { listeners.push(fn); },
    items() { return items.slice(); },
    count() { return items.reduce((n, i) => n + i.qty, 0); },
    total() { return items.reduce((n, i) => n + i.qty * i.price, 0); },
    add(productId, qty = 1) {
      const p = MENU.find(m => m.id === productId);
      if (!p) return;
      const line = items.find(i => i.id === productId);
      if (line) line.qty += qty; else items.push({ id: p.id, name: p.name, price: p.price, art: p.art, hue: p.hue, qty });
      emit();
    },
    setQty(productId, qty) {
      const line = items.find(i => i.id === productId);
      if (!line) return;
      line.qty = qty;
      if (line.qty <= 0) items = items.filter(i => i.id !== productId);
      emit();
    },
    clear() { items = []; emit(); },
    beans() { return beans; },
    addBeans(n) { beans = Math.min(beans + n, 999); emit(); },
    spendBeans(n) { if (beans >= n) { beans -= n; emit(); return true; } return false; }
  };
})();