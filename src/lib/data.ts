export type Category = "shoes" | "fashion" | "electronics" | "accessories" | "home" | "beauty";

export type Review = {
  name: string;
  rating: number;
  text: string;
  date: string;
  verified: boolean;
  fit?: "small" | "true" | "large";
};

export type Product = {
  id: string;
  title: string;
  brand: string;
  category: Category;
  price: number;
  compareAt?: number;
  rating: number;
  reviewCount: number;
  sold: number;
  stock: number;
  image: string;
  gallery: string[];
  colors: { name: string; hex: string }[];
  sizes?: string[];
  sellerId: string;
  deliveryDays: number;
  tags: string[];
  description: string;
  highlights: string[];
  isNew?: boolean;
  flash?: boolean;
};

export type Seller = {
  id: string;
  name: string;
  city: string;
  rating: number;
  followers: number;
  since: number;
  verified: boolean;
};

export const img = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const IMAGES = {
  heroShopper: "1483985988355-763728e1935b",
  heroYellow: "1515886657613-9f3515b0c78f",
  heroTeal: "1509631179647-0177331693ae",
  rack: "1490481651871-ab68de25d43d",
  rail: "1441986300917-64674bd600d8",
  store: "1592078615290-033ee584e267",
};

export const sellers: Seller[] = [
  { id: "esi-boutique", name: "Esi's Boutique", city: "Accra", rating: 4.9, followers: 12400, since: 2021, verified: true },
  { id: "kumasi-kicks", name: "Kumasi Kicks", city: "Kumasi", rating: 4.8, followers: 8900, since: 2020, verified: true },
  { id: "volt-tech", name: "Volt Tech Hub", city: "Tema", rating: 4.7, followers: 21000, since: 2019, verified: true },
  { id: "nest-living", name: "Nest & Living", city: "Takoradi", rating: 4.6, followers: 5300, since: 2022, verified: false },
  { id: "glow-lab", name: "Glow Lab", city: "Accra", rating: 4.9, followers: 9700, since: 2023, verified: true },
];

const SHOE_SIZES = ["39", "40", "41", "42", "43", "44"];
const WEAR_SIZES = ["XS", "S", "M", "L", "XL"];

