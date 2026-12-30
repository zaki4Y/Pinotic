# AGENTS.md

Single-page French streetwear storefront for PINOTIC (Morocco, COD orders). Vite + React 19 + TypeScript (strict) + Tailwind CSS v4 + Motion + Three.js. No backend, no tests, no lint config, no env vars.

## Commands

- `npm run dev` — Vite dev server.
- `npm run build` — runs `tsc -b` then `vite build`. This is the only verification step. `tsconfig.json` has `noUnusedLocals`/`noUnusedParameters`, so unused imports or locals fail the build.
- `npm run preview` — serve `dist/`.
- The build script calls `node ./node_modules/typescript/bin/tsc` and `node ./node_modules/vite/bin/vite.js` directly (needed for the Vercel deploy); don't simplify to bare `tsc`/`vite`.

## Architecture / gotchas

- Entry: `src/main.tsx` → `src/App.tsx`. `App` owns collection filtering/sorting/search/page state, cart state, quick-view modal and cart drawer; it persists the cart to `localStorage` key `pinotic_cart_v1` as full `Product` objects — changing the `Product` shape can break saved carts, so bump the key or handle migration.
- All product data lives in `src/data/products.ts` (`PRODUCTS`, `CATEGORIES`, `MOROCCAN_CITIES`). Components index `PRODUCTS` positionally (`CampaignFilm`, `LookbookParallax`, `Showcase3D`): reordering or inserting products silently changes which items appear in those sections. `Product.page` (1–3) drives the collection page filter.
- Swatches render via optional CSS `filter` on the image or an overlay using `blendHex` + `blendMode` (`screen`/`multiply`). Cart item keys are `${product.id}-${size}-${color}` where `color` is the swatch `name`; keep swatch names unique per product.
- Checkout is client-only: `CartDrawer` builds a WhatsApp `https://wa.me/...` message, opens it, and clears the cart. Shipping constants (free at subtotal ≥ 450 DH, otherwise 35 DH) and the WhatsApp number `212621963172` live in `src/config.ts` (`WHATSAPP_NUMBER`, `WHATSAPP_URL`, `WHATSAPP_DISPLAY`, `FREE_SHIPPING_THRESHOLD`, `SHIPPING_FEE`) — import from there, don't hardcode copies. `SITE_URL` there must match the canonical/og/sitemap URLs in `index.html` and `public/robots.txt` + `public/sitemap.xml`.
- Cart lines are rebuilt from `PRODUCTS` on load (`loadSavedCart` in `App.tsx`), so stale prices/colors/sizes are sanitized. Keep product IDs stable in `src/data/products.ts`.
- Product images are WebP in `public/images/` (hero also has a compressed `.jpg` kept only for OpenGraph previews). `index.html` contains static JSON-LD; update prices/FAQ there when catalogue/FAQ changes.
- Dialog accessibility (focus trap, Escape, focus restore) uses `src/hooks/useDialogFocus.ts`. Reduced-motion helpers are in `src/lib/motion.ts`. Security headers live in `vercel.json`.
- `src/components/Hero.tsx` is unused; the hero is `CampaignFilm.tsx`. `TrustAndFooter` is exported from `LookbookMarquee.tsx`, not a `TrustAndFooter` file.
- `Showcase3D.tsx` is lazy-loaded and must remain a separate chunk; `vite.config.ts` splits `three` and `motion` into `three-vendor` / `motion-vendor`.
- Styling is Tailwind v4 CSS-first (`@import "tailwindcss"` in `src/index.css`, no `tailwind.config`). Palette/tokens (`--bg-canvas`, `--ease-*`, etc.) are defined in `:root` there; components mostly use bracketed hex values (`#FAF9F6`, `#0E0E0D`, `#B8A88A`, `#E5E3DC`). JSX animations use `motion/react`; global `MotionConfig reducedMotion="user"` and a `prefers-reduced-motion` CSS rule must be respected.
- Copy is French; prices in DH. Product images live in `public/images/` and are referenced by absolute paths like `/images/hoodie-noir.jpg`.
- `hyperframes-promo/index.html` is a standalone 1920×1080 HyperFrames promo composition using the `window.__timelines` contract. It is not imported by the app, not built by Vite, and outside the `src` tsconfig include.
