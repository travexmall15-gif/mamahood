import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, tz, usePageMeta, waLink } from "../lib/utils";
import type { CartLine, PaymentMethod, Product } from "../types";
import { I, type IconName } from "../components/icons";
import { Badge, Btn, EmptyState, Input, MoneyRow, QtyStepper, Select, StatusPill, Textarea } from "../components/ui";
import { ProductImage } from "../components/product";

/* ================= CART ================= */
export function CartPage() {
  const { cart, savedLines, products, updateQty, removeLine, saveForLater, moveToCart, removeSaved, subtotal, validateCoupon, settings, user, track, toast } = useStore();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{ code: string; discount: number } | null>(null);
  const [regionName, setRegionName] = useState(settings.regions[0].name);
  usePageMeta("Your Basket — Mamahood Tanzania", "Review your basket, apply a coupon and check out with delivery across Tanzania.");

  const lines = cart
    .map((l) => ({ line: l, p: products.find((p) => p.id === l.productId) }))
    .filter((x): x is { line: CartLine; p: Product } => !!x.p);
  const saved = savedLines.map((l) => ({ line: l, p: products.find((p) => p.id === l.productId) })).filter((x): x is { line: CartLine; p: Product } => !!x.p);

  const couponResult = applied ? validateCoupon(applied.code, subtotal) : null;
  const discount = couponResult?.ok ? couponResult.discount : 0;
  useEffect(() => {
    if (applied && !couponResult?.ok) setApplied(null);
  }, [applied, couponResult]);

  const region = settings.regions.find((r) => r.name === regionName) ?? settings.regions[0];
  const freeDelivery = subtotal - discount >= settings.freeDeliveryThreshold;
  const fee = freeDelivery ? 0 : region.fee;
  const progress = Math.min(100, Math.round(((subtotal - discount) / settings.freeDeliveryThreshold) * 100));

  const waOrder = () => {
    const items = lines.map(({ line, p }) => `• ${p!.name} ×${line.qty} — ${tz(p!.price * line.qty)}`).join("\n");
    const msg = `Habari Mamahood! I'd like to order:\n\n${items}\n\nSubtotal: ${tz(subtotal)}\nDelivery to: ${regionName}\nName: ${user?.name ?? ""}\n\nPlease confirm availability.`;
    track("whatsapp_click", { location: "cart" });
    window.open(waLink(settings.whatsapp, msg), "_blank");
  };

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-semibold">Your basket</h1>
        <EmptyState icon="bag" title="Your basket is feeling light" body="Fill it with soft, clever, tiny things — mamas' favourites are one tap away." action={<Link to="/shop"><Btn size="lg">Start shopping <I name="arrow" size={16} /></Btn></Link>} />
        {saved.length > 0 && <SavedList saved={saved} moveToCart={moveToCart} removeSaved={removeSaved} />}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Your basket <span className="text-xl text-ink-soft">({lines.length} item{lines.length > 1 ? "s" : ""})</span></h1>

      {/* free delivery meter */}
      <div className="stitch mt-6 rounded-2xl bg-cream p-5">
        <div className="flex items-center justify-between text-sm font-bold">
          <span className="flex items-center gap-2"><I name="truck" size={17} className="text-pine" /> {freeDelivery ? "Karibu! You've unlocked FREE delivery" : `${tz(settings.freeDeliveryThreshold - (subtotal - discount))} away from free delivery`}</span>
          <span className="tabular-nums text-ink-soft">{progress}%</span>
        </div>
        <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-sand">
          <div className={cx("h-full rounded-full transition-all duration-700", freeDelivery ? "bg-pine" : "bg-berry")} style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          {lines.map(({ line, p }) => (
            <div key={line.key} className="group flex gap-4 rounded-2xl border border-line bg-cream p-4 transition hover:shadow-card sm:p-5">
              <Link to={`/product/${p!.slug}`} className="arch-sm block h-28 w-24 shrink-0 overflow-hidden bg-sand sm:h-32 sm:w-28">
                <ProductImage p={p!} />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/product/${p!.slug}`} className="line-clamp-1 font-display text-lg font-semibold transition hover:text-pine">{p!.name}</Link>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {line.size && <>Size {line.size}</>} {line.color && <> · {line.color}</>} {line.size && " · "}SKU {p!.sku}
                    </p>
                  </div>
                  <button onClick={() => removeLine(line.key)} aria-label="Remove item" className="rounded-full p-2 text-ink-soft transition hover:bg-berry-soft hover:text-berry-deep">
                    <I name="trash" size={16} />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <QtyStepper size="sm" value={line.qty} onChange={(n) => updateQty(line.key, n)} max={Math.max(1, p!.stock)} />
                  <p className="font-display text-lg font-semibold">{tz(p!.price * line.qty)}</p>
                </div>
                <button onClick={() => saveForLater(line.key)} className="mt-2 w-fit text-xs font-bold text-ink-soft underline underline-offset-2 transition hover:text-pine">
                  Save for later
                </button>
              </div>
            </div>
          ))}
          <Link to="/shop" className="inline-flex items-center gap-2 text-sm font-bold text-pine transition hover:gap-3"><I name="arrow-left" size={15} /> Continue shopping</Link>
        </div>

        {/* summary */}
        <aside className="h-fit rounded-[1.8rem] border border-line bg-cream p-6 lg:sticky lg:top-36">
          <h2 className="font-display text-xl font-semibold">Order summary</h2>
          <div className="mt-5 space-y-3">
            <MoneyRow label="Subtotal" value={subtotal} />
            {discount > 0 && (
              <div className="flex items-center justify-between text-sm font-bold text-pine">
                <span className="flex items-center gap-1.5">Coupon {applied?.code} <button onClick={() => setApplied(null)} aria-label="Remove coupon" className="text-ink-soft hover:text-berry"><I name="close" size={12} /></button></span>
                <span>−{tz(discount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm text-ink-soft">
              <span>Delivery estimate</span>
              <span className="tabular-nums">{freeDelivery ? "FREE" : tz(fee)}</span>
            </div>
            <div className="border-t border-line pt-3"><MoneyRow label="Estimated total" value={subtotal - discount + fee} bold /></div>
          </div>

          <div className="mt-5">
            <Select label="Deliver to (estimate)" value={regionName} onChange={(e) => setRegionName(e.target.value)}>
              {settings.regions.map((r) => <option key={r.name} value={r.name}>{r.name} — {r.fee === 0 ? "free" : tz(r.fee)} · {r.eta}</option>)}
            </Select>
          </div>

          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const res = validateCoupon(code, subtotal);
              if (!res.ok) {
                setApplied(null);
                toast({ kind: "error", title: res.error ?? "Invalid code" });
                return;
              }
              setApplied({ code: code.toUpperCase(), discount: res.discount });
              toast({ kind: "success", title: "Coupon applied", body: `You saved ${tz(res.discount)}.` });
            }}
          >
            <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Coupon code (try KARIBU10)" aria-label="Coupon code" className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-bold uppercase outline-none transition focus:border-pine" />
            <Btn type="submit" size="sm" variant="outline" className="py-2.5!">Apply</Btn>
          </form>
          <p className="mt-2 text-xs text-ink-soft">Tip: KARIBU10 gives 10% off orders over TSh 40,000.</p>

          <Link to="/checkout" className="mt-6 block"><Btn size="lg" className="w-full">Checkout <I name="arrow" size={16} /></Btn></Link>
          <Btn variant="wa" className="mt-3 w-full" onClick={waOrder}><I name="whatsapp" size={17} /> Order via WhatsApp instead</Btn>
          <p className="mt-4 text-center text-xs text-ink-soft">Cash & mobile money accepted on delivery</p>
        </aside>
      </div>

      {saved.length > 0 && <SavedList saved={saved} moveToCart={moveToCart} removeSaved={removeSaved} />}
    </div>
  );
}

function SavedList({ saved, moveToCart, removeSaved }: { saved: { line: CartLine; p: Product }[]; moveToCart: (k: string) => void; removeSaved: (k: string) => void }) {
  return (
    <section className="mt-14">
      <h2 className="font-display text-2xl font-semibold">Saved for later ({saved.length})</h2>
      <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {saved.map(({ line, p }) => (
          <div key={line.key} className="rounded-2xl border border-line bg-cream p-3">
            <Link to={`/product/${p.slug}`} className="arch-sm block overflow-hidden"><div className="aspect-[4/3]"><ProductImage p={p} /></div></Link>
            <p className="mt-2 line-clamp-1 text-sm font-bold">{p.name}</p>
            <p className="text-sm text-pine">{tz(p.price)}</p>
            <div className="mt-2 flex gap-2">
              <Btn size="sm" variant="outline" className="flex-1 px-2!" onClick={() => moveToCart(line.key)}>Move to basket</Btn>
              <button onClick={() => removeSaved(line.key)} aria-label="Remove saved item" className="rounded-full border border-line p-2 text-ink-soft transition hover:border-berry hover:text-berry"><I name="trash" size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ================= CHECKOUT ================= */
const STEPS = ["Your details", "Delivery", "Payment"];
const PHONE_RE = /^(\+?255|0)[67]\d{8}$/;

export function CheckoutPage() {
  const nav = useNavigate();
  const { cart, products, subtotal, validateCoupon, settings, user, addresses, placeOrder, track, toast } = useStore();
  const [step, setStep] = useState(0);
  const [couponCode, setCouponCode] = useState("");
  const [form, setForm] = useState({
    name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "",
    region: settings.regions[0].name, district: "", ward: "", street: "", notes: "",
  });
  const [method, setMethod] = useState<"standard" | "express">("standard");
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);

  usePageMeta("Checkout — Mamahood Tanzania", "Secure checkout with delivery across Tanzania. Pay cash or mobile money on delivery.");
  useEffect(() => { track("begin_checkout", { items: cart.length }); /* once */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lines = cart.map((l) => ({ line: l, p: products.find((p) => p.id === l.productId) })).filter((x) => x.p);
  const couponRes = couponCode ? validateCoupon(couponCode, subtotal) : null;
  const discount = couponRes?.ok ? couponRes.discount : 0;
  const region = settings.regions.find((r) => r.name === form.region) ?? settings.regions[0];
  const freeDelivery = subtotal - discount >= settings.freeDeliveryThreshold;
  const fee = freeDelivery ? 0 : Math.round(region.fee * (method === "express" ? settings.expressMultiplier : 1));
  const total = subtotal - discount + fee;

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-semibold">Checkout</h1>
        <EmptyState icon="bag" title="Nothing to check out yet" body="Your basket is empty — add a few essentials and come right back." action={<Link to="/shop"><Btn>Back to shop</Btn></Link>} />
      </div>
    );
  }

  const validateInfo = () => {
    const e: Record<string, string> = {};
    if (form.name.trim().length < 2) e.name = "Please enter your full name";
    if (!PHONE_RE.test(form.phone.replace(/\s/g, ""))) e.phone = "Enter a valid Tanzanian number, e.g. 0712 345 678";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "That email doesn't look right";
    if (!form.district.trim()) e.district = "District is required";
    if (!form.ward.trim()) e.ward = "Ward is required";
    if (form.street.trim().length < 4) e.street = "Add a street / building so our rider finds you";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    setPlacing(true);
    setTimeout(() => {
      const order = placeOrder({
        customer: { ...form, name: form.name.trim(), phone: form.phone.trim() },
        deliveryMethod: method === "express" ? "Express delivery" : "Standard delivery",
        deliveryEta: method === "express" && form.region === "Dar es Salaam" ? "Same / next day" : region.eta,
        deliveryFee: fee,
        couponCode: couponRes?.ok ? couponCode.toUpperCase() : undefined,
        paymentMethod: payment,
      });
      nav(`/order-confirmation/${order.id}`);
    }, 600);
  };

  const payOptions: { id: PaymentMethod; label: string; icon: IconName; note: string }[] = [
    { id: "cod", label: "Cash on delivery", icon: "cash", note: "Pay the rider when your order arrives" },
    { id: "mpesa", label: "M-Pesa", icon: "phone", note: "Lipa kwa M-Pesa — request sent at dispatch (integration pending live credentials)" },
    { id: "tigopesa", label: "Tigo Pesa", icon: "phone", note: "Pay via Tigo Pesa at dispatch (integration pending live credentials)" },
    { id: "airtel", label: "Airtel Money", icon: "phone", note: "Pay via Airtel Money at dispatch (integration pending live credentials)" },
    { id: "card", label: "Card (Visa / Mastercard)", icon: "card", note: "Coming soon" },
    { id: "bank", label: "Bank transfer", icon: "bank", note: "Coming soon" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Checkout</h1>

      {/* stepper */}
      <ol className="mt-7 flex flex-wrap items-center gap-2 sm:gap-4">
        {STEPS.map((s, i) => (
          <li key={s} className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => i < step && setStep(i)}
              className={cx("flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-bold transition", i === step ? "bg-pine text-cream" : i < step ? "bg-pine-soft text-pine-deep" : "bg-sand text-ink-soft")}
            >
              <span className={cx("flex h-7 w-7 items-center justify-center rounded-full text-xs", i === step ? "bg-cream/20" : i < step ? "bg-pine text-cream" : "bg-cream")}>
                {i < step ? <I name="check" size={13} sw={2.4} /> : i + 1}
              </span>
              {s}
            </button>
            {i < STEPS.length - 1 && <span className="h-px w-6 bg-line sm:w-10" />}
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          {/* STEP 1 */}
          {step === 0 && (
            <div className="animate-rise space-y-5 rounded-[1.8rem] border border-line bg-cream p-6 sm:p-8">
              {addresses.length > 0 && (
                <div>
                  <p className="mb-2 text-[13px] font-bold">Saved addresses</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => setForm({ ...form, name: a.fullName, phone: a.phone, region: a.region, district: a.district, ward: a.ward, street: a.street, notes: a.notes ?? "" })}
                        className="rounded-2xl border border-line p-3.5 text-left text-sm transition hover:border-pine hover:bg-pine-soft/40"
                      >
                        <p className="font-bold">{a.label}</p>
                        <p className="mt-0.5 text-xs text-ink-soft">{a.street}, {a.ward}, {a.district}, {a.region}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name *" value={form.name} error={errors.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Amina Hassan" autoComplete="name" />
                <Input label="Phone (M-Pesa / delivery) *" value={form.phone} error={errors.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="0712 345 678" autoComplete="tel" hint="Our rider calls this number" />
              </div>
              <Input label="Email (optional — for order updates)" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" autoComplete="email" />
              <div className="grid gap-4 sm:grid-cols-3">
                <Select label="Region *" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                  {settings.regions.map((r) => <option key={r.name} value={r.name}>{r.name}</option>)}
                </Select>
                <Input label="District *" value={form.district} error={errors.district} onChange={(e) => setForm({ ...form, district: e.target.value })} placeholder="e.g. Kinondoni" />
                <Input label="Ward *" value={form.ward} error={errors.ward} onChange={(e) => setForm({ ...form, ward: e.target.value })} placeholder="e.g. Mikocheni" />
              </div>
              <Input label="Street / building / house *" value={form.street} error={errors.street} onChange={(e) => setForm({ ...form, street: e.target.value })} placeholder="e.g. Chole Road, House 12B" />
              <Textarea label="Delivery instructions (optional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Gate colour, landmark, best time to call…" className="min-h-[80px]" />
              <div className="flex justify-end"><Btn size="lg" onClick={() => validateInfo() && setStep(1)}>Continue to delivery <I name="arrow" size={16} /></Btn></div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 1 && (
            <div className="animate-rise space-y-4 rounded-[1.8rem] border border-line bg-cream p-6 sm:p-8">
              {(
                [
                  { id: "standard", t: "Standard delivery", d: region.eta, fee: freeDelivery ? 0 : region.fee },
                  { id: "express", t: "Express delivery", d: form.region === "Dar es Salaam" ? "Same / next day" : `Fastest available (${region.eta})`, fee: freeDelivery ? 0 : Math.round(region.fee * settings.expressMultiplier) },
                ] as const
              ).map((m) => (
                <button key={m.id} onClick={() => setMethod(m.id)} aria-pressed={method === m.id}
                  className={cx("flex w-full items-center justify-between rounded-2xl border-2 p-5 text-left transition-all", method === m.id ? "border-pine bg-pine-soft/50 shadow-card" : "border-line hover:border-pine/50")}>
                  <span className="flex items-center gap-4">
                    <span className={cx("flex h-11 w-11 items-center justify-center rounded-full", method === m.id ? "bg-pine text-cream" : "bg-sand text-ink-soft")}><I name="truck" size={20} /></span>
                    <span>
                      <span className="block font-bold">{m.t}</span>
                      <span className="block text-sm text-ink-soft">{m.d} · to {form.region}</span>
                    </span>
                  </span>
                  <span className="font-display text-lg font-semibold">{m.fee === 0 ? <span className="text-pine">FREE</span> : tz(m.fee)}</span>
                </button>
              ))}
              {freeDelivery && <p className="flex items-center gap-2 text-sm font-bold text-pine"><I name="check" size={15} sw={2.2} /> Your order qualifies for free delivery — tunu poa!</p>}
              <div className="flex justify-between pt-2">
                <Btn variant="outline" size="lg" onClick={() => setStep(0)}><I name="arrow-left" size={16} /> Back</Btn>
                <Btn size="lg" onClick={() => setStep(2)}>Continue to payment <I name="arrow" size={16} /></Btn>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 2 && (
            <div className="animate-rise space-y-4 rounded-[1.8rem] border border-line bg-cream p-6 sm:p-8">
              <div className="grid gap-3 sm:grid-cols-2">
                {payOptions.map((opt) => {
                  const enabled = settings.payments[opt.id];
                  return (
                    <button key={opt.id} disabled={!enabled} onClick={() => setPayment(opt.id)} aria-pressed={payment === opt.id}
                      className={cx("rounded-2xl border-2 p-4 text-left transition-all", !enabled && "cursor-not-allowed opacity-45", payment === opt.id && enabled ? "border-pine bg-pine-soft/50 shadow-card" : "border-line", enabled && payment !== opt.id && "hover:border-pine/50")}>
                      <span className="flex items-center gap-3">
                        <span className={cx("flex h-10 w-10 items-center justify-center rounded-full", payment === opt.id ? "bg-pine text-cream" : "bg-sand text-ink-soft")}><I name={opt.icon} size={18} /></span>
                        <span className="font-bold">{opt.label}</span>
                      </span>
                      <span className="mt-2 block text-xs leading-relaxed text-ink-soft">{opt.note}</span>
                    </button>
                  );
                })}
              </div>
              <div className="stitch rounded-2xl bg-paper p-4 text-xs leading-relaxed text-ink-soft">
                <p className="mb-1 flex items-center gap-1.5 font-bold text-ink"><I name="info" size={13} /> Demo checkout</p>
                No money moves in this development build. Orders are recorded as <span className="font-bold">pending</span> and managed from the admin dashboard; live M-Pesa / Tigo Pesa / Airtel Money APIs connect through the payment-provider layer once credentials are configured.
              </div>
              <div className="flex justify-between pt-2">
                <Btn variant="outline" size="lg" onClick={() => setStep(1)}><I name="arrow-left" size={16} /> Back</Btn>
                <Btn variant="berry" size="lg" onClick={submit} disabled={placing}>
                  {placing ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-cream/40 border-t-cream" /> Placing order…</> : <>Place order · {tz(total)}</>}
                </Btn>
              </div>
            </div>
          )}
        </div>

        {/* summary sidebar */}
        <aside id="mh-order-summary" className="h-fit scroll-mt-24 rounded-[1.8rem] border border-line bg-cream p-6 lg:sticky lg:top-36">
          <h2 className="font-display text-xl font-semibold">Your order</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {lines.map(({ line, p }) => (
              <div key={line.key} className="flex items-center gap-3">
                <div className="arch-sm relative h-14 w-12 shrink-0 overflow-hidden bg-sand">
                  <ProductImage p={p!} />
                  <span className="absolute -right-0 -top-0 rounded-bl-lg bg-ink px-1.5 text-[10px] font-bold text-cream">×{line.qty}</span>
                </div>
                <p className="line-clamp-2 flex-1 text-[13px] font-semibold leading-snug">{p!.name}</p>
                <p className="text-[13px] font-bold tabular-nums">{tz(p!.price * line.qty)}</p>
              </div>
            ))}
          </div>
          <form className="mt-5 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            if (!couponCode.trim()) return;
            const res = validateCoupon(couponCode, subtotal);
            if (!res.ok) toast({ kind: "error", title: res.error ?? "Invalid code" });
            else toast({ kind: "success", title: `Coupon applied — saved ${tz(res.discount)}` });
          }}>
            <input value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="Coupon code" aria-label="Coupon code" className="min-w-0 flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm font-bold uppercase outline-none focus:border-pine" />
            <Btn size="sm" variant="outline" type="submit" className="py-2.5!">Apply</Btn>
          </form>
          <div className="mt-5 space-y-3 border-t border-line pt-4">
            <MoneyRow label="Subtotal" value={subtotal} />
            {discount > 0 && <div className="flex justify-between text-sm font-bold text-pine"><span>Discount ({couponCode.toUpperCase()})</span><span>−{tz(discount)}</span></div>}
            <MoneyRow label={`Delivery — ${form.region}`} value={fee} />
            <div className="border-t border-line pt-3"><MoneyRow label="Total" value={total} bold /></div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-ink-soft"><I name="shield" size={14} className="text-pine" /> Your details stay with Mamahood — never sold, never shared.</p>
        </aside>
      </div>

      <div className="h-20 lg:hidden" aria-hidden="true" />

      {/* mobile sticky totals bar (no tab bar on checkout) */}
      <div className="fixed inset-x-0 bottom-0 z-[64] border-t border-line bg-cream/[0.97] px-4 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
              {lines.length} item{lines.length === 1 ? "" : "s"} · Step {step + 1} of 3
            </p>
            <p className="font-display text-xl font-bold leading-tight tabular-nums">{tz(total)}</p>
          </div>
          <button
            onClick={() => document.getElementById("mh-order-summary")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="flex shrink-0 items-center gap-1.5 rounded-full border border-line bg-paper px-4 py-2.5 text-[13px] font-bold text-ink transition hover:border-pine hover:text-pine"
          >
            <I name="eye" size={15} /> Order summary
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= CONFIRMATION ================= */
const STATUS_FLOW = ["pending", "confirmed", "processing", "ready", "shipped", "delivered"];

export function ConfirmationPage() {
  const { id } = useParams();
  const { orders, settings, track } = useStore();
  const order = orders.find((o) => o.id === id);
  usePageMeta("Order confirmed — Mamahood Tanzania", "Your Mamahood order has been received. Asante sana!");
  if (!order) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <EmptyState icon="alert" title="Order not found" body="We couldn't find that order on this device. Check your account orders or chat with us on WhatsApp." action={<Link to="/account/orders"><Btn>My orders</Btn></Link>} />
      </div>
    );
  }
  const flowIndex = Math.max(0, STATUS_FLOW.indexOf(order.status));
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-pine text-cream animate-pop"><I name="check" size={38} sw={2.2} /></span>
        <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Asante sana!</h1>
        <p className="mt-3 text-lg text-ink-soft">Your order is in — we're already wrapping it with care.</p>
        <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-line bg-cream px-5 py-2.5">
          <span className="text-sm text-ink-soft">Order number</span>
          <span className="font-display text-xl font-bold text-pine">{order.number}</span>
        </div>
      </div>

      {/* timeline */}
      <ol className="mt-12 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {STATUS_FLOW.map((s, i) => (
          <li key={s} className="flex flex-col items-center text-center">
            <span className={cx("flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition", i <= flowIndex ? "bg-pine text-cream" : "bg-sand text-ink-soft")}>
              {i < flowIndex ? <I name="check" size={14} sw={2.4} /> : i + 1}
            </span>
            <span className={cx("mt-2 text-[10px] font-bold uppercase tracking-wide", i <= flowIndex ? "text-pine" : "text-ink-soft")}>
              {s === "ready" ? "Ready" : s}
            </span>
            {i < STATUS_FLOW.length - 1 && <span className={cx("absolute", "hidden")} />}
          </li>
        ))}
      </ol>

      <div className="mt-10 grid gap-6 sm:grid-cols-[1.2fr_1fr]">
        <div className="rounded-[1.8rem] border border-line bg-cream p-6">
          <h2 className="font-display text-xl font-semibold">Items ({order.items.length})</h2>
          <div className="mt-4 space-y-3">
            {order.items.map((it, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="arch-sm h-14 w-12 shrink-0 overflow-hidden bg-sand">
                  <img src={it.image} alt="" className="h-full w-full object-cover" style={{ filter: it.imgFilter }} loading="lazy" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-sm font-bold">{it.name}</p>
                  <p className="text-xs text-ink-soft">{it.sku}{it.size && ` · ${it.size}`}{it.color && ` · ${it.color}`} · ×{it.qty}</p>
                </div>
                <p className="text-sm font-bold tabular-nums">{tz(it.price * it.qty)}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2.5 border-t border-line pt-4">
            <MoneyRow label="Subtotal" value={order.subtotal} />
            {order.discount > 0 && <div className="flex justify-between text-sm font-bold text-pine"><span>Discount {order.couponCode && `(${order.couponCode})`}</span><span>−{tz(order.discount)}</span></div>}
            <MoneyRow label={`${order.deliveryMethod} — ${order.customer.region}`} value={order.deliveryFee} />
            <div className="border-t border-line pt-2.5"><MoneyRow label="Total" value={order.total} bold /></div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-[1.8rem] border border-line bg-cream p-6">
            <h2 className="font-display text-xl font-semibold">Delivering to</h2>
            <p className="mt-3 text-sm font-bold">{order.customer.name}</p>
            <p className="mt-1 text-sm text-ink-soft">{order.customer.street}<br />{order.customer.ward}, {order.customer.district}<br />{order.customer.region}, Tanzania</p>
            <p className="mt-2 text-sm text-ink-soft">{order.customer.phone}</p>
            <p className="mt-4 flex items-center gap-2 text-sm font-bold text-pine"><I name="clock" size={15} /> Estimated: {order.deliveryEta}</p>
          </div>
          <div className="rounded-[1.8rem] border border-line bg-cream p-6">
            <h2 className="font-display text-xl font-semibold">Payment</h2>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-sm font-bold capitalize">{order.payment.method === "cod" ? "Cash on delivery" : order.payment.method}</p>
              <StatusPill status={order.payment.status} />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              {order.payment.method === "cod" ? "Have your payment ready when our rider arrives — cash or mobile money transfer." : "Our team will confirm the payment request by phone or WhatsApp shortly."}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 rounded-[1.8rem] bg-pine p-7 text-cream sm:p-8">
        <h2 className="font-display text-2xl font-semibold">What happens next?</h2>
        <div className="mt-4 grid gap-4 text-sm text-cream/80 sm:grid-cols-3">
          <p><span className="font-display text-lg font-bold text-honey">1.</span> We call or WhatsApp you on <span className="font-bold text-cream">{order.customer.phone}</span> to confirm.</p>
          <p><span className="font-display text-lg font-bold text-honey">2.</span> Your order is packed, quality-checked and dispatched ({order.deliveryEta}).</p>
          <p><span className="font-display text-lg font-bold text-honey">3.</span> You pay on delivery and cuddle something new. That's it.</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={waLink(settings.whatsapp, `Habari! I just placed order ${order.number} on your website and wanted to check its status.`)} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { location: "confirmation", order: order.number })}>
            <Btn variant="wa"><I name="whatsapp" size={17} /> Track on WhatsApp</Btn>
          </a>
          <Link to="/shop"><Btn variant="cream">Continue shopping</Btn></Link>
        </div>
      </div>
      <div className="mt-6 text-center"><Badge tone="pine">A confirmation email is on its way once email delivery is configured</Badge></div>
    </div>
  );
}
