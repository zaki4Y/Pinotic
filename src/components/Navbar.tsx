import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Search, Menu, X } from 'lucide-react';
import { Category } from '../data/products';

interface NavbarProps {
  activeCategory: Category;
  onSelectCategory: (cat: Category) => void;
  cartCount: number;
  onOpenCart: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const ANNOUNCEMENTS = [
  'TU REÇOIS D’ABORD. TU PAIES APRÈS.',
  'LIVRAISON RAPIDE 24–48H PARTOUT AU MAROC',
  'PACK HIVER : 2 CAPUCHES POUR 450 DH',
  'COUPÉ LARGE • CONÇU AU MAROC • 480 GSM',
];

type NavKey = 'Accueil' | 'Catalogue' | 'Capuches' | 'Packs' | 'Contact';

const NAV_ITEMS: { label: NavKey; category?: Category; targetId: string }[] = [
  { label: 'Accueil', targetId: 'top' },
  { label: 'Catalogue', category: 'Tous', targetId: 'collection' },
  { label: 'Capuches', category: 'Capuches', targetId: 'collection' },
  { label: 'Packs', category: 'Packs', targetId: 'collection' },
  { label: 'Contact', targetId: 'contact' },
];

const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export function Navbar({
  activeCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey>('Accueil');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Sync active nav when category changes externally
  useEffect(() => {
    if (activeCategory === 'Capuches') setActiveNav('Capuches');
    else if (activeCategory === 'Packs') setActiveNav('Packs');
  }, [activeCategory]);

  const handleNavClick = (item: (typeof NAV_ITEMS)[number]) => {
    setActiveNav(item.label);
    if (item.category) {
      onSelectCategory(item.category);
    }
    setMobileMenuOpen(false);
    if (item.targetId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(item.targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Announcement Bar */}
      <div className="bg-[#141414] text-[#FAFAF8] overflow-hidden border-b border-white/10">
        <div className="animate-marquee py-2 text-[11px] tracking-[0.18em] font-medium uppercase">
          {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-6 px-6">
              <span>{text}</span>
              <span className="h-1 w-1 rounded-full bg-white/40" />
            </span>
          ))}
        </div>
      </div>

      {/* Main Vetmatex-style 3-Column Header */}
      <div
        className={`transition-colors duration-300 border-b ${
          scrolled
            ? 'bg-[#FAFAF8]/92 backdrop-blur-md border-[#E4E4DF] shadow-[0_4px_24px_-12px_rgba(0,0,0,0.08)]'
            : 'bg-[#FAFAF8] border-[#E4E4DF]'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 grid grid-cols-3 items-center">
          {/* Left: Mobile Hamburger / Desktop Links */}
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Ouvrir le menu"
              className="lg:hidden h-9 w-9 -ml-2 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F2F2EF] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav
              className="hidden lg:flex items-center gap-6"
              aria-label="Navigation principale"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleNavClick(item)}
                    className={`relative py-1 text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#141414]'
                        : 'text-[#5E5E5A] hover:text-[#141414]'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-underline"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#141414]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Center: Centered Brand Wordmark */}
          <div className="flex justify-center">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                setActiveNav('Accueil');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-xl sm:text-2xl font-extrabold tracking-[-0.04em] text-[#141414]"
            >
              PINOTIC
            </a>
          </div>

          {/* Right: Search + Minimal Cart Icon */}
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <div className="relative flex items-center">
              <AnimatePresence>
                {searchOpen && (
                  <motion.input
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 160, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Rechercher..."
                    autoFocus
                    className="hidden sm:block mr-1 h-8 rounded-full border border-[#E4E4DF] bg-white px-3 text-xs text-[#141414] placeholder:text-[#8C8C86] focus:outline-none focus:border-[#141414]"
                  />
                )}
              </AnimatePresence>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen((v) => !v);
                  if (searchOpen) onSearchChange('');
                }}
                aria-label="Rechercher"
                className="h-9 w-9 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F2F2EF] transition-colors cursor-pointer"
              >
                <Search className="w-[18px] h-[18px]" />
              </button>
            </div>

            <motion.button
              type="button"
              onClick={onOpenCart}
              whileTap={{ scale: 0.94 }}
              aria-label="Ouvrir le panier"
              className="relative h-9 w-9 rounded-full flex items-center justify-center text-[#141414] hover:bg-[#F2F2EF] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" />
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className="absolute top-0.5 right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#141414] px-1 text-[10px] font-bold text-[#FAFAF8]"
                >
                  {cartCount}
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>

        {/* Mobile Search Bar when toggled */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="sm:hidden overflow-hidden border-t border-[#E4E4DF] px-4 py-2.5 bg-[#FAFAF8]"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Rechercher un article (capuche, veste...)"
                className="w-full h-9 rounded-full border border-[#E4E4DF] bg-white px-4 text-xs text-[#141414] placeholder:text-[#8C8C86] focus:outline-none focus:border-[#141414]"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Slide-Out Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.36, ease: EASE_DRAWER }}
              className="relative z-10 w-72 max-w-[82vw] h-full bg-[#FAFAF8] border-r border-[#E4E4DF] flex flex-col justify-between p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#E4E4DF]">
                  <span className="font-display text-xl font-extrabold tracking-[-0.04em]">
                    PINOTIC
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Fermer le menu"
                    className="h-8 w-8 rounded-full hover:bg-[#F2F2EF] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="mt-6 flex flex-col gap-1">
                  {NAV_ITEMS.map((item) => {
                    const isActive = activeNav === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleNavClick(item)}
                        className={`text-left px-3 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#141414] text-[#FAFAF8]'
                            : 'text-[#141414] hover:bg-[#F2F2EF]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="pt-6 border-t border-[#E4E4DF] space-y-2 text-xs text-[#5E5E5A]">
                <p className="font-semibold text-[#141414]">
                  Tu reçois d’abord. Tu paies après.
                </p>
                <a
                  href="https://wa.me/212621963172"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block underline underline-offset-4 text-[#141414]"
                >
                  WhatsApp : 06 21 96 31 72
                </a>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
