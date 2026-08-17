import type { Brand, Category, Coupon, Product, Region, StoreSettings } from "../types";

/* ================================================================== */
/*  DEVELOPMENT DEMO CATALOG                                           */
/*  ------------------------------------------------------------------ */
/*  The products, brands and prices below are a realistic development  */
/*  dataset created because Mamahood's live inventory is not publicly  */
/*  available as structured data. They are NOT claimed to be real      */
/*  Mamahood stock. To go live, replace the exports in this file with  */
/*  queries against the Supabase tables (products, categories, brands) */
/*  — every field maps 1:1 to the schema in src/types.ts.              */
/* ================================================================== */

export const IS_DEMO_CATALOG = true;

const IMG = {
  hero: "https://image.qwenlm.ai/generated-images/62be206b-652b-4550-a44d-32b98859054d/_result.png",
  clothing: "https://image.qwenlm.ai/generated-images/c97fece4-c2e4-4263-804e-1d1bf1be0965/_result.png",
  care: "https://image.qwenlm.ai/generated-images/99f1d513-246b-43f1-abb2-67d534bb5309/_result.png",
  feeding: "https://image.qwenlm.ai/generated-images/fc33c61f-bb03-4662-b0d7-58438ab22371/_result.png",
  diapers: "https://image.qwenlm.ai/generated-images/78cfda02-5adb-46ab-961a-23d105e8b46e/_result.png",
  nursery: "https://image.qwenlm.ai/generated-images/27b74225-f7d8-4850-8248-47a8ae1d2e03/_result.png",
  toys: "https://image.qwenlm.ai/generated-images/525df395-afa8-4612-b598-510c47dd04a3/_result.png",
  maternity: "https://image.qwenlm.ai/generated-images/2316b74b-b270-44d1-aba8-93902617b55d/_result.png",
  accessories: "https://image.qwenlm.ai/generated-images/f91d4b20-3ffe-4271-8603-9eec408cbf82/_result.png",
  gifts: "https://image.qwenlm.ai/generated-images/80b4ceb0-839c-427b-94b1-fe61c152514b/_result.png",
};
export { IMG };

/* ---------------- categories (admin-editable) ---------------- */
export const CATEGORIES: Category[] = [
  { slug: "baby-clothing", name: "Baby Clothing", description: "Soft cotton bodysuits, sleepsets and tiny outfits made for Tanzanian weather.", image: IMG.clothing, featured: true, order: 1, active: true },
  { slug: "baby-care", name: "Baby Care", description: "Gentle bath, skin and grooming essentials for delicate little skin.", image: IMG.care, featured: true, order: 2, active: true },
  { slug: "feeding", name: "Feeding", description: "Bottles, bowls, bibs and feeding helpers for every stage of appetite.", image: IMG.feeding, featured: true, order: 3, active: true },
  { slug: "diapers-changing", name: "Diapers & Changing", description: "Ultra-absorbent diapers, wipes and changing kits for stress-free changes.", image: IMG.diapers, featured: true, order: 4, active: true },
  { slug: "nursery", name: "Nursery", description: "Crib bedding, swaddles and calm-light pieces for sweeter sleep.", image: IMG.nursery, featured: true, order: 5, active: true },
  { slug: "toys", name: "Toys", description: "Wooden and plush toys that inspire curious little minds.", image: IMG.toys, featured: false, order: 6, active: true },
  { slug: "maternity", name: "Maternity", description: "Comfort and care for mamas — from bump to newborn days.", image: IMG.maternity, featured: true, order: 7, active: true },
  { slug: "accessories", name: "Baby Accessories", description: "Diaper bags, carriers and clever gear for everyday adventures.", image: IMG.accessories, featured: false, order: 8, active: true },
  { slug: "gifts", name: "Gifts & Bundles", description: "Thoughtful welcome boxes and keepsakes for new families.", image: IMG.gifts, featured: true, order: 9, active: true },
];

/* ---------------- brands (demo — replace with verified inventory) ---------------- */
export const BRANDS: Brand[] = [
  { slug: "tiny-twiga", name: "Tiny Twiga", description: "Playful African-inspired essentials for little explorers.", active: true },
  { slug: "nurture-nest", name: "NurtureNest", description: "Calm, safe sleep and nursery pieces.", active: true },
  { slug: "little-baobab", name: "Little Baobab", description: "Natural care inspired by East African botanicals.", active: true },
  { slug: "mamasoft", name: "MamaSoft", description: "Buttery-soft cotton clothing for newborns.", active: true },
  { slug: "cuddle-co", name: "CuddleCo", description: "Plush comforts and first toys.", active: true },
  { slug: "safari-sprouts", name: "Safari Sprouts", description: "Feeding and learning gear that grows with baby.", active: true },
];

