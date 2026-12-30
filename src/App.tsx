import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from 'motion/react';
import {
  SlidersHorizontal,
  ArrowUpDown,
  Sparkles,
  Check,
  MessageCircle,
} from 'lucide-react';
import {
  CATEGORIES,
  Category,
  PRODUCTS,
  Product,
  Size,
} from './data/products';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { TrustAndFooter } from './components/LookbookMarquee';
import { LookbookParallax } from './components/LookbookParallax';
import { CampaignFilm } from './components/CampaignFilm';
import { PackBuilder } from './components/PackBuilder';
import { ReviewsAndFaq } from './components/ReviewsAndFaq';
import { LegalPage } from './components/LegalPage';
import type { CartItem } from './components/CartDrawer';
import { SITE_URL, WHATSAPP_URL } from './config';
import { LEGAL_DOCS } from './legal';
import { motionScrollBehavior } from './lib/motion';

const Showcase3D = lazy(() =>
  import('./components/Showcase3D').then((m) => ({ default: m.Showcase3D }))
);
const ProductModal = lazy(() =>
  import('./components/ProductModal').then((m) => ({
    default: m.ProductModal,
  }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);

type SortOption = 'featured' | 'price-asc' | 'price-desc';
const CART_STORAGE_KEY = 'pinotic_cart_v1';
const HOME_TITLE = 'PINOTIC — Streetwear Oversize & Coupé Large | Maroc';
const HOME_DESCRIPTION =
  'PINOTIC : Streetwear oversize conçu au Maroc en molleton lourd 480 GSM. Paiement à la livraison (COD) et expédition rapide 24–48h partout au Maroc.';

type Route =
  | { kind: 'home' }
  | { kind: 'product'; id: string }
  | { kind: 'legal'; slug: string };

function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/';
  const productMatch = /^\/produits\/([^/]+)$/.exec(path);
  if (productMatch) {
    const id = decodeURIComponent(productMatch[1]);
    return PRODUCTS.some((p) => p.id === id)
      ? { kind: 'product', id }
      : { kind: 'home' };
  }
  const legalMatch = /^\/([^/]+)$/.exec(path);
  if (legalMatch && LEGAL_DOCS.some((doc) => doc.slug === legalMatch[1])) {
    return { kind: 'legal', slug: legalMatch[1] };
  }
  return { kind: 'home' };
}

function productFromRoute(route: Route): Product | null {
  if (route.kind !== 'product') return null;
  return PRODUCTS.find((p) => p.id === route.id) ?? null;
}

type StoredCartItem = {
  size?: Size;
  color?: string;
  quantity?: number;
  product?: { id?: string };
};

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    // Rebuild every line from the current catalogue so stale prices,
    // renamed swatches or removed products never leak into the cart.
    return parsed.flatMap((entry): CartItem[] => {
      const item = entry as StoredCartItem;
      const product = PRODUCTS.find((p) => p.id === item?.product?.id);
      if (!product) return [];
      const size = product.sizes.includes(item.size as Size)
        ? (item.size as Size)
        : product.sizes[0];
      const color = product.swatches.some((s) => s.name === item.color)
        ? (item.color as string)
        : product.swatches[0]?.name ?? 'Standard';
      const quantity = Math.max(
        1,
        Math.min(99, Math.floor(Number(item.quantity)) || 1)
      );
      return [
        {
          key: `${product.id}-${size}-${color}`,
          product,
          size,
          color,
          quantity,
        },
      ];
    });
  } catch {
    return [];
  }
}

