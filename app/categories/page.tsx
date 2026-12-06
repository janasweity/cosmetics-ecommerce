import Link from "next/link";
import { categories, products } from "@/lib/data";
import SectionTitle from "@/components/ui/SectionTitle";

// ============================================
// Categories Page
// ============================================

export default function CategoriesPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-secondary via-bg to-rose-light py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Kategoriye Göre Alışveriş"
            subtitle="Güzellik ihtiyaçlarına göre düzenlenmiş özenle seçilmiş koleksiyonumuza göz atın"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="space-y-8">
          {categories.map((cat, i) => {
            const catProducts = products.filter((p) => p.category === cat.id);
            return (
              <Link
                key={cat.id}
                href={`/products?category=${cat.id}`}
                className="group block bg-bg-card rounded-2xl border border-border-light overflow-hidden hover-lift"
              >
                <div className={`flex flex-col ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}>
                  {/* Image */}
                  <div className="md:w-2/5 aspect-video md:aspect-auto overflow-hidden">
                    <img
                      src={cat.image}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Content */}
                  <div className="md:w-3/5 p-6 md:p-10 flex flex-col justify-center">
                    <span className="text-4xl mb-3">{cat.icon}</span>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-text mb-3">
                      {cat.name}
                    </h2>
                    <p className="text-text-light leading-relaxed mb-4 max-w-lg">
                      {cat.description}
                    </p>
                    <p className="text-sm text-text-muted mb-6">
                      {cat.productCount} ürün mevcut
                    </p>

                    {/* Preview mini images */}
                    <div className="flex items-center gap-2 mb-6">
                      {catProducts.slice(0, 4).map((p) => (
                        <img
                          key={p.id}
                          src={p.image}
                          alt={p.name}
                          className="w-12 h-12 rounded-lg object-cover border-2 border-white shadow-sm"
                        />
                      ))}
                      {catProducts.length > 4 && (
                        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center text-xs font-medium text-text-muted border-2 border-white">
                          +{catProducts.length - 4}
                        </div>
                      )}
                    </div>

                    <span className="inline-flex items-center gap-2 text-primary font-medium text-sm group-hover:gap-3 transition-all">
                      {cat.name} Alışverişi
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
