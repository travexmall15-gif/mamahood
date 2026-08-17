import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useStore } from "../lib/store";
import { tz, usePageMeta, waLink } from "../lib/utils";
import { IMG } from "../data/catalog";
import { I } from "../components/icons";
import { Accordion, Badge, Btn, EmptyState, Input, Reveal, SectionHeading, Textarea } from "../components/ui";
import { ProductGrid } from "../components/product";

/* ---------------- SEARCH ---------------- */
export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get("q") ?? "";
  const { products, brandName, categoryName, track } = useStore();
  usePageMeta(`Search "${q}" — Mamahood Tanzania`, "Search the Mamahood catalog for baby and maternity essentials.");
  useEffect(() => { if (q) track("search", { query: q }); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return products
      .filter((p) => p.active)
      .filter((p) => [p.name, p.description, brandName(p.brand), categoryName(p.category), p.sku, ...p.tags, p.ageRange ?? ""].join(" ").toLowerCase().includes(s));
  }, [q, products, brandName, categoryName]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-berry">Search</p>
      <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        {q ? <>Results for <span className="italic text-berry">"{q}"</span></> : "What are you looking for?"}
      </h1>
      {q && <p className="mt-3 text-sm text-ink-soft"><span className="font-bold text-ink">{results.length}</span> product{results.length === 1 ? "" : "s"} found</p>}
      <div className="mt-8">
        {!q ? (
          <div className="flex flex-wrap gap-2">
            {["diapers", "bottle", "swaddle", "gift", "maternity", "toys"].map((s) => (
              <Link key={s} to={`/search?q=${s}`} className="rounded-full border border-line bg-cream px-4 py-2 text-sm font-bold transition hover:border-pine hover:text-pine">{s}</Link>
            ))}
          </div>
        ) : results.length === 0 ? (
          <EmptyState icon="search" title={`Nothing found for "${q}"`} body="Try a broader word like 'bottle' or 'cotton' — or ask us on WhatsApp and we'll source it for you." action={<Link to="/shop"><Btn>Browse the shop</Btn></Link>} />
        ) : (
          <ProductGrid items={results} />
        )}
      </div>
    </div>
  );
}

