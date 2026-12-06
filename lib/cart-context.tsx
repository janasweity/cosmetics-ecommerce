"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { Product, CartItem } from "@/types/product";
import { getEffectivePrice } from "@/lib/discount";

// ============================================
// Cart Context Types
// ============================================

// Result returned by the cart actions so the UI can show a stock error in Turkish.
export interface CartActionResult {
  ok: boolean;
  error?: string;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  total: number;
  addToCart: (product: Product, quantity?: number) => Promise<CartActionResult>;
  removeFromCart: (productId: string | number) => void;
  updateQuantity: (productId: string | number, quantity: number) => Promise<CartActionResult>;
  clearCart: () => void;
  isInCart: (productId: string | number) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Product ids arrive as numbers from some pages and as strings from others
// (e.g. the products list stringifies them). Compare them by normalized value
// so the same product is never split into two cart entries — which would also
// produce duplicate React keys.
const sameId = (a: string | number, b: string | number) => String(a) === String(b);

// Ask the server whether we may have `requestedQuantity` more of this product,
// given `cartQuantity` are already in the cart. Stock is enforced here on the
// server so it can't be bypassed by re-enabling a disabled button.
async function checkStock(
  productId: string | number,
  cartQuantity: number,
  requestedQuantity: number
): Promise<CartActionResult> {
  try {
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, quantity: requestedQuantity, cartQuantity }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      return { ok: false, error: data.error || "Ürün sepete eklenemedi" };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Bağlantı hatası oluştu, lütfen tekrar deneyin" };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem("glamour_cart");
    if (savedCart) {
      try {
        // Merge any pre-existing duplicate entries for the same product
        // (e.g. stored once with a numeric id and once with a string id).
        const parsed = JSON.parse(savedCart) as CartItem[];
        const merged: CartItem[] = [];
        for (const item of parsed) {
          const existing = merged.find((m) => sameId(m.product.id, item.product.id));
          if (existing) existing.quantity += item.quantity;
          else merged.push({ ...item });
        }
        setItems(merged);
      } catch (e) {
        console.error("Failed to parse saved cart", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Save cart to localStorage on change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("glamour_cart", JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToCart = useCallback(
    async (product: Product, quantity: number = 1): Promise<CartActionResult> => {
      const current = items.find((item) => sameId(item.product.id, product.id))?.quantity ?? 0;

      // Server-side stock check before we touch the cart.
      const result = await checkStock(product.id, current, quantity);
      if (!result.ok) return result;

      setItems((prev) => {
        const existing = prev.find((item) => sameId(item.product.id, product.id));
        if (existing) {
          return prev.map((item) =>
            sameId(item.product.id, product.id)
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { product, quantity }];
      });
      return { ok: true };
    },
    [items]
  );

  const removeFromCart = useCallback((productId: string | number) => {
    setItems((prev) => prev.filter((item) => !sameId(item.product.id, productId)));
  }, []);

  const updateQuantity = useCallback(
    async (productId: string | number, quantity: number): Promise<CartActionResult> => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((item) => !sameId(item.product.id, productId)));
        return { ok: true };
      }

      // Only re-check stock when increasing; decreasing is always allowed.
      const current = items.find((item) => sameId(item.product.id, productId))?.quantity ?? 0;
      if (quantity > current) {
        const result = await checkStock(productId, 0, quantity);
        if (!result.ok) return result;
      }

      setItems((prev) =>
        prev.map((item) =>
          sameId(item.product.id, productId) ? { ...item, quantity } : item
        )
      );
      return { ok: true };
    },
    [items]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const isInCart = useCallback(
    (productId: string | number) => items.some((item) => sameId(item.product.id, productId)),
    [items]
  );

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  // Use the discounted price so cart and checkout totals reflect active discounts.
  const total = items.reduce(
    (sum, item) => sum + getEffectivePrice(item.product) * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        total,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// ============================================
// Custom Hook
// ============================================

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