export const products: Product[] = [
  {
    id: "velocity-knit-runner", title: "Velocity Knit Runner", brand: "Stride", category: "shoes",
    price: 899, compareAt: 1150, rating: 4.8, reviewCount: 312, sold: 2140, stock: 14,
    image: "1542291026-7eec264c27ff", gallery: ["1542291026-7eec264c27ff", "1608231387042-66d1773070a5", "1600185365483-26d7a4cc7519"],
    colors: [{ name: "Ember", hex: "#c0262d" }, { name: "Onyx", hex: "#1b1b1f" }], sizes: SHOE_SIZES,
    sellerId: "kumasi-kicks", deliveryDays: 2, tags: ["sneakers", "trainers", "running"], flash: true,
    description: "A featherweight knit upper over a springy foam midsole. Built for long city runs and the commute home.",
    highlights: ["Breathable one-piece knit", "Responsive foam sole", "Reflective heel tab", "Machine washable"],
  },
  {
    id: "arc-minimal-watch", title: "Arc Minimal Smartwatch", brand: "Arc", category: "electronics",
    price: 1499, rating: 4.6, reviewCount: 184, sold: 860, stock: 32,
    image: "1523275335684-37898b6baf30", gallery: ["1523275335684-37898b6baf30", "1546868871-7041f2a55e12"],
    colors: [{ name: "Chalk", hex: "#eceae6" }, { name: "Graphite", hex: "#3a3a3f" }],
    sellerId: "volt-tech", deliveryDays: 1, tags: ["watch", "wearable", "fitness"], isNew: true,
    description: "Seven-day battery, heart-rate and sleep tracking, and MoMo tap-to-pay, in a case that disappears on your wrist.",
    highlights: ["7-day battery", "Water resistant 5 ATM", "Sleep + heart-rate", "Tap-to-pay ready"],
  },
  {
    id: "studio-wave-headphones", title: "Studio Wave Headphones", brand: "Wavelength", category: "electronics",
    price: 1250, compareAt: 1490, rating: 4.9, reviewCount: 540, sold: 3100, stock: 6,
    image: "1505740420928-5e560c06d30e", gallery: ["1505740420928-5e560c06d30e", "1583394838336-acd977736f90"],
    colors: [{ name: "Midnight", hex: "#111" }, { name: "Sand", hex: "#d9c7a7" }],
    sellerId: "volt-tech", deliveryDays: 1, tags: ["headphones", "audio", "noise cancelling"], flash: true,
    description: "Hybrid noise cancelling, 40-hour battery and a fold-flat frame for travel days.",
    highlights: ["Active noise cancelling", "40h battery", "USB-C fast charge", "Multipoint Bluetooth"],
  },
  {
    id: "noir-classic-shades", title: "Noir Classic Sunglasses", brand: "Lumen", category: "accessories",
    price: 420, rating: 4.7, reviewCount: 98, sold: 1200, stock: 40,
    image: "1572635196237-14b3f281503f", gallery: ["1572635196237-14b3f281503f", "1511499767150-a48a237f0083"],
    colors: [{ name: "Black", hex: "#111" }, { name: "Tortoise", hex: "#7a4b2a" }],
    sellerId: "esi-boutique", deliveryDays: 2, tags: ["sunglasses", "shades", "eyewear"],
    description: "Polarised UV400 lenses in a timeless acetate frame. Try them on with AR before you buy.",
    highlights: ["Polarised UV400", "Italian acetate", "Spring hinges", "Hard case included"],
  },
  {
    id: "phantom-air-trainer", title: "Phantom Air Trainer", brand: "Stride", category: "shoes",
    price: 1080, rating: 4.5, reviewCount: 76, sold: 410, stock: 22,
    image: "1491553895911-0055eca6402d", gallery: ["1491553895911-0055eca6402d", "1542291026-7eec264c27ff"],
    colors: [{ name: "Shadow", hex: "#2a2a2e" }], sizes: SHOE_SIZES,
    sellerId: "kumasi-kicks", deliveryDays: 3, tags: ["sneakers", "trainers", "gym"], isNew: true,
    description: "A sculpted cushioning unit and lockdown lacing for training sessions that go long.",
    highlights: ["Air-cushioned heel", "Lockdown lacing", "Grippy rubber outsole"],
  },
  {
    id: "instant-film-camera", title: "Instant Film Camera", brand: "Snapshot", category: "electronics",
    price: 980, rating: 4.8, reviewCount: 221, sold: 990, stock: 18,
    image: "1526170375885-4d8ecf77b99f", gallery: ["1526170375885-4d8ecf77b99f"],
    colors: [{ name: "White", hex: "#f2f2f2" }],
    sellerId: "volt-tech", deliveryDays: 2, tags: ["camera", "photo", "gift"],
    description: "Point, shoot, and hold the print a minute later. The party favourite.",
    highlights: ["Auto exposure", "Selfie mirror", "Built-in flash", "Uses i-Type film"],
  },
  {
    id: "teal-suede-derby", title: "Teal Suede Derby", brand: "Atelier Osu", category: "shoes",
    price: 760, compareAt: 890, rating: 4.6, reviewCount: 64, sold: 280, stock: 9,
    image: "1560343090-f0409e92791a", gallery: ["1560343090-f0409e92791a"],
    colors: [{ name: "Teal", hex: "#2f7d74" }, { name: "Tan", hex: "#b07a4a" }], sizes: SHOE_SIZES,
    sellerId: "esi-boutique", deliveryDays: 3, tags: ["shoes", "formal", "suede"],
    description: "Hand-finished suede derbies stitched in Osu. Leather-lined and resoleable.",
    highlights: ["Genuine suede", "Leather lining", "Goodyear-welted"],
  },
  {
    id: "pulse-sport-watch", title: "Pulse Sport Watch", brand: "Arc", category: "electronics",
    price: 2100, rating: 4.7, reviewCount: 130, sold: 520, stock: 11,
    image: "1546868871-7041f2a55e12", gallery: ["1546868871-7041f2a55e12", "1523275335684-37898b6baf30"],
    colors: [{ name: "Black", hex: "#111" }],
    sellerId: "volt-tech", deliveryDays: 1, tags: ["watch", "smartwatch", "fitness"],
    description: "Bright always-on display, GPS, and 100+ workout modes.",
    highlights: ["Built-in GPS", "Always-on display", "ECG + SpO2"],
  },
  {
    id: "moto-leather-jacket", title: "Moto Leather Jacket", brand: "Esi Studio", category: "fashion",
    price: 1890, compareAt: 2300, rating: 4.9, reviewCount: 87, sold: 300, stock: 5,
    image: "1551028719-00167b16eac5", gallery: ["1551028719-00167b16eac5"],
    colors: [{ name: "Black", hex: "#0d0d0d" }], sizes: WEAR_SIZES,
    sellerId: "esi-boutique", deliveryDays: 2, tags: ["jacket", "leather", "outerwear"], flash: true,
    description: "Buttery lambskin, asymmetric zip, and a cut that gets better with every wear.",
    highlights: ["Lambskin leather", "YKK zips", "Quilted lining"],
  },
  {
    id: "crochet-poncho-top", title: "Crochet Poncho Top", brand: "Esi Studio", category: "fashion",
    price: 340, rating: 4.5, reviewCount: 41, sold: 220, stock: 27,
    image: "1434389677669-e08b4cac3105", gallery: ["1434389677669-e08b4cac3105"],
    colors: [{ name: "Cream", hex: "#efe6d4" }], sizes: WEAR_SIZES,
    sellerId: "esi-boutique", deliveryDays: 2, tags: ["top", "crochet", "summer"], isNew: true,
    description: "Hand-crocheted cotton with a fringed hem. Beach to brunch.",
    highlights: ["100% cotton", "Hand-crocheted", "Relaxed fit"],
  },
  {
    id: "desert-bloom-cleanser", title: "Desert Bloom Cleanser", brand: "Glow Lab", category: "beauty",
    price: 185, rating: 4.8, reviewCount: 402, sold: 4100, stock: 120,
    image: "1556228578-8c89e6adf883", gallery: ["1556228578-8c89e6adf883"],
    colors: [{ name: "150ml", hex: "#f5f2ec" }],
    sellerId: "glow-lab", deliveryDays: 1, tags: ["skincare", "cleanser", "shea"],
    description: "A gentle gel cleanser with shea and baobab that never strips.",
    highlights: ["Fragrance-free", "Shea + baobab", "Dermatologist tested"],
  },
  {
    id: "retro-on-ear", title: "Retro On-Ear Headphones", brand: "Wavelength", category: "electronics",
    price: 390, rating: 4.4, reviewCount: 156, sold: 1500, stock: 50,
    image: "1583394838336-acd977736f90", gallery: ["1583394838336-acd977736f90"],
    colors: [{ name: "Slate", hex: "#55575c" }],
    sellerId: "volt-tech", deliveryDays: 2, tags: ["headphones", "audio", "wired"],
    description: "Wired, warm, and light enough to forget you're wearing them.",
    highlights: ["3.5mm jack", "Foldable", "In-line mic"],
  },
  {
    id: "court-classic-sneaker", title: "Court Classic Sneaker", brand: "Stride", category: "shoes",
    price: 650, rating: 4.7, reviewCount: 290, sold: 2600, stock: 35,
    image: "1608231387042-66d1773070a5", gallery: ["1608231387042-66d1773070a5"],
    colors: [{ name: "White", hex: "#f4f4f4" }], sizes: SHOE_SIZES,
    sellerId: "kumasi-kicks", deliveryDays: 2, tags: ["sneakers", "trainers", "white"],
    description: "The clean white sneaker that goes with everything you own.",
    highlights: ["Leather upper", "Cushioned insole", "Cupsole construction"],
  },
  {
    id: "commuter-daypack", title: "Commuter Daypack", brand: "Trail & Co", category: "accessories",
    price: 560, rating: 4.6, reviewCount: 112, sold: 760, stock: 19,
    image: "1553062407-98eeb64c6a62", gallery: ["1553062407-98eeb64c6a62"],
    colors: [{ name: "Navy", hex: "#1d2a44" }, { name: "Olive", hex: "#5b6142" }],
    sellerId: "esi-boutique", deliveryDays: 2, tags: ["backpack", "bag", "laptop"],
    description: "Water-resistant shell, padded 16\" laptop sleeve, and a hidden passport pocket.",
    highlights: ["Water-resistant", "16\" laptop sleeve", "Luggage pass-through"],
  },
  {
    id: "emerald-velvet-sofa", title: "Emerald Velvet Sofa", brand: "Nest", category: "home",
    price: 7400, compareAt: 8200, rating: 4.8, reviewCount: 39, sold: 61, stock: 4,
    image: "1555041469-a586c61ea9bc", gallery: ["1555041469-a586c61ea9bc"],
    colors: [{ name: "Emerald", hex: "#1f5a4c" }, { name: "Rust", hex: "#a5502f" }],
    sellerId: "nest-living", deliveryDays: 6, tags: ["sofa", "couch", "furniture"],
    description: "A deep three-seater in performance velvet on solid oak legs. Preview it in your room with AR.",
    highlights: ["Performance velvet", "Solid oak legs", "Removable cushions"],
  },
  {
    id: "round-gold-shades", title: "Round Gold Sunglasses", brand: "Lumen", category: "accessories",
    price: 480, rating: 4.6, reviewCount: 58, sold: 430, stock: 24,
    image: "1511499767150-a48a237f0083", gallery: ["1511499767150-a48a237f0083", "1572635196237-14b3f281503f"],
    colors: [{ name: "Gold", hex: "#c9a14a" }],
    sellerId: "esi-boutique", deliveryDays: 2, tags: ["sunglasses", "shades", "eyewear"], isNew: true,
    description: "Featherweight titanium rounds with green-tinted lenses.",
    highlights: ["Titanium frame", "UV400", "Adjustable nose pads"],
  },
  {
    id: "sunset-air-runner", title: "Sunset Air Runner", brand: "Stride", category: "shoes",
    price: 990, rating: 4.7, reviewCount: 201, sold: 1300, stock: 16,
    image: "1600185365483-26d7a4cc7519", gallery: ["1600185365483-26d7a4cc7519"],
    colors: [{ name: "Sunset", hex: "#f06a3a" }], sizes: SHOE_SIZES,
    sellerId: "kumasi-kicks", deliveryDays: 2, tags: ["sneakers", "trainers", "running"],
    description: "Visible air cushioning and a sunset fade that turns heads.",
    highlights: ["Visible air unit", "Mesh upper", "Padded collar"],
  },
  {
    id: "burgundy-skate-low", title: "Burgundy Skate Low", brand: "Halfpipe", category: "shoes",
    price: 520, compareAt: 600, rating: 4.5, reviewCount: 143, sold: 980, stock: 30,
    image: "1525966222134-fcfa99b8ae77", gallery: ["1525966222134-fcfa99b8ae77"],
    colors: [{ name: "Burgundy", hex: "#6b1e2b" }], sizes: SHOE_SIZES,
    sellerId: "kumasi-kicks", deliveryDays: 3, tags: ["sneakers", "skate", "canvas"],
    description: "Suede-and-canvas skate shoe with a waffle grip sole.",
    highlights: ["Suede + canvas", "Waffle outsole", "Padded tongue"],
  },
  {
    id: "nordic-shell-chair", title: "Nordic Shell Chair", brand: "Nest", category: "home",
    price: 690, rating: 4.6, reviewCount: 72, sold: 340, stock: 45,
    image: "1503602642458-232111445657", gallery: ["1503602642458-232111445657"],
    colors: [{ name: "Black", hex: "#141414" }, { name: "Chalk", hex: "#e9e6df" }],
    sellerId: "nest-living", deliveryDays: 4, tags: ["chair", "dining", "furniture"],
    description: "A moulded shell seat with a padded cushion on beech legs.",
    highlights: ["Beech legs", "Padded seat", "Stackable"],
  },
  {
    id: "pine-bar-stool", title: "Pine Bar Stool", brand: "Nest", category: "home",
    price: 310, rating: 4.3, reviewCount: 28, sold: 150, stock: 60,
    image: "1592078615290-033ee584e267", gallery: ["1592078615290-033ee584e267"],
    colors: [{ name: "Whitewash", hex: "#e8e4da" }],
    sellerId: "nest-living", deliveryDays: 4, tags: ["stool", "kitchen", "furniture"],
    description: "Solid pine with a whitewashed finish and a handy footrest.",
    highlights: ["Solid pine", "Footrest", "Easy assembly"],
  },
  {
    id: "forest-bottle", title: "Forest Insulated Bottle", brand: "Trail & Co", category: "home",
    price: 165, rating: 4.9, reviewCount: 610, sold: 5200, stock: 200,
    image: "1602143407151-7111542de6e8", gallery: ["1602143407151-7111542de6e8"],
    colors: [{ name: "Forest", hex: "#2f5a46" }, { name: "Sand", hex: "#d6c8ac" }],
    sellerId: "nest-living", deliveryDays: 1, tags: ["bottle", "eco", "hydration"],
    description: "Keeps it cold for 24 hours in Accra heat. Plastic-free.",
    highlights: ["24h cold / 12h hot", "750ml", "Plastic-free"],
  },
  {
    id: "cloud-crew-sweatshirt", title: "Cloud Crew Sweatshirt", brand: "Esi Studio", category: "fashion",
    price: 380, rating: 4.7, reviewCount: 166, sold: 1100, stock: 70,
    image: "1620799140408-edc6dcb6d633", gallery: ["1620799140408-edc6dcb6d633"],
    colors: [{ name: "White", hex: "#fafafa" }, { name: "Ash", hex: "#9a9a9a" }], sizes: WEAR_SIZES,
    sellerId: "esi-boutique", deliveryDays: 2, tags: ["sweatshirt", "hoodie", "basics"],
    description: "Brushed-back organic cotton in a boxy, easy fit.",
    highlights: ["Organic cotton", "Brushed interior", "Boxy fit"],
  },
];