export function App() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });
  const [activeCategory, setActiveCategory] = useState<Category>('Tous');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState<number | 'all'>('all');
  const [route, setRoute] = useState<Route>(() =>
    parseRoute(window.location.pathname)
  );
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    () => productFromRoute(parseRoute(window.location.pathname))
  );
  const [modalLoaded, setModalLoaded] = useState(
    () => parseRoute(window.location.pathname).kind === 'product'
  );
  const [drawerLoaded, setDrawerLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadSavedCart);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [show3D, setShow3D] = useState(false);
  const showcaseRef = useRef<HTMLDivElement>(null);

  // Keep the quick-view modal in sync with browser back/forward navigation.
  useEffect(() => {
    const onPopState = () => {
      const next = parseRoute(window.location.pathname);
      setRoute(next);
      setQuickViewProduct(productFromRoute(next));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep the tab title and meta description in sync when navigating between
  // the home page and a product URL on the client side.
  useEffect(() => {
    if (route.kind === 'legal') return;
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]'
    );
    if (route.kind === 'product') {
      const product = PRODUCTS.find((p) => p.id === route.id);
      if (!product) return;
      document.title = `${product.name} — PINOTIC`;
      if (meta) {
        meta.content = `${product.description} Paiement à la livraison, expédition 24–48h au Maroc.`;
      }
      if (canonical) canonical.href = `${SITE_URL}/produits/${product.id}`;
    } else {
      document.title = HOME_TITLE;
      if (meta) meta.content = HOME_DESCRIPTION;
      if (canonical) canonical.href = `${SITE_URL}/`;
    }
  }, [route]);

  useEffect(() => {
    if (quickViewProduct) setModalLoaded(true);
  }, [quickViewProduct]);

  useEffect(() => {
    if (cartOpen) setDrawerLoaded(true);
  }, [cartOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  // Load the heavy Three.js showcase only when the visitor scrolls near it.
  useEffect(() => {
    const node = showcaseRef.current;
    if (!node || show3D) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShow3D(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShow3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [show3D]);

  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      const matchCat =
        activeCategory === 'Tous' || p.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchPage =
        currentPage === 'all' ||
        activeCategory !== 'Tous' ||
        q.length > 0 ||
        p.page === currentPage;
      return matchCat && matchSearch && matchPage;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [activeCategory, sortBy, searchQuery, currentPage]);

  const handleAddToCart = (product: Product, size: Size, color: string) => {
    const key = `${product.id}-${size}-${color}`;
    setCartItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { key, product, size, color, quantity: 1 }];
    });
    setToastMsg(`${product.name} (${size}) ajouté au panier`);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const handleUpdateQty = (key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemoveItem = (key: string) => {
    setCartItems((prev) => prev.filter((i) => i.key !== key));
  };

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const scrollToCollection = (cat?: Category) => {
    if (cat) setActiveCategory(cat);
    const el = document.getElementById('collection');
    if (el) el.scrollIntoView({ behavior: motionScrollBehavior(), block: 'start' });
  };

  const scrollToPackBuilder = () => {
    const el = document.getElementById('pack-builder');
    if (el) el.scrollIntoView({ behavior: motionScrollBehavior(), block: 'start' });
  };

  const openQuickView = (product: Product) => {
    setModalLoaded(true);
    setQuickViewProduct(product);
    const path = `/produits/${product.id}`;
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setRoute({ kind: 'product', id: product.id });
  };

  const closeQuickView = () => {
    setQuickViewProduct(null);
    if (window.location.pathname.startsWith('/produits/')) {
      window.history.replaceState({}, '', '/');
      setRoute({ kind: 'home' });
    }
  };

  if (route.kind === 'legal') {
    const doc = LEGAL_DOCS.find((item) => item.slug === route.slug);
    if (doc) return <LegalPage doc={doc} />;
  }

  return (
    <MotionConfig reducedMotion="user">
      {/* GPU Scroll Progress Hairline */}
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-[#B8A88A] z-50 pointer-events-none"
      />
      <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#0E0E0D]">
        <Navbar
          activeCategory={activeCategory}
          onSelectCategory={(cat) => {
            setActiveCategory(cat);
            setCurrentPage('all');
          }}
          cartCount={cartCount}
          onOpenCart={() => setCartOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="flex-1">
          <CampaignFilm
            onExplore={() => scrollToCollection('Tous')}
            onSelectPacks={scrollToPackBuilder}
            onQuickView={openQuickView}
          />

          <div ref={showcaseRef} className="min-h-[520px] bg-[#0E0E0D]">
            {show3D && (
              <Suspense
                fallback={
                  <div className="h-[520px] border-b border-[#E5E3DC] flex items-center justify-center text-xs uppercase tracking-[0.2em] text-white/40">
                    Chargement Studio 3D...
                  </div>
                }
              >
                <Showcase3D
                  onQuickView={openQuickView}
                  onSelectPacks={scrollToPackBuilder}
                />
              </Suspense>
            )}
          </div>

          <PackBuilder onAddPack={handleAddToCart} />

          <LookbookParallax onQuickView={openQuickView} />

          {/* Pack Hiver Editorial Banner */}
          <section className="border-b border-[#E5E3DC] bg-[#0E0E0D] text-[#FAF9F6]">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-center sm:text-left">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-xs sm:text-sm font-semibold">
                    Offre Winter Pack : 2 Capuches Heavyweight pour 450 DH au lieu de 600 DH
                  </p>
                  <p className="text-[11px] text-white/60">
                    Livraison gratuite incluse • Paiement à la réception
                  </p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => scrollToCollection('Packs')}
                className="shrink-0 rounded-full bg-[#FAF9F6] text-[#0E0E0D] px-4 py-2 text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
              >
                Voir les Packs
              </motion.button>
            </div>
          </section>

          {/* Collection: Vous pouvez aussi aimer */}
          <section
            id="collection"
            className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16"
          >
            {/* Collection Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E5E3DC]">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
                  Collection PINOTIC
                </span>
                <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#0E0E0D]">
                  Vous pouvez aussi aimer
                </h2>
              </div>

              {/* Sort + Count */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-[#5C5B57] tabular-nums">
                  {filteredProducts.length} pièce
                  {filteredProducts.length > 1 ? 's' : ''}
                </span>
                <div className="relative inline-flex items-center">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#5C5B57] absolute left-3 pointer-events-none" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    aria-label="Trier les produits"
                    className="h-9 rounded-full border border-[#E5E3DC] bg-white pl-8 pr-4 text-xs font-medium text-[#0E0E0D] focus:outline-none focus:border-[#0E0E0D] cursor-pointer"
                  >
                    <option value="featured">Mis en avant</option>
                    <option value="price-asc">Prix : croissant</option>
                    <option value="price-desc">Prix : décroissant</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="py-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5E5A] mr-2">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Filtres :
                </span>
                {CATEGORIES.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat);
                        setCurrentPage('all');
                      }}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'text-[#FAF9F6]'
                          : 'bg-[#F2F1EC] text-[#5C5B57] hover:text-[#0E0E0D]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="collection-filter-pill"
                          transition={{
                            type: 'spring',
                            bounce: 0,
                            duration: 0.32,
                          }}
                          className="absolute inset-0 rounded-full bg-[#0E0E0D] -z-0"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              {/* Page Selector (mirrors ?page=1..3 collection browsing) */}
              {activeCategory === 'Tous' && !searchQuery && (
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-[#6E6D66] mr-1">Page :</span>
                  {(['all', 1, 2, 3] as const).map((pg) => (
                    <button
                      key={String(pg)}
                      type="button"
                      onClick={() => setCurrentPage(pg)}
                      className={`h-7 min-w-7 px-2 rounded-full font-medium transition-colors cursor-pointer ${
                        currentPage === pg
                          ? 'bg-[#0E0E0D] text-[#FAF9F6]'
                          : 'bg-[#F2F1EC] text-[#5C5B57] hover:text-[#0E0E0D]'
                      }`}
                    >
                      {pg === 'all' ? 'Tout' : pg}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Grid with Layout Choreography */}
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center">
                <p className="font-display text-lg font-bold text-[#141414]">
                  Aucun article trouvé
                </p>
                <p className="mt-1 text-xs text-[#5E5E5A]">
                  Essayez un autre filtre ou réinitialisez votre recherche.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('Tous');
                    setSearchQuery('');
                    setCurrentPage('all');
                  }}
                  className="mt-4 rounded-full bg-[#141414] px-5 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Réinitialiser
                </button>
              </div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onQuickView={openQuickView}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>
        </main>

        <ReviewsAndFaq />

        <TrustAndFooter onSelectCategory={(cat) => scrollToCollection(cat)} />

        {modalLoaded && (
          <Suspense fallback={null}>
            <ProductModal
              product={quickViewProduct}
              onClose={closeQuickView}
              onAddToCart={handleAddToCart}
            />
          </Suspense>
        )}

        {drawerLoaded && (
          <Suspense fallback={null}>
            <CartDrawer
              open={cartOpen}
              onClose={() => setCartOpen(false)}
              items={cartItems}
              onUpdateQty={handleUpdateQty}
              onRemoveItem={handleRemoveItem}
              onClearCart={() => setCartItems([])}
            />
          </Suspense>
        )}

        {/* Luxury Add-to-Cart Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
              className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-full bg-[#0E0E0D]/95 backdrop-blur-xl px-4 py-2.5 text-xs text-[#FAF9F6] ring-1 ring-white/15 shadow-2xl max-w-[92vw]"
            >
              <span className="h-5 w-5 rounded-full bg-[#B8A88A] text-[#0E0E0D] flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" />
              </span>
              <span className="truncate font-medium">{toastMsg}</span>
              <button
                type="button"
                onClick={() => {
                  setToastMsg(null);
                  setCartOpen(true);
                }}
                className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white hover:text-[#0E0E0D] transition-colors cursor-pointer"
              >
                Voir le panier
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating WhatsApp Quick-Order Button */}
        {!cartOpen && !quickViewProduct && (
          <a
            href={`${WHATSAPP_URL}?text=Bonjour%20PINOTIC%2C%20je%20souhaite%20commander%20un%20article.`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Commander sur WhatsApp"
            className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#0E0E0D] text-[#FAF9F6] px-4 py-3 text-xs font-semibold ring-1 ring-white/15 shadow-[0_12px_28px_-8px_rgba(14,14,13,0.45)] hover:bg-[#262624] transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#B8A88A]" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>
        )}
      </div>
    </MotionConfig>
  );
}

export default App;
