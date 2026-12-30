import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { Product, PRODUCTS } from '../data/products';

interface LookbookParallaxProps {
  onQuickView: (product: Product) => void;
}

export function LookbookParallax({ onQuickView }: LookbookParallaxProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // GPU-composited parallax layers (transform only)
  const col1Y = useTransform(scrollYProgress, [0, 1], [38, -38]);
  const col2Y = useTransform(scrollYProgress, [0, 1], [-32, 32]);
  const col3Y = useTransform(scrollYProgress, [0, 1], [48, -48]);
  const headlineX = useTransform(scrollYProgress, [0, 1], ['4%', '-8%']);

  const cards = [
    {
      product: PRODUCTS[0],
      caption: '01 — Silhouette Boxy 480 GSM',
      y: col1Y,
    },
    {
      product: PRODUCTS[3],
      caption: '02 — Polaire Sherpa Charcoal',
      y: col2Y,
    },
    {
      product: PRODUCTS[4],
      caption: '03 — Crewneck Cropped Écru',
      y: col3Y,
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[#E5E3DC] bg-[#FAF9F6] py-16 sm:py-24"
    >
      {/* Parallax Editorial Watermark */}
      <motion.div
        style={{ x: headlineX }}
        aria-hidden="true"
        className="pointer-events-none select-none whitespace-nowrap font-display text-[13vw] sm:text-[9vw] font-extrabold tracking-[-0.05em] text-[#0E0E0D]/[0.035] leading-none mb-6 sm:mb-10 will-change-transform"
      >
        PINOTIC • COUPÉ LARGE • CASABLANCA • 480 GSM
      </motion.div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
              Lookbook Éditorial
            </span>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[#0E0E0D]">
              Proportions &amp;{' '}
              <span className="font-serif-editorial italic font-normal text-[#5C5B57]">
                Matières.
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-xs sm:text-sm text-[#5C5B57] leading-relaxed">
            Scrollez pour découvrir nos coupes signatures — molleton épais,
            épaules tombantes et tombé architectural.
          </p>
        </div>

        {/* 3-Column Staggered Parallax Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 items-center">
          {cards.map((item, idx) => (
            <motion.div
              key={item.product.id}
              style={{ y: item.y }}
              role="button"
              tabIndex={0}
              aria-label={`Aperçu rapide ${item.product.name}`}
              onClick={() => onQuickView(item.product)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onQuickView(item.product);
                }
              }}
              className={`group cursor-pointer will-change-transform rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E0E0D] ${
                idx === 1 ? 'sm:mt-8' : ''
              }`}
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#F2F1EC] ring-1 ring-inset ring-black/[0.06] shadow-[0_20px_40px_-24px_rgba(14,14,13,0.18)]">
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center hover-zoom-img"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-[#FAF9F6]/88 backdrop-blur-xl px-3.5 py-2.5 ring-1 ring-inset ring-white/70 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#5C5B57]">
                      {item.caption}
                    </p>
                    <p className="text-xs font-semibold text-[#0E0E0D] mt-0.5 tabular-nums">
                      {item.product.name} • {item.product.price} DH
                    </p>
                  </div>
                  <span className="h-7 w-7 rounded-full bg-[#0E0E0D] text-white flex items-center justify-center shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
