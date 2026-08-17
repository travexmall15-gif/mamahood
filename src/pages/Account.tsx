import { useState, type FormEvent, type ReactNode } from "react";
import { Link, Navigate, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, formatDate, tz, usePageMeta, waLink } from "../lib/utils";
import { I } from "../components/icons";
import { Badge, Btn, EmptyState, Input, Modal, Select, StatusPill, Textarea } from "../components/ui";
import { ProductCard } from "../components/product";

/* ---------------- shared auth chrome ---------------- */
function AuthShell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="relative mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
      <div className="pointer-events-none absolute -top-6 right-8 h-40 w-40 rounded-full bg-berry-soft blur-2xl" aria-hidden="true" />
      <div className="rounded-[2rem] border border-line bg-cream p-8 shadow-card">
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        <p className="mt-1.5 text-sm text-ink-soft">{sub}</p>
        <div className="mt-6">{children}</div>
      </div>
      <div className="stitch mt-5 rounded-2xl bg-cream/70 p-4 text-xs leading-relaxed text-ink-soft">
        <p className="mb-1 flex items-center gap-1.5 font-bold text-ink"><I name="info" size={13} /> Development mode</p>
        Accounts live securely on this device only. In production, Supabase Auth handles sign-up, sessions and password resets — the form wiring here maps 1:1 to that integration.
        <br /><span className="font-bold text-ink">Demo admin:</span> admin@mamahood.co.tz · mamahood-admin
      </div>
    </div>
  );
}

export function LoginPage() {
  const { login } = useStore();
  const loc = useLocation();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  usePageMeta("Sign in — Mamahood Tanzania", "Sign in to track orders, save addresses and manage your wishlist.");
  const from = (loc.state as { from?: string } | null)?.from ?? "/account";
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const res = login(email, pw);
    if (!res.ok) setErr(res.error ?? "Could not sign in");
    else window.location.hash = "#" + from;
  };
  return (
    <AuthShell title="Karibu back" sub="Sign in to your Mamahood account">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" autoComplete="email" />
        <Input label="Password" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
        {err && <p className="rounded-xl bg-berry-soft px-4 py-2.5 text-sm font-semibold text-berry-deep">{err}</p>}
        <Btn type="submit" size="lg" className="w-full">Sign in</Btn>
      </form>
      <div className="mt-5 flex items-center justify-between text-sm">
        <Link to="/forgot-password" className="font-bold text-pine underline-offset-2 hover:underline">Forgot password?</Link>
        <Link to="/register" className="text-ink-soft">New here? <span className="font-bold text-berry">Create account</span></Link>
      </div>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useStore();
  const [f, setF] = useState({ name: "", email: "", phone: "", pw: "", pw2: "" });
  const [err, setErr] = useState("");
  usePageMeta("Create account — Mamahood Tanzania", "Join Mamahood to track orders and save your delivery details.");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (f.pw.length < 6) return setErr("Password must be at least 6 characters.");
    if (f.pw !== f.pw2) return setErr("Passwords don't match.");
    if (!/^(\+?255|0)[67]\d{8}$/.test(f.phone.replace(/\s/g, ""))) return setErr("Enter a valid Tanzanian phone number.");
    const res = register(f.name, f.email, f.phone, f.pw);
    if (!res.ok) setErr(res.error ?? "Could not register");
    else window.location.hash = "#/account";
  };
  return (
    <AuthShell title="Join the village" sub="Create your Mamahood account">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Amina Hassan" />
        <Input label="Email" type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@email.com" />
        <Input label="Phone" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="0712 345 678" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Password" type="password" required value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} placeholder="6+ characters" />
          <Input label="Confirm" type="password" required value={f.pw2} onChange={(e) => setF({ ...f, pw2: e.target.value })} placeholder="Repeat" />
        </div>
        {err && <p className="rounded-xl bg-berry-soft px-4 py-2.5 text-sm font-semibold text-berry-deep">{err}</p>}
        <Btn type="submit" size="lg" variant="berry" className="w-full">Create account</Btn>
      </form>
      <p className="mt-5 text-center text-sm text-ink-soft">Already have an account? <Link to="/login" className="font-bold text-pine">Sign in</Link></p>
    </AuthShell>
  );
}

