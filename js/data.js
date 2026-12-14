// Demo menu data for Ember & Oak — real photos from Unsplash (free to use)
const MENU = [
  {
    id: "espresso",
    name: "Ember Espresso",
    cat: "espresso",
    price: 2.8,
    desc: "Our house blend pulled short and syrupy — dark chocolate, orange peel, a long caramel finish.",
    meta: "18g in · 36g out · 27 seconds",
    tag: "House blend",
    img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=70",
    alt: "Double espresso in a small white cup with golden crema"
  },
  {
    id: "flatwhite",
    name: "Silk Flat White",
    cat: "espresso",
    price: 3.6,
    desc: "Double ristretto under velvet micro-foam. Small, strong and impossibly smooth.",
    meta: "6oz · whole, oat or almond",
    tag: "Most loved",
    img: "https://images.unsplash.com/photo-1561047029-3000c68339ca?auto=format&fit=crop&w=800&q=70",
    alt: "Flat white in a ceramic cup with fine micro-foam"
  },
  {
    id: "cortado",
    name: "Oak Cortado",
    cat: "espresso",
    price: 3.2,
    desc: "Equal parts espresso and warm milk, served in glass. The connoisseur's afternoon pick-me-up.",
    meta: "4oz · single origin rotation",
    tag: "Single origin",
    img: "https://images.unsplash.com/photo-1572286258217-40142d04c9b5?auto=format&fit=crop&w=800&q=70",
    alt: "Cortado served in a small glass with layered milk"
  },
  {
    id: "v60",
    name: "V60 Slow Pour",
    cat: "brew",
    price: 4.5,
    desc: "Rotating single origin, brewed by hand over three minutes. Bright, tea-like and clean.",
    meta: "Ask your barista for this week's farm",
    tag: "Brew bar",
    img: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=70",
    alt: "Pour-over coffee dripping from a V60 filter into a glass server"
  },
  {
    id: "coldbrew",
    name: "18-Hour Cold Brew",
    cat: "brew",
    price: 4.0,
    desc: "Steeped overnight, served over a single big cube. Chocolatey, low-acid and endlessly drinkable.",
    meta: "Nitro available on weekends",
    tag: "Cold",
    img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=70",
    alt: "Cold brew coffee in a tall glass with ice cubes"
  },
  {
    id: "cappuccino",
    name: "Classic Cappuccino",
    cat: "espresso",
    price: 3.4,
    desc: "The Italian way: a third espresso, a third steamed milk, a third airy foam, dusted with cocoa.",
    meta: "8oz · cocoa dusting",
    tag: "Classic",
    img: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=70",
    alt: "Cappuccino with thick foam and a dusting of cocoa"
  },
  {
    id: "mocha",
    name: "Midnight Mocha",
    cat: "espresso",
    price: 4.2,
    desc: "Espresso stirred through 70% dark chocolate, topped with softly whipped cream.",
    meta: "12oz · extra shot +£0.80",
    tag: "Sweet",
    img: "https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?auto=format&fit=crop&w=800&q=70",
    alt: "Mocha topped with whipped cream in a glass mug"
  },
  {
    id: "croissant",
    name: "Butter Croissant",
    cat: "bakes",
    price: 2.9,
    desc: "Laminated over three days, baked at 6am. Shatteringly crisp outside, honeycombed within.",
    meta: "Baked fresh daily · sells out by 11",
    tag: "Bakery",
    img: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=70",
    alt: "Golden flaky butter croissants on a baking tray"
  },
  {
    id: "bananabread",
    name: "Walnut Banana Bread",
    cat: "bakes",
    price: 3.1,
    desc: "Toasted to order, salted butter on the side. Grandma's recipe, no notes.",
    meta: "Contains nuts · vegan option",
    tag: "Bakery",
    img: "https://images.unsplash.com/photo-1607958996333-41aef7caefaa?auto=format&fit=crop&w=800&q=70",
    alt: "Slice of banana bread with walnuts on a plate"
  },
  {
    id: "beans",
    name: "House Beans 250g",
    cat: "beans",
    price: 11.0,
    desc: "Take the blend home. Roasted Mondays, restocked Fridays, ground to your brewer on request.",
    meta: "Whole bean or ground · espresso / filter",
    tag: "Take home",
    img: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=70",
    alt: "Freshly roasted coffee beans spilling from a scoop"
  },
  {
    id: "ethiopia",
    name: "Ethiopia Guji 250g",
    cat: "beans",
    price: 14.5,
    desc: "Washed heirloom lot from the Guji zone. Blueberry, jasmine, bergamot — a show-off filter roast.",
    meta: "Roasted this week · 250g",
    tag: "Single origin",
    img: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=800&q=70",
    alt: "Bag of single origin coffee beans beside a cup"
  }
];

const CATEGORIES = [
  { id: "all", label: "Everything" },
  { id: "espresso", label: "Espresso bar" },
  { id: "brew", label: "Slow brews" },
  { id: "bakes", label: "Bakes" },
  { id: "beans", label: "Beans to go" }
];