// ============================================
// Product Types
// ============================================

export interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  images?: string[];
  category: Category;
  rating: number;
  reviewCount: number;
  stock: number;
  shortDescription: string;
  fullDescription: string;
  ingredients?: string[];
  features?: string[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  isFeatured?: boolean;
  discount?: number;
  // Admin-managed discount: when discountActive is true and discountPercentage > 0,
  // the storefront shows and charges price * (1 - discountPercentage / 100).
  discountActive?: boolean;
  discountPercentage?: number;
  tags?: string[];
  // CSV-sourced fields
  description?: string;
  imageUrl?: string;
  inStock?: boolean;
}

// ============================================
// Category Types
// ============================================

export type Category =
  | "skincare"
  | "makeup"
  | "fragrance"
  | "haircare"
  | "beauty-tools"
  | "bodycare";

export interface CategoryInfo {
  id: Category;
  name: string;
  description: string;
  image: string;
  productCount: number;
  icon: string;
}

// ============================================
// Cart Types
// ============================================

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
  total: number;
  itemCount: number;
}

// ============================================
// Wishlist Types
// ============================================

export interface WishlistState {
  items: Product[];
}

// ============================================
// User / Auth Types
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  phone?: string;
  address?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// ============================================
// Testimonial Types
// ============================================

export interface Testimonial {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  comment: string;
  product: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