/* ---------------- ABOUT ---------------- */
export function AboutPage() {
  usePageMeta("About Mamahood — Tanzania's Mother & Baby Store", "Mamahood exists for one reason: motherhood deserves better shopping. Warm, premium, trustworthy essentials for mamas and little ones across Tanzania.");
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div>
          <Badge tone="berry">Our why</Badge>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight sm:text-[3.4rem]">Motherhood deserves better shopping</h1>
          <div className="mt-6 space-y-4 leading-relaxed text-ink-soft">
            <p>Mamahood exists for one reason: the months around a new baby are full enough — finding safe, soft, honestly-priced essentials shouldn't add to the load.</p>
            <p>We curate every product on our shelves with the question every mama asks: <em className="font-display text-ink">"Would I trust this with my own little one?"</em> If the answer isn't an instant yes, it doesn't make the cut.</p>
            <p>From Dar es Salaam to Mwanza, we deliver with the same care we'd want at our own door — clear fees, cash or mobile money on delivery, and a real human on WhatsApp whenever you need one.</p>
          </div>
        </div>
        <Reveal>
          <div className="arch stitch relative p-3">
            <div className="arch overflow-hidden"><img src={IMG.hero} alt="A mother and baby together" className="animate-kenburns aspect-[4/5] w-full object-cover" /></div>
          </div>
        </Reveal>
      </div>
      <div className="mt-20 grid gap-6 sm:grid-cols-3">
        {[
          { icon: "shield" as const, t: "Curated, not crammed", b: "A tight catalog of things we genuinely stand behind — quality checked twice before it ships." },
          { icon: "heart" as const, t: "Warm by design", b: "Plain-language advice, honest prices and a support line answered by people who get it." },
          { icon: "truck" as const, t: "Convenient everywhere", b: "Order online or on WhatsApp, pay how you like, and get it delivered to your region." },
        ].map((x, i) => (
          <Reveal key={x.t} delay={i * 100}>
            <div className="h-full rounded-[1.8rem] bg-pine-soft/60 p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream text-pine"><I name={x.icon} size={22} sw={1.5} /></span>
              <h2 className="mt-4 font-display text-xl font-semibold">{x.t}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{x.b}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-20">
        <div className="stitch rounded-[2rem] bg-cream p-8 text-center sm:p-12">
          <h2 className="font-display text-3xl font-semibold">Come see what mamas love</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/shop"><Btn size="lg">Shop the catalog</Btn></Link>
            <Link to="/contact"><Btn size="lg" variant="outline">Say habari</Btn></Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/* ---------------- CONTACT ---------------- */
export function ContactPage() {
  const { settings, toast, track } = useStore();
  const [f, setF] = useState({ name: "", contact: "", message: "" });
  usePageMeta("Contact — Mamahood Tanzania", "Reach the Mamahood team by phone, WhatsApp or email. We answer seven days a week.");
  const cards = [
    { icon: "whatsapp" as const, t: "WhatsApp", v: "Fastest — chat with us", href: waLink(settings.whatsapp, "Habari Mamahood! I have a question."), ext: true },
    { icon: "phone" as const, t: "Phone", v: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
    { icon: "mail" as const, t: "Email", v: settings.email, href: `mailto:${settings.email}` },
    { icon: "pin" as const, t: "Location", v: settings.address },
  ];
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="We're here" title="Talk to a real mama on our team" />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {cards.map((c) => {
            const inner = (
              <>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pine-soft text-pine"><I name={c.icon} size={20} /></span>
                <p className="mt-3 font-bold">{c.t}</p>
                <p className="mt-0.5 text-sm text-ink-soft">{c.v}</p>
              </>
            );
            return c.href ? (
              <a key={c.t} href={c.href} target={c.ext ? "_blank" : undefined} rel="noreferrer" onClick={() => c.icon === "whatsapp" && track("whatsapp_click", { location: "contact" })}
                className="rounded-[1.5rem] border border-line bg-cream p-5 transition hover:-translate-y-0.5 hover:border-pine hover:shadow-card">{inner}</a>
            ) : (
              <div key={c.t} className="rounded-[1.5rem] border border-line bg-cream p-5">{inner}</div>
            );
          })}
          <p className="stitch rounded-2xl bg-cream/70 p-4 text-xs leading-relaxed text-ink-soft sm:col-span-2">
            <span className="font-bold text-ink">Demo build note:</span> contact channels shown are configurable placeholders set in Admin → Settings. Replace with Mamahood's verified details before launch.
          </p>
        </div>
        <form
          className="h-fit space-y-4 rounded-[1.8rem] border border-line bg-cream p-6 sm:p-8"
          onSubmit={(e) => {
            e.preventDefault();
            if (f.message.trim().length < 5) return toast({ kind: "error", title: "Tell us a little more in the message" });
            track("contact_form_submit", { name: f.name });
            toast({ kind: "success", title: "Message sent", body: "Asante! We'll get back to you within one business day." });
            setF({ name: "", contact: "", message: "" });
          }}
        >
          <h2 className="font-display text-2xl font-semibold">Send us a message</h2>
          <Input label="Your name" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="e.g. Neema Joseph" />
          <Input label="Phone or email" required value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} placeholder="So we can reply" />
          <Textarea label="How can we help?" required value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Sizing questions, order help, sourcing a specific item…" />
          <Btn type="submit" size="lg">Send message <I name="arrow" size={16} /></Btn>
          <p className="text-xs text-ink-soft">Prefer chat? <a className="font-bold text-wa underline underline-offset-2" href={waLink(settings.whatsapp, "Habari Mamahood!")} target="_blank" rel="noreferrer">Message us on WhatsApp</a> instead.</p>
        </form>
      </div>
    </div>
  );
}

/* ---------------- FAQ ---------------- */
export function FaqPage() {
  usePageMeta("FAQ — Mamahood Tanzania", "Answers about delivery, payments, returns and ordering at Mamahood Tanzania.");
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="Good questions" title="Before you ask — we've answered" />
      <Accordion
        items={[
          { q: "How do I place an order?", a: "Add items to your basket, tap checkout, and fill in your delivery details. Prefer chatting? Send us your list on WhatsApp and we'll build the order with you." },
          { q: "Which payments do you accept?", a: "Cash on delivery is always available. Mobile money (M-Pesa, Tigo Pesa, Airtel Money) is supported at dispatch. Live payment-request integration activates once provider credentials are connected." },
          { q: "Do you deliver outside Dar es Salaam?", a: "Yes — we deliver to every region in Tanzania. Fees and estimated times are shown at checkout based on your region, and delivery is free on orders above the threshold shown in the shop." },
          { q: "How long does delivery take?", a: "Dar es Salaam is typically 1–2 days (same/next day with express). Other regions take 2–5 days depending on distance. You'll get a confirmation call or WhatsApp before dispatch." },
          { q: "What if something doesn't fit or I change my mind?", a: "Unused items in original packaging can be returned within 7 days. Contact us on WhatsApp with your order number and we'll arrange it — see the full Returns page for details." },
          { q: "Are your products safe for newborns?", a: "Everything is curated for infant safety: certified fabrics, BPA-free feeding items, nickel-free fastenings and age-graded toys. Each product page lists its specifications." },
          { q: "Can I order a gift for someone else?", a: "Karibu! Use their delivery details at checkout and add a note — we'll include a handwritten card on request and won't show prices in the box." },
          { q: "How do I track my order?", a: "Your account's Orders page shows a live status timeline. You can also WhatsApp your order number (format MH-XXXXX) for a human update." },
        ]}
      />
    </div>
  );
}

/* ---------------- SHIPPING ---------------- */
export function ShippingPage() {
  const { settings } = useStore();
  usePageMeta("Shipping & Delivery — Mamahood Tanzania", "Delivery fees and times for every Tanzanian region. Free delivery above the order threshold.");
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="Where we go" title="Delivery across Tanzania" />
      <div className="grid gap-6 sm:grid-cols-3">
        {[
          { icon: "truck" as const, t: "Every region", b: "From Dar to Zanzibar, Kigoma to Kilimanjaro." },
          { icon: "tag" as const, t: "Clear fees", b: "You see the exact fee at checkout — no surprises at the door." },
          { icon: "gift" as const, t: `Free over ${tz(settings.freeDeliveryThreshold)}`, b: "Stock up and the delivery is on us." },
        ].map((x) => (
          <div key={x.t} className="rounded-[1.6rem] border border-line bg-cream p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-berry-soft text-berry"><I name={x.icon} size={20} /></span>
            <p className="mt-3 font-display text-lg font-semibold">{x.t}</p>
            <p className="mt-1 text-sm text-ink-soft">{x.b}</p>
          </div>
        ))}
      </div>
      <div className="mt-10 overflow-hidden rounded-[1.6rem] border border-line bg-cream">
        <table className="w-full text-sm">
          <thead className="bg-pine text-left text-cream">
            <tr><th className="px-5 py-3.5 font-bold">Region</th><th className="px-5 py-3.5 font-bold">Standard fee</th><th className="px-5 py-3.5 font-bold">Estimated time</th></tr>
          </thead>
          <tbody>
            {settings.regions.map((r, i) => (
              <tr key={r.name} className={i % 2 ? "bg-paper" : ""}>
                <td className="px-5 py-3 font-bold">{r.name}</td>
                <td className="px-5 py-3 tabular-nums">{tz(r.fee)}</td>
                <td className="px-5 py-3 text-ink-soft">{r.eta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="stitch mt-6 rounded-2xl bg-cream/70 p-4 text-xs leading-relaxed text-ink-soft">
        <span className="font-bold text-ink">Configurable:</span> this rate card is demo data managed in Admin → Settings and can be updated per region at any time. Express delivery (where offered) is calculated as a multiple of the standard fee.
      </p>
    </div>
  );
}

/* ---------------- RETURNS ---------------- */
export function ReturnsPage() {
  usePageMeta("Returns — Mamahood Tanzania", "7-day easy returns on unused items. Here's how it works.");
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SectionHeading eyebrow="No drama" title="7-day easy returns" />
      <div className="space-y-4">
        {[
          { n: "1", t: "Tell us within 7 days", b: "WhatsApp your order number and what you'd like to return. Hygiene-sealed items (feeding, care, diapers) must be unopened." },
          { n: "2", t: "We arrange collection or drop-off", b: "In Dar we collect; elsewhere we'll agree the easiest handover point with you." },
          { n: "3", t: "Refund or exchange", b: "Once inspected, choose a refund to your original payment method or an exchange — your call." },
        ].map((x) => (
          <div key={x.n} className="flex gap-5 rounded-[1.6rem] border border-line bg-cream p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine font-display text-xl font-bold text-cream">{x.n}</span>
            <div><p className="font-display text-lg font-semibold">{x.t}</p><p className="mt-1 text-sm leading-relaxed text-ink-soft">{x.b}</p></div>
          </div>
        ))}
      </div>
      <div className="stitch mt-8 rounded-2xl bg-berry-soft/70 p-5 text-sm leading-relaxed text-ink">
        <p className="font-bold">A small note on safety:</p>
        <p className="mt-1 text-ink-soft">For hygiene reasons we can't restock opened feeding, skincare or diaper products — unless faulty, in which case we replace immediately, asante.</p>
      </div>
    </div>
  );
}

/* ---------------- LEGAL ---------------- */
const PRIVACY: [string, string][] = [
  ["What we collect", "Account details (name, email, phone), delivery addresses, and order history — only what's needed to serve you."],
  ["How we use it", "To fulfil orders, answer support requests, and (with your consent) send the occasional offer. We never sell customer data."],
  ["Where it lives", "In this demo build, data stays in your browser's local storage. In production it lives in Supabase (PostgreSQL) protected by Row Level Security, so each customer only ever sees their own data."],
  ["Your choices", "Ask us anytime to export or delete your data via the contact page — we'll confirm once done."],
  ["Cookies & analytics", "We track anonymous product events (views, searches, basket adds) to improve the shop. No personal data leaves your device without a configured, compliant provider."],
];
export function PrivacyPage() {
  usePageMeta("Privacy Policy — Mamahood Tanzania");
  return <LegalShell title="Privacy Policy" updated="Development build — template copy, review before launch" sections={PRIVACY} />;
}
const TERMS: [string, string][] = [
  ["The shop", "Mamahood sells mother-and-baby products online with delivery across Tanzania. Prices are shown in Tanzanian Shillings (TSh) and include applicable taxes."],
  ["Orders", "An order is confirmed when we contact you by phone or WhatsApp. We may cancel items that go out of stock, with a full refund for those items."],
  ["Payments", "Cash and mobile money on delivery are standard. Where online payment is offered, it is processed by licensed providers — card details never touch our servers."],
  ["Delivery", "Fees and estimates per region are shown at checkout. Delays beyond our control (weather, ferry schedules) will be communicated proactively."],
  ["Returns", "See our Returns page: 7 days on unused items, immediate replacement for faults."],
  ["Fair use", "Please don't misuse the shop, scrape the catalog, or attempt to access other customers' data. Be kind — mamas are reading."],
];
export function TermsPage() {
  usePageMeta("Terms & Conditions — Mamahood Tanzania");
  return <LegalShell title="Terms & Conditions" updated="Development build — template copy, review before launch" sections={TERMS} />;
}
function LegalShell({ title, updated, sections }: { title: string; updated: string; sections: [string, string][] }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Badge tone="pine">{updated}</Badge>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      <div className="mt-8 space-y-5">
        {sections.map(([h, b]) => (
          <section key={h} className="rounded-[1.4rem] border border-line bg-cream p-6">
            <h2 className="font-display text-xl font-semibold">{h}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{b}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 404 ---------------- */
export function NotFoundPage() {
  usePageMeta("Page not found — Mamahood Tanzania");
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6">
      <div className="relative mx-auto w-full max-w-sm">
        <div className="arch overflow-hidden"><img src={IMG.toys} alt="" className="aspect-[4/5] w-full object-cover opacity-80" /></div>
        <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 font-display text-[7rem] font-bold italic text-cream drop-shadow-lg">404</p>
      </div>
      <h1 className="mt-8 font-display text-3xl font-semibold sm:text-4xl">This page wandered off like a toddler</h1>
      <p className="mx-auto mt-3 max-w-md text-ink-soft">The link may be old, or the page moved. Let's get you back to the soft stuff.</p>
      <div className="mt-7 flex justify-center gap-3">
        <Link to="/"><Btn>Back home</Btn></Link>
        <Link to="/shop"><Btn variant="outline">Browse the shop</Btn></Link>
      </div>
    </div>
  );
}