export function ForgotPage() {
  const { resetPassword } = useStore();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  usePageMeta("Reset password — Mamahood Tanzania");
  return (
    <AuthShell title="Reset password" sub="We'll send a reset link to your inbox">
      {sent ? (
        <div className="stitch rounded-2xl bg-pine-soft/60 p-5 text-sm">
          <p className="flex items-center gap-2 font-bold text-pine"><I name="check" size={16} sw={2.2} /> Check your email</p>
          <p className="mt-2 text-ink-soft">If an account exists for <span className="font-bold text-ink">{email}</span>, a reset link is on its way. (Email delivery activates once a provider is configured.)</p>
          <Link to="/login" className="mt-3 inline-block font-bold text-pine underline underline-offset-2">Back to sign in</Link>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const res = resetPassword(email);
            if (!res.ok) setErr(res.error ?? "Something went wrong");
            else setSent(true);
          }}
        >
          <Input label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@email.com" />
          {err && <p className="rounded-xl bg-berry-soft px-4 py-2.5 text-sm font-semibold text-berry-deep">{err}</p>}
          <Btn type="submit" size="lg" className="w-full">Send reset link</Btn>
        </form>
      )}
    </AuthShell>
  );
}

/* ---------------- account area ---------------- */
function Guard({ children }: { children: ReactNode }) {
  const { user } = useStore();
  if (!user) return <Navigate to="/login" state={{ from: window.location.hash.slice(1) }} replace />;
  return <>{children}</>;
}

export function AccountLayout() {
  const { user, logout, orders } = useStore();
  const loc = useLocation();
  usePageMeta("My account — Mamahood Tanzania");
  const myOrders = orders.filter((o) => o.customerEmail === user?.email || (user?.phone && o.customer.phone.replace(/\D/g, "").slice(-9) === user.phone.replace(/\D/g, "").slice(-9)));
  const nav = [
    { to: "/account", label: "Overview", icon: "grid" as const, end: true },
    { to: "/account/orders", label: `Orders${myOrders.length ? ` (${myOrders.length})` : ""}`, icon: "box" as const },
    { to: "/account/profile", label: "Profile", icon: "user" as const },
    { to: "/account/addresses", label: "Addresses", icon: "pin" as const },
  ];
  return (
    <Guard>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-berry">My account</p>
            <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight">Habari, {user?.name.split(" ")[0]}</h1>
          </div>
          <Btn variant="outline" onClick={() => { logout(); window.location.hash = "#/"; }}><I name="logout" size={16} /> Sign out</Btn>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="h-fit rounded-[1.6rem] border border-line bg-cream p-3 lg:sticky lg:top-36">
            <nav className="flex gap-1 overflow-x-auto lg:flex-col">
              {nav.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end}
                  className={cx("flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-bold transition", loc.pathname === n.to ? "bg-pine text-cream" : "text-ink-soft hover:bg-sand/70 hover:text-ink")}>
                  <I name={n.icon} size={16} /> {n.label}
                </NavLink>
              ))}
              <Link to="/wishlist" className="flex shrink-0 items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-bold text-ink-soft transition hover:bg-sand/70 hover:text-ink">
                <I name="heart" size={16} /> Wishlist
              </Link>
            </nav>
          </aside>
          <div>
            <Routes>
              <Route index element={<Overview myOrders={myOrders.length} />} />
              <Route path="orders" element={<OrdersTab orders={myOrders} />} />
              <Route path="profile" element={<ProfileTab />} />
              <Route path="addresses" element={<AddressesTab />} />
              <Route path="*" element={<Navigate to="/account" replace />} />
            </Routes>
          </div>
        </div>
      </div>
    </Guard>
  );
}

