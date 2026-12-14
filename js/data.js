// Ember & Oak — demo menu data (browser-only demo site, no backend)
const MENU = [
  { id: 1, name: "Ember Espresso", cat: "coffee", price: 320, desc: "Our signature dark roast pulled short and syrupy with a hazelnut finish.", meta: "Double shot · Yirgacheffe · 18g in, 36g out", art: "espresso", hue: "#5a3a24" },
  { id: 2, name: "Oak Flat White", cat: "coffee", price: 480, desc: "Velvety micro-foam over a ristretto double. Smooth, sweet, no bitterness.", meta: "Ristretto base · Whole, oat or almond milk", art: "latte", hue: "#8a5a33" },
  { id: 3, name: "Slow Filter V60", cat: "coffee", price: 520, desc: "Single-origin pour-over, brewed to order. Ask what's on the grinder today.", meta: "Rotating origin · 3-minute brew · Free refill", art: "v60", hue: "#a2601c" },
  { id: 4, name: "Cardamom Latte", cat: "coffee", price: 550, desc: "House cardamom syrup, double shot and steamed milk. Our most-ordered drink.", meta: "House syrup · Lightly spiced · Oat milk friendly", art: "latte", hue: "#b4763a" },
  { id: 5, name: "Iced Oak Cold Brew", cat: "cold", price: 490, desc: "Steeped 18 hours, served over hand-cut ice with orange peel.", meta: "18-hour steep · Low acidity · Strong", art: "iced", hue: "#3d2a1c" },
  { id: 6, name: "Iced Matcha Cloud", cat: "cold", price: 560, desc: "Ceremonial-grade matcha under cold milk foam, lightly sweetened.", meta: "Uji matcha · Vanilla bean sugar · Vegetarian", art: "matcha", hue: "#6b7f5e" },
  { id: 7, name: "Butter Croissant", cat: "bakes", price: 350, desc: "Laminated over three days, baked at 5:45 am. Flaky, rich, gone by noon.", meta: "Baked in-house · 72-hour dough · Contains dairy", art: "croissant", hue: "#c48a3f" },
  { id: 8, name: "Walnut Banana Loaf", cat: "bakes", price: 320, desc: "Thick-cut slice, toasted on request, salted butter on the side.", meta: "Toasted option · Toasted walnuts · Vegetarian", art: "loaf", hue: "#8a6a45" },
  { id: 9, name: "Dark Chocolate Cookie", cat: "bakes", price: 280, desc: "Crackled top, molten 70% centre, a pinch of sea salt.", meta: "70% dark chocolate · Warm from the oven", art: "cookie", hue: "#4a352a" },
  { id: 10, name: "Masala Chai Pot", cat: "tea", price: 380, desc: "Slow-simmered for a full pot: assam, ginger, cardamom, clove.", meta: "Serves two · Whole spices · Brewed 12 minutes", art: "chai", hue: "#9a5a2e" },
  { id: 11, name: "Earl Grey, Loose Leaf", cat: "tea", price: 300, desc: "Proper loose-leaf pot with bergamot that actually smells of bergamot.", meta: "Full pot · Refilled once free · With honey", art: "tea", hue: "#6b5a7a" },
  { id: 12, name: "Honey Lemon Soda", cat: "cold", price: 420, desc: "Sparkling, sharp and refreshing — the summer regular.", meta: "Raw honey · Fresh lemon · House soda", art: "soda", hue: "#c9a13a" },
];

const CATEGORIES = [
  { id: "all", label: "Everything" },
  { id: "coffee", label: "Coffee" },
  { id: "cold", label: "Cold drinks" },
  { id: "tea", label: "Tea & chai" },
  { id: "bakes", label: "Fresh bakes" },
];

// Inline SVG art per drink type (original, simple line illustrations)
const ART = {
  espresso: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14 24h30v12a10 10 0 0 1-10 10h-10a10 10 0 0 1-10-10z"/><path d="M44 27h5a5 5 0 0 1 0 10h-5"/><path d="M22 18c0-2 1.6-2 1.6-4M29 18c0-2 1.6-2 1.6-4"/></svg>',
  latte: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 22h34v14a12 12 0 0 1-12 12H24a12 12 0 0 1-12-12z"/><path d="M46 25h5a5 5 0 0 1 0 10h-5"/><path d="M12 30h34"/></svg>',
  v60: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M16 18h32l-12 18v12h-8V36z"/><path d="M24 50h16"/><path d="M22 12c0-2 1.4-2 1.4-4M32 12c0-2 1.4-2 1.4-4"/></svg>',
  iced: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M20 14h24l-3 40a4 4 0 0 1-4 4H27a4 4 0 0 1-4-4z"/><path d="M26 28l12 8M38 26l-12 10"/></svg>',
  matcha: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M16 26h32v6a16 10 0 0 1-32 0z"/><path d="M14 26h36"/><path d="M24 18c4-4 12-4 16 0"/></svg>',
  croissant: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M10 40c4-14 12-22 22-22s18 8 22 22c-6 4-12 6-22 6s-16-2-22-6z"/><path d="M22 24c-3 6-4 12-3 18M42 24c3 6 4 12 3 18"/></svg>',
  loaf: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 28h40v18a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z"/><path d="M12 28c8-8 32-8 40 0"/><path d="M24 34c2 2 4 2 6 0M36 36c2 2 4 2 6 0"/></svg>',
  cookie: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="32" cy="32" r="20"/><circle cx="26" cy="26" r="1.5"/><circle cx="38" cy="30" r="1.5"/><circle cx="30" cy="40" r="1.5"/><circle cx="40" cy="40" r="1.5"/></svg>',
  chai: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M14 26h28v10a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z"/><path d="M42 28h5a5 5 0 0 1 0 10h-5"/><path d="M22 20c0-2 1.6-2 1.6-4M30 20c0-2 1.6-2 1.6-4"/></svg>',
  tea: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M18 24h24v12a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z"/><path d="M30 24c0-6 4-6 4-10"/><path d="M20 52h20"/></svg>',
  soda: '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M22 12h20v6l-2 34a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4l-2-34z"/><path d="M22 30h20"/></svg>',
};