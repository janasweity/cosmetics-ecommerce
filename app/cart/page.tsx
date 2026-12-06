"use client";

import { useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import Button from "@/components/ui/Button";
import { formatCurrency } from "@/lib/formatCurrency";
import { hasActiveDiscount, getEffectivePrice } from "@/lib/discount";

// ============================================
// Cart Page
// ============================================

export default function CartPage() {
  const { items, total, itemCount, updateQuantity, removeFromCart, clearCart } = useCart();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  // Per-product stock error messages keyed by product id.
  const [stockErrors, setStockErrors] = useState<Record<string, string>>({});

  const setItemError = (productId: string | number, message: string | null) => {
    setStockErrors((prev) => {
      const next = { ...prev };
      if (message) next[String(productId)] = message;
      else delete next[String(productId)];
      return next;
    });
  };

  const handleIncrease = async (productId: string | number, currentQuantity: number) => {
    // Server enforces the real stock limit here, even if the button were re-enabled.
    const result = await updateQuantity(productId, currentQuantity + 1);
    setItemError(productId, result.ok ? null : result.error ?? "Stok yetersiz");
  };

  const handleDecrease = async (productId: string | number, currentQuantity: number) => {
    await updateQuantity(productId, currentQuantity - 1);
    setItemError(productId, null);
  };

  const handleProceedToCheckout = () => {
    if (isAuthenticated) {
      router.push("/checkout");
    } else {
      router.push("/login?returnTo=/checkout");
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center py-20 px-4">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center">
            <svg className="w-12 h-12 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold text-text mb-3">
            Sepetiniz Boş
          </h2>
          <p className="text-text-muted mb-8 max-w-md mx-auto">
            Henüz hiç ürün eklememişsiniz. Koleksiyonumuzu keşfedin ve sevdiğiniz bir şeyler bulun!
          </p>
          <Link href="/products">
            <Button size="lg">Alışverişe Başla</Button>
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
            Alışveriş Sepeti
          </h1>
          <p className="text-center text-text-muted mt-2">
            Sepetinizde {itemCount} ürün
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="flex gap-4 sm:gap-6 bg-bg-card rounded-2xl p-4 sm:p-6 border border-border-light hover-lift"
              >
                {/* Image */}
                <Link href={`/products/${product.id}`} className="shrink-0">
                  <ProductImage
                    src={product.image}
                    alt={product.name}
                    className="w-20 h-20 sm:w-28 sm:h-28 rounded-xl object-cover"
                  />
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text-muted uppercase tracking-wider">
                    {product.brand}
                  </p>
                  <Link href={`/products/${product.id}`}>
                    <h3 className="font-medium text-text hover:text-primary transition-colors mt-0.5">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2 mt-2">
                    <p className={`text-lg font-bold ${hasActiveDiscount(product) ? "text-primary" : "text-text"}`}>
                      {formatCurrency(getEffectivePrice(product))}
                    </p>
                    {hasActiveDiscount(product) && (
                      <span className="text-sm text-text-muted line-through">
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </div>

                  {/* Quantity + Remove */}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-border rounded-full overflow-hidden">
                      <button
                        onClick={() => handleDecrease(product.id, quantity)}
                        className="px-3 py-1.5 text-text-light hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                        </svg>
                      </button>
                      <span className="px-4 py-1.5 text-sm font-medium text-text">{quantity}</span>
                      <button
                        onClick={() => handleIncrease(product.id, quantity)}
                        disabled={quantity >= product.stock}
                        className="px-3 py-1.5 text-text-light hover:text-primary hover:bg-secondary/50 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-text-light disabled:hover:bg-transparent"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    </div>

                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="text-sm text-text-muted hover:text-error transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Kaldır
                    </button>
                  </div>

                  {/* Stock message (server-enforced) */}
                  {quantity >= product.stock && (
                    <p className="mt-2 text-xs text-text-muted">Maksimum stok adedine ulaştınız</p>
                  )}
                  {stockErrors[String(product.id)] && (
                    <p className="mt-1 text-xs text-error">{stockErrors[String(product.id)]}</p>
                  )}
                </div>
              </div>
            ))}

            <button
              onClick={clearCart}
              className="text-sm text-text-muted hover:text-error transition-colors cursor-pointer"
            >
              Sepeti tamamen temizle
            </button>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-bg-card rounded-2xl border border-border-light p-6 sticky top-24">
              <h3 className="font-display text-xl font-semibold text-text mb-6">
                Sipariş Özeti
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-text-light">
                  <span>Ara Toplam ({itemCount} ürün)</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div className="flex justify-between text-text-light">
                  <span>Kargo</span>
                  <span className="text-success font-medium">
                    {total >= 50 ? "Ücretsiz" : formatCurrency(5.99)}
                  </span>
                </div>
                {total >= 50 && (
                  <p className="text-xs text-success bg-success/10 px-3 py-2 rounded-lg">
                    🎉 Ücretsiz kargo hakkı kazandınız!
                  </p>
                )}
                <div className="border-t border-border-light pt-3">
                  <div className="flex justify-between text-lg font-bold text-text">
                    <span>Toplam</span>
                    <span>{formatCurrency(total + (total >= 50 ? 0 : 5.99))}</span>
                  </div>
                </div>
              </div>

              <Button size="lg" fullWidth onClick={handleProceedToCheckout} className="mt-6">
                Ödemeye Geç
              </Button>
              {!isAuthenticated && (
                <p className="text-xs text-text-muted text-center mt-2">
                  Siparişinizi tamamlamak için giriş yapmanız gerekiyor.
                </p>
              )}

              <Link
                href="/products"
                className="block text-center text-sm text-text-muted hover:text-primary transition-colors mt-4"
              >
                Alışverişe Devam Et
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