/* ---------------- products ---------------- */
const d = (daysAgo: number) => new Date(Date.now() - daysAgo * 86400000).toISOString();
const F = {
  warm: "sepia(0.14) saturate(1.12) brightness(1.03)",
  cool: "hue-rotate(16deg) saturate(0.95)",
  rosy: "hue-rotate(-16deg) saturate(1.08) brightness(1.04)",
  deep: "saturate(0.85) brightness(0.94) contrast(1.05)",
  fresh: "hue-rotate(8deg) saturate(1.15) brightness(1.06)",
};
const POS = ["20% 25%", "75% 30%", "30% 75%", "70% 70%", "50% 20%", "25% 50%"];

export const PRODUCTS: Product[] = [
  {
    id: "p01", slug: "cloudsoft-cotton-bodysuit-3pack", name: "Cloudsoft Cotton Bodysuit — 3 Pack", brand: "mamasoft", category: "baby-clothing",
    price: 32000, compareAtPrice: 38000, currency: "TZS", sku: "MC-CL-1001", image: IMG.clothing, imgFilter: F.rosy, imgPos: POS[0],
    shortDescription: "Three breathable combed-cotton bodysuits with nickel-free snaps.",
    description: "Our most-loved everyday essential. These bodysuits are cut from breathable combed cotton that stays soft wash after wash — perfect for Dar heat and cooler highland evenings alike. Envelope shoulders make over-the-head changes easy, and nickel-free snaps are gentle on newborn skin.",
    specs: [["Material", "100% combed cotton"], ["Pack", "3 bodysuits"], ["Fastening", "Nickel-free snaps"], ["Wash", "Machine wash 40°C"]],
    sizes: ["Newborn", "0–3M", "3–6M", "6–12M"], colors: [{ name: "Blush", hex: "#e8c4c0" }, { name: "Sage", hex: "#bcc9b4" }, { name: "Cream", hex: "#f0e9da" }],
    ageRange: "0–12 months", tags: ["essentials", "cotton"], stock: 42, featured: true, bestseller: true, active: true, createdAt: d(120),
  },
  {
    id: "p02", slug: "twiga-print-sleepsuit", name: "Twiga Print Zip Sleepsuit", brand: "tiny-twiga", category: "baby-clothing",
    price: 28500, currency: "TZS", sku: "MC-CL-1002", image: IMG.clothing, imgFilter: F.warm, imgPos: POS[1],
    shortDescription: "Two-way zip sleepsuit in our signature giraffe print.",
    description: "A sleepsuit babies (and parents) look forward to. The two-way zip opens from the bottom for silent night changes, and the soft jersey knit gives just the right stretch for growing limbs. Printed with our friendly twiga giraffes on water-based, skin-safe inks.",
    specs: [["Material", "95% cotton, 5% elastane"], ["Zip", "Two-way, chin guard"], ["Print", "Water-based inks"]],
    sizes: ["0–3M", "3–6M", "6–12M", "12–18M"], ageRange: "0–18 months", tags: ["sleep", "print"], stock: 27, newArrival: true, active: true, createdAt: d(9),
  },
  {
    id: "p03", slug: "knit-cardigan-bootie-set", name: "Hand-Knit Cardigan & Bootie Set", brand: "mamasoft", category: "baby-clothing",
    price: 45000, currency: "TZS", sku: "MC-CL-1003", image: IMG.clothing, imgFilter: F.cool, imgPos: POS[2],
    shortDescription: "A cosy knitted cardigan with matching booties — a gift-ready set.",
    description: "Knitted from soft, low-pill acrylic-cotton yarn, this cardigan and bootie set adds a layer of warmth for morning strolls and air-conditioned rooms. Wooden button details and a matching pair of booties make it an instant heirloom — and an effortless baby-shower gift.",
    specs: [["Material", "60% cotton, 40% acrylic"], ["Includes", "Cardigan + booties"], ["Buttons", "Natural wood"]],
    sizes: ["0–3M", "3–6M", "6–12M"], ageRange: "0–12 months", tags: ["knit", "gift-ready"], stock: 14, newArrival: true, active: true, createdAt: d(6),
  },
  {
    id: "p04", slug: "safari-sun-hat", name: "Safari Bucket Sun Hat", brand: "tiny-twiga", category: "baby-clothing",
    price: 15000, currency: "TZS", sku: "MC-CL-1004", image: IMG.clothing, imgFilter: F.fresh, imgPos: POS[3],
    shortDescription: "UPF 50+ wide-brim hat with a soft chin strap.",
    description: "Made for equatorial sunshine. The wide brim shades eyes and neck, UPF 50+ fabric blocks harsh rays, and the adjustable chin strap keeps it on through toddling adventures. Folds flat into any diaper bag.",
    specs: [["Protection", "UPF 50+"], ["Material", "Cotton canvas"], ["Fit", "Adjustable chin strap"]],
    sizes: ["6–12M", "1–2Y", "2–4Y"], ageRange: "6 months–4 years", tags: ["outdoor", "sun"], stock: 33, active: true, createdAt: d(60),
  },
  {
    id: "p05", slug: "organic-cotton-romper", name: "Organic Cotton Romper", brand: "mamasoft", category: "baby-clothing",
    price: 26000, compareAtPrice: 32000, currency: "TZS", sku: "MC-CL-1005", image: IMG.clothing, imgFilter: F.deep, imgPos: POS[4],
    shortDescription: "GOTS-certified organic romper with covered feet option.",
    description: "Certified organic cotton, dyed with gentle low-impact colours. The roomy cut leaves space for cloth or disposable diapers, and fold-over cuffs extend the fit as baby grows. A quiet hero of the everyday wardrobe.",
    specs: [["Certification", "GOTS organic cotton"], ["Style", "Fold-over cuffs"], ["Care", "Machine washable"]],
    sizes: ["Newborn", "0–3M", "3–6M"], colors: [{ name: "Oat", hex: "#e5dcc8" }, { name: "Sage", hex: "#bcc9b4" }],
    ageRange: "0–6 months", tags: ["organic", "sale"], stock: 19, featured: true, active: true, createdAt: d(80),
  },
  {
    id: "p06", slug: "gentle-bathtime-set", name: "Gentle Bathtime Gift Set", brand: "little-baobab", category: "baby-care",
    price: 58000, currency: "TZS", sku: "MC-BC-2001", image: IMG.care, imgFilter: F.warm, imgPos: POS[0],
    shortDescription: "Tear-free wash, lotion and a waffle hooded towel in one box.",
    description: "Everything for the first hundred bathtimes: a tear-free head-to-toe wash, a light shea-and-baobab lotion, and a waffle-cotton hooded towel. Fragrance is soft and minimal — kind to newborn skin and sensitive noses.",
    specs: [["Includes", "Wash 250ml, lotion 250ml, towel"], ["Skin", "Dermatologically mild"], ["Scent", "Very light, hypoallergenic"]],
    ageRange: "0+ months", tags: ["gift", "bath"], stock: 16, featured: true, active: true, createdAt: d(95),
  },
  {
    id: "p07", slug: "shea-butter-baby-lotion", name: "Shea & Baobab Baby Lotion 250ml", brand: "little-baobab", category: "baby-care",
    price: 22000, currency: "TZS", sku: "MC-BC-2002", image: IMG.care, imgFilter: F.cool, imgPos: POS[5],
    shortDescription: "Fast-absorbing daily moisture with East African shea.",
    description: "A light daily lotion built around unrefined shea butter and baobab oil. It sinks in fast — no greasy residue before dressing — and keeps little skin supple through dry-season days.",
    specs: [["Volume", "250ml"], ["Key ingredients", "Shea butter, baobab oil"], ["Free from", "Parabens, dyes"]],
    ageRange: "0+ months", tags: ["skincare"], stock: 38, active: true, createdAt: d(70),
  },
  {
    id: "p08", slug: "hooded-towel-washcloth", name: "Waffle Hooded Towel & Washcloths", brand: "mamasoft", category: "baby-care",
    price: 34000, currency: "TZS", sku: "MC-BC-2003", image: IMG.care, imgFilter: F.rosy, imgPos: POS[1],
    shortDescription: "Oversized hooded towel with three matching washcloths.",
    description: "The post-bath cuddle, upgraded. A generously sized waffle-weave hooded towel wrapped in soft jersey lining, plus three washcloths for face, body and everything in between. Gets softer with every wash.",
    specs: [["Towel", "75 × 75cm"], ["Includes", "3 washcloths"], ["Material", "Waffle cotton, jersey lining"]],
    ageRange: "0–3 years", tags: ["bath", "bestseller"], stock: 25, bestseller: true, active: true, createdAt: d(110),
  },
  {
    id: "p09", slug: "soft-bristle-grooming-kit", name: "Soft-Bristle Grooming Kit", brand: "little-baobab", category: "baby-care",
    price: 19500, currency: "TZS", sku: "MC-BC-2004", image: IMG.care, imgFilter: F.fresh, imgPos: POS[2],
    shortDescription: "Goat-hair brush, soft comb, nail care set and keep-sake pouch.",
    description: "A calm grooming ritual in a linen pouch: a goat-hair bristle brush for cradle cap, a rounded-tip comb, baby nail scissors with a safety guard, and a soft fingertip toothbrush for first teeth.",
    specs: [["Includes", "Brush, comb, scissors, finger brush"], ["Storage", "Linen pouch"], ["Tips", "Rounded, baby-safe"]],
    ageRange: "0+ months", tags: ["grooming"], stock: 31, active: true, createdAt: d(45),
  },
  {
    id: "p10", slug: "anti-colic-bottle-duo", name: "Anti-Colic Bottle Duo — 150ml & 260ml", brand: "safari-sprouts", category: "feeding",
    price: 42000, currency: "TZS", sku: "MC-FD-3001", image: IMG.feeding, imgFilter: F.cool, imgPos: POS[0],
    shortDescription: "Two vented bottles with slow and medium flow teats.",
    description: "An internal vent moves air away from milk, helping to reduce gulping, gas and fuss. The duo covers newborn to six-month appetites, with teats shaped for an easy breast-to-bottle rhythm.",
    specs: [["Includes", "150ml + 260ml bottles"], ["Teats", "Slow flow, medium flow"], ["Material", "BPA-free, dishwasher safe"]],
    ageRange: "0–6 months", tags: ["bottle", "anticolic"], stock: 29, bestseller: true, active: true, createdAt: d(130),
  },
  {
    id: "p11", slug: "silicone-feeding-set", name: "Silicone Suction Feeding Set", brand: "safari-sprouts", category: "feeding",
    price: 36500, currency: "TZS", sku: "MC-FD-3002", image: IMG.feeding, imgPos: POS[3],
    shortDescription: "Suction bowl, soft spoon and catch-all bib for first foods.",
    description: "Weaning without the wipe-down marathon. The suction base grips smooth highchair trays, the silicone spoon is gentle on new gums, and the catch-all bib pockets every miss. All three rinse clean in seconds.",
    specs: [["Includes", "Bowl, spoon, bib"], ["Base", "Strong suction"], ["Safe", "Food-grade silicone"]],
    ageRange: "6+ months", tags: ["weaning"], stock: 22, newArrival: true, active: true, createdAt: d(12),
  },
  {
    id: "p12", slug: "portable-bottle-warmer", name: "Portable Bottle Warmer", brand: "safari-sprouts", category: "feeding",
    price: 75000, currency: "TZS", sku: "MC-FD-3003", image: IMG.feeding, imgFilter: F.deep, imgPos: POS[4],
    shortDescription: "USB-rechargeable warmer for feeds on the go.",
    description: "Warm a bottle anywhere — in the car, on a daladala, at the park. USB-rechargeable with three temperature settings and a fit-most collar, it reaches feeding temperature in minutes without hot water.",
    specs: [["Power", "USB-C rechargeable"], ["Settings", "37°C / 40°C / 45°C"], ["Fits", "Most wide & standard bottles"]],
    ageRange: "0+ months", tags: ["travel", "tech"], stock: 0, active: true, createdAt: d(55),
  },
  {
    id: "p13", slug: "nursing-cover-burp-cloth", name: "Nursing Cover & Burp Cloth Set", brand: "mamasoft", category: "feeding",
    price: 24000, currency: "TZS", sku: "MC-FD-3004", image: IMG.feeding, imgFilter: F.rosy, imgPos: POS[5],
    shortDescription: "Breathable cover with a rigid neckline, plus two burp cloths.",
    description: "Nurse anywhere with confidence. The structured neckline keeps airflow moving and lets you see baby, while the matching double-layer burp cloths handle the aftermath. Packs into its own little pouch.",
    specs: [["Includes", "Cover + 2 burp cloths"], ["Fabric", "Breathable muslin"], ["Extra", "Matching pouch"]],
    ageRange: "0+ months", tags: ["breastfeeding"], stock: 26, active: true, createdAt: d(88),
  },
  {
    id: "p14", slug: "ultra-dry-diapers-mega", name: "Ultra-Dry Diapers — Mega Pack (Size 3)", brand: "nurture-nest", category: "diapers-changing",
    price: 39000, compareAtPrice: 45000, currency: "TZS", sku: "MC-DC-4001", image: IMG.diapers, imgFilter: F.fresh, imgPos: POS[0],
    shortDescription: "Up to 12 hours of dryness with a wetness indicator.",
    description: "The pack that carries the week. A fast-absorbing core locks moisture away for up to 12 hours, the wetness indicator tells you when it's time, and the stretchy waistband moves with every crawl and cruise.",
    specs: [["Size", "3 (5–9 kg)"], ["Count", "68 diapers"], ["Absorbency", "Up to 12h"], ["Feature", "Wetness indicator"]],
    ageRange: "2–6 months", tags: ["diapers", "sale"], stock: 48, bestseller: true, active: true, createdAt: d(140),
  },
  {
    id: "p15", slug: "foldable-changing-mat", name: "Foldable Changing Mat & Clutch", brand: "nurture-nest", category: "diapers-changing",
    price: 27500, currency: "TZS", sku: "MC-DC-4002", image: IMG.diapers, imgFilter: F.warm, imgPos: POS[1],
    shortDescription: "Wipe-clean padded mat that folds into a slim clutch.",
    description: "Changes anywhere, cleanly. The waterproof padded surface wipes down in one pass, mesh pockets hold diapers and wipes, and the whole station folds into a clutch that slides into any bag.",
    specs: [["Open size", "68 × 35cm"], ["Surface", "Waterproof, wipe-clean"], ["Pockets", "Diaper + wipes"]],
    ageRange: "0–24 months", tags: ["travel", "changing"], stock: 18, active: true, createdAt: d(66),
  },
  {
    id: "p16", slug: "wipes-cream-bundle", name: "Wipes & Rash-Cream Essentials Bundle", brand: "little-baobab", category: "diapers-changing",
    price: 25000, currency: "TZS", sku: "MC-DC-4003", image: IMG.diapers, imgFilter: F.cool, imgPos: POS[2],
    shortDescription: "Three water-based wipe packs plus zinc rash cream.",
    description: "The refill run, sorted. Three packs of 99% water wipes and a zinc-oxide rash cream that calms redness overnight. Unscented and alcohol-free — the boring, brilliant essentials done properly.",
    specs: [["Includes", "3×72 wipes, rash cream 100g"], ["Wipes", "99% water, unscented"], ["Cream", "Zinc oxide barrier"]],
    ageRange: "0+ months", tags: ["essentials"], stock: 40, active: true, createdAt: d(75),
  },
  {
    id: "p17", slug: "dreamcloud-crib-bedding", name: "Dreamcloud Crib Bedding Set", brand: "nurture-nest", category: "nursery",
    price: 145000, currency: "TZS", sku: "MC-NR-5001", image: IMG.nursery, imgFilter: F.cool, imgPos: POS[0],
    shortDescription: "Fitted sheet, bumper-free comforter and breathable blanket.",
    description: "A safe-sleep approved set: a snug fitted sheet, a light comforter sized so it can't ride up, and a breathable knit blanket. Striped sage-and-cream tones keep the nursery calm and camera-ready.",
    specs: [["Includes", "Fitted sheet, comforter, blanket"], ["Standard", "Safe-sleep friendly"], ["Fit", "Standard crib 60 × 120cm"]],
    ageRange: "0–24 months", tags: ["nursery", "sleep"], stock: 8, featured: true, active: true, createdAt: d(100),
  },
  {
    id: "p18", slug: "starlight-projector", name: "Starlight Projector Night Light", brand: "nurture-nest", category: "nursery",
    price: 68000, currency: "TZS", sku: "MC-NR-5002", image: IMG.nursery, imgFilter: F.deep, imgPos: POS[1],
    shortDescription: "Soft ceiling stars with a built-in lullaby and timer.",
    description: "Turns any ceiling into a slow-drifting sky. Warm, dimmable projection with three lullabies and an auto-off timer — the wind-down cue babies learn to love. USB powered with a soft-touch shell.",
    specs: [["Modes", "3 colours, dimmable"], ["Sound", "3 lullabies + white noise"], ["Timer", "15 / 30 / 60 min"]],
    ageRange: "0+ months", tags: ["sleep", "tech"], stock: 12, newArrival: true, active: true, createdAt: d(4),
  },
  {
    id: "p19", slug: "cloud-comfort-swaddle-2pack", name: "Cloud Comfort Swaddle — 2 Pack", brand: "mamasoft", category: "nursery",
    price: 31000, currency: "TZS", sku: "MC-NR-5003", image: IMG.nursery, imgFilter: F.rosy, imgPos: POS[2],
    shortDescription: "Two-way zip swaddles with hip-healthy room.",
    description: "Swaddling minus the origami. Two-way zips, adjustable wings and a hip-healthy cut that lets legs move naturally. In soft stretch cotton that survives the 3am change.",
    specs: [["Pack", "2 swaddles"], ["Fastening", "Two-way zip"], ["Fit", "Hip-healthy design"]],
    sizes: ["0–3M", "3–6M"], ageRange: "0–6 months", tags: ["sleep", "swaddle"], stock: 21, active: true, createdAt: d(50),
  },
  {
    id: "p20", slug: "safari-cot-mobile", name: "Safari Cot Mobile", brand: "cuddle-co", category: "nursery",
    price: 52000, currency: "TZS", sku: "MC-NR-5004", image: IMG.nursery, imgPos: POS[3],
    shortDescription: "Felt giraffes, elephants and stars on a wooden hoop.",
    description: "A slow-turning parade of hand-needled felt animals on a natural wood hoop. No batteries, no lights — just gentle motion that teaches tiny eyes to follow and focus.",
    specs: [["Material", "Wool felt, beech wood"], ["Motion", "Wind-up, silent"], ["Assembly", "No tools needed"]],
    ageRange: "0–5 months", tags: ["nursery", "decor"], stock: 9, active: true, createdAt: d(35),
  },
  {
    id: "p21", slug: "baobab-stacking-rings", name: "Baobab Stacking Rings", brand: "safari-sprouts", category: "toys",
    price: 23000, currency: "TZS", sku: "MC-TY-6001", image: IMG.toys, imgFilter: F.warm, imgPos: POS[0],
    shortDescription: "Six beechwood rings in graduating sizes and calm colours.",
    description: "A first puzzle in the shape of a baobab. Smooth beech rings build fine motor control and early sorting skills, finished with food-grade, chew-safe coatings — because everything gets tasted first.",
    specs: [["Material", "Beech wood"], ["Coating", "Food-grade, chew-safe"], ["Pieces", "6 rings + top"]],
    ageRange: "6+ months", tags: ["wooden", "learning"], stock: 30, active: true, createdAt: d(42),
  },
  {
    id: "p22", slug: "plush-twiga-comforter", name: "Plush Twiga Comforter", brand: "cuddle-co", category: "toys",
    price: 29500, currency: "TZS", sku: "MC-TY-6002", image: IMG.toys, imgFilter: F.rosy, imgPos: POS[1],
    shortDescription: "A floppy-limbed giraffe designed for safe first cuddles.",
    description: "Soft enough to sleep on, light enough to drag everywhere. Twiga's flat, breathable body is safe from newborn days, and his long legs are exactly the right size for little fists to grip.",
    specs: [["Height", "32cm"], ["Material", "Polyester plush, embroidered eyes"], ["Care", "Machine washable"]],
    ageRange: "0+ months", tags: ["plush", "bestseller"], stock: 36, bestseller: true, active: true, createdAt: d(115),
  },
  {
    id: "p23", slug: "wooden-shape-sorter", name: "Wooden Shape Sorter Bus", brand: "safari-sprouts", category: "toys",
    price: 41000, currency: "TZS", sku: "MC-TY-6003", image: IMG.toys, imgFilter: F.fresh, imgPos: POS[2],
    shortDescription: "A pull-along bus with eight shapes and a removable roof.",
    description: "Shapes go in, shapes come out, and the whole bus tows around the house on a cotton cord. Sorting builds problem-solving; the ride-along build builds everything else.",
    specs: [["Material", "Rubberwood"], ["Pieces", "Bus + 8 shapes"], ["Cord", "Cotton pull cord"]],
    ageRange: "12+ months", tags: ["wooden", "learning"], stock: 17, active: true, createdAt: d(28),
  },
  {
    id: "p24", slug: "pregnancy-support-pillow", name: "Mama Support Pillow — Full Length", brand: "mamasoft", category: "maternity",
    price: 89000, currency: "TZS", sku: "MC-MT-7001", image: IMG.maternity, imgFilter: F.warm, imgPos: POS[0],
    shortDescription: "U-shaped support for belly, back and knees through the night.",
    description: "The sleep upgrade every trimester asks for. A full-length U shape cradles belly and back, lifts the knees, and later doubles as a nursing prop. The zip-off cover washes easily — a small mercy that matters.",
    specs: [["Shape", "Full-length U"], ["Fill", "Hypoallergenic fibre"], ["Cover", "Zip-off, washable"]],
    ageRange: "Pregnancy & nursing", tags: ["sleep", "mama"], stock: 11, featured: true, active: true, createdAt: d(90),
  },
  {
    id: "p25", slug: "nursing-nightdress-robe", name: "Nursing Nightdress & Robe Set", brand: "mamasoft", category: "maternity",
    price: 64000, currency: "TZS", sku: "MC-MT-7002", image: IMG.maternity, imgFilter: F.rosy, imgPos: POS[1],
    shortDescription: "Modal nightdress with hidden nursing access and a matching robe.",
    description: "For the long nights and slow mornings. Buttery modal fabric, discreet lift-up nursing access, and a robe with real pockets — because your phone and a snack should always be within reach.",
    specs: [["Fabric", "Modal blend"], ["Nursing", "Hidden lift access"], ["Includes", "Nightdress + robe"]],
    sizes: ["S", "M", "L", "XL"], ageRange: "Maternity & nursing", tags: ["nursing", "loungewear"], stock: 15, newArrival: true, active: true, createdAt: d(8),
  },
  {
    id: "p26", slug: "mama-wellness-tea", name: "Mama Wellness Tea Sampler", brand: "little-baobab", category: "maternity",
    price: 18000, currency: "TZS", sku: "MC-MT-7003", image: IMG.maternity, imgFilter: F.fresh, imgPos: POS[2],
    shortDescription: "Three caffeine-free blends for morning, evening and milk supply.",
    description: "A quiet cup, three ways: a bright rooibos-citrus morning blend, a chamomile-fennel wind-down, and a traditional fenugreek nursing support tea. Naturally caffeine-free, gently flavoured.",
    specs: [["Includes", "3 blends × 10 sachets"], ["Caffeine", "None"], ["Note", "Consult your doctor during pregnancy"]],
    ageRange: "Maternity & nursing", tags: ["tea", "self-care"], stock: 44, active: true, createdAt: d(20),
  },
  {
    id: "p27", slug: "everyday-diaper-backpack", name: "Everyday Diaper Backpack", brand: "tiny-twiga", category: "accessories",
    price: 98000, compareAtPrice: 115000, currency: "TZS", sku: "MC-AC-8001", image: IMG.accessories, imgFilter: F.cool, imgPos: POS[0],
    shortDescription: "13 pockets, insulated bottle sleeves and a wipe-clean base.",
    description: "Looks like your favourite day bag, works like a supply depot. Thirteen pockets including insulated bottle sleeves, a padded changing mat, key leash, and a wipe-clean base that laughs at park benches.",
    specs: [["Capacity", "22L"], ["Pockets", "13, incl. insulated"], ["Includes", "Changing mat + stroller straps"]],
    ageRange: "All stages", tags: ["bag", "sale"], stock: 13, featured: true, bestseller: true, active: true, createdAt: d(105),
  },
  {
    id: "p28", slug: "ergonomic-baby-carrier", name: "Ergonomic All-Positions Carrier", brand: "nurture-nest", category: "accessories",
    price: 165000, currency: "TZS", sku: "MC-AC-8002", image: IMG.accessories, imgFilter: F.warm, imgPos: POS[1],
    shortDescription: "Four carry positions with a lumbar-support waistband.",
    description: "From newborn snuggles to toddler treks. Four ergonomic positions keep hips in the healthy M-shape, the lumbar waistband saves your back, and breathable mesh panels suit warm days.",
    specs: [["Positions", "4 (front-in, front-out, hip, back)"], ["Range", "3.5–20 kg"], ["Support", "Lumbar waistband"]],
    ageRange: "0–36 months", tags: ["carrier", "ergonomic"], stock: 7, active: true, createdAt: d(62),
  },
  {
    id: "p29", slug: "newborn-welcome-gift-box", name: "Newborn Welcome Gift Box", brand: "tiny-twiga", category: "gifts",
    price: 120000, currency: "TZS", sku: "MC-GF-9001", image: IMG.gifts, imgFilter: F.rosy, imgPos: POS[0],
    shortDescription: "Seven curated essentials in a keepsake kraft box.",
    description: "The gift new parents actually open first: a bodysuit, swaddle, Twiga comforter, milestone cards, lotion, wash mitt and a soft beanie — layered in tissue inside a kraft keepsake box, ready to give.",
    specs: [["Includes", "7 curated pieces"], ["Box", "Keepsake kraft"], ["Card", "Handwritten note on request"]],
    ageRange: "Newborn", tags: ["gift", "bundle"], stock: 10, featured: true, active: true, createdAt: d(30),
  },
  {
    id: "p30", slug: "milestone-cards-memory-book", name: "Milestone Cards & Memory Book", brand: "cuddle-co", category: "gifts",
    price: 27000, currency: "TZS", sku: "MC-GF-9002", image: IMG.gifts, imgFilter: F.cool, imgPos: POS[1],
    shortDescription: "36 photographed-alongside cards plus a linen memory book.",
    description: "Thirty-six hand-illustrated cards for every first — first smile, first tooth, first safari — alongside a linen-bound book with prompts and photo corners. Future-you will be grateful.",
    specs: [["Cards", "36 milestones"], ["Book", "48 pages, linen cover"], ["Paper", "Matte, smudge-friendly"]],
    ageRange: "0–12 months", tags: ["keepsake", "gift"], stock: 24, active: true, createdAt: d(15),
  },
];

