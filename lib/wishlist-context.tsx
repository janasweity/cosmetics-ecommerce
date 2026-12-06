"use client";

import { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { Product } from "@/types/product";

// ============================================
// Wishlist Context Types
// ============================================

interface WishlistContextType {
  items: Product[];
  itemCount: number;
  addToWishlist: (product: Product) => void;
  removeFromWishlist: (productId: string) => void;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  clearWishlist: () => void;
}

// ============================================
// Context Creation
// ============================================

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

// Product ids arrive as numbers from some pages and strings from others, so
// compare by normalized value to avoid duplicate entries / duplicate React keys.
const sameId = (a: string | number, b: string | number) => String(a) === String(b);

// ============================================
// Wishlist Provider
// ============================================

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Product[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Persistence: Load from localStorage on mount
  useEffect(() => {
    const savedWishlist = localStorage.getItem("glamour_wishlist");
    if (savedWishlist) {
      try {
        // Drop any pre-existing duplicates for the same product.
        const parsed = JSON.parse(savedWishlist) as Product[];
        const deduped = parsed.filter(
          (item, i) => parsed.findIndex((p) => sameId(p.id, item.id)) === i
        );
        setItems(deduped);
      } catch (e) {
        console.error("Failed to parse saved wishlist", e);
      }
    }
    setIsLoaded(true);
  }, []);

  // Persistence: Save to localStorage whenever items change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("glamour_wishlist", JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addToWishlist = useCallback((product: Product) => {
    setItems((prev) => {
      if (prev.some((item) => sameId(item.id, product.id))) return prev;
      return [...prev, product];
    });
  }, []);

  const removeFromWishlist = useCallback((productId: string) => {
    setItems((prev) => prev.filter((item) => !sameId(item.id, productId)));
  }, []);

  const toggleWishlist = useCallback((product: Product) => {
    setItems((prev) => {
      if (prev.some((item) => sameId(item.id, product.id))) {
        return prev.filter((item) => !sameId(item.id, product.id));
      }
      return [...prev, product];
    });
  }, []);

  const isInWishlist = useCallback(
    (productId: string) => items.some((item) => sameId(item.id, productId)),
    [items]
  );

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        items,
        itemCount: items.length,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        isInWishlist,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

// ============================================
// Custom Hook
// ============================================

export function useWishlist(): WishlistContextType {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
}
