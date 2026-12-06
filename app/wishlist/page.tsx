"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useWishlist } from "@/lib/wishlist-context";
import { useCart } from "@/lib/cart-context";
import Button from "@/components/ui/Button";
import Rating from "@/components/ui/Rating";
import { formatCurrency } from "@/lib/formatCurrency";
import { hasActiveDiscount, getEffectivePrice } from "@/lib/discount";

// ============================================
// Wishlist Page
// ============================================

export default function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center py-20 px-4">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-rose-light flex items-center justify-center">
            <svg className="w-12 h-12 text-rose" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold text-text mb-3">
            İstek Listeniz Boş
          </h2>
          <p className="text-text-muted mb-8 max-w-md mx-auto">
            Favori ürünlerinizi sonra kolayca erişmek için burada kaydedin. Göz atmaya başlayın ve kalp ikonuna tıklayın!
          </p>
          <Link href="/products">
            <Button size="lg">Ürünleri Keşfet</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-secondary via-bg to-rose-light py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-text text-center">
            İstek Listem
          </h1>
          <p className="text-center text-text-muted mt-2">
            {items.length} ürün kaydedildi
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((product) => (
            <div key={product.id} className="bg-bg-card rounded-2xl border border-border-light overflow-hidden hover-lift">
              <div className="relative aspect-square overflow-hidden bg-secondary/30">
                <Link href={`/products/${product.id}`}>
                  <ProductImage src={product.image} alt={product.name} className="w-full h-full object-cover" />
                </Link>
                <button
                  onClick={() => removeFromWishlist(product.id)}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-rose text-white flex items-center justify-center shadow-md hover:bg-error transition-colors cursor-pointer"
                  aria-label="İstek listesinden çıkar"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-4">
                <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">{product.brand}</p>
                <Link href={`/products/${product.id}`}>
                  <h3 className="font-medium text-text text-sm hover:text-primary transition-colors mb-2">{product.name}</h3>
                </Link>
                <Rating rating={product.rating} reviewCount={product.reviewCount} size="sm" />
                <div className="flex items-center gap-2 mt-2 mb-3">
                  <p className={`text-lg font-bold ${hasActiveDiscount(product) ? "text-primary" : "text-text"}`}>{formatCurrency(getEffectivePrice(product))}</p>
                  {hasActiveDiscount(product) && (
                    <span className="text-sm text-text-muted line-through">{formatCurrency(product.price)}</span>
                  )}
                </div>
                <button
                  onClick={() => addToCart(product)}
                  disabled={isInCart(product.id)}
                  className={`w-full py-2.5 rounded-full text-sm font-medium transition-all cursor-pointer
                    ${isInCart(product.id)
                      ? "bg-success/10 text-success border border-success/20"
                      : "bg-primary text-white hover:bg-primary-dark shadow-sm"
                    }`}
                >
                  {isInCart(product.id) ? "✓ Sepette" : "Sepete Ekle"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
