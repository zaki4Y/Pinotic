# PINOTIC — Checklist audit (SEO / Security / Design & A11y / Perf)

> `[x]` = msali, `[ ]` = baqi / long terme.

## SEO

- [x] `public/robots.txt` + `public/sitemap.xml` (b `https://pinotic.vercel.app` — bdlo ila 3ndek domaine khass)
- [x] Favicon `public/favicon.svg` + `public/site.webmanifest`
- [x] `index.html`: canonical, `og:url`, `og:site_name`, `og:locale`, `og:image` absolute + dimensions + alt
- [x] `index.html`: Twitter cards (`twitter:title/description/image`)
- [x] `index.html`: JSON-LD `Organization`/`LocalBusiness`, `WebSite`, `ItemList` + `Product`/`Offer`, `FAQPage`
- [x] Preload hero image (`fetchpriority="high"`)
- [ ] Bddel `https://pinotic.vercel.app` b domaine l-7a9i9i ila kan (index.html, robots.txt, sitemap.xml, `src/config.ts`)
- [ ] Product pages b URLs khass bihom (wla prerender/SSG) — long terme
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

1. **Domaine / URL l-7a9i9i**: `https://pinotic.vercel.app` mazal placeholder. Ila 3ndek domaine khass, bdlo f 4 blayes: `src/config.ts` (`SITE_URL`), `index.html` (canonical + og:url + og:image + twitter:image), `public/robots.txt`, `public/sitemap.xml`. (JSON-LD f `index.html` 7ta howa fih had URL.)
2. **Product pages / prerender**: daba site SPA b page wa7da (`/`) — les produits ma 3ndhomch URLs khass bihom bach Google y-indexihom wa7ed b wa7ed. Khass routes (wla SSG/prerender b Vite + react-snap wla migration l framework SSR) + `Product` schema per page + sitemap entries per product.
3. **Manual QA**: test keyboard (Tab/Shift+Tab/Escape f modal, panier, mobile menu), test screen reader, w test 3la tel 7a9i9i (iOS Safari + Android Chrome). Zid 3liha `npm run build` + `npm run preview` + Rich Results Test 3la JSON-LD.
4. **Search Console / Analytics**: zid site f Google Search Console (submit sitemap.xml) w Vercel Analytics (optionnel).

---

## PHASE 2 — Audit jdid (baqi, ma tzadch f commit 9dim)

### Content / Business

- [ ] **Tsawer 7a9i9iyin l 6 produits** li baqyin: `Jogging Baggy` (daba hero-editorial), `T-shirt Boxy Washed` (daba sweat-ecru), `Pack Full Fit` (hero-editorial), `Capuche Zippée Archive` (veste-polaire), `Sweat Forest` (hoodie-vert), `Capuche Archive` (hoodie-gris) — 12 produit b 6 tsawer ghir daba
  - [x] 4/6 tsawer AI jdad m9addin: `jogging-baggy.webp`, `pack-full-fit.webp`, `hoodie-casa-studio.webp`, `sweat-forest.webp` (ghost-mannequin, fond neutre #F0F0EF, 864×1152 WebP)
  - [ ] Baqi `T-shirt Boxy Washed` (tsawra AI li tgenerat fiha hanger + label brand khar → ma tzadetch, khass t3awed) w `Capuche Zippée Archive` (baqi `veste-polaire.webp` — hoodie zippé ma tgenerach)
- [ ] **Categories fihom 1 produit**: `Joggings` (1) w `T-shirts` (1) — zid produits wla 9llel categories
- [ ] **Pages légales** ma kaynin 3amaran: Mentions légales, CGV, Politique de confidentialité, Politique de retour/remboursement + liens f footer (khass l COD Maroc + ads Meta/TikTok)
- [ ] **Avis / claims**: "Avis Clients Vérifiés • 4.9/5 • +400 commandes" hardcodé b 3 témoignages — ila machi preuves 7a9i9iyin, bddelhom b témoignages wla avis réels (w la tzidch aggregateRating schema ila machi réels)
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

### Performance (optionnel)

- [ ] Split lazy l `ProductModal` / `CartDrawer` bach y9der y9ll l main chunk (daba 345 KB / 104 KB gzip)
- [ ] Verif console f prod mora deploy (CSP + JSON-LD + fonts self-host) — `npm run preview` w Rich Results Test
