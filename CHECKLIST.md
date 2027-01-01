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

## Réservation de commande (Google Sheets) — fait (01/01/2027)

> L-idée l-m5tara: commande katsjjel f Google Sheet private 9bel WhatsApp, b numéro + statut, bla stock hold f l-bidaya. (Supabase = option mora ila volume kber.)

- [x] **Enregistrer les commandes + numéro/statut (réservation)** — Sheet + Apps Script + env Vercel + tests + push faits (01/01/2027)
  - [x] Google Sheet privé, onglet `orders`: `N° commande | Date | Client | Téléphone | Ville | Adresse | Articles | Total (DH) | Statut | Note` (machi published CSV — fih data clients) — restylé (Option A: en-têtes FR, header noir, formats `dd/MM/yyyy HH:mm`/`@`/`#,##0" DH"`, couleurs statut, filtre, colonne 1 + ligne 1 figées)
  - [x] Apps Script webhook `doPost` + secret token + notification email (ou Telegram) l kol commande jdida — script dans `docs/orders-apps-script.gs`, déployé (Version 6, `setup()` idempotent + ré-exécuter après mise à jour)
  - [x] Vercel Function `/api/orders`: validation articles + recalcul total depuis `PRODUCTS`, rate limit, honeypot, fallback WhatsApp si API down
  - [x] Env vars Vercel: `ORDERS_WEBHOOK_URL`, `ORDERS_WEBHOOK_SECRET` (server-side, machi `VITE_`) — en place (Production)
  - [x] Checkout UI: bouton « Réserver ma commande » → écran de confirmation avec numéro (ex. `PN-2701-0001`) + résumé + bouton WhatsApp (message avec numéro) ; panier vidé après enregistrement
  - [x] Statuts dans le Sheet: `En attente` / `Confirmée` / `Expédiée` / `Livrée` / `Annulée`
  - [x] Mettre à jour `src/legal.ts` (confidentialité + CGV): commandes stockées dans Google Sheets + durée de conservation
  - [x] CSS/UI confirmation: prévoir aussi bouton « Copier le message » si WhatsApp bloqué
  - [ ] (Phase 2, optionnel) Réserver le stock 24h + expiration auto + page admin simple
  - [x] Mettre à jour `README.md` / `AGENTS.md` / `vercel.json` si besoin (env vars, function) + tests + push — faits (commits `6c158f2` / `3ddfa7e` / `6fc52e7` poussés)
  - [x] Setup manuel : déployer Apps Script (V6) + renseigner `ORDERS_WEBHOOK_URL` / `ORDERS_WEBHOOK_SECRET` sur Vercel + test commande réelle — fait (`PN-2701-0003` validée, lignes de test supprimées, fuseau forcée UTC+1)

---

## WHATSAPP — Meta Cloud API (Option 2) vs wacrm — recherche 01/01/2027

> Décision: **Option 2** (Meta Cloud API direct mn `api/orders.ts`, bla wacrm) hiya l'fabor daba.
> wacrm = option mora ila WhatsApp ywelli canal kbir (volume + team). L'joj 3ndhom nafs l'prérequis Meta.

### wacrm — `ArnasDon/wacrm` (notes de recherche, machi plan d'action)
- Repo: https://github.com/ArnasDon/wacrm — MIT, TypeScript, Next.js 16 + React 19 + Supabase + Meta Cloud API (officiel). ~5.3k ⭐ / 8.5k forks, v0.8.2, quasi mono-maintainer (`ArnasDon`), site `fabulacrm.tech` (managed payant).
- Features: shared inbox, contacts/tags, pipelines Kanban, broadcasts (templates Meta), automations no-code, AI replies (BYO key OpenAI/Anthropic), dashboard, team/roles, REST `/api/v1` + MCP server.
- ⚠️ UI machi FR (EN/KO/PT/ES), données chez Supabase (RGPD / loi 09-08), dépend Meta, khass fork + pin version (machi auto-deploy `main`).
- Critères l ykoun mobrim: >20–30 conversations/jour, 2+ agents, bghit drops/broadcasts/pipeline. Ila 3ndek hadchi → fork + deploy + API `/api/v1` (contact + deal + template).

### Option 2 — Meta Cloud API direct (l'fabor daba)
Prérequis (une seule fois):
- [ ] Meta Business + vérification entreprise (RC/ICE) — fabor
- [ ] Numéro WhatsApp dédié l business — API Cloud ma katkhedemch m3a l'app WhatsApp normal 3la nafs l'numéro (coexistence Maroc à vérifier) — SIM prépayée rkhissa
- [ ] WABA + moyen de paiement f Meta Billing Hub (carte internationale active)
- [ ] Créer + faire approuver templates **utility**:
  - [ ] `order_confirmation` → client (n° commande, total, délai 24–48h, paiement à la livraison)
  - [ ] (optionnel) `new_order_admin` → gérant (l'fabor: notif admin tb9a email — 0 DH)
- [ ] Env vars Vercel (server-side, machi `VITE_`): `WHATSAPP_TOKEN` (system user permanent), `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE_CONFIRMATION`, (optionnel) `WHATSAPP_ADMIN_NUMBER` + `.env.example` + docs
- [ ] `api/orders.ts`: mora l'enregistrement dyal l'commande → POST Graph API `https://graph.facebook.com/vXX.X/<PHONE_NUMBER_ID>/messages` b template; **non bloquant** (timeout court, erreur logged, commande ma tetfachlch), fallback WhatsApp actuel yb9a
- [ ] Webhook réponses clients (optionnel l-bidaya): GET verify + POST signature `X-Hub-Signature-256` (`META_APP_SECRET`) → forward replies l email/Sheet
- [ ] Mettre à jour `src/legal.ts` (privacy: n° tél envoyé l Meta/WhatsApp) + `AGENTS.md` + `README.md`
- [ ] Tests: commande test → template `delivered` (statut webhook), cas erreur (token/template) → commande kaytsejjl 7ta hiya, `delivered_at` f Sheet/logs
- **Coûts** (tarifs Maroc USD, effectifs 1 oct 2026): utility **$0.023/msg** (~0.22 DH), marketing $0.0414, service $0.023 walakin **1 000 service msgs/mois fabor** / numéro; inbound client→business fabor; ghir **delivered** kaytkhelles; 0 abonnement, 0 nouveau coût infra (Vercel déjà 3ndek). Estimation: 50 commandes/mois × 1 msg utility ≈ **$1.15 (~11 DH/mois)**; 100 ≈ ~22 DH/mois.
- Sources: `developers.facebook.com/docs/whatsapp/pricing` (rate card USD 1 oct 2026) · `github.com/ArnasDon/wacrm`
