/* ==================================================================
   Mamahood store — client state layer (development mode).

   PRODUCTION NOTE: this provider is the single integration point for
   Supabase. Each function maps to a future server action / RPC:
     • auth     → supabase.auth (signUp / signInWithPassword / resetPassword)
     • orders   → insert into `orders` + `order_items` (RLS: users see own)
     • cart     → `carts` table for signed-in users, localStorage for guests
     • admin    → service-role functions gated by a `profiles.role` claim
   No secrets live in this file or anywhere in the client bundle.
   ================================================================== */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Address, AnalyticsEvent, Brand, CartLine, Category, Coupon, Order, OrderStatus, PaymentMethod, PaymentStatus, Product, Review, StoreSettings, User } from "../types";
import { BRANDS, CATEGORIES, DEFAULT_SETTINGS, PRODUCTS, SEED_COUPONS } from "../data/catalog";
import { loadLS, orderNumber, saveLS, uid } from "./utils";
import type { ToastItem } from "../components/ui";

const LS = {
  cart: "mh.cart",
  saved: "mh.saved",
  wishlist: "mh.wishlist",
  user: "mh.user",
  users: "mh.users",
  orders: "mh.orders",
  reviews: "mh.reviews",
  coupons: "mh.coupons",
  settings: "mh.settings",
  products: "mh.products",
  categories: "mh.categories",
  brands: "mh.brands",
  addresses: "mh.addresses",
  recent: "mh.recent",
  events: "mh.events",
};

const DEMO_ADMIN: User = {
  id: "u_admin",
  name: "Mamahood Admin",
  email: "admin@mamahood.co.tz",
  role: "admin",
  password: "mamahood-admin", // demo only — real auth handled by Supabase in production
  createdAt: new Date().toISOString(),
};

function seedUsers(): User[] {
  const existing = loadLS<User[]>(LS.users, []);
  return existing.some((u) => u.role === "admin") ? existing : [...existing, DEMO_ADMIN];
}

export interface PlaceOrderInput {
  customer: Order["customer"];
  deliveryMethod: string;
  deliveryEta: string;
  deliveryFee: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
}

interface Store {
  // catalog
  products: Product[];
  categories: Category[];
  brands: Brand[];
  getProduct: (slug: string) => Product | undefined;
  brandName: (slug: string) => string;
  categoryName: (slug: string) => string;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  addProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  updateCategory: (slug: string, patch: Partial<Category>) => void;
  addCategory: (c: Category) => void;
  deleteCategory: (slug: string) => { ok: boolean; error?: string };
  addBrand: (b: Brand) => void;
  updateBrand: (slug: string, patch: Partial<Brand>) => void;
  deleteBrand: (slug: string) => { ok: boolean; error?: string };
  // cart
  cart: CartLine[];
  savedLines: CartLine[];
  cartCount: number;
  subtotal: number;
  addToCart: (product: Product, opts?: { size?: string; color?: string; qty?: number; silent?: boolean }) => void;
  updateQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  saveForLater: (key: string) => void;
  moveToCart: (key: string) => void;
  removeSaved: (key: string) => void;
  clearCart: () => void;
  // wishlist & recent
  wishlist: string[];
  toggleWishlist: (id: string) => void;
  recent: string[];
  pushRecent: (id: string) => void;
  // auth
  user: User | null;
  users: User[];
  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (name: string, email: string, phone: string, password: string) => { ok: boolean; error?: string };
  logout: () => void;
  updateProfile: (patch: Partial<Pick<User, "name" | "phone" | "email">>) => void;
  resetPassword: (email: string) => { ok: boolean; error?: string };
  addresses: Address[];
  addAddress: (a: Omit<Address, "id">) => void;
  removeAddress: (id: string) => void;
  // orders
  orders: Order[];
  placeOrder: (input: PlaceOrderInput) => Order;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  setPaymentStatus: (id: string, status: PaymentStatus) => void;
  // coupons
  coupons: Coupon[];
  validateCoupon: (code: string, subtotal: number) => { ok: boolean; discount: number; error?: string };
  addCoupon: (c: Coupon) => { ok: boolean; error?: string };
  toggleCoupon: (code: string) => void;
  deleteCoupon: (code: string) => void;
  // reviews
  reviews: Review[];
  addReview: (r: Omit<Review, "id" | "approved" | "createdAt">) => void;
  approveReview: (id: string) => void;
  deleteReview: (id: string) => void;
  // settings & analytics
  settings: StoreSettings;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  events: AnalyticsEvent[];
  track: (name: string, payload?: Record<string, unknown>) => void;
  // ui
  toasts: ToastItem[];
  toast: (t: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => loadLS(LS.products, PRODUCTS));
  const [categories, setCategories] = useState<Category[]>(() => loadLS(LS.categories, CATEGORIES));
  const [brands, setBrands] = useState<Brand[]>(() => loadLS(LS.brands, BRANDS));
  const [cart, setCart] = useState<CartLine[]>(() => loadLS(LS.cart, []));
  const [savedLines, setSavedLines] = useState<CartLine[]>(() => loadLS(LS.saved, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadLS(LS.wishlist, []));
  const [recent, setRecent] = useState<string[]>(() => loadLS(LS.recent, []));
  const [users, setUsers] = useState<User[]>(seedUsers);
  const [user, setUser] = useState<User | null>(() => loadLS(LS.user, null));
  const [orders, setOrders] = useState<Order[]>(() => loadLS(LS.orders, []));
  const [reviews, setReviews] = useState<Review[]>(() => loadLS(LS.reviews, []));
  const [coupons, setCoupons] = useState<Coupon[]>(() => loadLS(LS.coupons, SEED_COUPONS));
  const [settings, setSettings] = useState<StoreSettings>(() => ({ ...DEFAULT_SETTINGS, ...loadLS(LS.settings, {}) }));
  const [addressesMap, setAddressesMap] = useState<Record<string, Address[]>>(() => loadLS(LS.addresses, {}));
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => loadLS(LS.events, []));
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<number[]>([]);

