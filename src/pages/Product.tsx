import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, tz, usePageMeta, waLink } from "../lib/utils";
import { I } from "../components/icons";
import { Badge, Breadcrumb, Btn, EmptyState, Price, QtyStepper, Reveal, Stars, Textarea, Input } from "../components/ui";
import { ProductRail, WishlistHeart } from "../components/product";
import { FALLBACK_IMG } from "../lib/utils";

export default function ProductPage() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { getProduct, products, brandName, categoryName, addToCart, pushRecent, recent, reviews, addReview, user, toast, settings, track } = useStore();
  const p = getProduct(slug ?? "");

  const [view, setView] = useState(0);
  const [size, setSize] = useState<string | undefined>();
  const [color, setColor] = useState<string | undefined>();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  const [rev, setRev] = useState({ name: "", rating: 5, title: "", comment: "" });

  useEffect(() => {
    if (p) {
      pushRecent(p.id);
      setSize(p.sizes?.[0]);
      setColor(p.colors?.[0]?.name);
      setQty(1);
      setView(0);
      track("product_view", { product: p.slug });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id]);

  const views = useMemo(() => {
    if (!p) return [];
    return [
      { img: p.image, filter: p.imgFilter, pos: p.imgPos ?? "center", label: "Main view" },
      { img: p.image, filter: "sepia(0.16) saturate(1.15) brightness(1.05)", pos: "30% 70%", label: "Detail view" },
      { img: p.image, filter: "hue-rotate(14deg) saturate(0.92)", pos: "75% 25%", label: "Alternate view" },
    ];
  }, [p]);

  const productReviews = useMemo(() => reviews.filter((r) => r.productId === p?.id && r.approved), [reviews, p]);
  const avgRating = productReviews.length ? productReviews.reduce((s, r) => s + r.rating, 0) / productReviews.length : 0;

  usePageMeta(
    p ? `${p.name} — Mamahood Tanzania` : "Product not found — Mamahood Tanzania",
    p?.shortDescription,
    p
      ? {
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.name,
          image: p.image,
          sku: p.sku,
          brand: { "@type": "Brand", name: brandName(p.brand) },
          description: p.shortDescription,
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "TZS",
            availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          },
        }
      : undefined
  );

  if (!p) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState icon="alert" title="This product has flown the nest" body="The item you're looking for is unavailable or no longer stocked. Browse the shop for something equally lovely." action={<Link to="/shop"><Btn>Back to shop</Btn></Link>} />
      </div>
    );
  }

  const out = p.stock <= 0;
  const onSale = !!p.compareAtPrice && p.compareAtPrice > p.price;
  const related = products.filter((x) => x.active && x.category === p.category && x.id !== p.id).slice(0, 6);
  const recentProducts = recent.filter((id) => id !== p.id).map((id) => products.find((x) => x.id === id && x.active)).filter(Boolean).slice(0, 6);

  const requireSize = () => {
    if (p.sizes?.length && !size) {
      toast({ kind: "error", title: "Please choose a size first" });
      return false;
    }
    return true;
  };
  const handleAdd = () => requireSize() && addToCart(p, { size, color, qty });
  const handleBuy = () => {
    if (!requireSize()) return;
    addToCart(p, { size, color, qty, silent: true });
    nav("/checkout");
  };
  const waMsg = `Habari Mamahood! I'm interested in:\n\n• ${p.name}\n• SKU: ${p.sku}\n• Price: ${tz(p.price)}\n\n${window.location.href}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, { label: categoryName(p.category), to: `/shop/${p.category}` }, { label: p.name }]} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        {/* gallery */}
        <div>
          <div className="arch stitch relative p-3">
            <div className="arch overflow-hidden bg-sand">
              <img
                key={view}
                src={views[view].img}
                alt={`${p.name} — ${views[view].label}`}
                onError={(e) => ((e.target as HTMLImageElement).src = FALLBACK_IMG)}
                className="animate-rise aspect-[4/4.4] w-full cursor-zoom-in object-cover transition-transform duration-500 hover:scale-[1.06]"
                style={{ filter: views[view].filter, objectPosition: views[view].pos }}
              />
            </div>
            <WishlistHeart id={p.id} className="absolute right-6 top-8 h-11 w-11" />
            {onSale && <Badge tone="berry" className="absolute left-6 top-9 text-xs!">Save {tz(p.compareAtPrice! - p.price)}</Badge>}
          </div>
          <div className="mt-4 flex gap-3">
            {views.map((v, i) => (
              <button
                key={i}
                onClick={() => setView(i)}
                aria-label={`Show ${v.label}`}
                className={cx("arch-sm h-20 w-20 shrink-0 overflow-hidden border-2 transition", view === i ? "border-berry" : "border-transparent opacity-70 hover:opacity-100")}
              >
                <img src={v.img} alt="" className="h-full w-full object-cover" style={{ filter: v.filter, objectPosition: v.pos }} loading="lazy" />
              </button>
            ))}
          </div>
        </div>

        {/* buy box */}
        <div className="lg:pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/shop?brand=${p.brand}`} className="text-[12px] font-bold uppercase tracking-[0.18em] text-berry transition hover:text-berry-deep">{brandName(p.brand)}</Link>
            {p.bestseller && <Badge tone="honey">Bestseller</Badge>}
            {p.newArrival && <Badge tone="pine">New</Badge>}
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-[2.6rem]">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {productReviews.length > 0 ? (
              <span className="flex items-center gap-2"><Stars rating={avgRating} /><span className="text-sm text-ink-soft">{productReviews.length} review{productReviews.length > 1 ? "s" : ""}</span></span>
            ) : (
              <span className="text-sm text-ink-soft">No reviews yet — be the first below</span>
            )}
            <span className="text-xs text-ink-soft">SKU {p.sku}</span>
          </div>
          <p className="mt-4 leading-relaxed text-ink-soft">{p.shortDescription}</p>
          <div className="mt-5 flex items-end gap-3">
            <Price price={p.price} compareAt={p.compareAtPrice} size="lg" />
            {onSale && <Badge tone="berry">−{Math.round(((p.compareAtPrice! - p.price) / p.compareAtPrice!) * 100)}%</Badge>}
          </div>

          {/* stock */}
          <p className={cx("mt-3 flex items-center gap-2 text-sm font-bold", out ? "text-berry-deep" : p.stock <= 8 ? "text-honey" : "text-pine")}>
            <span className={cx("h-2 w-2 rounded-full", out ? "bg-berry" : p.stock <= 8 ? "bg-honey" : "bg-pine", !out && "animate-pulse-dot")} />
            {out ? "Out of stock" : p.stock <= 8 ? `Only ${p.stock} left — order soon` : "In stock, ready to ship"}
          </p>

          {/* options */}
          {p.colors && (
            <div className="mt-5">
              <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">Colour — <span className="text-ink normal-case tracking-normal">{color}</span></p>
              <div className="flex gap-2.5">
                {p.colors.map((c) => (
                  <button key={c.name} onClick={() => setColor(c.name)} aria-label={`Colour ${c.name}`} aria-pressed={color === c.name}
                    className={cx("h-9 w-9 rounded-full border-2 transition-all", color === c.name ? "scale-110 border-pine ring-2 ring-pine/25" : "border-line hover:scale-105")}
                    style={{ background: c.hex }} />
                ))}
              </div>
            </div>
          )}
          {p.sizes && (
            <div className="mt-5">
              <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">Size — <span className="text-ink normal-case tracking-normal">{size ?? "choose one"}</span></p>
              <div className="flex flex-wrap gap-2">
                {p.sizes.map((s) => (
                  <button key={s} onClick={() => setSize(s)} aria-pressed={size === s}
                    className={cx("rounded-full border px-4 py-2 text-sm font-bold transition-all", size === s ? "border-pine bg-pine text-cream" : "border-line bg-cream hover:border-pine hover:text-pine")}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* qty + actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <QtyStepper value={qty} onChange={setQty} max={Math.max(1, p.stock)} />
            <Btn size="lg" onClick={handleAdd} disabled={out} className="flex-1 sm:flex-none sm:px-10">
              <I name="bag" size={17} /> {out ? "Sold out" : "Add to basket"}
            </Btn>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <Btn variant="berry" size="lg" onClick={handleBuy} disabled={out} className="flex-1 sm:flex-none sm:px-8">Buy now</Btn>
            <a href={waLink(settings.whatsapp, waMsg)} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { product: p.slug })}>
              <Btn variant="wa" size="lg"><I name="whatsapp" size={17} /> Ask about this product</Btn>
            </a>
          </div>

          {/* trust bullets */}
          <div className="stitch mt-8 space-y-3 rounded-2xl bg-cream p-5 text-sm">
            {[
              { icon: "truck" as const, t: `Nationwide delivery in 1–5 days · free over ${tz(settings.freeDeliveryThreshold)}` },
              { icon: "cash" as const, t: "Pay cash or mobile money on delivery" },
              { icon: "shield" as const, t: "7-day easy returns on unused items" },
            ].map((x) => (
              <p key={x.t} className="flex items-center gap-3 font-semibold"><span className="text-pine"><I name={x.icon} size={17} sw={1.5} /></span>{x.t}</p>
            ))}
          </div>

          {/* info tabs */}
          <div className="mt-8">
            <div className="flex gap-1 border-b border-line">
              {[["desc", "Description"], ["specs", "Specifications"], ["ship", "Shipping & returns"]].map(([id, l]) => (
                <button key={id} onClick={() => setTab(id)} className={cx("-mb-px border-b-2 px-4 py-2.5 text-sm font-bold transition", tab === id ? "border-berry text-berry-deep" : "border-transparent text-ink-soft hover:text-ink")}>{l}</button>
              ))}
            </div>
            <div className="pt-5 text-sm leading-relaxed text-ink-soft">
              {tab === "desc" && <p>{p.description}</p>}
              {tab === "specs" && (
                <table className="w-full">
                  <tbody>
                    {p.specs.map(([k, v]) => (
                      <tr key={k} className="border-b border-line last:border-0">
                        <td className="py-2.5 pr-4 font-bold text-ink">{k}</td>
                        <td className="py-2.5">{v}</td>
                      </tr>
                    ))}
                    {p.ageRange && <tr><td className="py-2.5 pr-4 font-bold text-ink">Age range</td><td className="py-2.5">{p.ageRange}</td></tr>}
                  </tbody>
                </table>
              )}
              {tab === "ship" && (
                <div className="space-y-3">
                  <p>We deliver nationwide. Dar es Salaam orders typically arrive within 1–2 days; other regions within 2–5 days. Exact fees appear at checkout based on your region.</p>
                  <p>Changed your mind? Unused items in original packaging can be returned within 7 days. <Link to="/returns" className="font-bold text-pine underline underline-offset-2">Read the full returns policy</Link> or <Link to="/shipping" className="font-bold text-pine underline underline-offset-2">see delivery details</Link>.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* reviews */}
      <section className="mt-20 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">What mamas say</h2>
          <div className="mt-5 space-y-4">
            {productReviews.length === 0 && (
              <div className="stitch rounded-2xl bg-cream p-6 text-sm text-ink-soft">
                No reviews yet for this product. Reviews are approved by our team before publishing, so what you read here is real.
              </div>
            )}
            {productReviews.map((r) => (
              <article key={r.id} className="rounded-2xl border border-line bg-cream p-5">
                <div className="flex items-center justify-between">
                  <p className="font-bold">{r.name} {r.verifiedPurchase && <Badge tone="pine" className="ml-2">Verified purchase</Badge>}</p>
                  <Stars rating={r.rating} />
                </div>
                <p className="mt-1 font-display text-lg font-semibold">{r.title}</p>
                <p className="mt-1 text-sm text-ink-soft">{r.comment}</p>
              </article>
            ))}
          </div>
        </div>
        <div>
          <h2 className="font-display text-2xl font-semibold">Write a review</h2>
          <form
            className="stitch mt-5 space-y-4 rounded-2xl bg-cream p-6"
            onSubmit={(e) => {
              e.preventDefault();
              if (!rev.name.trim() || !rev.comment.trim()) {
                toast({ kind: "error", title: "Please add your name and a few words" });
                return;
              }
              addReview({ productId: p.id, name: rev.name.trim(), rating: rev.rating, title: rev.title.trim() || "A review", comment: rev.comment.trim(), verifiedPurchase: !!user });
              setRev({ name: "", rating: 5, title: "", comment: "" });
            }}
          >
            <div>
              <p className="mb-1.5 text-[13px] font-bold">Your rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setRev({ ...rev, rating: n })} aria-label={`${n} star${n > 1 ? "s" : ""}`} className="transition hover:scale-110">
                    <I name={n <= rev.rating ? "starFill" : "star"} size={26} className={n <= rev.rating ? "text-honey" : "text-line"} />
                  </button>
                ))}
              </div>
            </div>
            <Input label="Your name" value={rev.name} onChange={(e) => setRev({ ...rev, name: e.target.value })} placeholder="e.g. Neema J." />
            <Input label="Title (optional)" value={rev.title} onChange={(e) => setRev({ ...rev, title: e.target.value })} placeholder="Sum it up in a line" />
            <Textarea label="Your review" value={rev.comment} onChange={(e) => setRev({ ...rev, comment: e.target.value })} placeholder="How did it work for you and your little one?" />
            <Btn type="submit" variant="berry">Submit review</Btn>
            <p className="text-xs text-ink-soft">Reviews are checked by our team before going live — honest feedback only.</p>
          </form>
        </div>
      </section>

      {/* related + recent */}
      {related.length > 0 && (
        <section className="mt-20">
          <Reveal><h2 className="mb-6 font-display text-2xl font-semibold">More from {categoryName(p.category)}</h2></Reveal>
          <ProductRail items={related} />
        </section>
      )}
      {recentProducts.length > 0 && (
        <section className="mt-14">
          <Reveal><h2 className="mb-6 font-display text-2xl font-semibold">Recently viewed</h2></Reveal>
          <ProductRail items={recentProducts as NonNullable<(typeof recentProducts)[number]>[]} />
        </section>
      )}

      <div className="h-32 sm:hidden" aria-hidden="true" />

      {/* mobile sticky buy bar — sits above the tab bar */}
      <div className="fixed inset-x-0 bottom-[62px] z-[64] border-t border-line bg-cream/[0.97] px-4 pb-[calc(env(safe-area-inset-bottom)+10px)] pt-3 backdrop-blur-md sm:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lg font-bold leading-tight">{tz(p.price)}</p>
            {onSale ? (
              <p className="text-[11px] font-semibold text-berry line-through decoration-2">{tz(p.compareAtPrice!)}</p>
            ) : (
              <p className="text-[11px] font-bold uppercase tracking-wider text-ink-soft">
                {out ? "Out of stock" : p.stock <= 8 ? `Only ${p.stock} left` : "In stock"}
              </p>
            )}
          </div>
          <WishlistHeart id={p.id} />
          {out ? (
            <Btn variant="wa" onClick={() => window.open(waLink(settings.whatsapp, waMsg.replace("I'm interested in", "is this back in stock? I'm interested in")))} className="min-w-[150px]">
              <I name="whatsapp" size={16} /> Restock?
            </Btn>
          ) : (
            <Btn onClick={handleAdd} className="min-w-[150px]">
              <I name="bag" size={16} /> Add to basket
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}
