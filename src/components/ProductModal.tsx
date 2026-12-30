import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldCheck, Truck, Ruler, Check } from 'lucide-react';
import { Product, Size } from '../data/products';
import { useDialogFocus } from '../hooks/useDialogFocus';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: Size, color: string) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function ProductModal({
  product,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [size, setSize] = useState<Size>('L');
  const [color, setColor] = useState<string>('');
  const [added, setAdded] = useState(false);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const dialogRef = useDialogFocus<HTMLDivElement>(!!product, onClose);

  useEffect(() => {
    if (product) {
      setSize('L');
      setColor(product.swatches[0]?.name ?? 'Standard');
      setAdded(false);
      setShowSizeGuide(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [product]);

  const activeSwatch = product?.swatches.find((s) => s.name === color);
  const activeFilter = activeSwatch?.filter ?? 'none';

  const handleAdd = () => {
    if (!product) return;
    onAddToCart(product, size, color);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          {/* Dialog */}
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className="relative z-10 w-full max-w-3xl max-h-[92dvh] overflow-y-auto md:overflow-hidden rounded-t-3xl sm:rounded-3xl bg-[#FAF9F6] border border-[#E5E3DC] shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="sticky md:absolute top-3 right-3 md:top-4 md:right-4 ml-auto z-20 h-9 w-9 rounded-full bg-white/95 border border-[#E4E4DF] flex items-center justify-center text-[#141414] hover:bg-[#141414] hover:text-white transition-colors cursor-pointer shadow-sm -mb-9 md:mb-0 mr-3 md:mr-0"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Left Studio Image */}
            <div className="relative h-64 sm:h-80 md:h-auto md:min-h-[460px] bg-[#F2F2EF] shrink-0 overflow-hidden">
              <img
                src={product.image}
                alt={`${product.name} - ${color}`}
                decoding="async"
                style={{ filter: activeFilter }}
                className="h-full w-full object-cover object-center transition-[filter] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
              />
              {activeSwatch?.blendHex && (
                <div
                  aria-hidden="true"
                  style={{
                    backgroundColor: activeSwatch.blendHex,
                    mixBlendMode: activeSwatch.blendMode ?? 'multiply',
                  }}
                  className="pointer-events-none absolute inset-0 transition-colors duration-300"
                />
              )}
              {product.badge && (
                <span className="absolute top-3 left-3 sm:top-4 sm:left-4 rounded-full bg-[#141414] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#FAFAF8]">
                  {product.badge}
                </span>
              )}
            </div>

            {/* Right Specs & Actions */}
            <div className="p-5 sm:p-8 flex flex-col justify-between gap-5 md:max-h-[92dvh] md:overflow-y-auto">
              <div>
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#5E5E5A]">
                  <span>{product.category}</span>
                  <span>•</span>
                  <span>{product.fit}</span>
                  <span>•</span>
                  <span>{product.gsm}</span>
                </div>

                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#141414]">
                  {product.name}
                </h2>

                <div className="mt-2 flex items-baseline gap-2.5 tabular-nums">
                  <span className="text-xl font-bold text-[#0E0E0D]">
                    {product.price} DH
                  </span>
                  {product.compareAtPrice && (
                    <span className="text-sm text-[#6E6D66] line-through">
                      {product.compareAtPrice} DH
                    </span>
                  )}
                </div>

                <p className="mt-4 text-xs sm:text-sm text-[#5E5E5A] leading-relaxed">
                  {product.description}
                </p>

                {/* Color Selector */}
                <div className="mt-5">
                  <span className="text-xs font-semibold text-[#141414]">
                    Couleur : <span className="font-normal text-[#5E5E5A]">{color}</span>
                  </span>
                  <div className="mt-2 flex items-center gap-2.5">
                    {product.swatches.map((swatch) => {
                      const active = color === swatch.name;
                      return (
                        <button
                          key={swatch.name}
                          type="button"
                          aria-label={`Couleur ${swatch.name}`}
                          aria-pressed={active}
                          onClick={() => setColor(swatch.name)}
                          className={`h-6 w-6 rounded-full border transition-transform cursor-pointer ${
                            active
                              ? 'scale-110 ring-2 ring-[#141414] ring-offset-2 ring-offset-[#FAFAF8]'
                              : 'border-black/15 hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                          title={swatch.name}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Size Selector */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#141414]">
                      Taille (Coupé Large)
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0E0E0D] underline underline-offset-4 hover:text-[#5C5B57] cursor-pointer"
                    >
                      <Ruler className="w-3 h-3" />
                      {showSizeGuide ? 'Masquer le guide' : 'Guide des tailles (cm)'}
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {showSizeGuide && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT }}
                        className="overflow-hidden"
                      >
                        <div className="mt-2.5 rounded-xl border border-[#E5E3DC] bg-[#F2F1EC]/70 p-3 text-[11px]">
                          <div className="grid grid-cols-4 font-semibold text-[#0E0E0D] pb-1.5 border-b border-[#E5E3DC]">
                            <span>Taille</span>
                            <span>Poitrine</span>
                            <span>Longueur</span>
                            <span>Poids</span>
                          </div>
                          {[
                            ['S', '60 cm', '67 cm', '55–65 kg'],
                            ['M', '63 cm', '69 cm', '65–75 kg'],
                            ['L', '66 cm', '72 cm', '75–85 kg'],
                            ['XL', '69 cm', '74 cm', '85–100 kg'],
                          ].map(([t, c, l, p]) => (
                            <div
                              key={t}
                              className="grid grid-cols-4 py-1 text-[#5C5B57] tabular-nums"
                            >
                              <span className="font-semibold text-[#0E0E0D]">{t}</span>
                              <span>{c}</span>
                              <span>{l}</span>
                              <span>{p}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="mt-2 grid grid-cols-4 gap-2">
                    {product.sizes.map((s) => {
                      const active = size === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSize(s)}
                          className={`relative h-10 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'text-[#FAFAF8]'
                              : 'bg-[#F2F2EF] text-[#141414] hover:bg-[#E6E6E0]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="modal-size-pill"
                              transition={{ type: 'spring', bounce: 0, duration: 0.34 }}
                              className="absolute inset-0 rounded-xl bg-[#0E0E0D] -z-0"
                            />
                          )}
                          <span className="relative z-10">{s}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Add to Cart + Trust */}
              <div className="space-y-3">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={handleAdd}
                  className="w-full h-12 rounded-full bg-[#0E0E0D] text-[#FAF9F6] text-sm font-semibold hover:bg-[#262624] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  {added ? (
                    <>
                      <Check className="w-4 h-4" />
                      Ajouté au panier
                    </>
                  ) : (
                    `Ajouter au panier — ${product.price} DH`
                  )}
                </motion.button>

                <div className="grid grid-cols-2 gap-2 text-[11px] text-[#5E5E5A] pt-1">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#141414] shrink-0" />
                    <span>Paiement à la livraison</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#141414] shrink-0" />
                    <span>Livraison 24–48h Maroc</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
