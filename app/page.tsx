"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { categories, testimonials } from "@/lib/data";
import SectionTitle from "@/components/ui/SectionTitle";
import ProductCard from "@/components/ProductCard";
import ProductSlider from "@/components/ProductSlider";

// ============================================
// Home Page
// ============================================

export default function HomePage() {
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Infinite Scroll State for Best Sellers
  const [bestSellers, setBestSellers] = useState<any[]>([]);
  const [bsPage, setBsPage] = useState(1);
  const [bsHasMore, setBsHasMore] = useState(true);
  const [bsLoading, setBsLoading] = useState(false);

  // Initial products fetch (for Categories and New Arrivals)
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        if (data.success) {
          setDbProducts(data.data);
        }
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  // Initial Load for Best Sellers
  useEffect(() => {
    async function fetchBestSellers() {
      setBsLoading(true);
      try {
        const res = await fetch(`/api/products?isBestSeller=true&page=1&limit=20`);
        const data = await res.json();
        if (data.success) {
          setBestSellers(data.data);
          setBsHasMore(data.pagination.hasMore);
        }
      } catch (error) {
        console.error("Failed to fetch best sellers:", error);
      } finally {
        setBsLoading(false);
      }
    }
    fetchBestSellers();
  }, []);

  const newArrivals = dbProducts.filter((p) => p.isNewArrival).length > 0
    ? dbProducts.filter((p) => p.isNewArrival)
    : dbProducts.slice(0, 4);

  if (loading && dbProducts.length === 0 && bestSellers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <>
      {/* ===== HERO SECTION ===== */}
      <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-bg to-rose-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary-dark text-sm font-medium rounded-full mb-6">
                ✨ Yeni Koleksiyon 2026
              </span>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-text leading-tight">
                Doğal Güzelliğinizi
                <span className="text-gradient block">Keşfedin</span>
              </h1>
              <p className="mt-6 text-lg text-text-light max-w-lg leading-relaxed">
                Doğal ışıltınızı artırmak için tasarlanmış premium kozmetik ve cilt bakım
                ürünlerinden oluşan özenle seçilmiş koleksiyonumuzu keşfedin.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  href="/products"
                  className="px-8 py-3.5 bg-primary text-white rounded-full font-medium hover:bg-primary-dark transition-all shadow-md hover:shadow-lg active:scale-[0.97]"
                >
                  Şimdi Alışveriş Yap
                </Link>
                <Link
                  href="/categories"
                  className="px-8 py-3.5 border-2 border-primary text-primary rounded-full font-medium hover:bg-primary hover:text-white transition-all"
                >
                  Kategorileri Keşfet
                </Link>
              </div>
            </div>
            <div className="relative hidden md:block">
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-rose/20 rounded-full blur-3xl" />
                <img
                  src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80"
                  alt="Luxury cosmetics collection"
                  className="relative rounded-3xl object-cover w-full h-full shadow-2xl"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CATEGORY CARDS ===== */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Kategoriye Göre Alışveriş"
            subtitle="Güzellik rutininiz için mükemmel ürünleri bulun"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6">
            {categories.map((cat, i) => {
              const count = dbProducts.filter(
                (p) => p.category && p.category.toLowerCase() === cat.id.toLowerCase()
              ).length;
              
              return (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.id}`}
                  className="group relative overflow-hidden rounded-2xl aspect-[3/4] hover-lift"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <span className="text-2xl mb-1 block">{cat.icon}</span>
                    <h3 className="font-display text-lg font-semibold text-white">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-white/70 mt-0.5">
                      {count} Ürün
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>


      {/* ===== BEST SELLERS (Infinite Scroller) ===== */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Çok Satanlar"
            subtitle="Müşterilerimizin hayran kaldığı en popüler ürünlerimiz"
          />
          
          <ProductSlider products={bestSellers} />
          
        </div>
      </section>

      {/* ===== PROMO BANNER ===== */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-primary-dark via-primary to-rose p-10 md:p-16">
            <div className="relative z-10 max-w-lg">
              <span className="inline-block px-3 py-1 bg-white/20 text-white text-sm font-medium rounded-full mb-4">
                Sınırlı Süreli Teklif
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-4">
                İlk Siparişinizde %20 İndirim
              </h2>
              <p className="text-white/80 text-lg mb-8">
                Güzellik topluluğumuza katılın; özel indirimler, yeni gelenlere erken erişim ve kişiselleştirilmiş önerilerin tadını çıkarın.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center px-8 py-3.5 bg-white text-primary-dark rounded-full font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                Hemen Kaydol
              </Link>
            </div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/3 translate-x-1/3" />
          </div>
        </div>
      </section>

      {/* ===== NEW ARRIVALS ===== */}
      {newArrivals.length > 0 && (
        <section className="py-20 bg-secondary/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionTitle
              title="Yeni Gelenler"
              subtitle="En son güzellik yeniliklerimizi ilk deneyenlerden olun"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== TESTIMONIALS ===== */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Müşterilerimiz Ne Diyor"
            subtitle="Gerçek güzellik tutkunlarından gerçek yorumlar"
          />
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="bg-bg-card rounded-2xl p-6 border border-border-light hover-lift"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(t.rating)].map((_, i) => (
                    <svg key={i} className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="text-text-light text-sm leading-relaxed mb-4 italic">
                  &ldquo;{t.comment}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-text">{t.name}</p>
                    <p className="text-xs text-text-muted">{t.product} hakkında</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}