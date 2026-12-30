# PINOTIC

Boutique en ligne streetwear oversize au Maroc — paiement à la livraison (COD), commande envoyée sur WhatsApp.

## Stack

Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion + Three.js. Aucun backend : le panier est persisté dans `localStorage` et la commande est envoyée via `https://wa.me`.

Le build nécessite **Node ≥ 22.18** (le script de prerender importe directement les fichiers `.ts` du projet).

## Commandes

```bash
npm install
npm run dev       # serveur local (http://localhost:5173)
npm run build     # tsc -b + vite build + scripts/prerender.mjs → dist/
npm run preview   # sert dist/
```

## Configuration

Tout ce qui se règle souvent est dans `src/config.ts` :

- `SITE_URL`, `WHATSAPP_NUMBER`, `WHATSAPP_URL`, `WHATSAPP_DISPLAY`
- `FREE_SHIPPING_THRESHOLD` (450 DH), `SHIPPING_FEE` (35 DH)

⚠️ Si tu changes de domaine, modifie uniquement `SITE_URL` puis relance `npm run build` : `scripts/prerender.mjs` met à jour les URLs de `index.html` et génère `dist/robots.txt` + `dist/sitemap.xml`.

### Contenu légal

Les 4 pages légales (`/mentions-legales`, `/cgv`, `/confidentialite`, `/retours`) sont rédigées dans `src/legal.ts`. Avant mise en ligne, complète `LEGAL_BUSINESS` (forme juridique, siège, ICE, RC, e-mail, responsable de publication, adresse de retour). Les CGV et la politique de retour utilisent automatiquement `WHATSAPP_DISPLAY`, `FREE_SHIPPING_THRESHOLD` et `SHIPPING_FEE`.

## Pages & routing

- `/` — page d'accueil (collection, packs, lookbook, FAQ).
- `/produits/:id` — fiche produit (quick-view modal), URL poussée dans l'historique ; les 12 produits ont leur propre URL.
- `/mentions-legales`, `/cgv`, `/confidentialite`, `/retours` — pages légales.

Après le build, `scripts/prerender.mjs` génère une page HTML statique par produit et par page légale (title, meta description, canonical, OpenGraph/Twitter, JSON-LD `Product`/`WebPage`, preload de l'image produit), ainsi que `dist/sitemap.xml` et `dist/robots.txt`. `vercel.json` réécrit les URLs vers ces fichiers.

## Structure

- `src/App.tsx` — état de la boutique (filtres, recherche, panier, quick-view, drawer), routing client (`parseRoute`) et orchestration des sections.
- `src/data/products.ts` — catalogue (`PRODUCTS`, `CATEGORIES`, `MOROCCAN_CITIES`). Les IDs doivent rester stables (panier + URLs + JSON-LD).
- `src/legal.ts` — textes légaux + `LEGAL_BUSINESS` à compléter.
- `src/components/` — sections de la page (hero `CampaignFilm`, `Showcase3D`, `PackBuilder`, `LookbookParallax`, `ProductCard`, `ProductModal`, `CartDrawer`, `ReviewsAndFaq`, `LookbookMarquee`, `LegalPage`). `ProductModal`, `CartDrawer` et `Showcase3D` sont chargés en lazy.
- `src/hooks/useDialogFocus.ts` — focus trap + Escape + restauration du focus pour modal/panier/menu.
- `src/hooks/useBodyScrollLock.ts` — bloque le scroll de la page quand un overlay est ouvert.
- `src/lib/motion.ts` — respect de `prefers-reduced-motion`.
- `scripts/prerender.mjs` — pré-rendu des pages produits/légales + génération de `robots.txt` et `sitemap.xml`.
- `public/images/` — visuels WebP (+ `hero-editorial.jpg` pour les aperçus OpenGraph).
- `public/fonts/` + `src/fonts.css` — polices self-hosted (Instrument Serif, Plus Jakarta Sans, Syne).
- `vercel.json` — rewrites des pages produits/légales + headers de sécurité (CSP, HSTS, cache assets).
- `index.html` — SEO de la page d'accueil (meta, OpenGraph, Twitter, JSON-LD).
- `CHECKLIST.md` — audit SEO / perf / sécurité / accessibilité + backlog.

## Déploiement

Déployé sur Vercel (`main` → production). Le build exécute `node ./node_modules/typescript/bin/tsc -b && node ./node_modules/vite/bin/vite.js build && node ./scripts/prerender.mjs`.
