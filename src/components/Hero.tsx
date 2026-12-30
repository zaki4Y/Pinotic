import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, ShieldCheck, Truck } from 'lucide-react';
import { useRef } from 'react';

interface HeroProps {
  onExplore: () => void;
  onSelectPacks: () => void;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function Hero({ onExplore, onSelectPacks }: HeroProps) {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '8%']);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative overflow-hidden border-b border-[#E5E3DC] bg-[#FAF9F6]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Editorial Copy — Lead + Support with Parallax */}
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            className="lg:col-span-6 space-y-7 will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#E5E3DC] bg-white/80 backdrop-blur-sm px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#B8A88A]" />
              Maison Casablanca • Automne / Hiver
            </motion.div>

            {/* Lead */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE_OUT }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold tracking-[-0.04em] leading-[0.98] text-[#0E0E0D]"
            >
              Coupé Large.{' '}
              <span className="font-serif-editorial italic font-normal text-[#5C5B57] tracking-[-0.01em] block sm:inline">
                Conçu au Maroc.
              </span>
            </motion.h1>

            {/* Support */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
              className="max-w-lg text-sm sm:text-[15px] text-[#5C5B57] leading-[1.65]"
            >
              Streetwear oversize taillé dans un molleton lourd 480 GSM. Des
              proportions architecturales, un coton peigné haute densité et une
              finition atelier pensée pour durer.
            </motion.p>

            {/* CTAs — clickable immediately */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#0E0E0D] px-7 py-3.5 text-xs sm:text-sm font-semibold tracking-wide text-[#FAF9F6] hover:bg-[#262624] transition-colors duration-200 cursor-pointer shadow-[0_12px_28px_-12px_rgba(14,14,13,0.45)]"
              >
                Explorer la collection
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onSelectPacks}
                className="inline-flex items-center gap-2 rounded-full border border-[#0E0E0D]/15 bg-white px-7 py-3.5 text-xs sm:text-sm font-semibold tracking-wide text-[#0E0E0D] hover:border-[#0E0E0D] transition-colors duration-200 cursor-pointer tabular-nums"
              >
                Pack 2 Capuches — 450 DH
              </button>
            </motion.div>

            {/* Luxury Hairline Trust Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="pt-5 border-t border-[#E5E3DC] flex flex-wrap items-center gap-x-7 gap-y-2.5 text-xs text-[#5C5B57]"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#0E0E0D]" />
                <span>Tu reçois d’abord. Tu paies après.</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#0E0E0D]" />
                <span>Expédition 24–48h partout au Maroc</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Right Editorial Lookbook Visual */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, clipPath: 'inset(5% 0% 5% 0% round 20px)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
              transition={{ duration: 0.75, delay: 0.08, ease: EASE_OUT }}
              className="relative aspect-[4/3] sm:aspect-[16/12] lg:aspect-[5/4] overflow-hidden rounded-[20px] bg-[#E8E6DF] ring-1 ring-inset ring-black/[0.06] shadow-[0_30px_60px_-28px_rgba(14,14,13,0.22)]"
            >
              <motion.img
                src="/images/hero-editorial.webp"
                alt="PINOTIC Streetwear Oversize Lookbook"
                style={{ scale: imageScale, y: imageY }}
                className="h-full w-full object-cover object-center will-change-transform"
              />

              {/* Apple-grade Frosted Glass Floating Tag */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4, ease: EASE_OUT }}
                className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-76 rounded-2xl bg-[#FAF9F6]/88 backdrop-blur-xl p-4 ring-1 ring-inset ring-white/70 shadow-[0_16px_32px_-12px_rgba(0,0,0,0.18)]"
              >
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#5C5B57]">
                  <span>Drop 04 • Casablanca</span>
                  <span className="font-semibold text-[#0E0E0D] tabular-nums">
                    480 GSM
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-[#0E0E0D] tabular-nums">
                  Capuche Oversize Charcoal — 300 DH
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
