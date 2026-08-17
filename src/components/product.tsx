import { Link } from "react-router-dom";
import type { Product } from "../types";
import { useStore } from "../lib/store";
import { cx, FALLBACK_IMG, tz } from "../lib/utils";
import { I } from "./icons";
import { Badge, Btn, Reveal } from "./ui";

export function ProductImage({ p, className, eager }: { p: Product; className?: string; eager?: boolean }) {
  return (
    <img
      src={p.image}
      alt={p.name}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={(e) => ((e.target as HTMLImageElement).src = FALLBACK_IMG)}
      className={cx("img-hover h-full w-full object-cover", className)}
      style={{ filter: p.imgFilter, objectPosition: p.imgPos ?? "center" }}
    />
  );
}

export function WishlistHeart({ id, className }: { id: string; className?: string }) {
  const { wishlist, toggleWishlist } = useStore();
  const active = wishlist.includes(id);
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(id);
      }}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={cx(
        "flex h-9 w-9 items-center justify-center rounded-full shadow-card transition-all duration-300 hover:scale-110",
        active ? "bg-berry text-cream" : "bg-cream/95 text-ink hover:text-berry",
        className
      )}
    >
      <I name={active ? "heartFill" : "heart"} size={16} />
    </button>
  );
}

export function ProductCard({ p, delay = 0 }: { p: Product; delay?: number }) {
  const { brandName, categoryName, addToCart } = useStore();
  const out = p.stock <= 0;
  const onSale = !!p.compareAtPrice && p.compareAtPrice > p.price;
  const needsOptions = !!p.sizes?.length;

  return (
    <Reveal delay={delay} className="h-full">
      <Link to={`/product/${p.slug}`} className="group flex h-full flex-col">
        <div className="arch-sm relative overflow-hidden bg-sand">
          <div className="aspect-[4/5] overflow-hidden">
            <ProductImage p={p} className={cx(out && "opacity-50 saturate-50")} />
          </div>
          <div className="absolute left-3 top-4 flex flex-col items-start gap-1.5">
            {onSale && <Badge tone="berry">−{Math.round(((p.compareAtPrice! - p.price) / p.compareAtPrice!) * 100)}%</Badge>}
            {p.newArrival && <Badge tone="pine">New</Badge>}
            {p.bestseller && <Badge tone="honey">Bestseller</Badge>}
          </div>
          <WishlistHeart id={p.id} className="absolute right-3 top-4" />
          {!out && (
            <div className="absolute inset-x-3 bottom-3 translate-y-14 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              {needsOptions ? (
                <Btn size="sm" variant="dark" className="w-full">Choose options</Btn>
              ) : (
                <Btn
                  size="sm"
                  variant="dark"
                  className="w-full"
                  onClick={(e) => {
                    e.preventDefault();
                    addToCart(p);
                  }}
                >
                  <I name="bag" size={15} /> Add to basket
                </Btn>
              )}
            </div>
          )}
          {out && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="rounded-full bg-ink/80 px-4 py-2 text-xs font-bold uppercase tracking-widest text-cream">Sold out</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col pt-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-soft">
            {brandName(p.brand)} · {categoryName(p.category)}
          </p>
          <h3 className="mt-1 line-clamp-2 font-display text-[17px] font-semibold leading-snug transition group-hover:text-pine">{p.name}</h3>
          <div className="mt-1.5 flex items-center justify-between">
            <p className="font-bold text-ink">
              {tz(p.price)}
              {onSale && <span className="ml-2 text-xs font-medium text-ink-soft/70 line-through">{tz(p.compareAtPrice!)}</span>}
            </p>
          </div>
          {!out && p.stock <= 8 && <p className="mt-1 text-xs font-bold text-berry">Only {p.stock} left</p>}
        </div>
      </Link>
    </Reveal>
  );
}

export function ProductGrid({ items, compact }: { items: Product[]; compact?: boolean }) {
  return (
    <div className={cx("grid gap-x-5 gap-y-9", compact ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 md:grid-cols-3 xl:grid-cols-4")}>
      {items.map((p, i) => (
        <ProductCard key={p.id} p={p} delay={(i % 4) * 70} />
      ))}
    </div>
  );
}

export function ProductRail({ items, title }: { items: Product[]; title?: string }) {
  return (
    <div>
      {title && <p className="mb-4 font-display text-xl font-semibold">{title}</p>}
      <div className="no-scrollbar -mx-4 flex snap-x gap-5 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        {items.map((p) => (
          <div key={p.id} className="w-[220px] shrink-0 snap-start sm:w-[250px]">
            <ProductCard p={p} />
          </div>
        ))}
      </div>
    </div>
  );
}
