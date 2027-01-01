# PINOTIC

Boutique en ligne streetwear oversize au Maroc — paiement à la livraison (COD), commande réservée dans un Google Sheet privé puis envoyée sur WhatsApp (optionnel).

## Stack

Vite + React 19 + TypeScript + Tailwind CSS v4 + Motion + Three.js. Pas de base de données dédiée : le panier est persisté dans `localStorage`, les commandes sont enregistrées dans un Google Sheet privé via une Vercel Function (`/api/orders`) + Google Apps Script ; fallback WhatsApp direct (`https://wa.me`) si l'API est indisponible.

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

### Réservation des commandes (Google Sheets)

Flux : formulaire du panier → `POST /api/orders` (validation + recalcul du total côté serveur depuis `PRODUCTS` et `src/config.ts`) → appel du webhook Apps Script avec `ORDERS_WEBHOOK_SECRET` → ajout d'une ligne dans l'onglet `orders` du Google Sheet avec un numéro `PN-YYMM-NNNN` et le statut `En attente` → écran de confirmation (numéro, statut, récapitulatif, bouton WhatsApp pré-rempli + bouton « Copier le message »). Le panier n'est vidé qu'après un enregistrement réussi ; si l'API est indisponible, un fallback ouvre WhatsApp avec le récapitulatif (l'écran de confirmation reste affiché, panier conservé jusqu'à la sortie). Dans le flux normal, WhatsApp n'est jamais ouvert automatiquement : le visiteur clique sur le bouton ou copie le message.

Statuts dans le Sheet : `En attente` / `Confirmée` / `Expédiée` / `Livrée` / `Annulée`. Conservation des commandes : 12 mois après livraison (voir `src/legal.ts`).

Contraintes anti-abus dans `api/orders.ts` : honeypot, `startedAt` ≥ 2,5 s (temps de remplissage minimal), rate limit 5 requêtes / 10 min / IP en mémoire (non persistant entre instances). Le Sheet reste privé et n'est jamais publié (données clients).

Setup manuel pas-à-pas :

1. Créer un Google Sheet **privé**.
2. Menu Extensions → Apps Script, coller le contenu de `docs/orders-apps-script.gs`.
3. Exécuter la fonction `setup()` : crée l'onglet `orders` (ou le met à jour s'il existe) avec les en-têtes, la mise en forme (largeurs, formats, couleurs de statut, lignes alternées), les volets figés (ligne 1 + colonne 1), le filtre et le masquage des autres onglets vides — sans toucher aux données existantes.
4. Dans les paramètres du projet Apps Script (Propriétés du script), ajouter `WEBHOOK_SECRET` avec une chaîne aléatoire longue (ex. `openssl rand -hex 32`).
5. Déployer → Nouveau déploiement → Application Web : Exécuter en tant que « moi », Accès « tout le monde ». Copier l'URL de l'application web.
6. Sur Vercel, définir `ORDERS_WEBHOOK_URL` (URL copiée) et `ORDERS_WEBHOOK_SECRET` (même valeur que `WEBHOOK_SECRET`) — variables serveur, jamais préfixées `VITE_` (voir `.env.example`) — puis redéployer.
7. Tester une commande réelle depuis le panier et vérifier la ligne dans l'onglet `orders` + l'e-mail de notification.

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
- `src/lib/orders.ts` — helper client `reserveOrder` (POST `/api/orders`, timeout 15 s, ne lève jamais).
- `api/orders.ts` — Vercel Function Node : validation, recalcul du total, anti-abus, appel du webhook Apps Script.
- `docs/orders-apps-script.gs` — script Google Apps Script à déployer manuellement (onglet `orders`, `doPost`, numéro `PN-YYMM-NNNN`, notification e-mail).
- `.env.example` — variables serveur `ORDERS_WEBHOOK_URL` / `ORDERS_WEBHOOK_SECRET` (non préfixées `VITE_`).
- `scripts/prerender.mjs` — pré-rendu des pages produits/légales + génération de `robots.txt` et `sitemap.xml`.
- `public/images/` — visuels WebP (+ `hero-editorial.jpg` pour les aperçus OpenGraph).
- `public/fonts/` + `src/fonts.css` — polices self-hosted (Instrument Serif, Plus Jakarta Sans, Syne).
- `vercel.json` — rewrites des pages produits/légales + headers de sécurité (CSP, HSTS, cache assets).
- `index.html` — SEO de la page d'accueil (meta, OpenGraph, Twitter, JSON-LD).
- `CHECKLIST.md` — audit SEO / perf / sécurité / accessibilité + backlog.

## Déploiement

Déployé sur Vercel (`main` → production). Le build exécute `node ./node_modules/typescript/bin/tsc -b && node ./node_modules/vite/bin/vite.js build && node ./scripts/prerender.mjs`. La fonction `/api/orders` nécessite les variables d'environnement Vercel `ORDERS_WEBHOOK_URL` et `ORDERS_WEBHOOK_SECRET` (voir « Réservation des commandes »).
