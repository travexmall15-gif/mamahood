import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, tz, usePageMeta, waLink } from "../lib/utils";
import { IMG, STAGE_FILTERS } from "../data/catalog";
import { I } from "../components/icons";
import { Badge, Btn, Reveal, SectionHeading } from "../components/ui";
import { ProductCard, ProductGrid, ProductRail, WishlistHeart } from "../components/product";
import { NewsletterBand } from "../components/layout";

function useCountdown() {
  const target = useMemo(() => {
    const d = new Date();
    const day = d.getDay();
    const diff = (7 - day) % 7 || 7; // next Sunday
    d.setDate(d.getDate() + diff);
    d.setHours(23, 59, 59, 0);
    return d.getTime();
  }, []);
  const [left, setLeft] = useState(target - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(Math.max(0, target - Date.now())), 1000);
    return () => clearInterval(t);
  }, [target]);
  const days = Math.floor(left / 86400000);
  const hrs = Math.floor((left % 86400000) / 3600000);
  const min = Math.floor((left % 3600000) / 60000);
  const sec = Math.floor((left % 60000) / 1000);
  return [days, hrs, min, sec];
}

function SpinBadge() {
  return (
    <div className="absolute -left-8 top-8 hidden h-28 w-28 sm:block" aria-hidden="true">
      <svg viewBox="0 0 100 100" className="animate-spin-slow h-full w-full">
        <defs>
          <path id="circ" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
        </defs>
        <text fontSize="10.2" fontWeight="700" letterSpacing="2.6" fill="var(--color-pine)">
          <textPath href="#circ">KARIBU • MAMAHOOD • KARIBU • MAMAHOOD •</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-berry">
        <I name="heartFill" size={26} />
      </span>
    </div>
  );
}

