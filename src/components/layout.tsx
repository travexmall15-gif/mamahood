import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { cx, waLink } from "../lib/utils";
import { IS_DEMO_CATALOG } from "../data/catalog";
import { I } from "./icons";
import { Badge, Btn, Drawer } from "./ui";

/* ---------------- announcement marquee ---------------- */
function AnnouncementBar() {
  const { settings } = useStore();
  const items = [
    settings.announcement,
    "Free delivery on orders over TSh 150,000",
    "Pay on delivery — cash or mobile money",
    "New: Starlight Projector just landed",
    "Gift boxes ready for new mamas",
  ];
  const row = (key: string) => (
    <div key={key} className="flex shrink-0 items-center" aria-hidden={key === "b"}>
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-3 px-6 text-[12px] font-bold uppercase tracking-[0.14em] text-cream/90">
          <I name="sprout" size={13} className="text-honey" /> {it}
        </span>
      ))}
    </div>
  );
  return (
    <div className="marquee-paused overflow-hidden border-b border-cream/10 bg-pine-deep py-2">
      <div className="animate-marquee flex w-max">{row("a")}{row("b")}</div>
    </div>
  );
}

/* ---------------- logo ---------------- */
export function Logo({ light, small }: { light?: boolean; small?: boolean }) {
  return (
    <a href="#/" className="group flex items-center gap-2.5" aria-label="Mamahood home">
      <span className={cx("flex items-center justify-center rounded-xl text-pine transition-transform duration-300 group-hover:-rotate-6", small ? "h-8 w-8" : "h-10 w-10")}>
        <I name="logomark" size={small ? 30 : 38} />
      </span>
      <span className="leading-none">
        <span className={cx("block font-display font-bold tracking-tight", small ? "text-lg" : "text-[22px]", light ? "text-cream" : "text-ink")}>
          Mamahood
        </span>
        <span className={cx("block text-[9px] font-bold uppercase tracking-[0.42em]", light ? "text-cream/60" : "text-berry")}>Tanzania</span>
      </span>
    </a>
  );
}

