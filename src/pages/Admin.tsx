import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, formatDate, formatDateTime, slugify, tz, uid, usePageMeta } from "../lib/utils";
import type { Brand, Category, Coupon, Order, OrderStatus, PaymentStatus, Product } from "../types";
import { IMG } from "../data/catalog";
import { I, type IconName } from "../components/icons";
import { Badge, Btn, Input, Modal, Select, StatusPill, Textarea, Toggle, EmptyState } from "../components/ui";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area } from "recharts";

const ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing", "ready", "shipped", "delivered", "cancelled", "refunded"];
const PAY_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];

/* ================= gate ================= */
export default function AdminPage() {
  const { user } = useStore();
  usePageMeta("Admin — Mamahood Tanzania", "Store administration dashboard.");
  if (!user) {
    return (
      <AdminFrame>
        <div className="mx-auto max-w-md py-24 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-berry-soft text-berry"><I name="shield" size={28} /></span>
          <h1 className="mt-5 font-display text-3xl font-semibold">Admin area</h1>
          <p className="mt-2 text-sm text-ink-soft">Sign in with an administrator account to manage the store.<br />Demo admin: <span className="font-bold text-ink">admin@mamahood.co.tz / mamahood-admin</span></p>
          <Link to="/login" state={{ from: "/admin" }} className="mt-6 inline-block"><Btn size="lg">Sign in</Btn></Link>
        </div>
      </AdminFrame>
    );
  }
  if (user.role !== "admin") {
    return (
      <AdminFrame>
        <div className="mx-auto max-w-md py-24 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-berry-soft text-berry"><I name="alert" size={28} /></span>
          <h1 className="mt-5 font-display text-3xl font-semibold">Not authorised</h1>
          <p className="mt-2 text-sm text-ink-soft">Your account ({user.email}) doesn't have admin rights. In production this check is enforced by Supabase RLS via a <span className="font-bold text-ink">profiles.role</span> claim — not just the client.</p>
          <Link to="/account" className="mt-6 inline-block"><Btn variant="outline">Back to my account</Btn></Link>
        </div>
      </AdminFrame>
    );
  }
  return (
    <AdminFrame>
      <Routes>
        <Route index element={<Dash />} />
        <Route path="dashboard" element={<Dash />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="customers" element={<CustomersAdmin />} />
        <Route path="categories" element={<CategoriesAdmin />} />
        <Route path="brands" element={<BrandsAdmin />} />
        <Route path="coupons" element={<CouponsAdmin />} />
        <Route path="reviews" element={<ReviewsAdmin />} />
        <Route path="settings" element={<SettingsAdmin />} />
        <Route path="*" element={<EmptyState icon="alert" title="Admin page not found" body="Use the sidebar to navigate." />} />
      </Routes>
    </AdminFrame>
  );
}

function AdminFrame({ children }: { children: ReactNode }) {
  const { user, logout, orders, reviews } = useStore();
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);
  const nav: { to: string; label: string; icon: IconName; end?: boolean; badge?: number }[] = [
    { to: "/admin", label: "Dashboard", icon: "grid", end: true },
    { to: "/admin/orders", label: "Orders", icon: "box", badge: orders.filter((o) => o.status === "pending").length },
    { to: "/admin/products", label: "Products", icon: "tag" },
    { to: "/admin/customers", label: "Customers", icon: "users" },
    { to: "/admin/categories", label: "Categories", icon: "grid" },
    { to: "/admin/brands", label: "Brands", icon: "heart" },
    { to: "/admin/coupons", label: "Coupons", icon: "gift" },
    { to: "/admin/reviews", label: "Reviews", icon: "star", badge: reviews.filter((r) => !r.approved).length },
    { to: "/admin/settings", label: "Settings", icon: "pencil" },
  ];
  return (
    <div className="min-h-screen bg-paper lg:flex">
      <aside className="sticky top-0 z-40 flex h-auto flex-col border-b border-pine-deep bg-pine-deep text-cream lg:h-screen lg:w-60 lg:border-b-0">
        <div className="flex items-center justify-between px-5 py-5">
          <Link to="/" className="flex items-center gap-2">
            <I name="logomark" size={30} className="text-cream" />
            <span className="font-display text-lg font-bold">Mamahood <span className="block text-[9px] font-bold uppercase tracking-[0.3em] text-cream/50">Admin</span></span>
          </Link>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-y-auto lg:pb-0">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}
              className={({ isActive }) => cx("flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-bold transition", isActive ? "bg-cream text-pine-deep" : "text-cream/75 hover:bg-cream/10 hover:text-cream")}>
              <I name={n.icon} size={16} /> {n.label}
              {!!n.badge && <span className="ml-auto rounded-full bg-berry px-2 py-0.5 text-[10px] font-bold text-cream">{n.badge}</span>}
            </NavLink>
          ))}
        </nav>
        {user && (
          <div className="hidden border-t border-cream/10 p-4 lg:block">
            <p className="text-xs text-cream/60">Signed in as</p>
            <p className="truncate text-sm font-bold">{user.name}</p>
            <button onClick={() => { logout(); window.location.hash = "#/"; }} className="mt-2 flex items-center gap-1.5 text-xs font-bold text-cream/70 transition hover:text-honey"><I name="logout" size={13} /> Sign out</button>
          </div>
        )}
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}

function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-ink-soft">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

const th = "px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft";
const td = "px-4 py-3.5 text-sm";

