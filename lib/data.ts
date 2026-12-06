import { Product, CategoryInfo, Testimonial } from "@/types/product";

// ============================================
// Mock Products Data
// ============================================

export const products: Product[] = [
  {
    id: "1",
    name: "Radiance Glow Serum",
    brand: "Lumière",
    price: 68.0,
    originalPrice: 85.0,
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
    category: "skincare",
    rating: 4.8,
    reviewCount: 234,
    stock: 45,
    shortDescription: "Brightening vitamin C serum for a radiant, glowing complexion.",
    fullDescription: "Transform your skin with our award-winning Radiance Glow Serum. Infused with 15% pure Vitamin C, hyaluronic acid, and botanical extracts, this lightweight serum penetrates deep into the skin to brighten dark spots, even out skin tone, and reveal a luminous glow. Suitable for all skin types.",
    ingredients: ["Vitamin C (15%)", "Hyaluronic Acid", "Niacinamide", "Botanical Extracts", "Aloe Vera"],
    features: ["Brightens dark spots", "Evens skin tone", "Lightweight formula", "Suitable for all skin types"],
    isBestSeller: true,
    isFeatured: true,
    discount: 20,
    tags: ["brightening", "anti-aging", "hydrating"],
  },
  {
    id: "2",
    name: "Velvet Matte Lipstick",
    brand: "Rouge Belle",
    price: 32.0,
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80",
    category: "makeup",
    rating: 4.6,
    reviewCount: 189,
    stock: 120,
    shortDescription: "Long-lasting velvet matte finish in stunning rose shades.",
    fullDescription: "Indulge in the luxurious feel of our Velvet Matte Lipstick. This creamy, ultra-pigmented formula glides on effortlessly, delivering intense color that lasts up to 12 hours. Enriched with vitamin E and jojoba oil to keep lips soft and hydrated while maintaining a gorgeous matte finish.",
    ingredients: ["Vitamin E", "Jojoba Oil", "Shea Butter", "Carnauba Wax"],
    features: ["12-hour wear", "Ultra-pigmented", "Hydrating formula", "Cruelty-free"],
    isBestSeller: true,
    isNewArrival: false,
    tags: ["long-lasting", "matte", "hydrating"],
  },
  {
    id: "3",
    name: "Rose Petal Eau de Parfum",
    brand: "Fleur Enchantée",
    price: 125.0,
    originalPrice: 150.0,
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80",
    category: "fragrance",
    rating: 4.9,
    reviewCount: 312,
    stock: 30,
    shortDescription: "An enchanting floral fragrance with notes of Bulgarian rose and jasmine.",
    fullDescription: "Capture the essence of a blooming rose garden with Rose Petal Eau de Parfum. This exquisite fragrance opens with delicate top notes of Bulgarian rose and bergamot, unfolding into a heart of jasmine and peony, and settling into a warm base of sandalwood and musk. A truly timeless scent for the modern woman.",
    ingredients: ["Bulgarian Rose", "Bergamot", "Jasmine", "Peony", "Sandalwood", "Musk"],
    features: ["Long-lasting scent", "Elegant glass bottle", "Perfect for gifting", "Vegan"],
    isBestSeller: true,
    isFeatured: true,
    discount: 17,
    tags: ["floral", "luxury", "long-lasting"],
  },
  {
    id: "4",
    name: "Silk Repair Hair Mask",
    brand: "Tressé",
    price: 42.0,
    image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80",
    category: "haircare",
    rating: 4.7,
    reviewCount: 156,
    stock: 80,
    shortDescription: "Deep conditioning mask that restores damaged hair to silky perfection.",
    fullDescription: "Revive your hair with our Silk Repair Hair Mask. This intensive treatment is formulated with argan oil, keratin, and silk proteins to deeply nourish, repair, and strengthen damaged hair. Use weekly for visibly smoother, shinier, and healthier-looking hair. Perfect for color-treated and heat-damaged hair.",
    ingredients: ["Argan Oil", "Keratin", "Silk Proteins", "Coconut Oil", "Vitamin B5"],
    features: ["Deep conditioning", "Repairs damage", "Color-safe", "Paraben-free"],
    isNewArrival: true,
    tags: ["repair", "hydrating", "salon-quality"],
  },
  {
    id: "5",
    name: "Hydra-Boost Moisturizer",
    brand: "Lumière",
    price: 55.0,
    image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=500&q=80",
    category: "skincare",
    rating: 4.5,
    reviewCount: 278,
    stock: 65,
    shortDescription: "48-hour hydrating moisturizer with hyaluronic acid and ceramides.",
    fullDescription: "Quench your skin's thirst with Hydra-Boost Moisturizer. This rich yet lightweight cream delivers intense 48-hour hydration thanks to a powerful blend of hyaluronic acid, ceramides, and squalane. It strengthens the skin barrier, locks in moisture, and leaves your skin feeling plump, smooth, and dewy all day long.",
    ingredients: ["Hyaluronic Acid", "Ceramides", "Squalane", "Glycerin", "Shea Butter"],
    features: ["48-hour hydration", "Strengthens skin barrier", "Non-comedogenic", "Fragrance-free"],
    isFeatured: true,
    tags: ["hydrating", "moisturizing", "sensitive-skin"],
  },
  {
    id: "6",
    name: "Flawless Foundation",
    brand: "Rouge Belle",
    price: 45.0,
    image: "https://images.unsplash.com/photo-1631214524020-7e18db9a8f92?w=500&q=80",
    category: "makeup",
    rating: 4.4,
    reviewCount: 198,
    stock: 90,
    shortDescription: "Medium to full coverage foundation with a natural satin finish.",
    fullDescription: "Achieve a flawless, second-skin finish with our Flawless Foundation. Available in 30 inclusive shades, this buildable formula provides medium to full coverage with a natural satin finish. Infused with SPF 25 and skin-loving ingredients, it blurs imperfections while letting your natural beauty shine through.",
    ingredients: ["SPF 25", "Hyaluronic Acid", "Vitamin E", "Silica"],
    features: ["30 shades", "SPF 25 protection", "Buildable coverage", "12-hour wear"],
    isNewArrival: true,
    isFeatured: true,
    tags: ["foundation", "full-coverage", "SPF"],
  },
  {
    id: "7",
    name: "Professional Brush Set",
    brand: "Artisan Beauty",
    price: 78.0,
    originalPrice: 95.0,
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80",
    category: "beauty-tools",
    rating: 4.8,
    reviewCount: 145,
    stock: 40,
    shortDescription: "12-piece professional makeup brush set with vegan synthetic bristles.",
    fullDescription: "Elevate your makeup routine with our Professional Brush Set. This curated collection of 12 essential brushes features ultra-soft vegan synthetic bristles that pick up and blend product flawlessly. Includes brushes for foundation, powder, contour, eyeshadow, and more. Comes in a luxurious rose gold travel case.",
    ingredients: [],
    features: ["12 essential brushes", "Vegan synthetic bristles", "Rose gold travel case", "Professional quality"],
    isBestSeller: true,
    discount: 18,
    tags: ["brushes", "tools", "professional"],
  },
  {
    id: "8",
    name: "Gentle Foam Cleanser",
    brand: "Lumière",
    price: 28.0,
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80",
    category: "skincare",
    rating: 4.6,
    reviewCount: 321,
    stock: 150,
    shortDescription: "pH-balanced gentle foam cleanser suitable for sensitive skin.",
    fullDescription: "Start your skincare routine right with our Gentle Foam Cleanser. This pH-balanced, sulfate-free formula creates a soft, creamy lather that effectively removes makeup, dirt, and impurities without stripping the skin. Enriched with chamomile and green tea extracts to soothe and calm sensitive skin.",
    ingredients: ["Chamomile Extract", "Green Tea", "Glycerin", "Aloe Vera", "Centella Asiatica"],
    features: ["pH-balanced", "Sulfate-free", "Gentle on sensitive skin", "Removes makeup effectively"],
    tags: ["cleanser", "gentle", "sensitive-skin"],
  },
  {
    id: "9",
    name: "Midnight Noir Perfume",
    brand: "Fleur Enchantée",
    price: 98.0,
    image: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80",
    category: "fragrance",
    rating: 4.7,
    reviewCount: 167,
    stock: 55,
    shortDescription: "A mysterious oriental fragrance with oud, vanilla, and amber.",
    fullDescription: "Embrace the allure of the night with Midnight Noir. This captivating oriental fragrance weaves together rich notes of oud and black orchid with warm undertones of vanilla, amber, and musk. Bold yet sophisticated, it leaves an unforgettable trail that commands attention.",
    ingredients: ["Oud", "Black Orchid", "Vanilla", "Amber", "Musk", "Patchouli"],
    features: ["Long-lasting", "Unisex appeal", "Luxury packaging", "Travel-friendly size available"],
    isNewArrival: true,
    tags: ["oriental", "luxury", "unisex"],
  },
  {
    id: "10",
    name: "Sun Shield SPF 50",
    brand: "Lumière",
    price: 38.0,
    image: "https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?w=500&q=80",
    category: "skincare",
    rating: 4.5,
    reviewCount: 289,
    stock: 100,
    shortDescription: "Lightweight, non-greasy SPF 50 sunscreen with skin-loving ingredients.",
    fullDescription: "Protect your skin every day with Sun Shield SPF 50. This lightweight, non-greasy formula provides broad-spectrum UVA/UVB protection while hydrating and nourishing the skin. Enriched with vitamin E and green tea extract, it works beautifully under makeup and leaves no white cast. Water-resistant for up to 80 minutes.",
    ingredients: ["Zinc Oxide", "Vitamin E", "Green Tea Extract", "Hyaluronic Acid", "Niacinamide"],
    features: ["SPF 50 broad spectrum", "No white cast", "Water-resistant", "Works under makeup"],
    isFeatured: true,
    tags: ["sunscreen", "protection", "daily-use"],
  },
  {
    id: "11",
    name: "Lash Volume Mascara",
    brand: "Rouge Belle",
    price: 26.0,
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&q=80",
    category: "makeup",
    rating: 4.3,
    reviewCount: 245,
    stock: 200,
    shortDescription: "Volumizing and lengthening mascara for dramatic, clump-free lashes.",
    fullDescription: "Get show-stopping lashes with our Lash Volume Mascara. The unique hourglass-shaped brush coats every lash from root to tip, delivering intense volume and length without clumping. The smudge-proof, long-wearing formula stays put all day and is easily removed with warm water.",
    ingredients: ["Beeswax", "Carnauba Wax", "Vitamin E", "Panthenol"],
    features: ["Volumizing + lengthening", "Clump-free", "Smudge-proof", "Easy removal"],
    tags: ["mascara", "volume", "long-wearing"],
  },
  {
    id: "12",
    name: "Keratin Smooth Shampoo",
    brand: "Tressé",
    price: 24.0,
    image: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80",
    category: "haircare",
    rating: 4.4,
    reviewCount: 178,
    stock: 130,
    shortDescription: "Smoothing shampoo with keratin to tame frizz and add shine.",
    fullDescription: "Say goodbye to frizz with our Keratin Smooth Shampoo. This sulfate-free formula is enriched with keratin proteins and argan oil to gently cleanse while smoothing the hair cuticle. Regular use results in noticeably smoother, shinier, and more manageable hair. Safe for color-treated hair.",
    ingredients: ["Keratin Protein", "Argan Oil", "Coconut Derivatives", "Aloe Vera"],
    features: ["Sulfate-free", "Anti-frizz", "Color-safe", "Adds shine"],
    tags: ["shampoo", "smoothing", "keratin"],
  },
  {
    id: "13",
    name: "Rose Quartz Face Roller",
    brand: "Artisan Beauty",
    price: 35.0,
    image: "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=500&q=80",
    category: "beauty-tools",
    rating: 4.6,
    reviewCount: 134,
    stock: 70,
    shortDescription: "Genuine rose quartz facial roller for lymphatic drainage and glow.",
    fullDescription: "Indulge in a spa-like experience at home with our Rose Quartz Face Roller. Crafted from genuine rose quartz stone, this dual-ended roller helps boost circulation, reduce puffiness, and promote lymphatic drainage. Use with your favorite serum or oil for enhanced product absorption and a naturally radiant complexion.",
    ingredients: [],
    features: ["Genuine rose quartz", "Dual-ended design", "Promotes circulation", "Reduces puffiness"],
    isNewArrival: true,
    isFeatured: true,
    tags: ["face-roller", "wellness", "self-care"],
  },
  {
    id: "14",
    name: "Glow Palette Eyeshadow",
    brand: "Rouge Belle",
    price: 52.0,
    originalPrice: 65.0,
    image: "https://images.unsplash.com/photo-1583241800698-e8ab01830a07?w=500&q=80",
    category: "makeup",
    rating: 4.7,
    reviewCount: 203,
    stock: 60,
    shortDescription: "12-shade eyeshadow palette with matte, shimmer, and glitter finishes.",
    fullDescription: "Create endless eye looks with our Glow Palette. This curated collection features 12 universally flattering shades in matte, shimmer, and glitter finishes. The buttery-soft formula blends effortlessly and delivers intense color payoff that lasts all day. From natural everyday looks to dramatic evening glam, this palette has it all.",
    ingredients: ["Talc", "Mica", "Dimethicone", "Vitamin E"],
    features: ["12 versatile shades", "3 finishes", "Highly pigmented", "Blendable formula"],
    isBestSeller: true,
    discount: 20,
    tags: ["eyeshadow", "palette", "shimmer"],
  },
  {
    id: "15",
    name: "Argan Oil Hair Serum",
    brand: "Tressé",
    price: 36.0,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500&q=80",
    category: "haircare",
    rating: 4.5,
    reviewCount: 192,
    stock: 85,
    shortDescription: "Lightweight argan oil serum for frizz control and brilliant shine.",
    fullDescription: "Tame flyaways and add brilliant shine with our Argan Oil Hair Serum. This lightweight, non-greasy formula is infused with pure Moroccan argan oil and vitamin E to nourish, protect, and smooth hair. Provides heat protection up to 450°F and helps prevent split ends. A little goes a long way!",
    ingredients: ["Moroccan Argan Oil", "Vitamin E", "Cyclomethicone", "Dimethiconol"],
    features: ["Frizz control", "Heat protection 450°F", "Non-greasy", "Prevents split ends"],
    tags: ["hair-serum", "argan-oil", "heat-protection"],
  },
  {
    id: "16",
    name: "Retinol Night Cream",
    brand: "Lumière",
    price: 72.0,
    originalPrice: 89.0,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
    category: "skincare",
    rating: 4.8,
    reviewCount: 267,
    stock: 50,
    shortDescription: "Anti-aging retinol night cream that reduces fine lines while you sleep.",
    fullDescription: "Wake up to younger-looking skin with our Retinol Night Cream. This potent yet gentle formula combines 0.5% retinol with peptides, ceramides, and squalane to accelerate cell turnover, reduce fine lines and wrinkles, and improve skin texture overnight. Dermatologist-tested and suitable for sensitive skin when used as directed.",
    ingredients: ["Retinol (0.5%)", "Peptides", "Ceramides", "Squalane", "Vitamin E"],
    features: ["Anti-aging", "Reduces fine lines", "Overnight repair", "Dermatologist-tested"],
    isBestSeller: true,
    isFeatured: true,
    discount: 19,
    tags: ["retinol", "anti-aging", "night-cream"],
  },
];

