# PINOTIC — Checklist audit (SEO / Security / Design & A11y / Perf)

> `[x]` = msali, `[ ]` = baqi / long terme.

## SEO

- [x] `scripts/prerender.mjs` kaygeneri `dist/robots.txt` + `dist/sitemap.xml` (kolla produits + pages légales) men `SITE_URL` f `src/config.ts`
- [x] Favicon `public/favicon.svg` + `public/site.webmanifest`
- [x] `index.html`: canonical, `og:url`, `og:site_name`, `og:locale`, `og:image` absolute + dimensions + alt
- [x] `index.html`: Twitter cards (`twitter:title/description/image`)
- [x] `index.html`: JSON-LD `Organization`/`LocalBusiness`, `WebSite`, `ItemList` + `Product`/`Offer`, `FAQPage`
- [x] Preload hero image (`fetchpriority="high"`)
- [ ] Bddel `https://pinotic.vercel.app` b domaine l-7a9i9i ila kan: ghir `SITE_URL` f `src/config.ts` + `npm run build` (prerender kaybddel `index.html` w kaygeneri robots/sitemap)
- [x] Product pages b URLs khass bihom: 12 pages `/produits/:id` + 4 pages légales pré-rendues (title/meta/canonical/OG/Twitter/JSON-LD `Product`/`WebPage` + preload image), sitemap 17 URLs, `vercel.json` rewrites, client routing + popstate
- [ ] Zid Site f Google Search Console + Vercel Analytics (optionnel)

## Performance

- [x] Convertir tsawer l WebP: men ~2.5 MB l ~230 KB total
- [x] `loading="lazy"` + `decoding="async"` 3la tsawer (hero jpg b9a ghir l OG preview, 56 KB)
- [x] Defer `Showcase3D` b `IntersectionObserver` (rootMargin 400px) — three.js ma kayloadach 7ta tqrab
- [x] Preload hero WebP
- [x] Self-host fonts: Instrument Serif, Plus Jakarta Sans, Syne f `public/fonts/` (11 woff2) + `src/fonts.css` — ma b9ach 7ta request l fonts.googleapis.com / gstatic.com, w CSP tsaddad

## Security

- [x] `vercel.json`: CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, immutable cache l `/assets`
- [x] `src/config.ts`: WHATSAPP_NUMBER / WHATSAPP_URL / WHATSAPP_DISPLAY / FREE_SHIPPING_THRESHOLD / SHIPPING_FEE — kol les copies tbeddlo
- [x] `loadSavedCart`: kay3awed ybni kol item men `PRODUCTS` (produit m7ayed → kaytmsa7, size/color ghalta → default, quantity clamped 1..99, prix dima fresh)
- [x] Verif: ma kaynch `dangerouslySetInnerHTML`, `eval`, `innerHTML`; external links kollhom `rel="noopener noreferrer"`

## Accessibility / Design

- [x] `useDialogFocus` hook: focus trap + Escape + focus restore
- [x] `ProductModal` + `CartDrawer` + mobile menu: `role="dialog"`, `aria-modal`, focus trap, Escape, focus restore
- [x] CartDrawer: labels mrbouta (`htmlFor`/`id`), `autoComplete`, phone `pattern` + `title`, aria-labels l qty/remove, qty `aria-live`
- [x] Navbar: `aria-expanded` + `aria-controls` l menu w search, aria-label l inputs
- [x] ProductCard: title daba button keyboard-accessible, swatches `aria-label`/`aria-pressed`, sizes `aria-label`, eye + quick-add kaybano f touch (`@media(hover:none)`) w focus-visible
- [x] ProductModal / PackBuilder: swatches + sizes `aria-pressed`
- [x] LookbookParallax + Showcase3D cards: `role="button"`, `tabIndex`, Enter/Space, aria-label; 360° aria-label
- [x] Toast add-to-cart: `role="status"` + `aria-live="polite"`
- [x] FAQ: `aria-expanded` + `aria-controls` + `role="region"`
- [x] Contrast: `#8E8C84`/`#8C8C86` → `#6E6D66` (pass AA)
- [x] `prefers-reduced-motion`: `html { scroll-behavior: auto }`, disable `:active` scale, JS scroll helpers (`motionScrollBehavior`), CampaignFilm ma y-autoplaych
- [ ] Test manuel b screen reader / keyboard 3la des appareils réels (optionnel)