function Overview({ myOrders }: { myOrders: number }) {
  const { user, wishlist } = useStore();
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: "box" as const, n: myOrders, l: "Orders placed", to: "/account/orders" },
          { icon: "heart" as const, n: wishlist.length, l: "Wishlist items", to: "/wishlist" },
          { icon: "pin" as const, n: user ? 1 : 0, l: "Saved profiles", to: "/account/addresses" },
        ].map((s) => (
          <Link key={s.l} to={s.to} className="group rounded-[1.6rem] border border-line bg-cream p-6 transition hover:-translate-y-0.5 hover:shadow-card">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-berry-soft text-berry"><I name={s.icon} size={20} /></span>
            <p className="mt-4 font-display text-3xl font-semibold">{s.n}</p>
            <p className="text-sm font-bold text-ink-soft group-hover:text-pine">{s.l} →</p>
          </Link>
        ))}
      </div>
      <div className="stitch rounded-[1.6rem] bg-cream p-6">
        <h2 className="font-display text-xl font-semibold">Need a hand with an order?</h2>
        <p className="mt-2 max-w-md text-sm text-ink-soft">Our team answers on WhatsApp seven days a week — have your order number handy and we'll sort it fast.</p>
        <a href="#/contact" className="mt-4 inline-block"><Btn variant="wa"><I name="whatsapp" size={16} /> Chat with Mamahood</Btn></a>
      </div>
    </div>
  );
}