// ============================================
// Categories Data
// ============================================

export const categories: CategoryInfo[] = [
  {
    id: "skincare",
    name: "Cilt Bakımı",
    description: "Premium cilt bakım koleksiyonumuzla cildinizi besleyin, koruyun ve dönüştürün.",
    image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80",
    productCount: products.filter((p) => p.category === "skincare").length,
    icon: "✨",
  },
  {
    id: "makeup",
    name: "Makyaj",
    description: "Profesyonel makyaj ürünlerimizle kendinizi ifade edin.",
    image: "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=600&q=80",
    productCount: products.filter((p) => p.category === "makeup").length,
    icon: "💄",
  },
  {
    id: "fragrance",
    name: "Parfüm",
    description: "Özenle seçilmiş parfüm koleksiyonumuzda imza kokunuzu keşfedin.",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80",
    productCount: products.filter((p) => p.category === "fragrance").length,
    icon: "🌸",
  },
  {
    id: "haircare",
    name: "Saç Bakımı",
    description: "Parlak, sağlıklı ve güzel saçlar için salon kalitesinde saç bakımı.",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=80",
    productCount: products.filter((p) => p.category === "haircare").length,
    icon: "💇‍♀️",
  },
  {
    id: "bodycare",
    name: "Vücut Bakımı",
    description: "Pürüzsüz ve nemli bir cilt için lüks vücut bakım ürünleri.",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80",
    productCount: products.filter((p) => p.category === "bodycare").length,
    icon: "🧴",
  },
];