/* ---------------- header search ---------------- */
function HeaderSearch({ mobile }: { mobile?: boolean }) {
  const { products, brandName, categoryName, track } = useStore();
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const nav = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (s.length < 2) return [];
    return products
      .filter((p) => p.active)
      .filter((p) => [p.name, brandName(p.brand), categoryName(p.category), ...p.tags].join(" ").toLowerCase().includes(s))
      .slice(0, 5);
  }, [q, products, brandName, categoryName]);

  const go = (path: string) => {
    nav(path);
    setQ("");
    setFocus(false);
    inputRef.current?.blur();
  };

  return (
    <div className={cx("relative", mobile ? "w-full" : "w-56 lg:w-72")}>
      <div className="flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2.5 transition focus-within:border-pine focus-within:bg-cream focus-within:ring-2 focus-within:ring-pine/15">
        <I name="search" size={16} className="shrink-0 text-ink-soft" />
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setFocus(true)}
          onBlur={() => setTimeout(() => setFocus(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && q.trim()) {
              track("search", { query: q.trim() });
              go(`/search?q=${encodeURIComponent(q.trim())}`);
            }
          }}
          placeholder="Search bottles, diapers, gifts…"
          aria-label="Search products"
          className="w-full bg-transparent text-sm outline-none placeholder:text-ink-soft/60"
        />
      </div>
      {focus && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-cream shadow-lift animate-rise">
          {results.map((p) => (
            <button
              key={p.id}
              onMouseDown={(e) => {
                e.preventDefault();
                track("search", { query: q, result: p.slug });
                go(`/product/${p.slug}`);
              }}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-sand/60"
            >
              <img src={p.image} alt="" className="h-11 w-11 rounded-lg object-cover" style={{ filter: p.imgFilter, objectPosition: p.imgPos }} loading="lazy" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">{p.name}</span>
                <span className="block text-xs text-ink-soft">{categoryName(p.category)} · TSh {p.price.toLocaleString()}</span>
              </span>
            </button>
          ))}
          <button
            onMouseDown={(e) => {
              e.preventDefault();
              track("search", { query: q });
              go(`/search?q=${encodeURIComponent(q.trim())}`);
            }}
            className="flex w-full items-center justify-center gap-2 border-t border-line px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-pine transition hover:bg-pine-soft/50"
          >
            See all results <I name="arrow" size={13} />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- badge ---------------- */
function CountBadge({ count, tone = "berry" }: { count: number; tone?: "berry" | "pine" }) {
  if (count === 0) return null;
  return (
    <span
      key={count}
      className={cx(
        "absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-cream animate-pop",
        tone === "berry" ? "bg-berry" : "bg-pine"
      )}
    >
      {count}
    </span>
  );
}

/* ---------------- header ---------------- */
export function Header() {
  const { cartCount, wishlist, user, categories, settings } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [acctOpen, setAcctOpen] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    setMobileOpen(false);
    setShopOpen(false);
    setAcctOpen(false);
  }, [loc.pathname, loc.search]);

  const iconBtn = "relative rounded-full p-2.5 text-ink transition hover:bg-sand/70";
  const navLink = ({ isActive }: { isActive: boolean }) =>
    cx("rounded-full px-4 py-2 text-sm font-bold transition", isActive ? "bg-pine text-cream" : "text-ink hover:bg-sand/70");

  return (
    <header className="sticky top-0 z-[70]">
      <AnnouncementBar />
      <div className={cx("border-b bg-cream/95 backdrop-blur transition-all duration-300", scrolled ? "border-line shadow-[0_8px_30px_-18px_rgba(38,32,40,0.35)]" : "border-transparent")}>
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <button className={cx(iconBtn, "lg:hidden")} onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <I name="menu" size={21} />
          </button>
          <Logo />
          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Main">
            <div className="relative" onMouseEnter={() => setShopOpen(true)} onMouseLeave={() => setShopOpen(false)}>
              <button className={cx("flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold transition", shopOpen ? "bg-pine text-cream" : "text-ink hover:bg-sand/70")}>
                Shop <I name="chevron" size={14} className={cx("transition-transform", shopOpen && "rotate-180")} />
              </button>
              {shopOpen && (
                <div className="absolute left-0 top-full w-[560px] rounded-3xl border border-line bg-cream p-6 shadow-lift animate-rise">
                  <div className="grid grid-cols-3 gap-1">
                    {categories.filter((c) => c.active).map((c) => (
                      <a key={c.slug} href={`#/shop/${c.slug}`} className="group flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-sand/60">
                        <img src={c.image} alt="" className="arch-sm h-12 w-12 object-cover" loading="lazy" />
                        <span className="text-sm font-bold group-hover:text-pine">{c.name}</span>
                      </a>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
                    <a href="#/shop?tag=new" className="text-sm font-bold text-berry transition hover:text-berry-deep">New arrivals →</a>
                    <a href="#/shop?tag=sale" className="text-sm font-bold text-pine transition hover:text-pine-deep">Offers →</a>
                    <a href="#/shop" className="text-sm font-bold text-ink-soft transition hover:text-ink">All products →</a>
                  </div>
                </div>
              )}
            </div>
            <NavLink to="/shop?tag=new" className={navLink}>New Arrivals</NavLink>
            <NavLink to="/shop?tag=sale" className={navLink}>Offers</NavLink>
            <NavLink to="/about" className={navLink}>About</NavLink>
            <NavLink to="/contact" className={navLink}>Contact</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-1">
            <div className="mr-1 hidden md:block"><HeaderSearch /></div>
            <div className="relative">
              <button className={iconBtn} onClick={() => setAcctOpen((v) => !v)} aria-label="Account">
                <I name="user" size={20} />
              </button>
              {acctOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-2xl border border-line bg-cream shadow-lift animate-rise">
                  {user ? (
                    <>
                      <p className="border-b border-line px-4 py-3 text-xs text-ink-soft">Signed in as<br /><span className="text-sm font-bold text-ink">{user.name}</span></p>
                      <a href="#/account" className="block px-4 py-2.5 text-sm font-semibold transition hover:bg-sand/60">My account</a>
                      <a href="#/account/orders" className="block px-4 py-2.5 text-sm font-semibold transition hover:bg-sand/60">My orders</a>
                      {user.role === "admin" && <a href="#/admin" className="block px-4 py-2.5 text-sm font-semibold text-berry transition hover:bg-sand/60">Admin dashboard</a>}
                    </>
                  ) : (
                    <>
                      <a href="#/login" className="block px-4 py-2.5 text-sm font-semibold transition hover:bg-sand/60">Sign in</a>
                      <a href="#/register" className="block px-4 py-2.5 text-sm font-semibold transition hover:bg-sand/60">Create account</a>
                    </>
                  )}
                </div>
              )}
            </div>
            <a href="#/wishlist" className={iconBtn} aria-label={`Wishlist, ${wishlist.length} items`}>
              <I name="heart" size={20} />
              <CountBadge count={wishlist.length} tone="pine" />
            </a>
            <a href="#/cart" className={iconBtn} aria-label={`Basket, ${cartCount} items`}>
              <I name="bag" size={20} />
              <CountBadge count={cartCount} />
            </a>
          </div>
        </div>
        <div className="border-t border-line px-4 py-2.5 md:hidden">
          <HeaderSearch mobile />
        </div>
      </div>

      {/* mobile drawer */}
      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} title={<Logo small />}>
        <nav className="flex flex-col gap-1" aria-label="Mobile">
          <a href="#/shop" className="rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition hover:bg-sand/60">Shop all</a>
          <a href="#/shop?tag=new" className="rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition hover:bg-sand/60">New arrivals</a>
          <a href="#/shop?tag=sale" className="rounded-2xl px-4 py-3 font-display text-2xl font-semibold text-berry transition hover:bg-sand/60">Offers</a>
          <a href="#/about" className="rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition hover:bg-sand/60">About</a>
          <a href="#/contact" className="rounded-2xl px-4 py-3 font-display text-2xl font-semibold transition hover:bg-sand/60">Contact</a>
        </nav>
        <p className="mb-3 mt-8 text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">Categories</p>
        <div className="grid grid-cols-3 gap-2">
          {categories.filter((c) => c.active).map((c) => (
            <a key={c.slug} href={`#/shop/${c.slug}`} className="group flex flex-col items-center gap-2 rounded-2xl border border-line p-3 text-center transition hover:border-pine hover:bg-pine-soft/40">
              <img src={c.image} alt="" className="arch-sm h-14 w-14 object-cover transition-transform group-hover:scale-105" loading="lazy" />
              <span className="text-[11px] font-bold leading-tight">{c.name}</span>
            </a>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-2">
          {user ? (
            <Btn variant="outline" onClick={() => { setMobileOpen(false); window.location.hash = "#/account"; }}>
              <I name="user" size={16} /> {user.name.split(" ")[0]}'s account
            </Btn>
          ) : (
            <Btn variant="outline" onClick={() => { setMobileOpen(false); window.location.hash = "#/login"; }}>
              <I name="user" size={16} /> Sign in
            </Btn>
          )}
          <Btn variant="wa" onClick={() => window.open(waLink(settings.whatsapp, "Habari Mamahood! I'd like to ask about your products."))}>
            <I name="whatsapp" size={17} /> Chat with Mamahood
          </Btn>
        </div>
      </Drawer>
    </header>
  );
}

/* ---------------- floating WhatsApp ---------------- */
export function WhatsAppFloat() {
  const { settings, track } = useStore();
  const loc = useLocation();
  if (loc.pathname.startsWith("/admin") || loc.pathname.startsWith("/cart") || loc.pathname.startsWith("/checkout")) return null;
  return (
    <a
      href={waLink(settings.whatsapp, "Habari Mamahood! I'm shopping on your website and have a question.")}
      target="_blank"
      rel="noreferrer"
      onClick={() => track("whatsapp_click", { location: "float" })}
      className="group fixed bottom-[86px] left-4 z-[65] flex items-center gap-2 rounded-full bg-wa p-3.5 text-cream shadow-lift transition-transform duration-300 hover:scale-105 sm:bottom-5 sm:left-5"
      aria-label="Chat with Mamahood on WhatsApp"
    >
      <span className="absolute inset-0 -z-10 rounded-full bg-wa/50 animate-pulse-dot" />
      <I name="whatsapp" size={22} />
      <span className="max-w-0 overflow-hidden text-sm font-bold whitespace-nowrap transition-all duration-300 group-hover:ml-1 group-hover:max-w-[150px]">Chat with us</span>
    </a>
  );
}

/* ---------------- footer ---------------- */
export function Footer() {
  const { settings, categories, track } = useStore();
  const col = "text-sm text-cream/70 space-y-2.5";
  const h = "mb-4 text-[12px] font-bold uppercase tracking-[0.22em] text-cream/50";
  const link = "block transition hover:text-honey";
  return (
    <footer className="relative mt-24 overflow-hidden bg-pine-deep text-cream">
      <div className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[26vw] font-bold italic leading-none text-cream/[0.045]">
        Mamahood
      </div>
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">{settings.tagline}</p>
            <div className="mt-5 flex gap-2">
              {(["instagram", "facebook", "tiktok"] as const).map((s) => (
                <a
                  key={s}
                  href={settings.social[s]}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s}
                  className="rounded-full border border-cream/20 p-2.5 transition hover:border-honey hover:text-honey"
                >
                  <I name={s} size={16} />
                </a>
              ))}
            </div>
            {IS_DEMO_CATALOG && (
              <p className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-cream/15 px-3 py-1.5 text-[11px] text-cream/60">
                <I name="info" size={12} /> Development demo catalog — not live inventory
              </p>
            )}
          </div>
          <div>
            <p className={h}>Shop</p>
            <div className={col}>
              {categories.filter((c) => c.active).slice(0, 6).map((c) => (
                <a key={c.slug} href={`#/shop/${c.slug}`} className={link}>{c.name}</a>
              ))}
              <a href="#/shop?tag=new" className={link}>New Arrivals</a>
              <a href="#/shop?tag=sale" className={link}>Offers</a>
            </div>
          </div>
          <div>
            <p className={h}>Help</p>
            <div className={col}>
              <a href="#/contact" className={link}>Contact us</a>
              <a href="#/faq" className={link}>FAQ</a>
              <a href="#/shipping" className={link}>Shipping & delivery</a>
              <a href="#/returns" className={link}>Returns</a>
              <a href="#/account/orders" className={link}>Order tracking</a>
            </div>
          </div>
          <div>
            <p className={h}>Contact</p>
            <div className={col}>
              <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className={cx(link, "flex items-center gap-2")}><I name="phone" size={14} /> {settings.phone}</a>
              <a href={waLink(settings.whatsapp, "Habari Mamahood!")} target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { location: "footer" })} className={cx(link, "flex items-center gap-2")}>
                <I name="whatsapp" size={14} /> WhatsApp us
              </a>
              <a href={`mailto:${settings.email}`} className={cx(link, "flex items-center gap-2")}><I name="mail" size={14} /> {settings.email}</a>
              <p className="flex items-center gap-2"><I name="pin" size={14} /> {settings.address}</p>
            </div>
            <p className={h + " mt-6"}>We accept</p>
            <div className="flex flex-wrap gap-1.5">
              {["M-Pesa", "Tigo Pesa", "Airtel Money", "Cash on delivery"].map((p) => (
                <span key={p} className="rounded-full border border-cream/20 px-2.5 py-1 text-[11px] font-bold text-cream/80">{p}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-6 text-xs text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} Mamahood Tanzania. Built with care for mamas & little ones.</p>
          <div className="flex gap-5">
            <a href="#/privacy" className="transition hover:text-cream">Privacy</a>
            <a href="#/terms" className="transition hover:text-cream">Terms</a>
            <a href="#/admin" className="transition hover:text-cream">Admin</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ---------------- mobile bottom tab bar ---------------- */
export function MobileTabBar() {
  const { cartCount, user, wishlist } = useStore();
  const loc = useLocation();
  if (["/checkout", "/order-confirmation"].some((r) => loc.pathname.startsWith(r))) return null;
  const tabs = [
    { to: "/", label: "Home", icon: "home" as const, active: loc.pathname === "/" },
    { to: "/shop", label: "Shop", icon: "grid" as const, active: loc.pathname.startsWith("/shop") || loc.pathname.startsWith("/product") },
    { to: "/search", label: "Search", icon: "search" as const, active: loc.pathname.startsWith("/search") },
    { to: "/cart", label: "Basket", icon: "bag" as const, badge: cartCount, active: loc.pathname.startsWith("/cart") },
    {
      to: user ? "/account" : "/login",
      label: user ? user.name.split(" ")[0] : "Sign in",
      icon: "user" as const,
      badge: !user && wishlist.length > 0 ? wishlist.length : undefined,
      active: ["/account", "/login", "/register", "/forgot-password", "/wishlist"].some((r) => loc.pathname.startsWith(r)),
    },
  ];
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-[66] animate-rise border-t border-line bg-cream/[0.97] pb-[env(safe-area-inset-bottom)] backdrop-blur-md sm:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((t) => (
          <NavLink
            key={t.label}
            to={t.to}
            aria-current={t.active ? "page" : undefined}
            className={cx("relative flex flex-col items-center gap-1 pb-2 pt-2.5 transition-colors", t.active ? "text-pine" : "text-ink-soft active:bg-sand/60")}
          >
            <span className={cx("absolute top-0 h-[3px] w-9 rounded-b-full bg-berry transition-transform duration-300", t.active ? "scale-x-100" : "scale-x-0")} />
            <span className="relative">
              <I name={t.icon} size={20} sw={t.active ? 2 : 1.7} />
              {t.badge ? (
                <span key={t.badge} className="absolute -right-2 -top-1.5 flex h-[17px] min-w-[17px] animate-pop items-center justify-center rounded-full bg-berry px-1 text-[9px] font-bold text-cream">
                  {t.badge}
                </span>
              ) : null}
            </span>
            <span className="max-w-full truncate px-1 text-[10px] font-bold tracking-wide">{t.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

/* ---------------- storefront shell ---------------- */
export function Storefront({ children }: { children: ReactNode }) {
  const loc = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [loc.pathname, loc.search]);
  return (
    <div className="grain flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <div className="h-[70px] sm:hidden" aria-hidden="true" />
      <WhatsAppFloat />
      <MobileTabBar />
    </div>
  );
}

/* ---------------- newsletter band ---------------- */
export function NewsletterBand() {
  const { toast, track, settings } = useStore();
  const [email, setEmail] = useState("");
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="stitch relative overflow-hidden rounded-[2.5rem] bg-berry-soft px-6 py-14 text-center sm:px-12">
        <I name="sprout" size={60} className="absolute -left-4 top-6 rotate-[-15deg] text-berry/20" />
        <I name="heart" size={70} className="absolute -right-5 bottom-4 rotate-12 text-berry/15" />
        <Badge tone="berry">Karibu — join the village</Badge>
        <h2 className="mx-auto mt-4 max-w-xl font-display text-3xl font-semibold leading-tight sm:text-4xl">
          Gentle advice, honest offers & first dibs on new arrivals
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-ink-soft">
          One thoughtful email a month. No noise — unsubscribe anytime. Architecture ready for email campaigns.
        </p>
        <form
          className="mx-auto mt-7 flex max-w-md flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
              toast({ kind: "error", title: "Please enter a valid email" });
              return;
            }
            track("newsletter_signup", { email });
            toast({ kind: "success", title: "You're in!", body: "Watch your inbox for a warm hello." });
            setEmail("");
          }}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            aria-label="Email address"
            className="flex-1 rounded-full border border-line bg-cream px-5 py-3.5 text-sm outline-none transition focus:border-berry focus:ring-2 focus:ring-berry/20"
          />
          <Btn type="submit" variant="berry">Subscribe</Btn>
        </form>
        <p className="mt-5 text-xs text-ink-soft">
          Prefer WhatsApp?{" "}
          <a className="font-bold text-wa underline underline-offset-2" target="_blank" rel="noreferrer" onClick={() => track("whatsapp_click", { location: "newsletter" })} href={waLink(settings.whatsapp, "Habari! I'd like to join the Mamahood WhatsApp updates.")}>
            Chat with Mamahood
          </a>
        </p>
      </div>
    </section>
  );
}