function OrdersTab({ orders }: { orders: ReturnType<typeof useStore>["orders"] }) {
  const [viewId, setViewId] = useState<string | null>(null);
  const order = orders.find((o) => o.id === viewId);
  if (orders.length === 0) {
    return <EmptyState icon="box" title="No orders yet" body="When you place your first order, it will live here with a live status timeline." action={<Link to="/shop"><Btn>Start shopping</Btn></Link>} />;
  }
  return (
    <div className="space-y-4">
      {orders.map((o) => (
        <button key={o.id} onClick={() => setViewId(o.id)} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-[1.4rem] border border-line bg-cream p-5 text-left transition hover:-translate-y-0.5 hover:shadow-card">
          <div>
            <p className="font-display text-lg font-bold">{o.number}</p>
            <p className="text-sm text-ink-soft">{formatDate(o.createdAt)} · {o.items.length} item{o.items.length > 1 ? "s" : ""} · {o.customer.region}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-display text-lg font-semibold">{tz(o.total)}</span>
            <StatusPill status={o.status} />
          </div>
        </button>
      ))}
      <Modal open={!!order} onClose={() => setViewId(null)} title={order?.number} wide>
        {order && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3"><StatusPill status={order.status} /><Badge tone={order.payment.status === "paid" ? "pine" : "honey"}>Payment: {order.payment.status}</Badge><span className="text-sm text-ink-soft">{formatDate(order.createdAt)}</span></div>
            <div className="space-y-3">
              {order.items.map((it, i) => (
                <div key={i} className="flex items-center gap-3 rounded-xl border border-line p-3">
                  <img src={it.image} alt="" className="arch-sm h-14 w-12 object-cover" style={{ filter: it.imgFilter }} loading="lazy" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{it.name}</p>
                    <p className="text-xs text-ink-soft">{it.sku}{it.size && ` · ${it.size}`}{it.color && ` · ${it.color}`} · ×{it.qty}</p>
                  </div>
                  <p className="text-sm font-bold">{tz(it.price * it.qty)}</p>
                </div>
              ))}
            </div>
            <div className="grid gap-4 rounded-xl bg-paper p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="font-bold">Delivering to</p>
                <p className="mt-1 text-ink-soft">{order.customer.name}<br />{order.customer.street}, {order.customer.ward}<br />{order.customer.district}, {order.customer.region}<br />{order.customer.phone}</p>
              </div>
              <div>
                <p className="font-bold">Summary</p>
                <p className="mt-1 text-ink-soft">{order.deliveryMethod} · ETA {order.deliveryEta}<br />Subtotal {tz(order.subtotal)}<br />{order.discount > 0 && <>Discount −{tz(order.discount)}<br /></>}Delivery {order.deliveryFee === 0 ? "FREE" : tz(order.deliveryFee)}<br /><span className="font-bold text-ink">Total {tz(order.total)}</span></p>
              </div>
            </div>
            <div>
              <p className="mb-2 font-bold">Timeline</p>
              <ol className="space-y-2">
                {[...order.timeline].reverse().map((t, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <span className="h-2 w-2 rounded-full bg-pine" /><span className="font-bold capitalize">{t.status === "ready" ? "Ready for delivery" : t.status}</span>
                    <span className="text-ink-soft">{formatDate(t.at)}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ProfileTab() {
  const { user, updateProfile } = useStore();
  const [f, setF] = useState({ name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" });
  return (
    <form
      className="max-w-lg space-y-4 rounded-[1.6rem] border border-line bg-cream p-6"
      onSubmit={(e) => { e.preventDefault(); updateProfile({ name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() }); }}
    >
      <h2 className="font-display text-2xl font-semibold">Profile details</h2>
      <Input label="Full name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required />
      <Input label="Phone" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="0712 345 678" />
      <Input label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
      <Btn type="submit">Save changes</Btn>
      <p className="text-xs text-ink-soft">Password changes are handled by Supabase Auth in production.</p>
    </form>
  );
}

function AddressesTab() {
  const { addresses, addAddress, removeAddress, settings } = useStore();
  const empty = { label: "Home", fullName: "", phone: "", region: settings.regions[0].name, district: "", ward: "", street: "" };
  const [f, setF] = useState(empty);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form
        className="h-fit space-y-4 rounded-[1.6rem] border border-line bg-cream p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!f.fullName.trim() || !f.street.trim()) return;
          addAddress(f);
          setF(empty);
        }}
      >
        <h2 className="font-display text-2xl font-semibold">Add address</h2>
        <Input label="Label" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} placeholder="Home / Office / Mama's house" />
        <Input label="Full name" required value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
        <Input label="Phone" required value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="0712 345 678" />
        <Select label="Region" value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })}>
          {settings.regions.map((r) => <option key={r.name}>{r.name}</option>)}
        </Select>
        <div className="grid grid-cols-2 gap-3">
          <Input label="District" required value={f.district} onChange={(e) => setF({ ...f, district: e.target.value })} />
          <Input label="Ward" required value={f.ward} onChange={(e) => setF({ ...f, ward: e.target.value })} />
        </div>
        <Textarea label="Street / house" required value={f.street} onChange={(e) => setF({ ...f, street: e.target.value })} className="min-h-[70px]" />
        <Btn type="submit" variant="berry"><I name="plus" size={15} /> Save address</Btn>
      </form>
      <div>
        <h2 className="font-display text-2xl font-semibold">Saved ({addresses.length})</h2>
        {addresses.length === 0 ? (
          <p className="stitch mt-4 rounded-2xl bg-cream/70 p-6 text-sm text-ink-soft">No saved addresses yet — add one and checkout gets a whole lot faster.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-cream p-5">
                <div>
                  <p className="font-bold">{a.label}</p>
                  <p className="mt-1 text-sm text-ink-soft">{a.fullName} · {a.phone}<br />{a.street}, {a.ward}, {a.district}, {a.region}</p>
                </div>
                <button onClick={() => removeAddress(a.id)} aria-label="Delete address" className="rounded-full p-2 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep"><I name="trash" size={16} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- wishlist ---------------- */
export function WishlistPage() {
  const { wishlist, products, addToCart } = useStore();
  const items = products.filter((p) => wishlist.includes(p.id) && p.active);
  usePageMeta("Wishlist — Mamahood Tanzania", "Your saved-for-later favourites at Mamahood.");
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-berry">Saved with love</p>
      <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Your wishlist</h1>
      {items.length === 0 ? (
        <EmptyState icon="heart" title="Nothing saved yet" body="Tap the little heart on any product to keep it here for later — baby lists build fast." action={<Link to="/shop"><Btn size="lg">Browse the shop</Btn></Link>} />
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 4) * 70} />)}
          </div>
          <div className="mt-10 flex justify-center">
            <Btn
              variant="berry"
              size="lg"
              onClick={() => {
                items.filter((p) => p.stock > 0).forEach((p) => addToCart(p, { size: p.sizes?.[0], color: p.colors?.[0]?.name, silent: true }));
                window.location.hash = "#/cart";
              }}
            >
              <I name="bag" size={17} /> Move all in-stock items to basket ({items.filter((p) => p.stock > 0).length})
            </Btn>
          </div>
        </>
      )}
    </div>
  );
}

/* keep settings import used for WhatsApp deep link consistency */
export function AccountWhatsAppNote() {
  const { settings } = useStore();
  return <a href={waLink(settings.whatsapp, "Habari!")} className="hidden" aria-hidden="true">wa</a>;
}