/* ================= dashboard ================= */
function Dash() {
  const { orders, products, users, reviews, coupons } = useStore();
  const active = orders.filter((o) => o.status !== "cancelled" && o.status !== "refunded");
  const sales = active.reduce((s, o) => s + o.total, 0);
  const customers = useMemo(() => {
    const set = new Set<string>();
    orders.forEach((o) => set.add(o.customer.phone.replace(/\D/g, "")));
    users.filter((u) => u.role === "customer").forEach((u) => set.add(u.email));
    return set.size;
  }, [orders, users]);
  const lowStock = products.filter((p) => p.stock <= 8);
  const pending = orders.filter((o) => o.status === "pending");
  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    orders.forEach((o) => o.items.forEach((it) => {
      const cur = map.get(it.productId) ?? { name: it.name, qty: 0, revenue: 0 };
      map.set(it.productId, { name: it.name, qty: cur.qty + it.qty, revenue: cur.revenue + it.price * it.qty });
    }));
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [orders]);
  const chart = useMemo(() => {
    const days: { label: string; total: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(); d.setDate(d.getDate() - i);
      const key = d.toDateString();
      days.push({ label: d.toLocaleDateString("en-GB", { weekday: "short" }), total: active.filter((o) => new Date(o.createdAt).toDateString() === key).reduce((s, o) => s + o.total, 0) });
    }
    return days;
  }, [orders]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <PageHead title="Dashboard" sub={`Habari — here's the shop at a glance. All figures are computed live from this store's data.`} action={<Link to="/"><Btn variant="outline" size="sm"><I name="eye" size={15} /> View storefront</Btn></Link>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { l: "Total sales", v: tz(sales), icon: "cash" as const, tone: "bg-pine text-cream" },
          { l: "Orders", v: String(orders.length), icon: "box" as const, tone: "bg-berry-soft text-berry-deep" },
          { l: "Customers", v: String(customers), icon: "users" as const, tone: "bg-pine-soft text-pine-deep" },
          { l: "Products live", v: String(products.filter((p) => p.active).length), icon: "tag" as const, tone: "bg-honey/15 text-[#8a6114]" },
        ].map((s) => (
          <div key={s.l} className="rounded-[1.4rem] border border-line bg-cream p-5">
            <span className={cx("flex h-10 w-10 items-center justify-center rounded-full", s.tone)}><I name={s.icon} size={18} /></span>
            <p className="mt-4 font-display text-2xl font-semibold sm:text-3xl">{s.v}</p>
            <p className="text-[13px] font-bold text-ink-soft">{s.l}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {/* sales trend */}
        <div className="rounded-[1.6rem] border border-line bg-cream p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold">Sales — last 7 days</h2>
            <Badge tone="pine">Live from orders</Badge>
          </div>
          {sales === 0 ? (
            <p className="stitch mt-5 rounded-2xl bg-paper p-6 text-center text-sm text-ink-soft">No sales recorded yet. Place a test order from the storefront and watch this chart come alive.</p>
          ) : (
            <div className="mt-5 h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} dy={6} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} tickFormatter={(v) => `TSh ${(v/1000).toFixed(0)}k`} />
                  <Tooltip 
                    cursor={{ fill: "rgba(139, 92, 246, 0.08)" }}
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 10px 40px rgba(0,0,0,0.08)", backgroundColor: "#fff" }}
                    formatter={(value: number) => [tz(value), "Revenue"]}
                  />
                  <Bar dataKey="total" fill="rgb(16, 185, 129)" radius={[6, 6, 0, 0]} barSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        {/* quick stats */}
        <div className="grid content-start gap-4">
          <div className="rounded-[1.6rem] border border-line bg-cream p-6">
            <h2 className="font-display text-xl font-semibold">Needs attention</h2>
            <div className="mt-4 space-y-3 text-sm">
              <Link to="/admin/orders" className="flex items-center justify-between rounded-xl bg-honey/10 px-4 py-3 font-bold text-[#8a6114] transition hover:brightness-95"><span className="flex items-center gap-2"><I name="clock" size={16} /> Pending orders</span><span>{pending.length}</span></Link>
              <Link to="/admin/products" className="flex items-center justify-between rounded-xl bg-berry-soft px-4 py-3 font-bold text-berry-deep transition hover:brightness-95"><span className="flex items-center gap-2"><I name="alert" size={16} /> Low stock (≤ 8)</span><span>{lowStock.length}</span></Link>
              <Link to="/admin/reviews" className="flex items-center justify-between rounded-xl bg-pine-soft px-4 py-3 font-bold text-pine-deep transition hover:brightness-95"><span className="flex items-center gap-2"><I name="star" size={16} /> Reviews awaiting approval</span><span>{reviews.filter((r) => !r.approved).length}</span></Link>
            </div>
          </div>
          <div className="rounded-[1.6rem] border border-line bg-cream p-6">
            <h2 className="font-display text-xl font-semibold">Top products</h2>
            {topProducts.length === 0 ? (
              <p className="mt-3 text-sm text-ink-soft">No sales yet — top sellers will rank here by units sold.</p>
            ) : (
              <ol className="mt-3 space-y-2.5">
                {topProducts.map((t, i) => (
                  <li key={t.name} className="flex items-center gap-3 text-sm">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sand font-display text-xs font-bold">{i + 1}</span>
                    <span className="line-clamp-1 flex-1 font-semibold">{t.name}</span>
                    <span className="text-xs text-ink-soft">{t.qty} sold · {tz(t.revenue)}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>

      {/* recent orders + low stock */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="overflow-hidden rounded-[1.6rem] border border-line bg-cream">
          <div className="flex items-center justify-between px-6 pt-5"><h2 className="font-display text-xl font-semibold">Recent orders</h2><Link to="/admin/orders" className="text-sm font-bold text-pine hover:underline">All orders →</Link></div>
          {orders.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-ink-soft">No orders yet. The shop is ready — first order drops here instantly.</p>
          ) : (
            <table className="mt-4 w-full">
              <thead className="border-y border-line bg-paper"><tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0">
                    <td className={td}><span className="font-bold">{o.number}</span><span className="block text-xs text-ink-soft">{formatDate(o.createdAt)}</span></td>
                    <td className={td}>{o.customer.name}<span className="block text-xs text-ink-soft">{o.customer.region}</span></td>
                    <td className={cx(td, "font-bold tabular-nums")}>{tz(o.total)}</td>
                    <td className={td}><StatusPill status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="overflow-hidden rounded-[1.6rem] border border-line bg-cream">
          <div className="px-6 pt-5"><h2 className="font-display text-xl font-semibold">Low stock</h2></div>
          {lowStock.length === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-ink-soft">All products comfortably stocked. Vyema!</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {lowStock.slice(0, 6).map((p) => (
                <li key={p.id} className="flex items-center gap-3 px-6 py-3">
                  <img src={p.image} alt="" className="arch-sm h-11 w-10 object-cover" style={{ filter: p.imgFilter }} loading="lazy" />
                  <span className="line-clamp-1 flex-1 text-sm font-semibold">{p.name}</span>
                  <Badge tone={p.stock === 0 ? "berry" : "honey"}>{p.stock === 0 ? "Out" : `${p.stock} left`}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="mt-6 text-xs text-ink-soft">{coupons.filter((c) => c.active).length} active coupons · analytics events streaming in Settings → Analytics. All widgets query the live store — no hard-coded numbers.</p>
    </div>
  );
}

/* ================= orders ================= */
function OrdersAdmin() {
  const { orders, updateOrderStatus, setPaymentStatus } = useStore();
  const [view, setView] = useState<Order | null>(null);
  return (
    <div>
      <PageHead title="Orders" sub="Update statuses — customers see changes instantly on their order timeline." />
      {orders.length === 0 ? (
        <EmptyState icon="box" title="No orders yet" body="Orders placed at checkout appear here with full customer, delivery and payment detail." />
      ) : (
        <div className="overflow-x-auto rounded-[1.6rem] border border-line bg-cream">
          <table className="w-full min-w-[760px]">
            <thead className="border-b border-line bg-paper">
              <tr><th className={th}>Order</th><th className={th}>Customer</th><th className={th}>Items</th><th className={th}>Total</th><th className={th}>Payment</th><th className={th}>Status</th><th className={th}></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-line last:border-0 hover:bg-paper/60">
                  <td className={td}><span className="font-bold">{o.number}</span><span className="block text-xs text-ink-soft">{formatDateTime(o.createdAt)}</span></td>
                  <td className={td}>{o.customer.name}<span className="block text-xs text-ink-soft">{o.customer.phone} · {o.customer.region}</span></td>
                  <td className={td}>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td className={cx(td, "font-bold tabular-nums")}>{tz(o.total)}</td>
                  <td className={td}>
                    <select value={o.payment.status} onChange={(e) => setPaymentStatus(o.id, e.target.value as PaymentStatus)} aria-label="Payment status" className="rounded-lg border border-line bg-cream px-2 py-1.5 text-xs font-bold uppercase">
                      {PAY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className={td}>
                    <select value={o.status} onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)} aria-label="Order status" className="rounded-lg border border-line bg-cream px-2 py-1.5 text-xs font-bold">
                      {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s === "ready" ? "ready for delivery" : s}</option>)}
                    </select>
                  </td>
                  <td className={td}><Btn size="sm" variant="outline" onClick={() => setView(o)}>View</Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal open={!!view} onClose={() => setView(null)} title={`Order ${view?.number}`} wide>
        {view && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2"><StatusPill status={view.status} /><Badge tone={view.payment.status === "paid" ? "pine" : "honey"}>{view.payment.method.toUpperCase()} · {view.payment.status}</Badge><Badge tone="sand">{view.deliveryMethod}</Badge></div>
            <div className="grid gap-4 rounded-2xl bg-paper p-5 text-sm sm:grid-cols-2">
              <div>
                <p className="font-bold">Customer & delivery</p>
                <p className="mt-1 leading-relaxed text-ink-soft">{view.customer.name}<br />{view.customer.phone}{view.customer.email && <><br />{view.customer.email}</>}<br />{view.customer.street}, {view.customer.ward}<br />{view.customer.district}, {view.customer.region}</p>
                {view.customer.notes && <p className="mt-2 rounded-lg bg-honey/10 p-2 text-xs"><span className="font-bold">Note:</span> {view.customer.notes}</p>}
              </div>
              <div>
                <p className="font-bold">Items</p>
                <div className="mt-1 space-y-2">
                  {view.items.map((it, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                      <img src={it.image} alt="" className="h-10 w-9 rounded-lg object-cover" style={{ filter: it.imgFilter }} loading="lazy" />
                      <span className="flex-1 text-xs font-semibold">{it.name} ×{it.qty}{it.size && ` (${it.size})`}</span>
                      <span className="text-xs font-bold tabular-nums">{tz(it.price * it.qty)}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 border-t border-line pt-2 text-xs text-ink-soft">Subtotal {tz(view.subtotal)} · Discount −{tz(view.discount)} · Delivery {view.deliveryFee === 0 ? "FREE" : tz(view.deliveryFee)}</p>
                <p className="font-display text-lg font-bold">{tz(view.total)}</p>
              </div>
            </div>
            <div>
              <p className="mb-2 font-bold">Timeline</p>
              <ol className="space-y-1.5">
                {[...view.timeline].reverse().map((t, i) => (
                  <li key={i} className="flex items-center gap-2.5 text-sm"><span className="h-2 w-2 rounded-full bg-pine" /><span className="font-bold capitalize">{t.status}</span><span className="text-xs text-ink-soft">{formatDateTime(t.at)}</span></li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/* ================= products ================= */
const EMPTY_FORM = { name: "", price: "", compareAtPrice: "", stock: "10", sku: "", category: "baby-clothing", brand: "mamasoft", image: IMG.clothing, sizes: "", ageRange: "", shortDescription: "", description: "", bestseller: false, newArrival: false, featured: false, active: true };

function ProductsAdmin() {
  const { products, categories, brands, categoryName, brandName, updateProduct, addProduct, deleteProduct, toast } = useStore();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [confirmDel, setConfirmDel] = useState<Product | null>(null);

  const openEdit = (p: Product) => {
    setForm({ name: p.name, price: String(p.price), compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "", stock: String(p.stock), sku: p.sku, category: p.category, brand: p.brand, image: p.image, sizes: p.sizes?.join(", ") ?? "", ageRange: p.ageRange ?? "", shortDescription: p.shortDescription, description: p.description, bestseller: !!p.bestseller, newArrival: !!p.newArrival, featured: !!p.featured, active: p.active });
    setEditing(p);
  };
  const openNew = () => { setForm(EMPTY_FORM); setEditing("new"); };
  const save = () => {
    const price = parseInt(form.price) || 0;
    if (!form.name.trim() || price <= 0) { toast({ kind: "error", title: "Name and a valid price are required" }); return; }
    const sizes = form.sizes.split(",").map((s) => s.trim()).filter(Boolean);
    if (editing === "new") {
      addProduct({
        id: uid("p"), slug: slugify(form.name), name: form.name.trim(), brand: form.brand, category: form.category, price,
        compareAtPrice: parseInt(form.compareAtPrice) || undefined, currency: "TZS", sku: form.sku || `MC-NEW-${Date.now().toString().slice(-4)}`,
        image: form.image, shortDescription: form.shortDescription || form.name, description: form.description || form.shortDescription || form.name,
        specs: [["Added via", "Admin dashboard"]], sizes: sizes.length ? sizes : undefined, ageRange: form.ageRange || undefined,
        tags: ["new"], stock: parseInt(form.stock) || 0, bestseller: form.bestseller, newArrival: form.newArrival, featured: form.featured,
        active: form.active, createdAt: new Date().toISOString(),
      });
      toast({ kind: "success", title: "Product created", body: form.name });
    } else if (editing) {
      updateProduct(editing.id, { name: form.name.trim(), slug: slugify(form.name), brand: form.brand, category: form.category, price, compareAtPrice: parseInt(form.compareAtPrice) || undefined, sku: form.sku, image: form.image, sizes: sizes.length ? sizes : undefined, ageRange: form.ageRange || undefined, shortDescription: form.shortDescription, description: form.description, bestseller: form.bestseller, newArrival: form.newArrival, featured: form.featured, active: form.active, stock: parseInt(form.stock) || 0 });
      toast({ kind: "success", title: "Product updated", body: form.name });
    }
    setEditing(null);
  };

  const list = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.sku.toLowerCase().includes(q.toLowerCase()));
  const imgOptions = Object.entries({ hero: "Hero", clothing: "Baby clothing", care: "Baby care", feeding: "Feeding", diapers: "Diapers", nursery: "Nursery", toys: "Toys", maternity: "Maternity", accessories: "Accessories", gifts: "Gifts" } as Record<string, string>);

  return (
    <div>
      <PageHead title="Products" sub={`${products.length} products · inline-edit stock, toggle visibility, or open full edit.`} action={<Btn onClick={openNew}><I name="plus" size={15} /> Add product</Btn>} />
      <div className="mb-5 flex max-w-sm items-center gap-2 rounded-full border border-line bg-cream px-4 py-2.5 focus-within:border-pine">
        <I name="search" size={16} className="text-ink-soft" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or SKU…" aria-label="Search products" className="w-full bg-transparent text-sm outline-none" />
      </div>
      <div className="overflow-x-auto rounded-[1.6rem] border border-line bg-cream">
        <table className="w-full min-w-[820px]">
          <thead className="border-b border-line bg-paper"><tr><th className={th}>Product</th><th className={th}>Category</th><th className={th}>Price</th><th className={th}>Stock</th><th className={th}>Live</th><th className={th}></th></tr></thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className={cx("border-b border-line last:border-0", !p.active && "opacity-50")}>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <img src={p.image} alt="" className="arch-sm h-12 w-11 shrink-0 object-cover" style={{ filter: p.imgFilter }} loading="lazy" />
                    <div className="min-w-0"><p className="line-clamp-1 font-bold">{p.name}</p><p className="text-xs text-ink-soft">{p.sku} · {brandName(p.brand)}</p></div>
                  </div>
                </td>
                <td className={td}>{categoryName(p.category)}</td>
                <td className={cx(td, "tabular-nums")}>{tz(p.price)}{p.compareAtPrice && <span className="block text-xs text-ink-soft line-through">{tz(p.compareAtPrice)}</span>}</td>
                <td className={td}>
                  <input type="number" min={0} value={p.stock} aria-label={`Stock for ${p.name}`} onChange={(e) => updateProduct(p.id, { stock: Math.max(0, parseInt(e.target.value) || 0) })}
                    className={cx("w-20 rounded-lg border px-2.5 py-1.5 text-sm font-bold", p.stock === 0 ? "border-berry bg-berry-soft" : p.stock <= 8 ? "border-honey bg-honey/10" : "border-line bg-cream")} />
                </td>
                <td className={td}><Toggle checked={p.active} onChange={(v) => updateProduct(p.id, { active: v })} label={`Activate ${p.name}`} /></td>
                <td className={cx(td, "text-right")}>
                  <button onClick={() => openEdit(p)} aria-label="Edit" className="rounded-full p-2 text-ink-soft transition hover:bg-pine-soft hover:text-pine"><I name="pencil" size={15} /></button>
                  <button onClick={() => setConfirmDel(p)} aria-label="Delete" className="rounded-full p-2 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep"><I name="trash" size={15} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === "new" ? "Add product" : "Edit product"} wide>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="MC-XX-0000" />
          <Input label="Price (TSh) *" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value.replace(/\D/g, "") })} />
          <Input label="Compare-at price" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value.replace(/\D/g, "") })} hint="Shows a discount when higher than price" />
          <Input label="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value.replace(/\D/g, "") })} />
          <Input label="Age range" value={form.ageRange} onChange={(e) => setForm({ ...form, ageRange: e.target.value })} placeholder="e.g. 0–6 months" />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</Select>
          <Select label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })}>{brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}</Select>
          <Select label="Image" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })}>{imgOptions.map(([k, l]) => <option key={k} value={(IMG as Record<string, string>)[k]}>{l}</option>)}</Select>
          <Input label="Sizes (comma separated)" value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} placeholder="0–3M, 3–6M" />
          <Textarea label="Short description" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="min-h-[60px] sm:col-span-2" />
          <Textarea label="Full description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2" />
          <div className="flex flex-wrap gap-5 sm:col-span-2">
            {([["bestseller", "Bestseller"], ["newArrival", "New arrival"], ["featured", "Featured"], ["active", "Active"]] as const).map(([k, l]) => (
              <label key={k} className="flex items-center gap-2 text-sm font-bold"><Toggle checked={form[k]} onChange={(v) => setForm({ ...form, [k]: v })} label={l} /> {l}</label>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3"><Btn variant="outline" onClick={() => setEditing(null)}>Cancel</Btn><Btn onClick={save}>{editing === "new" ? "Create product" : "Save changes"}</Btn></div>
      </Modal>

      <Modal open={!!confirmDel} onClose={() => setConfirmDel(null)} title="Delete product?">
        <p className="text-sm text-ink-soft">This permanently removes <span className="font-bold text-ink">{confirmDel?.name}</span> from the catalog. In production, consider deactivating instead to keep order history links intact.</p>
        <div className="mt-6 flex justify-end gap-3">
          <Btn variant="outline" onClick={() => setConfirmDel(null)}>Keep it</Btn>
          <Btn variant="berry" onClick={() => { if (confirmDel) { deleteProduct(confirmDel.id); toast({ kind: "info", title: "Product deleted", body: confirmDel.name }); } setConfirmDel(null); }}><I name="trash" size={15} /> Delete</Btn>
        </div>
      </Modal>
    </div>
  );
}

/* ================= customers ================= */
function CustomersAdmin() {
  const { users, orders } = useStore();
  const rows = useMemo(() => {
    const map = new Map<string, { name: string; contact: string; orders: number; spent: number; since: string }>();
    users.filter((u) => u.role === "customer").forEach((u) => map.set(u.id, { name: u.name, contact: `${u.email}${u.phone ? " · " + u.phone : ""}`, orders: 0, spent: 0, since: u.createdAt }));
    orders.forEach((o) => {
      const key = "g_" + o.customer.phone.replace(/\D/g, "");
      const cur = map.get(key) ?? { name: o.customer.name, contact: o.customer.phone + (o.customer.email ? " · " + o.customer.email : ""), orders: 0, spent: 0, since: o.createdAt };
      cur.orders += 1; cur.spent += o.total;
      map.set(key, cur);
    });
    return [...map.values()].sort((a, b) => b.spent - a.spent);
  }, [users, orders]);
  return (
    <div>
      <PageHead title="Customers" sub="Registered accounts merged with guest shoppers, ranked by lifetime spend." />
      {rows.length === 0 ? (
        <EmptyState icon="users" title="No customers yet" body="Registered accounts and checkout guests appear here automatically." />
      ) : (
        <div className="overflow-x-auto rounded-[1.6rem] border border-line bg-cream">
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-line bg-paper"><tr><th className={th}>Customer</th><th className={th}>Contact</th><th className={th}>Orders</th><th className={th}>Lifetime spend</th><th className={th}>Since</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className={td}><span className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-berry-soft font-display font-bold text-berry-deep">{r.name[0]?.toUpperCase()}</span><span className="font-bold">{r.name}</span></span></td>
                  <td className={cx(td, "text-ink-soft")}>{r.contact}</td>
                  <td className={td}>{r.orders}</td>
                  <td className={cx(td, "font-bold tabular-nums")}>{tz(r.spent)}</td>
                  <td className={cx(td, "text-ink-soft")}>{formatDate(r.since)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ================= categories & brands ================= */
function CategoriesAdmin() {
  const { categories, updateCategory, addCategory, deleteCategory, products, toast } = useStore();
  const [name, setName] = useState(""); const [desc, setDesc] = useState("");
  return (
    <div>
      <PageHead title="Categories" sub="Rename, reorder visibility and feature categories — the storefront updates instantly." />
      <div className="space-y-3">
        {categories.map((c: Category) => (
          <div key={c.slug} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-cream p-4">
            <img src={c.image} alt="" className="arch-sm h-14 w-14 object-cover" loading="lazy" />
            <div className="min-w-[220px] flex-1">
              <input defaultValue={c.name} onBlur={(e) => { if (e.target.value.trim() && e.target.value !== c.name) { updateCategory(c.slug, { name: e.target.value.trim() }); toast({ kind: "success", title: "Category renamed" }); } }} aria-label="Category name" className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 font-bold transition focus:border-pine focus:bg-paper focus:outline-none" />
              <p className="px-2 text-xs text-ink-soft">{products.filter((p) => p.category === c.slug).length} products</p>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-ink-soft">Featured <Toggle checked={c.featured} onChange={(v) => updateCategory(c.slug, { featured: v })} label="Featured" /></label>
            <label className="flex items-center gap-2 text-xs font-bold text-ink-soft">Active <Toggle checked={c.active} onChange={(v) => updateCategory(c.slug, { active: v })} label="Active" /></label>
            <button
              onClick={() => { const res = deleteCategory(c.slug); if (!res.ok) toast({ kind: "error", title: res.error ?? "Cannot delete" }); else toast({ kind: "info", title: "Category deleted", body: c.name }); }}
              className="rounded-full p-2.5 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep" aria-label={`Delete ${c.name}`}><I name="trash" size={16} /></button>
          </div>
        ))}
      </div>
      <form
        className="stitch mt-6 flex flex-wrap items-end gap-3 rounded-2xl bg-cream p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          addCategory({ slug: slugify(name), name: name.trim(), description: desc.trim(), image: IMG.gifts, featured: false, order: 99, active: true });
          toast({ kind: "success", title: "Category added", body: name.trim() });
          setName(""); setDesc("");
        }}
      >
        <div className="min-w-[200px] flex-1"><Input label="New category name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bath Time" /></div>
        <div className="min-w-[240px] flex-1"><Input label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="One warm sentence" /></div>
        <Btn type="submit"><I name="plus" size={15} /> Add</Btn>
      </form>
    </div>
  );
}

function BrandsAdmin() {
  const { brands, products, addBrand, updateBrand, deleteBrand, toast } = useStore();
  const [name, setName] = useState(""); const [desc, setDesc] = useState("");
  return (
    <div>
      <PageHead title="Brands" sub="Demo brand list — swap in Mamahood's verified supplier brands before launch." />
      <div className="grid gap-3 md:grid-cols-2">
        {brands.map((b: Brand) => (
          <div key={b.slug} className="rounded-2xl border border-line bg-cream p-5">
            <div className="flex items-center justify-between">
              <input defaultValue={b.name} onBlur={(e) => { if (e.target.value.trim() && e.target.value !== b.name) { updateBrand(b.slug, { name: e.target.value.trim() }); toast({ kind: "success", title: "Brand renamed" }); } }} aria-label="Brand name" className="rounded-lg border border-transparent bg-transparent px-2 py-1 font-display text-lg font-semibold transition focus:border-pine focus:bg-paper focus:outline-none" />
              <div className="flex items-center gap-2">
                <Toggle checked={b.active} onChange={(v) => updateBrand(b.slug, { active: v })} label={`Activate ${b.name}`} />
                <button onClick={() => { const res = deleteBrand(b.slug); if (!res.ok) toast({ kind: "error", title: res.error ?? "Cannot delete" }); else toast({ kind: "info", title: "Brand deleted", body: b.name }); }} aria-label={`Delete ${b.name}`} className="rounded-full p-2 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep"><I name="trash" size={15} /></button>
              </div>
            </div>
            <p className="mt-1 px-2 text-sm text-ink-soft">{b.description}</p>
            <p className="mt-2 px-2 text-xs font-bold text-pine">{products.filter((p) => p.brand === b.slug).length} products</p>
          </div>
        ))}
      </div>
      <form
        className="stitch mt-6 flex flex-wrap items-end gap-3 rounded-2xl bg-cream p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          addBrand({ slug: slugify(name), name: name.trim(), description: desc.trim() || "New brand on the shelf.", active: true });
          toast({ kind: "success", title: "Brand added", body: name });
          setName(""); setDesc("");
        }}
      >
        <div className="min-w-[200px] flex-1"><Input label="New brand name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Zuri Baby" /></div>
        <div className="min-w-[240px] flex-1"><Input label="Description" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What makes them special?" /></div>
        <Btn type="submit"><I name="plus" size={15} /> Add</Btn>
      </form>
    </div>
  );
}

/* ================= coupons ================= */
function CouponsAdmin() {
  const { coupons, addCoupon, toggleCoupon, deleteCoupon, toast } = useStore();
  const [f, setF] = useState({ code: "", type: "percent" as "percent" | "fixed", value: "", minOrder: "", usageLimit: "100", expiresAt: "" });
  return (
    <div>
      <PageHead title="Coupons" sub="Codes validate live in the basket and checkout — try KARIBU10 in the shop." />
      <form
        className="stitch mb-6 grid gap-3 rounded-2xl bg-cream p-5 sm:grid-cols-3 lg:grid-cols-6"
        onSubmit={(e) => {
          e.preventDefault();
          const value = parseInt(f.value) || 0;
          if (!f.code.trim() || value <= 0) { toast({ kind: "error", title: "Code and value are required" }); return; }
          const res = addCoupon({ code: f.code.trim().toUpperCase(), type: f.type, value, minOrder: parseInt(f.minOrder) || 0, expiresAt: f.expiresAt || undefined, usageLimit: parseInt(f.usageLimit) || 100, used: 0, active: true });
          if (!res.ok) { toast({ kind: "error", title: res.error ?? "Could not add" }); return; }
          toast({ kind: "success", title: "Coupon created", body: f.code.toUpperCase() });
          setF({ code: "", type: "percent", value: "", minOrder: "", usageLimit: "100", expiresAt: "" });
        }}
      >
        <Input label="Code" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value.toUpperCase() })} placeholder="MAMA20" />
        <Select label="Type" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as "percent" | "fixed" })}><option value="percent">Percent (%)</option><option value="fixed">Fixed (TSh)</option></Select>
        <Input label={f.type === "percent" ? "Percent off" : "Amount off"} value={f.value} onChange={(e) => setF({ ...f, value: e.target.value.replace(/\D/g, "") })} placeholder={f.type === "percent" ? "10" : "5000"} />
        <Input label="Min order" value={f.minOrder} onChange={(e) => setF({ ...f, minOrder: e.target.value.replace(/\D/g, "") })} placeholder="40000" />
        <Input label="Usage limit" value={f.usageLimit} onChange={(e) => setF({ ...f, usageLimit: e.target.value.replace(/\D/g, "") })} />
        <Input label="Expires" type="date" value={f.expiresAt} onChange={(e) => setF({ ...f, expiresAt: e.target.value })} />
        <div className="sm:col-span-3 lg:col-span-6"><Btn type="submit"><I name="plus" size={15} /> Create coupon</Btn></div>
      </form>
      <div className="overflow-x-auto rounded-[1.6rem] border border-line bg-cream">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-line bg-paper"><tr><th className={th}>Code</th><th className={th}>Discount</th><th className={th}>Min order</th><th className={th}>Usage</th><th className={th}>Expires</th><th className={th}>Active</th><th className={th}></th></tr></thead>
          <tbody>
            {coupons.map((c: Coupon) => (
              <tr key={c.code} className={cx("border-b border-line last:border-0", !c.active && "opacity-50")}>
                <td className={cx(td, "font-display text-base font-bold text-pine")}>{c.code}</td>
                <td className={td}>{c.type === "percent" ? `${c.value}%` : tz(c.value)}</td>
                <td className={cx(td, "tabular-nums")}>{c.minOrder ? tz(c.minOrder) : "—"}</td>
                <td className={td}>{c.used} / {c.usageLimit}</td>
                <td className={td}>{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</td>
                <td className={td}><Toggle checked={c.active} onChange={() => toggleCoupon(c.code)} label={`Toggle ${c.code}`} /></td>
                <td className={cx(td, "text-right")}><button onClick={() => { deleteCoupon(c.code); toast({ kind: "info", title: "Coupon deleted", body: c.code }); }} aria-label={`Delete ${c.code}`} className="rounded-full p-2 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep"><I name="trash" size={15} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ================= reviews ================= */
function ReviewsAdmin() {
  const { reviews, products, approveReview, deleteReview, toast } = useStore();
  const pending = reviews.filter((r) => !r.approved);
  const approved = reviews.filter((r) => r.approved);
  const pname = (id: string) => products.find((p) => p.id === id)?.name ?? id;
  return (
    <div>
      <PageHead title="Reviews" sub="Nothing goes public until you approve it — keeps every word on the site real." />
      <h2 className="font-display text-xl font-semibold">Awaiting approval ({pending.length})</h2>
      {pending.length === 0 ? (
        <p className="stitch mt-3 rounded-2xl bg-cream/70 p-6 text-sm text-ink-soft">Queue is clear. Submissions from product pages land here first.</p>
      ) : (
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          {pending.map((r) => (
            <div key={r.id} className="rounded-2xl border border-line bg-cream p-5">
              <div className="flex items-center justify-between"><p className="font-bold">{r.name}</p><Badge tone="honey">{r.rating}★</Badge></div>
              <p className="mt-0.5 text-xs text-ink-soft">on <span className="font-bold text-pine">{pname(r.productId)}</span> · {formatDate(r.createdAt)} {r.verifiedPurchase && "· verified purchase"}</p>
              <p className="mt-2 font-display text-lg font-semibold">{r.title}</p>
              <p className="mt-1 text-sm text-ink-soft">{r.comment}</p>
              <div className="mt-4 flex gap-2">
                <Btn size="sm" onClick={() => { approveReview(r.id); toast({ kind: "success", title: "Review approved", body: "It's now live on the product page." }); }}><I name="check" size={14} /> Approve</Btn>
                <Btn size="sm" variant="outline" onClick={() => { deleteReview(r.id); toast({ kind: "info", title: "Review removed" }); }}><I name="trash" size={14} /> Remove</Btn>
              </div>
            </div>
          ))}
        </div>
      )}
      <h2 className="mt-10 font-display text-xl font-semibold">Live on site ({approved.length})</h2>
      {approved.length === 0 ? (
        <p className="mt-3 text-sm text-ink-soft">Approved reviews appear here and on their product pages.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {approved.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream px-5 py-4">
              <div><p className="text-sm font-bold">{r.name} · <span className="text-honey">{r.rating}★</span> · <span className="text-ink-soft">{pname(r.productId)}</span></p><p className="text-sm text-ink-soft">"{r.comment}"</p></div>
              <button onClick={() => deleteReview(r.id)} aria-label="Remove review" className="rounded-full p-2 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep"><I name="trash" size={15} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================= settings ================= */
function SettingsAdmin() {
  const { settings, updateSettings, events, toast } = useStore();
  const nav = useNavigate();
  const [s, setS] = useState(settings);
  const set = (patch: Partial<typeof s>) => setS((prev) => ({ ...prev, ...patch }));
  return (
    <div>
      <PageHead title="Settings" sub="Everything here drives the live storefront — contact details, delivery fees, payments, analytics." />
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-[1.6rem] border border-line bg-cream p-6">
          <h2 className="font-display text-xl font-semibold">Store identity</h2>
          <div className="mt-4 space-y-4">
            <Input label="Store name" value={s.storeName} onChange={(e) => set({ storeName: e.target.value })} />
            <Input label="Tagline" value={s.tagline} onChange={(e) => set({ tagline: e.target.value })} />
            <Input label="Announcement bar" value={s.announcement} onChange={(e) => set({ announcement: e.target.value })} />
          </div>
        </section>
        <section className="rounded-[1.6rem] border border-line bg-cream p-6">
          <h2 className="font-display text-xl font-semibold">Contact & WhatsApp</h2>
          <p className="mt-1 text-xs text-ink-soft">Demo placeholders — enter Mamahood's verified channels before launch.</p>
          <div className="mt-4 space-y-4">
            <Input label="WhatsApp (with country code)" value={s.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} placeholder="255 7XX XXX XXX" />
            <Input label="Phone" value={s.phone} onChange={(e) => set({ phone: e.target.value })} />
            <Input label="Email" value={s.email} onChange={(e) => set({ email: e.target.value })} />
            <Input label="Location line" value={s.address} onChange={(e) => set({ address: e.target.value })} />
            <div className="grid grid-cols-3 gap-3">
              <Input label="Instagram" value={s.social.instagram} onChange={(e) => set({ social: { ...s.social, instagram: e.target.value } })} />
              <Input label="Facebook" value={s.social.facebook} onChange={(e) => set({ social: { ...s.social, facebook: e.target.value } })} />
              <Input label="TikTok" value={s.social.tiktok} onChange={(e) => set({ social: { ...s.social, tiktok: e.target.value } })} />
            </div>
          </div>
        </section>
        <section className="rounded-[1.6rem] border border-line bg-cream p-6">
          <h2 className="font-display text-xl font-semibold">Commerce</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input label="Free delivery threshold (TSh)" value={String(s.freeDeliveryThreshold)} onChange={(e) => set({ freeDeliveryThreshold: parseInt(e.target.value.replace(/\D/g, "")) || 0 })} />
            <Input label="Express multiplier" value={String(s.expressMultiplier)} onChange={(e) => set({ expressMultiplier: parseFloat(e.target.value) || 1 })} />
          </div>
          <h3 className="mt-6 mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">Delivery regions & fees</h3>
          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {s.regions.map((r, i) => (
              <div key={r.name} className="flex items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2">
                <span className="w-32 shrink-0 text-sm font-bold">{r.name}</span>
                <input value={r.eta} aria-label={`${r.name} delivery time`} onChange={(e) => set({ regions: s.regions.map((x, j) => (j === i ? { ...x, eta: e.target.value } : x)) })} className="w-24 rounded-lg border border-line bg-cream px-2 py-1.5 text-xs" />
                <input type="number" value={r.fee} aria-label={`${r.name} fee`} onChange={(e) => set({ regions: s.regions.map((x, j) => (j === i ? { ...x, fee: Math.max(0, parseInt(e.target.value) || 0) } : x)) })} className="w-24 rounded-lg border border-line bg-cream px-2 py-1.5 text-xs font-bold tabular-nums" />
                <span className="text-xs text-ink-soft">TSh</span>
              </div>
            ))}
          </div>
          <h3 className="mt-6 mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">Payment methods</h3>
          <div className="grid grid-cols-2 gap-3">
            {(Object.keys(s.payments) as (keyof typeof s.payments)[]).map((k) => (
              <label key={k} className="flex items-center justify-between rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm font-bold capitalize">
                {k === "cod" ? "Cash on delivery" : k === "mpesa" ? "M-Pesa" : k === "tigopesa" ? "Tigo Pesa" : k === "airtel" ? "Airtel Money" : k}
                <Toggle checked={s.payments[k]} onChange={(v) => set({ payments: { ...s.payments, [k]: v } })} label={k} />
              </label>
            ))}
          </div>
        </section>
        <section className="rounded-[1.6rem] border border-line bg-cream p-6">
          <h2 className="font-display text-xl font-semibold">Analytics stream</h2>
          <p className="mt-1 text-xs text-ink-soft">Client events captured by the tracking layer — wire to your provider of choice.</p>
          <div className="mt-4 max-h-72 space-y-1.5 overflow-y-auto pr-1 font-mono text-[11px]">
            {events.length === 0 && <p className="rounded-xl bg-paper p-4 text-ink-soft">No events yet — browse the shop to generate some.</p>}
            {events.slice(0, 40).map((e, i) => (
              <p key={i} className="flex items-center gap-2 rounded-lg bg-paper px-3 py-1.5">
                <Badge tone={e.name === "purchase" ? "berry" : e.name.startsWith("add") ? "pine" : "sand"} className="px-2! py-0.5!">{e.name}</Badge>
                <span className="truncate text-ink-soft">{JSON.stringify(e.payload ?? {})}</span>
                <span className="ml-auto shrink-0 text-ink-soft/60">{formatDateTime(e.at)}</span>
              </p>
            ))}
          </div>
        </section>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.6rem] border border-berry/30 bg-berry-soft/50 p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-berry-deep">Danger zone</h2>
          <p className="text-sm text-ink-soft">Reset all demo data (products, orders, accounts, settings) back to the seeded state.</p>
        </div>
        <div className="flex gap-3">
          <Btn variant="berry" onClick={() => { Object.keys(localStorage).filter((k) => k.startsWith("mh.")).forEach((k) => localStorage.removeItem(k)); window.location.hash = "#/"; window.location.reload(); }}><I name="alert" size={15} /> Reset demo data</Btn>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Btn variant="outline" onClick={() => nav("/admin")}>Cancel</Btn>
        <Btn size="lg" onClick={() => updateSettings(s)}>Save all settings</Btn>
      </div>
    </div>
  );
}
