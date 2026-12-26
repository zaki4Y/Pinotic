import { useEffect, useMemo, useState } from 'react';
import {
  MotionConfig,
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
} from 'motion/react';
import { SlidersHorizontal, ArrowUpDown, Sparkles } from 'lucide-react';
import {
  CATEGORIES,
  Category,
  PRODUCTS,
  Product,
  Size,
} from './data/products';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { TrustAndFooter } from './components/LookbookMarquee';
import { Showcase3D } from './components/Showcase3D';
import { LookbookParallax } from './components/LookbookParallax';
import { CampaignFilm } from './components/CampaignFilm';
import { PackBuilder } from './components/PackBuilder';
import { ReviewsAndFaq } from './components/ReviewsAndFaq';

type SortOption = 'featured' | 'price-asc' | 'price-desc';
const CART_STORAGE_KEY = 'pinotic_cart_v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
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
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>(loadSavedCart);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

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
  };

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
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToPackBuilder = () => {
    const el = document.getElementById('pack-builder');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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
            onQuickView={setQuickViewProduct}
          />

          <Showcase3D
            onQuickView={setQuickViewProduct}
            onSelectPacks={scrollToPackBuilder}
          />

          <PackBuilder onAddPack={handleAddToCart} />

          <LookbookParallax onQuickView={setQuickViewProduct} />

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
                  <span className="text-[#8C8C86] mr-1">Page :</span>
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
                      onQuickView={setQuickViewProduct}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </section>
        </main>

        <ReviewsAndFaq />

        <TrustAndFooter />

        <ProductModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          open={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cartItems}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={() => setCartItems([])}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
