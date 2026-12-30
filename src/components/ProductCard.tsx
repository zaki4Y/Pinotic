import { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { Eye, Check } from 'lucide-react';
import { Product, Size } from '../data/products';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product, size: Size, color: string) => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function ProductCard({
  product,
  onQuickView,
  onAddToCart,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState(
    product.swatches[0]?.name ?? 'Standard'
  );
  const [addedSize, setAddedSize] = useState<Size | null>(null);

  const activeSwatch = product.swatches.find((s) => s.name === selectedColor);
  const activeFilter = activeSwatch?.filter ?? 'none';

  // Subtle 3D perspective tilt on hover-capable devices
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const springCfg = { stiffness: 320, damping: 28 };
  const rotateX = useSpring(useTransform(tiltY, [-0.5, 0.5], [5, -5]), springCfg);
  const rotateY = useSpring(useTransform(tiltX, [-0.5, 0.5], [-5, 5]), springCfg);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltX.set((e.clientX - rect.left) / rect.width - 0.5);
    tiltY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handleQuickAdd = (e: React.MouseEvent, size: Size) => {
    e.stopPropagation();
    onAddToCart(product, size, selectedColor);
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 1100);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.35, ease: EASE_OUT }}
      style={{ perspective: 900 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={() => onQuickView(product)}
      className="group cursor-pointer flex flex-col"
    >
      {/* Image Container with 3D Tilt */}
      <motion.div
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-[#F2F1EC] ring-1 ring-inset ring-black/[0.05] will-change-transform"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          style={{ filter: activeFilter }}
          className="h-full w-full object-cover object-center hover-zoom-img"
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

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          {product.badge ? (
            <span className="rounded-full bg-[#0E0E0D]/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] ring-1 ring-inset ring-white/10">
              {product.badge}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            aria-label={`Aperçu rapide ${product.name}`}
            className="pointer-events-auto h-8 w-8 rounded-full bg-white/90 backdrop-blur-md ring-1 ring-black/[0.06] flex items-center justify-center text-[#0E0E0D] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0 transition-all duration-200 hover:bg-[#0E0E0D] hover:text-white cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick-Size Hover Bar */}
        <div className="absolute inset-x-2.5 bottom-2.5 rounded-xl bg-[#FAF9F6]/90 backdrop-blur-xl p-2.5 ring-1 ring-inset ring-black/[0.07] shadow-[0_12px_24px_-8px_rgba(0,0,0,0.15)] opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 [@media(hover:none)]:opacity-100 [@media(hover:none)]:translate-y-0 transition-all duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5C5B57]">
              Ajout rapide
            </span>
            <span className="text-[10px] font-medium text-[#6E6D66] tabular-nums">
              {product.gsm}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {product.sizes.map((size) => {
              const isAdded = addedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={(e) => handleQuickAdd(e, size)}
                  aria-label={`Ajouter la taille ${size} au panier`}
                  className={`h-7 rounded-lg text-[11px] font-semibold transition-colors duration-150 cursor-pointer flex items-center justify-center ${
                    isAdded
                      ? 'bg-[#0E0E0D] text-white'
                      : 'bg-[#E9E7E0]/75 text-[#0E0E0D] hover:bg-[#0E0E0D] hover:text-white'
                  }`}
                >
                  {isAdded ? <Check className="w-3 h-3" /> : size}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Product Info */}
      <div className="mt-3.5 flex flex-col gap-1 px-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[13px] sm:text-sm font-semibold text-[#0E0E0D] leading-snug tracking-[-0.01em]">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              className="text-left group-hover:underline decoration-[#B8A88A] underline-offset-4 cursor-pointer"
            >
              {product.name}
            </button>
          </h3>
          <div className="flex items-baseline gap-1.5 shrink-0 tabular-nums">
            <span className="text-[13px] sm:text-sm font-bold text-[#0E0E0D]">
              {product.price} DH
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-[#6E6D66] line-through">
                {product.compareAtPrice} DH
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-[#5E5E5A]">{product.subtitle}</p>

        {/* Swatches */}
        <div
          className="mt-1.5 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {product.swatches.map((swatch) => {
            const active = selectedColor === swatch.name;
            return (
              <button
                key={swatch.name}
                type="button"
                title={swatch.name}
                aria-label={`Couleur ${swatch.name}`}
                aria-pressed={active}
                onClick={() => setSelectedColor(swatch.name)}
                className={`h-4 w-4 rounded-full border transition-transform cursor-pointer ${
                  active
                    ? 'scale-110 ring-1 ring-[#141414] ring-offset-2 ring-offset-[#FAFAF8] border-black/20'
                    : 'border-black/15 hover:scale-105'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            );
          })}
          <span className="ml-1 text-[11px] text-[#6E6D66]">
            {selectedColor}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