export const categories: { id: Category; label: string; image: string; blurb: string }[] = [
  { id: "shoes", label: "Shoes", image: "1525966222134-fcfa99b8ae77", blurb: "Runners, court classics, derbies" },
  { id: "fashion", label: "Fashion", image: "1551028719-00167b16eac5", blurb: "Local labels, wardrobe heroes" },
  { id: "electronics", label: "Electronics", image: "1505740420928-5e560c06d30e", blurb: "Audio, wearables, cameras" },
  { id: "accessories", label: "Accessories", image: "1572635196237-14b3f281503f", blurb: "Shades, bags, everyday carry" },
  { id: "home", label: "Home", image: "1555041469-a586c61ea9bc", blurb: "Furniture and small comforts" },
  { id: "beauty", label: "Beauty", image: "1556228578-8c89e6adf883", blurb: "Shea-rich skincare" },
];

export const SYNONYMS: Record<string, string[]> = {
  sneakers: ["trainers", "kicks", "runners"],
  trainers: ["sneakers"],
  shades: ["sunglasses", "eyewear"],
  sunglasses: ["shades"],
  couch: ["sofa"],
  sofa: ["couch"],
  hoodie: ["sweatshirt"],
  headphones: ["headset", "audio"],
};

export const reviewsFor = (p: Product): Review[] => [
  { name: "Ama O.", rating: 5, text: `Arrived the next morning and the ${p.title.toLowerCase()} is even better in person.`, date: "Nov 28, 2026", verified: true, fit: "true" },
  { name: "Kofi B.", rating: 4, text: "Great value, I grabbed it in the flash sale with coins. Packaging could be greener.", date: "Nov 19, 2026", verified: true, fit: "small" },
  { name: "Efua M.", rating: 5, text: "Seller replied to my question in minutes. Will reorder.", date: "Oct 30, 2026", verified: false, fit: "true" },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
export const getSeller = (id: string) => sellers.find((s) => s.id === id)!;

export const cedi = (n: number) =>
  "GH₵" + n.toLocaleString("en-GH", { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const TIERS = [
  { name: "Bronze", min: 0, perks: ["1 coin per GH₵1", "Birthday coupon"] },
  { name: "Silver", min: 2000, perks: ["Free delivery over GH₵300", "Early sale access"] },
  { name: "Gold", min: 6000, perks: ["Free delivery always", "Double-coin weekends"] },
  { name: "Platinum", min: 15000, perks: ["Priority support", "Exclusive drops", "Birthday gift box"] },
];

export const BADGES = [
  { id: "first-order", label: "First order", icon: "🛍️", desc: "Placed your first ShopVerse order" },
  { id: "reviewer", label: "First review", icon: "✍️", desc: "Left a review with a photo" },
  { id: "explorer", label: "Brand explorer", icon: "🧭", desc: "Tried 3 new brands" },
  { id: "eco", label: "Eco shopper", icon: "🌿", desc: "Chose consolidated delivery 3 times" },
  { id: "streak", label: "7-day streak", icon: "🔥", desc: "Visited 7 days in a row" },
  { id: "spinner", label: "Lucky spin", icon: "🎡", desc: "Won a prize on the daily spin" },
];
