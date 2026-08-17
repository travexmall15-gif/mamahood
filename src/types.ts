/* ------------------------------------------------------------------ */
/*  Mamahood Tanzania — shared domain types                            */
/*  These types mirror the future Supabase/PostgreSQL schema           */
/*  (see /supabase notes in src/lib/store.tsx).                        */
/* ------------------------------------------------------------------ */

export type Currency = "TZS";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "ready"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentMethod = "cod" | "mpesa" | "tigopesa" | "airtel" | "card" | "bank";
export type Role = "customer" | "admin" | "staff";

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string; // brand slug
  category: string; // category slug
  price: number;
  compareAtPrice?: number;
  currency: Currency;
  sku: string;
  image: string;
  /** per-product image treatment so one photo session can serve a family */
  imgFilter?: string;
  imgPos?: string;
  shortDescription: string;
  description: string;
  specs: [string, string][];
  sizes?: string[];
  colors?: ProductColor[];
  ageRange?: string;
  tags: string[];
  stock: number;
  featured?: boolean;
  bestseller?: boolean;
  newArrival?: boolean;
  active: boolean;
  createdAt: string;
}

export interface Category {
  slug: string;
  name: string;
  description: string;
  image: string;
  featured: boolean;
  order: number;
  active: boolean;
}

export interface Brand {
  slug: string;
  name: string;
  description: string;
  website?: string;
  active: boolean;
}

export interface CartLine {
  key: string;
  productId: string;
  size?: string;
  color?: string;
  qty: number;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  region: string;
  district: string;
  ward: string;
  street: string;
  notes?: string;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
  region: string;
  district: string;
  ward: string;
  street: string;
  notes?: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  sku: string;
  image: string;
  imgFilter?: string;
  price: number;
  qty: number;
  size?: string;
  color?: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  at: string;
}

export interface Order {
  id: string;
  number: string;
  createdAt: string;
  customerEmail?: string;
  customer: CustomerInfo;
  deliveryMethod: string;
  deliveryEta: string;
  deliveryFee: number;
  couponCode?: string;
  subtotal: number;
  discount: number;
  total: number;
  items: OrderItem[];
  payment: { method: PaymentMethod; status: PaymentStatus };
  status: OrderStatus;
  timeline: OrderTimelineEntry[];
}

export interface Review {
  id: string;
  productId: string;
  name: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  approved: boolean;
  createdAt: string;
}

export interface Coupon {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  expiresAt?: string;
  usageLimit: number;
  used: number;
  active: boolean;
}

export interface Region {
  name: string;
  fee: number;
  eta: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  password: string; // demo-mode only — replaced by Supabase Auth in production
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  tagline: string;
  announcement: string;
  whatsapp: string; // E.164 digits, configured by admin — never hard-coded claims
  phone: string;
  email: string;
  address: string;
  social: { instagram: string; facebook: string; tiktok: string };
  currency: Currency;
  freeDeliveryThreshold: number;
  expressMultiplier: number;
  regions: Region[];
  payments: Record<PaymentMethod, boolean>;
}

export interface AnalyticsEvent {
  name: string;
  at: string;
  payload?: Record<string, unknown>;
}
