"use client";

import { useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { Product } from "@/types/product";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import Rating from "@/components/ui/Rating";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ProductCard from "@/components/ProductCard";
import SectionTitle from "@/components/ui/SectionTitle";
import ReviewForm from "./ReviewForm";
import { formatCurrency } from "@/lib/formatCurrency";
import { hasActiveDiscount, getEffectivePrice } from "@/lib/discount";

// ============================================
// Product Detail Client Component
// ============================================

interface ProductReview {
  id: number;
  rating: number;
  title?: string | null;
  comment: string;
  createdAt: string;
  userName: string;
}

interface Props {
  product: Product & { reviews?: ProductReview[] };
  relatedProducts: Product[];
}

export default function ProductDetailClient({ product, relatedProducts }: Props) {
  const reviews = product.reviews ?? [];
  const reviewCount = reviews.length;
  const averageRating =
    reviewCount > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
      : 0;

  const [quantity, setQuantity] = useState(1);
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [mounted, setMounted] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);

  const inCart = isInCart(product.id);
  const inWishlist = isInWishlist(product.id);
  const discounted = hasActiveDiscount(product);
  const effectivePrice = getEffectivePrice(product);
  const outOfStock = product.stock <= 0;
  const atStockLimit = quantity >= product.stock;

  const handleAddToCart = async () => {
    setStockError(null);
    // Stock is enforced on the server; this only surfaces the message to the user.
    const result = await addToCart(product, quantity);
    if (!result.ok) {
      setStockError(result.error ?? "Ürün sepete eklenemedi");
    }
  };

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="bg-secondary/30 border-b border-border-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="flex items-center gap-2 text-sm text-text-muted">
            <Link href="/" className="hover:text-primary transition-colors">Ana Sayfa</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-primary transition-colors">Ürünler</Link>
            <span>/</span>
            <Link href={`/products?category=${product.category}`} className="hover:text-primary transition-colors">
              {({skincare: "Cilt Bakımı", makeup: "Makyaj", haircare: "Saç Bakımı", fragrance: "Parfüm", "beauty-tools": "Güzellik Aletleri", "beauty tools": "Güzellik Aletleri", bodycare: "Vücut Bakımı", "body care": "Vücut Bakımı"} as Record<string,string>)[product.category?.toLowerCase?.()] || product.category.replace("-", " ")}
            </Link>
            <span>/</span>
            <span className="text-text font-medium">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Product Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
          {/* Image */}
          <div className="relative">
            <div className="aspect-square rounded-3xl overflow-hidden bg-secondary/30">
              <ProductImage
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {discounted ? (
                <Badge variant="error">%{product.discountPercentage} İndirim</Badge>
              ) : product.discount ? (
                <Badge variant="error">-%{product.discount} İNDİRİM</Badge>
              ) : null}
              {product.isNewArrival && <Badge variant="success">Yeni</Badge>}
              {product.isBestSeller && <Badge variant="rose">Çok Satan</Badge>}
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <p className="text-sm font-medium text-primary uppercase tracking-widest mb-2">
              {product.brand}
            </p>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-text mb-4">
              {product.name}
            </h1>

            {reviewCount > 0 ? (
              <div className="flex items-center gap-2">
                <Rating rating={averageRating} reviewCount={reviewCount} size="lg" />
                <span className="text-sm text-text-muted">
                  ({reviewCount} değerlendirme)
                </span>
              </div>
            ) : (
              <p className="text-sm text-text-muted">Henüz değerlendirme yapılmamış</p>
            )}

            {/* Price */}
            <div className="flex items-center gap-3 mt-6">
              <span className={`text-3xl font-bold ${discounted ? "text-primary" : "text-text"}`}>
                {formatCurrency(effectivePrice)}
              </span>
              {discounted ? (
                <>
                  <span className="text-lg text-text-muted line-through">
                    {formatCurrency(product.price)}
                  </span>
                  <Badge variant="error">
                    {formatCurrency(product.price - effectivePrice)} Tasarruf
                  </Badge>
                </>
              ) : product.originalPrice ? (
                <>
                  <span className="text-lg text-text-muted line-through">
                    {formatCurrency(product.originalPrice)}
                  </span>
                  <Badge variant="error">
                    {formatCurrency(product.originalPrice - product.price)} Tasarruf
                  </Badge>
                </>
              ) : null}
            </div>

            {/* Description */}
            <p className="mt-6 text-text-light leading-relaxed">
  {/* @ts-ignore */}
  {product.description || (product as any).fullDescription}
</p>
            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-text mb-3">Öne Çıkan Özellikler</h3>
                <div className="grid grid-cols-2 gap-2">
                  {product.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-text-light">
                      <svg className="w-4 h-4 text-success shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Ingredients */}
            {product.ingredients && product.ingredients.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-text mb-3">Temel İçerikler</h3>
                <div className="flex flex-wrap gap-2">
                  {product.ingredients.map((ingredient, i) => (
                    <span
                      key={i}
                      className="px-3 py-1.5 bg-secondary/50 text-text-light text-xs rounded-full border border-border-light"
                    >
                      {ingredient}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Stock Status */}
            <div className="mt-6 flex items-center gap-2 text-sm">
              {product.stock > 0 ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-success" />
                  <span className="text-success font-medium">Stokta Var</span>
                  <span className="text-text-muted">({product.stock} adet mevcut)</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-error" />
                  <span className="text-error font-medium">Stokta Yok</span>
                </>
              )}
            </div>

            {/* Quantity + Add to Cart */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              {/* Quantity Selector */}
              <div className="flex items-center border border-border rounded-full overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-3 text-text-light hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="px-6 py-3 text-sm font-medium text-text min-w-[50px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={outOfStock || atStockLimit}
                  className="px-4 py-3 text-text-light hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-text-light disabled:hover:bg-transparent"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>

              <Button
                onClick={handleAddToCart}
                disabled={inCart || outOfStock}
                size="lg"
                className="flex-1"
              >
                {outOfStock ? "Stokta Yok" : inCart ? "✓ Sepete Eklendi" : "Sepete Ekle"}
              </Button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`p-3.5 rounded-full border transition-all cursor-pointer shrink-0
                  ${inWishlist
                    ? "bg-rose text-white border-rose"
                    : "border-border text-text-light hover:border-rose hover:text-rose"
                  }`}
                aria-label={inWishlist ? "İstek listesinden çıkar" : "İstek listesine ekle"}
              >
                <svg className="w-5 h-5" fill={inWishlist ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </button>
            </div>

            {/* Stock messages */}
            {outOfStock ? (
              <p className="mt-3 text-sm font-medium text-error">Stokta yok</p>
            ) : atStockLimit ? (
              <p className="mt-3 text-sm text-text-muted">Maksimum stok adedine ulaştınız</p>
            ) : null}
            {stockError && (
              <p className="mt-3 text-sm font-medium text-error">{stockError}</p>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-20">
          <div className="flex items-center gap-3 mb-8">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-text">
              Değerlendirmeler
            </h2>
            {reviewCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/40 border border-border-light">
                <Rating rating={averageRating} size="sm" showCount={false} />
                <span className="text-sm text-text-muted">/ {reviewCount}</span>
              </div>
            )}
          </div>

          {reviewCount === 0 ? (
            <div className="rounded-2xl border border-border-light bg-secondary/20 py-12 text-center">
              <p className="text-text-muted">Henüz değerlendirme yapılmamış</p>
              <p className="text-sm text-text-muted mt-1">
                Bu ürünü ilk değerlendiren siz olun.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-2xl border border-border-light bg-white/60 p-5 transition-shadow hover:shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
                      {review.userName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-text truncate">
                          {review.userName}
                        </span>
                        <span className="text-xs text-text-muted shrink-0">
                          {new Date(review.createdAt).toLocaleDateString("tr-TR", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <div className="mt-1">
                        <Rating rating={review.rating} size="sm" showCount={false} />
                      </div>
                      {review.title && (
                        <p className="mt-2 text-sm font-semibold text-text">
                          {review.title}
                        </p>
                      )}
                      <p className="mt-2 text-sm text-text-light leading-relaxed">
                        {review.comment}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Review submission form */}
          <div className="mt-10 max-w-2xl">
            <ReviewForm productId={Number(product.id)} />
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <SectionTitle
              title="Bunları da Beğenebilirsiniz"
              subtitle="Aynı kategorideki diğer ürünleri keşfedin"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