// ============================================
// Testimonials Data
// ============================================

export const testimonials: Testimonial[] = [
  {
    id: "1",
    name: "Sophia Laurent",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80",
    rating: 5,
    comment: "The Radiance Glow Serum completely transformed my skin! After just two weeks, my dark spots faded and my complexion looks so much brighter. Absolutely love it!",
    product: "Radiance Glow Serum",
  },
  {
    id: "2",
    name: "Emma Chen",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80",
    rating: 5,
    comment: "The Velvet Matte Lipstick is my holy grail! The color payoff is incredible and it actually stays on all day. I've never found a lipstick this comfortable in a matte formula.",
    product: "Velvet Matte Lipstick",
  },
  {
    id: "3",
    name: "Isabella Rose",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&q=80",
    rating: 5,
    comment: "Rose Petal Eau de Parfum is absolutely divine. I get compliments everywhere I go! The scent is sophisticated, feminine, and lasts from morning to night.",
    product: "Rose Petal Eau de Parfum",
  },
];

// ============================================
// Helper Functions
// ============================================

export function getProductById(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export function getProductsByCategory(category: string): Product[] {
  return products.filter((p) => p.category === category);
}

export function getFeaturedProducts(): Product[] {
  return products.filter((p) => p.isFeatured);
}

export function getBestSellers(): Product[] {
  return products.filter((p) => p.isBestSeller);
}

export function getNewArrivals(): Product[] {
  return products.filter((p) => p.isNewArrival);
}

export function searchProducts(query: string): Product[] {
  const lower = query.toLowerCase();
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      p.brand.toLowerCase().includes(lower) ||
      p.category.toLowerCase().includes(lower) ||
      p.shortDescription.toLowerCase().includes(lower)
  );
}
