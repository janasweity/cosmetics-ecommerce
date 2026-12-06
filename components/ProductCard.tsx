"use client";

import { useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { Product } from "@/types/product";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import Rating from "@/components/ui/Rating";
import Badge from "@/components/ui/Badge";
import { formatCurrency } from "@/lib/formatCurrency";
import { hasActiveDiscount, getEffectivePrice } from "@/lib/discount";

// ============================================
// Product Card Component
// ============================================

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  // Out of stock when stock is 0 (falls back to the CSV-sourced inStock flag).
  const isOutOfStock = (product.stock ?? 0) <= 0 || product.inStock === false;
  const { addToCart, isInCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const [stockError, setStockError] = useState<string | null>(null);

  const inCart = isInCart(product.id);
  const inWishlist = isInWishlist(product.id);
  const discounted = hasActiveDiscount(product);
  const effectivePrice = getEffectivePrice(product);

  const handleAddToCart = async () => {
    setStockError(null);
    const result = await addToCart(product);
    if (!result.ok) {
      setStockError(result.error ?? "Ürün sepete eklenemedi");
    }
  };

  return (
    <div className="group bg-bg-card rounded-2xl border border-border-light overflow-hidden hover-lift">
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-secondary/30">
        <Link href={`/products/${product.id}`}>
          <ProductImage
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discounted ? (
            <Badge variant="error">%{product.discountPercentage} İndirim</Badge>
          ) : product.discount ? (
            <Badge variant="error">-{product.discount}%</Badge>
          ) : null}
          {product.isNewArrival && <Badge variant="success">Yeni</Badge>}
          {product.isBestSeller && <Badge variant="rose">Çok Satan</Badge>}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product)}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer
            ${inWishlist
              ? "bg-rose text-white shadow-md"
              : "bg-white/80 text-text-light hover:bg-rose hover:text-white shadow-sm"
            }`}
          aria-label={inWishlist ? "İstek listesinden çıkar" : "İstek listesine ekle"}
        >
          <svg className="w-4.5 h-4.5" fill={inWishlist ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {/* Quick View Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 pointer-events-none" />
      </div>

      {/* Content */}
      <div className="p-4">
        <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">
          {product.brand}
        </p>
        <Link href={`/products/${product.id}`}>
          <h3 className="font-medium text-text text-sm leading-snug mb-1 hover:text-primary transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        {product.description && (
          <p className="text-xs text-text-muted leading-snug line-clamp-2 mb-1">
            {product.description}
          </p>
        )}

        <Rating rating={product.rating} reviewCount={product.reviewCount} size="sm" />

        {/* Price */}
        <div className="flex items-center gap-2 mt-2.5 mb-3">
          <span className={`text-lg font-bold ${discounted ? "text-primary" : "text-text"}`}>
            {formatCurrency(effectivePrice)}
          </span>
          {discounted ? (
            <span className="text-sm text-text-muted line-through">
              {formatCurrency(product.price)}
            </span>
          ) : product.originalPrice ? (
            <span className="text-sm text-text-muted line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          ) : null}
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={inCart || isOutOfStock}
          className={`w-full py-2.5 rounded-full text-sm font-medium transition-all duration-300
            ${isOutOfStock
              ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
              : inCart
              ? "bg-success/10 text-success border border-success/20 cursor-default"
              : "bg-primary text-white hover:bg-primary-dark active:scale-[0.97] shadow-sm cursor-pointer"
            }`}
        >
          {isOutOfStock ? (
            "Stokta Yok"
          ) : inCart ? (
            <span className="flex items-center justify-center gap-1.5">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Sepette
            </span>
          ) : (
            "Sepete Ekle"
          )}
        </button>

        {/* Stock message (server-enforced) */}
        {stockError && (
          <p className="mt-2 text-xs text-error text-center">{stockError}</p>
        )}
      </div>
    </div>
  );
}