---

## BACKLOG — baqi long terme (ma tensahomch)

1. **Domaine / URL l-7a9i9i**: `https://pinotic.vercel.app` mazal placeholder. Ila 3ndek domaine khass, bddel ghir `SITE_URL` f `src/config.ts` w dir `npm run build`: `scripts/prerender.mjs` kaybddel URLs f `index.html` (canonical, OG, JSON-LD) w kaygeneri `dist/robots.txt` + `dist/sitemap.xml`.
2. **Contenu légal l-7a9i9i**: 3mmar `LEGAL_BUSINESS` f `src/legal.ts` (forme juridique, siège, ICE, RC, e-mail, responsable de publication, adresse de retour) — les pages kaysta3mlo automatiquement `WHATSAPP_DISPLAY`, `FREE_SHIPPING_THRESHOLD` w `SHIPPING_FEE` men `src/config.ts`.
3. **Manual QA**: test keyboard (Tab/Shift+Tab/Escape f modal, panier, mobile menu), test screen reader, w test 3la tel 7a9i9i (iOS Safari + Android Chrome). Zid 3liha Rich Results Test 3la JSON-LD + test rewrites mén Vercel deploy.
4. **Search Console / Analytics**: zid site f Google Search Console (submit `sitemap.xml`) w Vercel Analytics (optionnel).

---

## PHASE 2 — Audit jdid (baqi, ma tzadch f commit 9dim)

### Content / Business

