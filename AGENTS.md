# AGENTS.md

Storefront français streetwear PINOTIC (Maroc, commandes COD). Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Motion + Three.js. No backend, no tests, no lint config, no env vars.

## Commands

- `npm run dev` — Vite dev server.
- `npm run build` — runs `tsc -b`, then `vite build`, then `node ./scripts/prerender.mjs`. This is the only verification step. `tsconfig.json` has `noUnusedLocals`/`noUnusedParameters`, so unused imports or locals fail the build.
- `npm run preview` — serve `dist/`.
- The build script calls `node ./node_modules/typescript/bin/tsc` and `node ./node_modules/vite/bin/vite.js` directly (needed for the Vercel deploy); don't simplify to bare `tsc`/`vite`.
- `scripts/prerender.mjs` imports `.ts` files natively ⇒ Node ≥ 22.18 required (`engines` in `package.json`). `src/legal.ts` imports `./config.ts` **with extension** on purpose so Node can resolve it in the prerender step; other app files import extensionless.

## Architecture / gotchas

- Entry: `src/main.tsx` → `src/App.tsx`. `App` owns collection filtering/sorting/search/page state, cart state, quick-view modal, cart drawer and client routing (`parseRoute` for `/`, `/produits/:id`, legal slugs + `popstate`). On `/produits/:id` the home page is rendered behind the quick-view modal; opening pushes the URL, closing replaces it with `/`, and tab title/meta/canonical are synced client-side. Keep `parseRoute`, `index.html`, `vercel.json` rewrites and `scripts/prerender.mjs` in sync when adding routes.
- `App` persists the cart to `localStorage` key `pinotic_cart_v1` as full `Product` objects — changing the `Product` shape can break saved carts, so bump the key or handle migration. `loadSavedCart` rebuilds lines from `PRODUCTS` on load, so stale prices/colors/sizes are sanitized. Keep product IDs stable (cart keys, URLs, sitemap).
- All product data lives in `src/data/products.ts` (`PRODUCTS`, `CATEGORIES`, `MOROCCAN_CITIES`). Components index `PRODUCTS` positionally (`CampaignFilm`, `LookbookParallax`, `Showcase3D`): reordering or inserting products silently changes which items appear in those sections. `Product.page` (1–3) drives the collection page filter.
- Swatches render via optional CSS `filter` on the image or an overlay using `blendHex` + `blendMode` (`screen`/`multiply`). Cart item keys are `${product.id}-${size}-${color}` where `color` is the swatch `name`; keep swatch names unique per product.
- Checkout is client-only: `CartDrawer` builds a WhatsApp `https://wa.me/...` message, opens it, and clears the cart. Shipping constants (free at subtotal ≥ 450 DH, otherwise 35 DH), WhatsApp number/display (`WHATSAPP_NUMBER`, `WHATSAPP_URL`, `WHATSAPP_DISPLAY`) and `SITE_URL` live in `src/config.ts` — import from there, don't hardcode copies. Legal texts in `src/legal.ts` use those constants too.
- Domain change: edit `SITE_URL` in `src/config.ts` only, then `npm run build`. `scripts/prerender.mjs` replaces the `https://pinotic.vercel.app` placeholder inside `index.html` and generates `dist/robots.txt` + `dist/sitemap.xml` (there are no `public/robots.txt` / `public/sitemap.xml` files anymore). `vercel.json` rewrites `/produits/:id` and the 4 legal slugs to their prerendered `index.html`; update those rewrites if legal slugs change.
- Legal pages: copy lives in `src/legal.ts` (`LEGAL_DOCS`), rendered by `LegalPage.tsx`; `LEGAL_BUSINESS` holds placeholders (ICE, RC, address, email, publisher, return address) that must be filled with real info before launch.
- Reviews/claims: `ReviewsAndFaq.tsx` shows honest service commitments (`PROMISES`) — do not re-add fake reviews, `4.9/5`, `+400 commandes` or `aggregateRating` JSON-LD unless backed by real, verifiable reviews.
- Product images are WebP in `public/images/` (864×1152; hero also has a compressed `.jpg` kept only for OpenGraph previews). `index.html` contains static home JSON-LD; update prices/FAQ/offer URLs there when catalogue/FAQ changes. `scripts/prerender.mjs` generates per-product `Product` JSON-LD (`sku`, `offers.url`, `price`, `InStock`) and per-legal-page `WebPage` JSON-LD, plus meta/OG/preload tags.
- Dialog accessibility (focus trap, Escape, focus restore) uses `src/hooks/useDialogFocus.ts`. Reduced-motion helpers are in `src/lib/motion.ts`. Security headers live in `vercel.json`; keep CSP compatible (self-hosted fonts, no inline scripts except build-time JSON-LD).
- `src/components/Hero.tsx` is unused; the hero is `CampaignFilm.tsx`. `TrustAndFooter` is exported from `LookbookMarquee.tsx`, not a `TrustAndFooter` file.
- `Showcase3D.tsx`, `ProductModal.tsx` and `CartDrawer.tsx` are lazy-loaded (intersection/on-demand) and must remain separate chunks; `vite.config.ts` splits `three` and `motion` into `three-vendor` / `motion-vendor`.
- Styling is Tailwind v4 CSS-first (`@import "tailwindcss"` in `src/index.css`, no `tailwind.config`). Palette/tokens (`--bg-canvas`, `--ease-*`, etc.) are defined in `:root` there; components mostly use bracketed hex values (`#FAF9F6`, `#0E0E0D`, `#B8A88A`, `#E5E3DC`). JSX animations use `motion/react`; global `MotionConfig reducedMotion="user"` and a `prefers-reduced-motion` CSS rule must be respected.
- Copy is French; prices in DH. Product images live in `public/images/` and are referenced by absolute paths like `/images/hoodie-noir.webp`.
- `hyperframes-promo/index.html` is a standalone 1920×1080 HyperFrames promo composition using the `window.__timelines` contract. It is not imported by the app, not built by Vite, and outside the `src` tsconfig include.