export default function Home() {
  const { products, categories, addToCart, settings } = useStore();
  const [d, h, m, s] = useCountdown();
  usePageMeta(
    "Mamahood Tanzania — Everything Little Ones Need, Everything Moms Deserve",
    "Shop baby clothing, feeding, diapers, nursery, maternity and gifts. Nationwide delivery across Tanzania with mobile money and cash on delivery."
  );

  useEffect(() => {
    document.body.classList.add("masks-in");
    return () => document.body.classList.remove("masks-in");
  }, []);

  const bestsellers = products.filter((p) => p.active && p.bestseller).slice(0, 4);
  const newArrivals = products.filter((p) => p.active).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 8);
  const featured = products.filter((p) => p.active && p.featured).slice(0, 8);
  const giftBox = products.find((p) => p.slug === "newborn-welcome-gift-box") ?? products[0];
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="overflow-x-clip">
      {/* ================= HERO ================= */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-berry-soft/70 blur-3xl" />
          <div className="absolute -left-48 top-64 h-[480px] w-[480px] rounded-full bg-pine-soft/80 blur-3xl" />
          <svg className="absolute right-[38%] top-10 h-24 w-24 text-berry/25" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.4C6.7 17 3.5 13.7 3.5 9.9a4.7 4.7 0 0 1 8.5-2.8A4.7 4.7 0 0 1 20.5 9.9c0 3.8-3.2 7.1-8.5 10.5z" /></svg>
        </div>
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16">
          <div>
            <Badge tone="pine" className="animate-rise"><I name="pin" size={12} /> Karibu — Tanzania's mother & baby store</Badge>
            <h1 className="mt-5 font-display text-[2.7rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-[4.2rem]">
              <span className="mask-line"><span>Everything little</span></span>
              <span className="mask-line" style={{ ["--rd" as string]: "120ms" }}><span>ones need.</span></span>
              <span className="mask-line" style={{ ["--rd" as string]: "240ms" }}><span className="italic text-berry">Everything mamas</span></span>
              <span className="mask-line" style={{ ["--rd" as string]: "360ms" }}><span className="italic text-berry">deserve.</span></span>
            </h1>
            <Reveal delay={450}>
              <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-soft">
                Discover carefully selected essentials for pregnancy, motherhood and growing little ones — delivered to your door, anywhere in Tanzania.
              </p>
            </Reveal>
            <Reveal delay={550} className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/shop"><Btn size="lg">Shop now <I name="arrow" size={17} /></Btn></Link>
              <Btn size="lg" variant="outline" onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })}>Explore categories</Btn>
            </Reveal>
            <Reveal delay={650} className="mt-10 grid max-w-md grid-cols-1 gap-3 border-t border-line pt-6 min-[420px]:grid-cols-3 min-[420px]:gap-4">
              {[
                { icon: "truck" as const, t: "Nationwide delivery", b: "All regions" },
                { icon: "cash" as const, t: "Pay on delivery", b: "Cash & mobile money" },
                { icon: "whatsapp" as const, t: "Order on WhatsApp", b: "Real human help" },
              ].map((x) => (
                <div key={x.t} className="flex items-start gap-2.5">
                  <span className="mt-0.5 text-pine"><I name={x.icon} size={20} sw={1.5} /></span>
                  <span>
                    <span className="block text-[13px] font-bold leading-tight">{x.t}</span>
                    <span className="block text-xs text-ink-soft">{x.b}</span>
                  </span>
                </div>
              ))}
            </Reveal>
          </div>
          <div className="relative mx-auto w-full max-w-[480px]">
            <SpinBadge />
            <div className="arch stitch relative p-3">
              <div className="arch overflow-hidden">
                <img src={IMG.hero} alt="A Tanzanian mother laughing while holding her baby" className="animate-kenburns aspect-[4/5] w-full object-cover" />
              </div>
            </div>
            {giftBox && (
              <div className="absolute -left-4 bottom-16 w-52 rounded-2xl border border-line bg-cream p-3 shadow-lift animate-floaty sm:-left-10">
                <div className="flex gap-3">
                  <img src={giftBox.image} alt="" className="arch-sm h-16 w-14 object-cover" loading="lazy" />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold">{giftBox.name}</p>
                    <p className="text-xs font-bold text-pine">{tz(giftBox.price)}</p>
                    <button onClick={() => addToCart(giftBox)} className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-berry transition hover:text-berry-deep">
                      <I name="bag" size={12} /> Add to basket
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div className="absolute -right-2 top-16 rounded-full border border-line bg-cream px-4 py-2 shadow-card animate-floaty sm:-right-8" style={{ animationDelay: "1.2s" }}>
              <p className="flex items-center gap-2 text-xs font-bold"><I name="truck" size={15} className="text-pine" /> Free delivery over {tz(settings.freeDeliveryThreshold)}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}
      <section id="categories" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Shop by category" title="Little aisles, big love" action={<Link to="/shop" className="hidden items-center gap-2 text-sm font-bold text-pine transition hover:gap-3 sm:flex">All products <I name="arrow" size={16} /></Link>} />
        <div className="no-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
          {categories.filter((c) => c.active).map((c, i) => (
            <Reveal key={c.slug} delay={i * 60} className="w-[168px] shrink-0 snap-start sm:w-[196px]">
              <Link to={`/shop/${c.slug}`} className="group block">
                <div className="arch-sm overflow-hidden bg-sand">
                  <img src={c.image} alt={c.name} loading="lazy" className="img-hover aspect-[3/4] w-full object-cover" />
                </div>
                <p className="mt-3 flex items-center justify-between text-sm font-bold">
                  {c.name}
                  <span className="rounded-full bg-sand p-1.5 text-pine transition-all duration-300 group-hover:bg-pine group-hover:text-cream"><I name="arrow" size={13} /></span>
                </p>
                <p className="mt-0.5 text-xs text-ink-soft">{products.filter((p) => p.active && p.category === c.slug).length} products</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= STAGES ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <SectionHeading eyebrow="Every step of the journey" title="Shop by stage" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STAGE_FILTERS.map((st, i) => (
            <Reveal key={st.label} delay={i * 80}>
              <Link
                to={`/shop?stage=${st.tag}`}
                className={cx(
                  "group flex h-full flex-col justify-between rounded-[1.6rem] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
                  i % 2 === 0 ? "bg-pine text-cream" : "bg-berry-soft text-ink"
                )}
              >
                <span className={cx("flex h-12 w-12 items-center justify-center rounded-full", i % 2 === 0 ? "bg-cream/15 text-honey" : "bg-cream text-berry")}>
                  <I name={st.icon} size={22} sw={1.5} />
                </span>
                <span className="mt-10">
                  <span className="block font-display text-xl font-semibold">{st.label}</span>
                  <span className={cx("mt-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider", i % 2 === 0 ? "text-cream/70" : "text-ink-soft")}>
                    Shop now <I name="arrow" size={12} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ================= BESTSELLERS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Mamas keep coming back" title="Bestsellers" action={<Link to="/shop?sort=bestselling" className="hidden items-center gap-2 text-sm font-bold text-pine transition hover:gap-3 sm:flex">View all <I name="arrow" size={16} /></Link>} />
        <ProductGrid items={bestsellers} compact />
      </section>

      {/* ================= FLASH SALE ================= */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-pine px-6 py-12 text-cream sm:px-12">
            <svg className="absolute -right-10 -top-16 h-72 w-72 text-cream/[0.06]" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.4C6.7 17 3.5 13.7 3.5 9.9a4.7 4.7 0 0 1 8.5-2.8A4.7 4.7 0 0 1 20.5 9.9c0 3.8-3.2 7.1-8.5 10.5z" /></svg>
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <Badge tone="honey"><I name="tag" size={12} /> Tunu za wiki — weekly treats</Badge>
                <h2 className="mt-4 font-display text-3xl font-semibold leading-tight sm:text-[2.6rem]">Soft prices on soft things, this week only</h2>
                <p className="mt-3 max-w-md text-sm text-cream/75">Bodysuits, diapers, carriers and more with honest markdowns. No codes needed — the discount is already on the tag.</p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link to="/shop?tag=sale"><Btn variant="cream" size="lg">Shop offers <I name="arrow" size={16} /></Btn></Link>
                  <a href={waLink(settings.whatsapp, "Habari! I saw the weekly offers on your website.")} target="_blank" rel="noreferrer">
                    <Btn variant="wa" size="lg"><I name="whatsapp" size={17} /> Ask on WhatsApp</Btn>
                  </a>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-3 text-center">
                {[
                  { v: d, l: "days" }, { v: h, l: "hrs" }, { v: m, l: "min" }, { v: s, l: "sec" },
                ].map((x) => (
                  <div key={x.l} className="stitch-cream rounded-2xl py-5">
                    <p className="font-display text-4xl font-semibold tabular-nums">{pad(x.v)}</p>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-cream/60">{x.l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ================= NEW ARRIVALS ================= */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Fresh from the nest" title="New arrivals" action={<Link to="/shop?tag=new" className="hidden items-center gap-2 text-sm font-bold text-pine transition hover:gap-3 sm:flex">View all <I name="arrow" size={16} /></Link>} />
        <ProductRail items={newArrivals} />
      </section>

      {/* ================= TRUST BAND ================= */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Reveal>
          <div className="stitch grid gap-8 rounded-[2rem] bg-cream px-8 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: "shield" as const, t: "Quality, checked twice", b: "Every product is hand-inspected before it ships to you." },
              { icon: "truck" as const, t: "Reliable delivery", b: "Tracked dispatch to every region, with clear delivery fees." },
              { icon: "cash" as const, t: "Easy ordering", b: "Order online or on WhatsApp — pay cash or mobile money on delivery." },
              { icon: "heart" as const, t: "Care that answers", b: "Real mamas on our support line, seven days a week." },
            ].map((x) => (
              <div key={x.t} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine"><I name={x.icon} size={22} sw={1.5} /></span>
                <div>
                  <p className="font-display text-lg font-semibold">{x.t}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{x.b}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ================= EDITORIAL DUO ================= */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal>
            <Link to="/shop/nursery" className="group relative block overflow-hidden rounded-[2rem]">
              <img src={IMG.nursery} alt="A calm nursery with sage crib bedding" loading="lazy" className="img-hover aspect-[16/10] w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8 text-cream">
                <Badge tone="cream">Nursery</Badge>
                <h3 className="mt-3 font-display text-3xl font-semibold">Dreamrooms for tiny sleepers</h3>
                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-honey">Build the nest <I name="arrow" size={15} className="transition-transform group-hover:translate-x-1.5" /></p>
              </div>
            </Link>
          </Reveal>
          <div className="flex flex-col gap-6">
            <Reveal delay={100}>
              <Link to="/shop/maternity" className="group relative block overflow-hidden rounded-[2rem]">
                <img src={IMG.maternity} alt="A mother gently cradling her pregnancy bump" loading="lazy" className="img-hover aspect-[16/9] w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute bottom-0 left-0 p-7 text-cream">
                  <Badge tone="cream">Maternity</Badge>
                  <h3 className="mt-2 font-display text-2xl font-semibold">For the mama, too</h3>
                </div>
              </Link>
            </Reveal>
            <Reveal delay={200}>
              <div className="stitch flex flex-1 items-center gap-5 rounded-[2rem] bg-berry-soft p-7">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cream text-berry"><I name="gift" size={26} sw={1.5} /></span>
                <div>
                  <p className="font-display text-xl font-semibold">Shower season?</p>
                  <p className="mt-1 text-sm text-ink-soft">Gift boxes wrapped and ready for the newest arrival.</p>
                  <Link to="/shop/gifts" className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-berry transition hover:gap-3">Browse gifts <I name="arrow" size={14} /></Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= MAMA'S PICK ================= */}
      {giftBox && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="grid items-center gap-10 rounded-[2.5rem] bg-pine-soft/60 p-8 sm:p-12 lg:grid-cols-2">
            <Reveal className="relative mx-auto w-full max-w-sm">
              <div className="arch overflow-hidden"><ProductImageLazy p={giftBox} /></div>
              <WishlistHeart id={giftBox.id} className="absolute right-4 top-6" />
            </Reveal>
            <Reveal delay={120}>
              <Badge tone="berry">Mama's pick of the month</Badge>
              <h2 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">{giftBox.name}</h2>
              <p className="mt-3 max-w-md leading-relaxed text-ink-soft">{giftBox.shortDescription}</p>
              <p className="mt-5 font-display text-3xl font-semibold text-pine">{tz(giftBox.price)}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to={`/product/${giftBox.slug}`}><Btn size="lg" variant="outline">See what's inside</Btn></Link>
                <Btn size="lg" onClick={() => addToCart(giftBox)}><I name="bag" size={17} /> Add to basket</Btn>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================= FEATURED GRID ================= */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <SectionHeading eyebrow="Hand-picked" title="Featured for you" />
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">
          {featured.map((p, i) => <ProductCard key={p.id} p={p} delay={(i % 4) * 70} />)}
        </div>
      </section>

      {/* ================= HOW TO ORDER ================= */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <SectionHeading eyebrow="Simple by design" title="Ordering is as easy as 1, 2, 3" />
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { n: "01", icon: "bag" as const, t: "Fill your basket", b: "Browse the shop, pick sizes and colours, and add essentials to your basket — or send us a WhatsApp list." },
            { n: "02", icon: "truck" as const, t: "Choose your delivery", b: "We deliver to every region in Tanzania. Fees are clear at checkout — and free above " + tz(settings.freeDeliveryThreshold) + "." },
            { n: "03", icon: "cash" as const, t: "Pay your way", b: "Cash or mobile money when your order arrives. M-Pesa, Tigo Pesa and Airtel Money — your choice." },
          ].map((x, i) => (
            <Reveal key={x.n} delay={i * 100}>
              <div className="relative h-full rounded-[1.8rem] border border-line bg-cream p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
                <span className="absolute right-6 top-4 font-display text-5xl font-bold italic text-sand">{x.n}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-berry-soft text-berry"><I name={x.icon} size={22} sw={1.5} /></span>
                <h3 className="mt-5 font-display text-xl font-semibold">{x.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{x.b}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <div className="py-10"><NewsletterBand /></div>
    </div>
  );
}

function ProductImageLazy({ p }: { p: { image: string; name: string; imgFilter?: string; imgPos?: string } }) {
  return (
    <img src={p.image} alt={p.name} loading="lazy" className="aspect-[4/5] w-full object-cover" style={{ filter: p.imgFilter, objectPosition: p.imgPos ?? "center" }} />
  );
}