- [x] **Tsawer 7a9i9iyin l 6 produits** li baqyin: `Jogging Baggy` (daba hero-editorial), `T-shirt Boxy Washed` (daba sweat-ecru), `Pack Full Fit` (hero-editorial), `Capuche Zippée Archive` (veste-polaire), `Sweat Forest` (hoodie-vert), `Capuche Archive` (hoodie-gris) — 12 produit b 6 tsawer ghir daba
  - [x] 6/6 tsawer AI jdad m9addin: `jogging-baggy.webp`, `pack-full-fit.webp`, `hoodie-casa-studio.webp`, `sweat-forest.webp`, `tshirt-boxy-washed.webp`, `hoodie-zip-noir.webp` (ghost-mannequin, fond neutre #F0F0EF, 864×1152 WebP)
- [ ] **Categories fihom 1 produit**: `Joggings` (1) w `T-shirts` (1) — zid produits wla 9llel categories
- [x] **Pages légales**: Mentions légales, CGV, Politique de confidentialité, Politique de retours & remboursements — `/mentions-legales`, `/cgv`, `/confidentialite`, `/retours`, liens f footer + prerender meta/JSON-LD
  - [ ] 3mmar `LEGAL_BUSINESS` f `src/legal.ts` (ICE, RC, adresse, e-mail, responsable, adresse de retour) — baqi placeholders 7ta t3ti l-infos l-7a9i9iyin
- [x] **Avis / claims**: t7ayed "Avis Vérifiés • 4.9/5 • +400 commandes" w 3 témoignages hardcodés → "Nos engagements" 7a9i9iyin (COD, 24–48h, échange 7 jours) bla aggregateRating schema; n9der nraj3o avis réels mora ma t3ti témoignages m3a consentement
- [ ] **Analytics / Pixel**: Vercel Analytics, Meta Pixel, TikTok Pixel... ila ghadi tdir ads
- [ ] **Domaine + Search Console** (chouf BACKLOG 1 w 4 fo9)

### UX / Bugs code (n9der ndirhom ana)

- [x] **Body scroll lock f `CartDrawer` + mobile menu** — `useBodyScrollLock` f CartDrawer, mobile menu w ProductModal
- [x] **CartDrawer Escape**: daba kaysta3mel `resetAndClose` (nafs triq dyal close) → Escape f checkout/success kayrje3 l cart w kayreset les champs
- [x] **Cart clear timing**: `onClearCart()` ma b9ach kaydaro f submit — panier kayb9a 7ta tsedd success wla tclick "Envoyer sur WhatsApp" (popup blocked ma kaydich panier)
- [x] **Footer "Collections"**: daba `<a href="#collection">` clickable kayfiltri la catégorie w kayscrolli liha
- [x] **Apple touch icon**: `apple-touch-icon.png` 180×180 + `favicon-32x32.png` + links f `index.html`
- [x] **README.md** mktub kamel + **`tsconfig.tsbuildinfo`** t7ayed men git w `*.tsbuildinfo` tzad f `.gitignore`
- [x] **Focus-visible consistent**: global `:focus-visible` ring f `src/index.css` (champagne l buttons/links, ink l inputs)
- [ ] **Stock / rupture**: ma kaynch état "rupture de stock" — kol size dima disponible (optionnel)
- [x] **Routing produit**: quick-view → `/produits/:id` (pushState), close → `/`, back/forward kayqalleb modal, title/meta/canonical kaytbddlo client-side; direct URL kayfta7 modal (testé preview Playwright)

### Performance (optionnel)

- [x] Split lazy l `ProductModal` (7.5 KB) / `CartDrawer` (12.1 KB) — main chunk daba 342 KB / 105 KB gzip; `Showcase3D` + `three-vendor` baqi lazy
- [x] Vérif build + `npm run preview` b Playwright: routes produits/légales, panier, Escape, back/forward, 0 console errors f home (preview fallback only: preload warning f `/cgv`, l prerender kay7ayedha f prod)
- [ ] Verif console f prod mora deploy (CSP + JSON-LD + fonts self-host) — Rich Results Test 3la pages produits/légales

---

## BACKLOG — Réservation de commande (Google Sheets) — À FAIRE

> L-idée l-m5tara: commande katsjjel f Google Sheet private 9bel WhatsApp, b numéro + statut, bla stock hold f l-bidaya. (Supabase = option mora ila volume kber.)

- [ ] **Enregistrer les commandes + numéro/statut (réservation)** — code prêt f repo, setup manuel (Sheet + Apps Script + env Vercel) baqi
  - [ ] Google Sheet privé, onglet `orders`: `N° commande | Date | Client | Téléphone | Ville | Adresse | Articles | Total (DH) | Statut | Note` (machi published CSV — fih data clients)
  - [x] Apps Script webhook `doPost` + secret token + notification email (ou Telegram) l kol commande jdida — script prêt dans `docs/orders-apps-script.gs`, déploiement manuel restant
  - [x] Vercel Function `/api/orders`: validation articles + recalcul total depuis `PRODUCTS`, rate limit, honeypot, fallback WhatsApp si API down
  - [ ] Env vars Vercel: `ORDERS_WEBHOOK_URL`, `ORDERS_WEBHOOK_SECRET` (server-side, machi `VITE_`)
  - [x] Checkout UI: bouton « Réserver ma commande » → écran de confirmation avec numéro (ex. `PN-2701-0001`) + résumé + bouton WhatsApp (message avec numéro) ; panier vidé après enregistrement
  - [x] Statuts dans le Sheet: `En attente` / `Confirmée` / `Expédiée` / `Livrée` / `Annulée`
  - [x] Mettre à jour `src/legal.ts` (confidentialité + CGV): commandes stockées dans Google Sheets + durée de conservation
  - [x] CSS/UI confirmation: prévoir aussi bouton « Copier le message » si WhatsApp bloqué
  - [ ] (Phase 2, optionnel) Réserver le stock 24h + expiration auto + page admin simple
  - [x] Mettre à jour `README.md` / `AGENTS.md` / `vercel.json` si besoin (env vars, function) + tests + push — docs à jour, tests + push restent à faire
  - [ ] Setup manuel : déployer Apps Script + renseigner `ORDERS_WEBHOOK_URL` / `ORDERS_WEBHOOK_SECRET` sur Vercel + test commande réelle
