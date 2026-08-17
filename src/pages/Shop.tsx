import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, usePageMeta } from "../lib/utils";
import type { Product } from "../types";
import { I } from "../components/icons";
import { Btn, Breadcrumb, Drawer, EmptyState, Pagination, Select } from "../components/ui";
import { ProductGrid } from "../components/product";

const STAGES: Record<string, (p: Product) => boolean> = {
  maternity: (p) => p.category === "maternity" || /pregnan|nursing|maternity/i.test(p.ageRange ?? ""),
  newborn: (p) => /newborn|0–3|0–6|0\+/i.test(p.ageRange ?? ""),
  infant: (p) => /3–6|6–12|0–12|6\+|0–18/i.test(p.ageRange ?? ""),
  toddler: (p) => /12|1–|2–|3–|toddler/i.test(p.ageRange ?? ""),
};

const PAGE_SIZE = 9;

export default function Shop() {
  const { category: categorySlug } = useParams();
  const [params, setParams] = useSearchParams();
  const { products, categories, brands, categoryName } = useStore();

  const tag = params.get("tag") ?? "";
  const stage = params.get("stage") ?? "";
  const [selCats, setSelCats] = useState<string[]>(categorySlug ? [categorySlug] : []);
  const [selBrands, setSelBrands] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sort, setSort] = useState(params.get("sort") ?? "featured");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setSelCats(categorySlug ? [categorySlug] : []);
    setPage(1);
  }, [categorySlug]);
  useEffect(() => setPage(1), [selCats, selBrands, priceMin, priceMax, inStockOnly, onSaleOnly, tag, stage, sort]);

  const activeCat = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined;
  const title = activeCat ? activeCat.name : tag === "new" ? "New Arrivals" : tag === "sale" ? "Offers & Sale" : "Shop All";
  usePageMeta(
    `${title} — Mamahood Tanzania`,
    activeCat?.description ?? "Browse the full Mamahood mother-and-baby catalog with delivery across Tanzania."
  );

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.active);
    if (tag === "new") list = list.filter((p) => p.newArrival || Date.now() - +new Date(p.createdAt) < 21 * 86400000);
    if (tag === "sale") list = list.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price);
    if (stage && STAGES[stage]) list = list.filter(STAGES[stage]);
    if (selCats.length) list = list.filter((p) => selCats.includes(p.category));
    if (selBrands.length) list = list.filter((p) => selBrands.includes(p.brand));
    const min = parseInt(priceMin) || 0;
    const max = parseInt(priceMax) || Infinity;
    list = list.filter((p) => p.price >= min && p.price <= max);
    if (inStockOnly) list = list.filter((p) => p.stock > 0);
    if (onSaleOnly) list = list.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price);
    switch (sort) {
      case "newest": list = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)); break;
      case "price-asc": list = [...list].sort((a, b) => a.price - b.price); break;
      case "price-desc": list = [...list].sort((a, b) => b.price - a.price); break;
      case "bestselling": list = [...list].sort((a, b) => Number(b.bestseller ?? false) - Number(a.bestseller ?? false)); break;
      case "discount": list = [...list].sort((a, b) => {
        const da = a.compareAtPrice ? (a.compareAtPrice - a.price) / a.compareAtPrice : 0;
        const db = b.compareAtPrice ? (b.compareAtPrice - b.price) / b.compareAtPrice : 0;
        return db - da;
      }); break;
      default: list = [...list].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false));
    }
    return list;
  }, [products, tag, stage, selCats, selBrands, priceMin, priceMax, inStockOnly, onSaleOnly, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const chips: { label: string; clear: () => void }[] = [
    ...selCats.filter((c) => c !== categorySlug).map((c) => ({ label: categoryName(c), clear: () => setSelCats((v) => v.filter((x) => x !== c)) })),
    ...selBrands.map((b) => ({ label: brands.find((x) => x.slug === b)?.name ?? b, clear: () => setSelBrands((v) => v.filter((x) => x !== b)) })),
    ...(priceMin || priceMax ? [{ label: `TSh ${priceMin || "0"} – ${priceMax || "∞"}`, clear: () => { setPriceMin(""); setPriceMax(""); } }] : []),
    ...(inStockOnly ? [{ label: "In stock", clear: () => setInStockOnly(false) }] : []),
    ...(onSaleOnly ? [{ label: "On sale", clear: () => setOnSaleOnly(false) }] : []),
  ];
  const clearAll = () => {
    setSelCats(categorySlug ? [categorySlug] : []);
    setSelBrands([]); setPriceMin(""); setPriceMax(""); setInStockOnly(false); setOnSaleOnly(false);
    setParams({});
  };

  const FilterPanel = (
    <div className="space-y-7">
      {!categorySlug && (
        <FilterGroup title="Category">
          {categories.filter((c) => c.active).map((c) => (
            <CheckRow key={c.slug} label={c.name} checked={selCats.includes(c.slug)} onChange={(v) => setSelCats((prev) => (v ? [...prev, c.slug] : prev.filter((x) => x !== c.slug)))} />
          ))}
        </FilterGroup>
      )}
      <FilterGroup title="Brand">
        {brands.filter((b) => b.active).map((b) => (
          <CheckRow key={b.slug} label={b.name} checked={selBrands.includes(b.slug)} onChange={(v) => setSelBrands((prev) => (v ? [...prev, b.slug] : prev.filter((x) => x !== b.slug)))} />
        ))}
      </FilterGroup>
      <FilterGroup title="Price (TSh)">
        <div className="flex items-center gap-2">
          <input value={priceMin} onChange={(e) => setPriceMin(e.target.value.replace(/\D/g, ""))} placeholder="Min" aria-label="Minimum price" className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-pine" />
          <span className="text-ink-soft">—</span>
          <input value={priceMax} onChange={(e) => setPriceMax(e.target.value.replace(/\D/g, ""))} placeholder="Max" aria-label="Maximum price" className="w-full rounded-xl border border-line bg-cream px-3 py-2.5 text-sm outline-none focus:border-pine" />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[["0", "30000", "Under 30k"], ["30000", "70000", "30–70k"], ["70000", "", "70k+"]].map(([a, b, l]) => (
            <button key={l} onClick={() => { setPriceMin(a); setPriceMax(b); }} className={cx("rounded-full border px-3 py-1.5 text-xs font-bold transition", priceMin === a && priceMax === b ? "border-pine bg-pine text-cream" : "border-line bg-cream text-ink-soft hover:border-pine")}>{l}</button>
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Availability">
        <CheckRow label="In stock only" checked={inStockOnly} onChange={setInStockOnly} />
        <CheckRow label="On sale" checked={onSaleOnly} onChange={setOnSaleOnly} />
      </FilterGroup>
      <FilterGroup title="Stage">
        <div className="flex flex-wrap gap-1.5">
          {[["maternity", "Pregnancy"], ["newborn", "Newborn"], ["infant", "Infant"], ["toddler", "Toddler"]].map(([v, l]) => (
            <button key={v} onClick={() => setParams(stage === v ? {} : { stage: v })} className={cx("rounded-full border px-3 py-1.5 text-xs font-bold transition", stage === v ? "border-berry bg-berry text-cream" : "border-line bg-cream text-ink-soft hover:border-berry")}>{l}</button>
          ))}
        </div>
      </FilterGroup>
      {chips.length > 0 && (
        <button onClick={clearAll} className="w-full rounded-full border border-line py-2.5 text-sm font-bold text-ink-soft transition hover:border-berry hover:text-berry">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <Breadcrumb items={[{ label: "Home", to: "/" }, { label: "Shop", to: "/shop" }, ...(activeCat ? [{ label: activeCat.name }] : [])]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-soft">
            {activeCat?.description ?? tag === "sale" ? "Honest markdowns on essentials — prices already reduced, no code needed." : tag === "new" ? "The newest additions to the nest, fresh off the shelf." : "Everything little ones need, in one warm little shop."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Btn variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}><I name="filter" size={15} /> Filters {chips.length > 0 && `(${chips.length})`}</Btn>
          <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" style={{ width: "auto" }} className="py-2.5! text-[13px] font-bold">
            <option value="featured">Featured</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low → high</option>
            <option value="price-desc">Price: high → low</option>
            <option value="bestselling">Best selling</option>
            <option value="discount">Biggest discount</option>
          </Select>
        </div>
      </div>

      <p className="mt-5 text-sm text-ink-soft"><span className="font-bold text-ink">{filtered.length}</span> product{filtered.length === 1 ? "" : "s"} found</p>
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((c, i) => (
            <button key={i} onClick={c.clear} className="group flex items-center gap-1.5 rounded-full bg-pine px-3 py-1.5 text-xs font-bold text-cream transition hover:bg-berry">
              {c.label} <I name="close" size={11} className="opacity-70 group-hover:opacity-100" />
            </button>
          ))}
          <button onClick={clearAll} className="text-xs font-bold text-ink-soft underline underline-offset-2 hover:text-berry">Clear all</button>
        </div>
      )}

      <div className="mt-6 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-36">{FilterPanel}</div>
        </aside>
        <div>
          {pageItems.length === 0 ? (
            <EmptyState
              icon="search"
              title="Nothing matches those filters"
              body="Try widening the price range or clearing a filter or two — the perfect little thing is in here somewhere."
              action={<Btn onClick={clearAll}>Clear filters</Btn>}
            />
          ) : (
            <>
              <ProductGrid items={pageItems} />
              <Pagination page={page} pages={pages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
            </>
          )}
          {!categorySlug && !tag && (
            <div className="stitch mt-14 rounded-[2rem] bg-cream p-8 text-center">
              <p className="font-display text-2xl font-semibold">Can't find something?</p>
              <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">Tell us what you're looking for — if it exists for babies, we'll hunt it down for you.</p>
              <Link to="/contact" className="mt-4 inline-block"><Btn variant="berry">Ask Mamahood</Btn></Link>
            </div>
          )}
        </div>
      </div>

      <Drawer open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        {FilterPanel}
        <div className="sticky bottom-0 -mx-6 mt-8 border-t border-line bg-cream px-6 py-4">
          <Btn className="w-full" onClick={() => setFiltersOpen(false)}>Show {filtered.length} product{filtered.length === 1 ? "" : "s"}</Btn>
        </div>
      </Drawer>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.18em] text-ink-soft">{title}</p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}
function CheckRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className="flex w-full items-center gap-2.5 text-left text-sm font-semibold transition hover:text-pine" aria-pressed={checked}>
      <span className={cx("flex h-5 w-5 items-center justify-center rounded-md border transition", checked ? "border-pine bg-pine text-cream" : "border-line bg-cream")}>
        {checked && <I name="check" size={12} sw={2.4} />}
      </span>
      {label}
    </button>
  );
}