/* ---------------- coupons (seeded, admin-managed) ---------------- */
export const SEED_COUPONS: Coupon[] = [
  { code: "KARIBU10", type: "percent", value: 10, minOrder: 40000, usageLimit: 500, used: 0, active: true },
  { code: "TUNU5000", type: "fixed", value: 5000, minOrder: 100000, usageLimit: 200, used: 0, active: true },
];

/* ---------------- delivery regions (configurable demo data) ---------------- */
export const SEED_REGIONS: Region[] = [
  { name: "Dar es Salaam", fee: 5000, eta: "1–2 days" },
  { name: "Arusha", fee: 12000, eta: "2–3 days" },
  { name: "Dodoma", fee: 12000, eta: "2–3 days" },
  { name: "Mwanza", fee: 15000, eta: "3–4 days" },
  { name: "Mbeya", fee: 15000, eta: "3–4 days" },
  { name: "Morogoro", fee: 10000, eta: "2–3 days" },
  { name: "Tanga", fee: 12000, eta: "2–3 days" },
  { name: "Kilimanjaro", fee: 12000, eta: "2–3 days" },
  { name: "Iringa", fee: 14000, eta: "3–4 days" },
  { name: "Zanzibar", fee: 15000, eta: "3–5 days" },
  { name: "Other regions", fee: 15000, eta: "3–5 days" },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "Mamahood",
  tagline: "Everything little ones need. Everything mamas deserve.",
  announcement: "Nationwide delivery available — order online or on WhatsApp",
  /* Demo contact values — configure real, verified contacts in Admin → Settings. */
  whatsapp: "255 700 000 000",
  phone: "+255 700 000 000",
  email: "hello@mamahood.co.tz",
  address: "Dar es Salaam, Tanzania",
  social: { instagram: "https://instagram.com", facebook: "https://facebook.com", tiktok: "https://tiktok.com" },
  currency: "TZS",
  freeDeliveryThreshold: 150000,
  expressMultiplier: 1.6,
  regions: SEED_REGIONS,
  payments: { cod: true, mpesa: true, tigopesa: true, airtel: true, card: false, bank: false },
};

export const STAGE_FILTERS = [
  { label: "Pregnancy", tag: "maternity", icon: "heart" as const },
  { label: "Newborn (0–3m)", tag: "newborn", icon: "moon" as const },
  { label: "Infant (3–12m)", tag: "infant", icon: "bottle" as const },
  { label: "Toddler (1–3y)", tag: "toddler", icon: "stroller" as const },
];
