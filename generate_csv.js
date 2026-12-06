const fs = require('fs');

const products = [
  ["Radiance Vitamin C Serum", "A potent 15% Vitamin C serum that brightens dark spots and evens skin tone for a luminous glow.", 45.00, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", "Skincare"],
  ["Velvet Matte Liquid Lipstick", "Long-lasting, transfer-proof liquid lipstick that dries to a comfortable, flawless matte finish.", 22.50, "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80", "Makeup"],
  ["Hydra-Quench Daily Moisturizer", "Lightweight gel-cream infused with hyaluronic acid to lock in moisture for 48 hours.", 32.00, "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=500&q=80", "Skincare"],
  ["Argan Oil Hair Repair Mask", "Intensive deep conditioning treatment that restores shine and repairs damaged, color-treated hair.", 28.00, "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80", "Haircare"],
  ["Midnight Rose Eau de Parfum", "A seductive blend of dark rose, vanilla, and oud for a mysterious and long-lasting evening fragrance.", 95.00, "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80", "Fragrance"],
  ["Professional Brush Set", "A 12-piece luxury makeup brush set featuring ultra-soft synthetic bristles and a travel case.", 55.00, "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80", "Beauty Tools"],
  ["Gentle Foaming Cleanser", "A pH-balanced face wash that removes makeup and impurities without stripping your skin's natural oils.", 18.00, "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80", "Skincare"],
  ["Ocean Breeze Body Mist", "Refreshing and light body spray with notes of sea salt, coconut, and tropical citrus.", 15.00, "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80", "Fragrance"],
  ["Flawless Finish Foundation", "Medium to full coverage foundation that blurs pores and leaves a natural satin finish.", 38.00, "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&q=80", "Makeup"],
  ["Rose Quartz Facial Roller", "Dual-ended rose quartz roller to reduce puffiness, boost circulation, and promote lymphatic drainage.", 24.00, "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=500&q=80", "Beauty Tools"],
  ["Volumizing Lash Mascara", "Carbon black mascara with an hourglass brush to lift, curl, and add dramatic volume to every lash.", 20.00, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", "Makeup"],
  ["Lavender Dream Bath Bomb", "Relaxing bath bomb enriched with essential oils and shea butter for a spa-like soak.", 8.50, "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80", "Bodycare"],
  ["AHA/BHA Exfoliating Toner", "Gentle chemical exfoliator that clears pores, reduces texture, and reveals glowing skin.", 26.00, "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=500&q=80", "Skincare"],
  ["Silk Press Heat Protectant", "Weightless spray that protects hair from heat damage up to 450 degrees while adding brilliant shine.", 22.00, "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80", "Haircare"],
  ["Golden Hour Highlighter", "Liquid illuminating drops that blend seamlessly for a sun-kissed, dewy glow.", 25.00, "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80", "Makeup"],
  ["Deep Cleanse Clay Mask", "Bentonite clay mask that draws out toxins and minimizes the appearance of large pores.", 19.50, "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80", "Skincare"],
  ["Citrus Zing Body Wash", "Energizing shower gel infused with grapefruit and orange extracts to awaken your senses.", 12.00, "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80", "Bodycare"],
  ["Color Protect Shampoo", "Sulfate-free shampoo designed to cleanse gently while preventing your hair color from fading.", 21.00, "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80", "Haircare"],
  ["Nude Awakening Eyeshadow Palette", "12 highly pigmented neutral shades ranging from soft mattes to dazzling shimmers.", 42.00, "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&q=80", "Makeup"],
  ["Micro-Precision Eyeliner", "Waterproof liquid eyeliner with a fine felt tip for creating the perfect, sharp winged look.", 16.00, "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=500&q=80", "Makeup"],
  ["Overnight Renewal Eye Cream", "Rich eye cream formulated with retinol to smooth fine lines and reduce dark circles while you sleep.", 35.00, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", "Skincare"],
  ["Vanilla Bean Body Butter", "Thick, whipped body butter made with raw shea butter for intense, all-day moisturization.", 24.00, "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80", "Bodycare"],
  ["Keratin Smoothing Conditioner", "Detangling conditioner that smooths the hair cuticle to eliminate frizz and flyaways.", 21.00, "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=500&q=80", "Haircare"],
  ["SPF 50 Invisible Sunscreen", "Broad-spectrum facial sunscreen that melts into the skin leaving absolutely no white cast.", 29.00, "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80", "Skincare"],
  ["Signature Spring Perfume", "A fresh, blooming bouquet of jasmine, peony, and white musk. Perfect for everyday wear.", 85.00, "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80", "Fragrance"],
  ["Pore-Blurring Primer", "Silicone-free makeup primer that grips foundation and creates a perfectly smooth canvas.", 28.00, "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80", "Makeup"],
  ["Coffee Bean Body Scrub", "Invigorating body scrub that exfoliates dead skin cells and helps improve skin elasticity.", 18.50, "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80", "Bodycare"],
  ["Root Lift Dry Shampoo", "Oil-absorbing spray that instantly refreshes hair and adds massive volume at the roots.", 14.00, "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80", "Haircare"],
  ["Peachy Keen Blush", "A silky powder blush that delivers a natural, buildable flush of color to the cheeks.", 22.00, "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&q=80", "Makeup"],
  ["Soothing Aloe Gel", "Pure aloe vera gel to calm irritated skin, soothe sunburns, and provide lightweight hydration.", 12.00, "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=500&q=80", "Skincare"],
  ["Texturizing Sea Salt Spray", "Hair styling spray that creates effortless, beachy waves with a flexible hold.", 19.00, "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", "Haircare"],
  ["Color-Correcting Concealer", "Creamy, high-coverage concealer that brightens under-eyes and hides blemishes completely.", 20.00, "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=500&q=80", "Makeup"],
  ["Jojoba Cuticle Oil", "Nourishing oil blend to soften dry cuticles and strengthen natural nails.", 11.00, "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=500&q=80", "Bodycare"],
  ["Makeup Sponge Set", "Set of three latex-free blending sponges for flawless foundation and concealer application.", 15.00, "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=500&q=80", "Beauty Tools"],
  ["All-Day Setting Spray", "A weightless mist that locks makeup in place for up to 16 hours without melting or fading.", 26.00, "https://images.unsplash.com/photo-1541643600914-78b084683601?w=500&q=80", "Makeup"],
  ["Minty Fresh Lip Balm", "Hydrating beeswax lip balm infused with cooling peppermint oil to soothe chapped lips.", 6.50, "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=500&q=80", "Skincare"],
  ["Intense Hydration Hair Serum", "Frizz-fighting serum that seals split ends and leaves hair looking incredibly glossy.", 24.00, "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=500&q=80", "Haircare"],
  ["Eucalyptus Bath Salts", "Mineral-rich Epsom salts infused with eucalyptus to relax sore muscles and clear the mind.", 14.50, "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=500&q=80", "Bodycare"],
  ["Lash Curler Elite", "Ergonomically designed eyelash curler that provides a long-lasting, dramatic lift without pinching.", 18.00, "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=500&q=80", "Beauty Tools"],
  ["Charcoal Nose Strips", "Deep-cleansing pore strips that instantly remove blackheads and unclog pores.", 10.00, "https://images.unsplash.com/photo-1590439471364-192aa70c0b53?w=500&q=80", "Skincare"]
];

let csvContent = 'name,description,price,imageUrl,category,inStock\n';

for (const product of products) {
  const stock = Math.floor(Math.random() * 80) + 20; // random stock between 20 and 100
  csvContent += `"${product[0]}","${product[1]}",${product[2].toFixed(2)},${product[3]},${product[4]},${stock}\n`;
}

fs.writeFileSync('products.csv', csvContent);
console.log('Generated 40 unique cosmetics products');
