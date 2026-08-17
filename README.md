# Mamahood Tanzania — Commerce Platform

A complete, production-minded e-commerce platform for **Mamahood**, a Tanzanian mother-and-baby retail brand. Built as a fast, installable SPA with a full storefront, customer accounts, order management and an admin back office.

> **Everything little ones need. Everything mamas deserve.**

---

## What's inside

### Storefront
- Premium homepage (editorial hero, categories, bestsellers, live weekly-sale countdown, new arrivals, trust & "how to order")
- Shop with working **filters** (category, brand, price, availability, sale, life-stage), 6 sort orders, chips, pagination
- Product pages: gallery variants, size/colour selectors, stock states, buy-now, specs/shipping tabs, related & recently-viewed rails, reviews (admin-approved), WhatsApp enquiry with auto-filled product details, schema.org Product JSON-LD
- Search with live suggestions · Cart with coupons & save-for-later · 3-step checkout (region/district/ward address, regional delivery fees, COD + mobile money architecture) · Order confirmation with status timeline
- Accounts: register/login/forgot-password (demo mode, Supabase-ready), orders, profile, address book, wishlist
- Mobile app-style bottom tab bar, sticky product buy-bar and checkout totals bar

### Admin (`/#/admin`)
- Dashboard with **live-computed** KPIs, 7-day sales trend, top products, low stock
- Orders (status & payment updates flow into the customer's timeline), products with inline stock, customers, categories, brands, coupons, review approval, settings (contacts/WhatsApp, delivery fees, payment toggles), analytics event stream

### Product data integrity
The demo catalog, brands, prices, contacts and delivery fees are clearly separated from verified data (`src/data/catalog.ts`) and marked as configurable. No fabricated reviews, statistics, addresses or payment claims. Swap the exports in that file with Supabase queries to go live — every field maps 1:1 to the schema in `src/types.ts`.

---

## Quick start

```bash
npm install
npm run dev        # local development
npm run build      # production build → dist/
npm run typecheck  # TypeScript checks
```

**Demo logins** (also shown on the sign-in page):

| Role | Email | Password |
|---|---|---|
| Admin | admin@mamahood.co.tz | admin123 |
| Customer | demo@mamahood.co.tz | demo123 |

Coupon to try in the basket: `KARIBU10`

---

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS v4 · React Router (hash-based, works on any static host) · hand-drawn inline SVG icon system · state persisted to localStorage (mirrors the future Supabase schema).

---

## Deploy

### GitHub Pages (included workflow)

1. Push this repo to GitHub.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. The workflow in `.github/workflows/deploy.yml` builds and deploys on every push to `main`.
4. Your site appears at `https://<username>.github.io/<repo-name>/`.

The workflow builds with `--base=./` so asset URLs are relative — required because Pages serves from a sub-path.

### Netlify / Vercel

Drag the `dist/` folder to Netlify Drop, or `npx vercel --prod`. Standard `npm run build` works (root-served).

### Custom domain (e.g. mamahood.co.tz)

Point DNS at your host, then update the domain references in `public/sitemap.xml` and `public/robots.txt`.

---

## Configuration before launch

1. **Admin → Settings**: replace demo phone/WhatsApp/email/address with verified Mamahood contacts; tune delivery fees per region; toggle payment methods.
2. **Catalog**: replace `src/data/catalog.ts` exports with real inventory (Supabase or otherwise).
3. **Payments**: the provider layer (`PaymentMethod` types + checkout UI) is wired for M-Pesa / Tigo Pesa / Airtel Money / card / bank — connect real credentials server-side; never ship keys to the client.
4. **Auth**: swap the demo auth functions in `src/lib/store.tsx` for Supabase Auth; schema and RLS design are documented alongside the store.
5. **Legal pages**: `/#/privacy` and `/#/terms` carry template copy flagged for review.

---

## Project structure

```
src/
├── components/   # icons, ui primitives, layout, product components
├── data/         # demo catalog (replace with verified inventory)
├── lib/          # store (state + persistence), utils
├── pages/        # Home, Shop, Product, Cart/Checkout, Account, Admin, static pages
├── types.ts      # domain types mirroring the Supabase schema
public/           # robots.txt, sitemap.xml, PWA manifest
```