  /* persist */
  useEffect(() => saveLS(LS.products, products), [products]);
  useEffect(() => saveLS(LS.categories, categories), [categories]);
  useEffect(() => saveLS(LS.brands, brands), [brands]);
  useEffect(() => saveLS(LS.cart, cart), [cart]);
  useEffect(() => saveLS(LS.saved, savedLines), [savedLines]);
  useEffect(() => saveLS(LS.wishlist, wishlist), [wishlist]);
  useEffect(() => saveLS(LS.recent, recent), [recent]);
  useEffect(() => saveLS(LS.users, users), [users]);
  useEffect(() => saveLS(LS.user, user), [user]);
  useEffect(() => saveLS(LS.orders, orders), [orders]);
  useEffect(() => saveLS(LS.reviews, reviews), [reviews]);
  useEffect(() => saveLS(LS.coupons, coupons), [coupons]);
  useEffect(() => saveLS(LS.settings, settings), [settings]);
  useEffect(() => saveLS(LS.addresses, addressesMap), [addressesMap]);
  useEffect(() => saveLS(LS.events, events), [events]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const track = useCallback((name: string, payload?: Record<string, unknown>) => {
    setEvents((prev) => [{ name, at: new Date().toISOString(), payload }, ...prev].slice(0, 250));
  }, []);

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (t: Omit<ToastItem, "id">) => {
      const id = uid("t");
      setToasts((prev) => [...prev.slice(-2), { ...t, id }]);
      timers.current.push(window.setTimeout(() => dismissToast(id), 4500));
    },
    [dismissToast]
  );

