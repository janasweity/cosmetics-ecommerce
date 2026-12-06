"use client";

import { Suspense, useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import SectionTitle from "@/components/ui/SectionTitle";
import { Product } from "@/types/product";

// ============================================
// Inner component — uses useSearchParams so
// it MUST be inside a <Suspense> boundary
// ============================================
function ProductsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const searchParam = searchParams.get("search") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>(
    categoryParam || "all"
  );
  const [searchQuery, setSearchQuery] = useState(searchParam);
  const [sortBy, setSortBy] = useState("featured");

  // Load products from the database API on mount
  useEffect(() => {
    fetch("/api/products?limit=200")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
        return res.json();
      })
      .then((json) => {
        if (!json.success) throw new Error("API returned an error");
        const mapped: Product[] = (json.data || []).map((p: any) => ({
          id: String(p.id),
          name: p.name,
          description: p.description,
          shortDescription: p.shortDescription || p.description,
          fullDescription: p.description,
          price: p.price,
          image: p.image,
          imageUrl: p.image,
          category: p.category as Product["category"],
          inStock: (p.stock ?? 0) > 0,
          brand: p.brand || "Glamour",
          rating: p.rating || 0,
          reviewCount: p.reviewCount ?? 0,
          stock: p.stock ?? 0,
          isBestSeller: p.isBestSeller,
          isNewArrival: p.isNewArrival,
          isFeatured: p.isFeatured,
          discountActive: p.discountActive,
          discountPercentage: p.discountPercentage,
          tags: p.tags ? p.tags.split(",").map((t: string) => t.trim()) : [],
        }));
        console.log(`Loaded ${mapped.length} products from API`);
        setProducts(mapped);
      })
      .catch((err) => {
        console.error("Failed to load products:", err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  // Unique categories derived from CSV
  const uniqueCategories = useMemo(() => {
    const seen = new Set<string>();
    products.forEach((p) => {
      if (p.category) seen.add(p.category);
    });
    return Array.from(seen).sort();
  }, [products]);

  // Filter + Sort
  const filtered = useMemo(() => {
    let result = [...products];

    if (selectedCategory && selectedCategory !== "all") {
      result = result.filter(
        (p) =>
          p.category &&
          p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchQuery.trim()) {
      const lower = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(lower) ||
          (p.description && p.description.toLowerCase().includes(lower)) ||
          (p.category && p.category.toLowerCase().includes(lower))
      );
    }

    switch (sortBy) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        result.sort((a, b) => Number(b.id) - Number(a.id));
        break;
      default:
        result.sort((a, b) => Number(a.id) - Number(b.id));
    }

    return result;
  }, [products, selectedCategory, searchQuery, sortBy]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <p className="text-red-500 font-semibold">Ürünler yüklenemedi</p>
        <p className="text-sm text-gray-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Search + Sort bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ürün ara..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="px-4 py-2.5 bg-white border border-border rounded-full text-sm focus:outline-none"
        >
          <option value="featured">Öne Çıkanlar</option>
          <option value="newest">En Yeniler</option>
          <option value="price-low">Fiyat: Düşükten Yükseğe</option>
          <option value="price-high">Fiyat: Yüksekten Düşüğe</option>
        </select>
      </div>

      {/* Dynamic Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
            selectedCategory === "all"
              ? "bg-primary text-white"
              : "bg-white border border-border hover:border-primary"
          }`}
        >
          Tüm Ürünler
        </button>
        {uniqueCategories.map((cat) => {
          const TR: Record<string, string> = {
            skincare: "Cilt Bakımı",
            makeup: "Makyaj",
            haircare: "Saç Bakımı",
            fragrance: "Parfüm",
            "beauty-tools": "Güzellik Aletleri",
            "beauty tools": "Güzellik Aletleri",
            bodycare: "Vücut Bakımı",
            "body care": "Vücut Bakımı",
          };
          const label = TR[cat.toLowerCase()] || cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                selectedCategory.toLowerCase() === cat.toLowerCase()
                  ? "bg-primary text-white"
                  : "bg-white border border-border hover:border-primary"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <h3 className="text-xl font-semibold mb-2">Ürün bulunamadı</h3>
          <p className="text-gray-500">
            Filtrelerinizi değiştirmeyi veya başka bir şey aramayı deneyin.
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================
// Page wrapper — provides the Suspense boundary
// required by Next.js 15 for useSearchParams
// ============================================
export default function ProductsPage() {
  return (
    <div className="min-h-screen">
      {/* Hero header */}
      <div className="bg-gradient-to-br from-secondary via-bg to-rose-light py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Premium Ürünlerimiz"
            subtitle="Lüks güzellik ürünlerinden oluşan tam koleksiyonumuzu keşfedin"
          />
        </div>
      </div>

      {/* Grid content wrapped in Suspense (required for useSearchParams in Next.js 15) */}
      <Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
          </div>
        }
      >
        <ProductsContent />
      </Suspense>
    </div>
  );
}