  /* ---------------- catalog ---------------- */
  const getProduct = useCallback((slug: string) => products.find((p) => p.slug === slug && p.active), [products]);
  const brandName = useCallback((slug: string) => brands.find((b) => b.slug === slug)?.name ?? slug, [brands]);
  const categoryName = useCallback((slug: string) => categories.find((c) => c.slug === slug)?.name ?? slug, [categories]);
  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);
  const addProduct = useCallback((p: Product) => setProducts((prev) => [p, ...prev]), []);
  const deleteProduct = useCallback((id: string) => setProducts((prev) => prev.filter((p) => p.id !== id)), []);
  const updateCategory = useCallback((slug: string, patch: Partial<Category>) => {
    setCategories((prev) => prev.map((c) => (c.slug === slug ? { ...c, ...patch } : c)));
  }, []);
  const addCategory = useCallback(
    (c: Category) => {
      setCategories((prev) => (prev.some((x) => x.slug === c.slug) ? prev : [...prev, c]));
    },
    []
  );
  const deleteCategory = useCallback(
    (slug: string) => {
      const inUse = products.some((p) => p.category === slug && p.active);
      if (inUse) return { ok: false, error: "Deactivate or reassign products in this category first." };
      setCategories((prev) => prev.filter((c) => c.slug !== slug));
      return { ok: true };
    },
    [products]
  );
  const addBrand = useCallback((b: Brand) => setBrands((prev) => [...prev, b]), []);
  const updateBrand = useCallback((slug: string, patch: Partial<Brand>) => {
    setBrands((prev) => prev.map((b) => (b.slug === slug ? { ...b, ...patch } : b)));
  }, []);
  const deleteBrand = useCallback(
    (slug: string) => {
      const inUse = products.some((p) => p.brand === slug && p.active);
      if (inUse) return { ok: false, error: "This brand still has active products." };
      setBrands((prev) => prev.filter((b) => b.slug !== slug));
      return { ok: true };
    },
    [products]
  );

  /* ---------------- cart ---------------- */
  const addToCart = useCallback(
    (product: Product, opts?: { size?: string; color?: string; qty?: number; silent?: boolean }) => {
      const qty = opts?.qty ?? 1;
      const key = `${product.id}|${opts?.size ?? ""}|${opts?.color ?? ""}`;
      let capped = false;
      setCart((prev) => {
        const existing = prev.find((l) => l.key === key);
        const current = existing?.qty ?? 0;
        const next = Math.min(current + qty, product.stock);
        capped = current + qty > product.stock;
        if (existing) return prev.map((l) => (l.key === key ? { ...l, qty: next } : l));
        return [...prev, { key, productId: product.id, size: opts?.size, color: opts?.color, qty: Math.min(qty, product.stock) }];
      });
      track("add_to_cart", { product: product.slug, qty });
      if (!opts?.silent) {
        toast({
          kind: "success",
          title: capped ? "Only limited stock available" : "Added to your basket",
          body: product.name,
          actionLabel: "View basket",
          onAction: () => (window.location.hash = "#/cart"),
        });
      }
    },
    [toast, track]
  );
  const updateQty = useCallback(
    (key: string, qty: number) => {
      const line = cart.find((l) => l.key === key);
      const product = line ? products.find((p) => p.id === line.productId) : undefined;
      const max = product?.stock ?? 99;
      setCart((prev) => prev.map((l) => (l.key === key ? { ...l, qty: Math.min(Math.max(1, qty), max) } : l)));
    },
    [cart, products]
  );
  const removeLine = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((l) => l.key !== key));
      track("remove_from_cart", { key });
    },
    [track]
  );
  const saveForLater = useCallback((key: string) => {
    setCart((prev) => {
      const line = prev.find((l) => l.key === key);
      if (line) setSavedLines((s) => (s.some((x) => x.key === key) ? s : [...s, line]));
      return prev.filter((l) => l.key !== key);
    });
  }, []);
  const moveToCart = useCallback((key: string) => {
    setSavedLines((prev) => {
      const line = prev.find((l) => l.key === key);
      if (line) setCart((c) => (c.some((x) => x.key === key) ? c : [...c, line]));
      return prev.filter((l) => l.key !== key);
    });
  }, []);
  const removeSaved = useCallback((key: string) => setSavedLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((n, l) => n + l.qty, 0), [cart]);
  const subtotal = useMemo(
    () =>
      cart.reduce((sum, l) => {
        const p = products.find((x) => x.id === l.productId);
        return sum + (p ? p.price * l.qty : 0);
      }, 0),
    [cart, products]
  );

  /* ---------------- wishlist & recent ---------------- */
  const toggleWishlist = useCallback(
    (id: string) => {
      setWishlist((prev) => {
        const has = prev.includes(id);
        track(has ? "wishlist_remove" : "wishlist_add", { product: id });
        if (!has) {
          const p = products.find((x) => x.id === id);
          toast({ kind: "success", title: "Saved to wishlist", body: p?.name, actionLabel: "View wishlist", onAction: () => (window.location.hash = "#/wishlist") });
        }
        return has ? prev.filter((x) => x !== id) : [...prev, id];
      });
    },
    [products, toast, track]
  );
  const pushRecent = useCallback((id: string) => {
    setRecent((prev) => [id, ...prev.filter((x) => x !== id)].slice(0, 8));
  }, []);

  /* ---------------- auth (demo mode) ---------------- */
  const login = useCallback(
    (email: string, password: string) => {
      const u = users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || u.password !== password) return { ok: false, error: "Email or password is incorrect." };
      setUser(u);
      toast({ kind: "success", title: `Karibu back, ${u.name.split(" ")[0]}!` });
      return { ok: true };
    },
    [users, toast]
  );
  const register = useCallback(
    (name: string, email: string, phone: string, password: string) => {
      if (users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase()))
        return { ok: false, error: "An account with this email already exists." };
      const u: User = { id: uid("u"), name: name.trim(), email: email.trim(), phone, role: "customer", password, createdAt: new Date().toISOString() };
      setUsers((prev) => [...prev, u]);
      setUser(u);
      toast({ kind: "success", title: "Account created", body: "Karibu to the Mamahood family." });
      return { ok: true };
    },
    [users, toast]
  );
  const logout = useCallback(() => {
    setUser(null);
    toast({ kind: "info", title: "Signed out", body: "See you soon, mama." });
  }, [toast]);
  const updateProfile = useCallback(
    (patch: Partial<Pick<User, "name" | "phone" | "email">>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        setUsers((all) => all.map((u) => (u.id === prev.id ? next : u)));
        return next;
      });
      toast({ kind: "success", title: "Profile updated" });
    },
    [toast]
  );
  const resetPassword = useCallback(
    (email: string) => {
      const exists = users.some((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!exists) return { ok: false, error: "No account found with that email." };
      // Production: supabase.auth.resetPasswordForEmail — email provider pending configuration.
      return { ok: true };
    },
    [users]
  );

  const addresses = useMemo(() => (user ? addressesMap[user.id] ?? [] : []), [user, addressesMap]);
  const addAddress = useCallback(
    (a: Omit<Address, "id">) => {
      if (!user) return;
      setAddressesMap((prev) => ({ ...prev, [user.id]: [...(prev[user.id] ?? []), { ...a, id: uid("addr") }] }));
      toast({ kind: "success", title: "Address saved" });
    },
    [user, toast]
  );
  const removeAddress = useCallback(
    (id: string) => {
      if (!user) return;
      setAddressesMap((prev) => ({ ...prev, [user.id]: (prev[user.id] ?? []).filter((a) => a.id !== id) }));
    },
    [user]
  );

  /* ---------------- coupons ---------------- */
  const validateCoupon = useCallback(
    (code: string, sub: number) => {
      const c = coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
      if (!c || !c.active) return { ok: false, discount: 0, error: "This code isn't valid." };
      if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) return { ok: false, discount: 0, error: "This code has expired." };
      if (c.used >= c.usageLimit) return { ok: false, discount: 0, error: "This code has reached its usage limit." };
      if (sub < c.minOrder) return { ok: false, discount: 0, error: `Requires a minimum order of TSh ${c.minOrder.toLocaleString()}.` };
      const discount = c.type === "percent" ? Math.round((sub * c.value) / 100) : Math.min(c.value, sub);
      return { ok: true, discount };
    },
    [coupons]
  );
  const addCoupon = useCallback(
    (c: Coupon) => {
      if (coupons.some((x) => x.code.toLowerCase() === c.code.toLowerCase())) return { ok: false, error: "Code already exists." };
      setCoupons((prev) => [c, ...prev]);
      return { ok: true };
    },
    [coupons]
  );
  const toggleCoupon = useCallback((code: string) => {
    setCoupons((prev) => prev.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));
  }, []);
  const deleteCoupon = useCallback((code: string) => setCoupons((prev) => prev.filter((c) => c.code !== code)), []);

  /* ---------------- orders ---------------- */
  const placeOrder = useCallback(
    (input: PlaceOrderInput) => {
      const items = cart
        .map((l) => {
          const p = products.find((x) => x.id === l.productId);
          if (!p) return null;
          return { productId: p.id, name: p.name, sku: p.sku, image: p.image, imgFilter: p.imgFilter, price: p.price, qty: l.qty, size: l.size, color: l.color };
        })
        .filter(Boolean) as Order["items"];
      const sub = items.reduce((s, it) => s + it.price * it.qty, 0);
      const couponResult = input.couponCode ? validateCoupon(input.couponCode, sub) : { ok: false, discount: 0 };
      const discount = couponResult.ok ? couponResult.discount : 0;
      const order: Order = {
        id: uid("ord"),
        number: orderNumber(),
        createdAt: new Date().toISOString(),
        customerEmail: user?.email,
        customer: input.customer,
        deliveryMethod: input.deliveryMethod,
        deliveryEta: input.deliveryEta,
        deliveryFee: input.deliveryFee,
        couponCode: couponResult.ok ? input.couponCode : undefined,
        subtotal: sub,
        discount,
        total: sub - discount + input.deliveryFee,
        items,
        payment: { method: input.paymentMethod, status: input.paymentMethod === "cod" ? "pending" : "pending" },
        status: "pending",
        timeline: [{ status: "pending", at: new Date().toISOString() }],
      };
      setOrders((prev) => [order, ...prev]);
      // decrement stock + coupon usage
      setProducts((prev) =>
        prev.map((p) => {
          const line = items.find((it) => it.productId === p.id);
          return line ? { ...p, stock: Math.max(0, p.stock - line.qty) } : p;
        })
      );
      if (order.couponCode) {
        setCoupons((prev) => prev.map((c) => (c.code === order.couponCode ? { ...c, used: c.used + 1 } : c)));
      }
      setCart([]);
      track("purchase", { order: order.number, total: order.total, items: items.length });
      return order;
    },
    [cart, products, user, validateCoupon, track]
  );

  const updateOrderStatus = useCallback(
    (id: string, status: OrderStatus) => {
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, status, timeline: [...o.timeline, { status, at: new Date().toISOString() }] } : o))
      );
    },
    []
  );
  const setPaymentStatus = useCallback((id: string, status: PaymentStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, payment: { ...o.payment, status } } : o)));
  }, []);

  /* ---------------- reviews ---------------- */
  const addReview = useCallback(
    (r: Omit<Review, "id" | "approved" | "createdAt">) => {
      setReviews((prev) => [{ ...r, id: uid("rev"), approved: false, createdAt: new Date().toISOString() }, ...prev]);
      toast({ kind: "success", title: "Review submitted", body: "Asante! It will appear once our team approves it." });
    },
    [toast]
  );
  const approveReview = useCallback((id: string) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved: true } : r)));
  }, []);
  const deleteReview = useCallback((id: string) => setReviews((prev) => prev.filter((r) => r.id !== id)), []);

  /* ---------------- settings ---------------- */
  const updateSettings = useCallback(
    (patch: Partial<StoreSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      toast({ kind: "success", title: "Settings saved" });
    },
    [toast]
  );

  const value: Store = {
    products, categories, brands, getProduct, brandName, categoryName,
    updateProduct, addProduct, deleteProduct, updateCategory, addCategory, deleteCategory, addBrand, updateBrand, deleteBrand,
    cart, savedLines, cartCount, subtotal, addToCart, updateQty, removeLine, saveForLater, moveToCart, removeSaved, clearCart,
    wishlist, toggleWishlist, recent, pushRecent,
    user, users, login, register, logout, updateProfile, resetPassword, addresses, addAddress, removeAddress,
    orders, placeOrder, updateOrderStatus, setPaymentStatus,
    coupons, validateCoupon, addCoupon, toggleCoupon, deleteCoupon,
    reviews, addReview, approveReview, deleteReview,
    settings, updateSettings, events, track,
    toasts, toast, dismissToast,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
