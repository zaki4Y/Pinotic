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

  const imageScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '6%']);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative overflow-hidden border-b border-[#E4E4DF] bg-[#FAFAF8]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Copy — Lead + Support */}
          <div className="lg:col-span-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="inline-flex items-center gap-2 rounded-full border border-[#E4E4DF] bg-[#F2F2EF] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#5E5E5A]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#141414]" />
              Collection Automne / Hiver • Maroc
            </motion.div>

            {/* Lead */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.06, ease: EASE_OUT }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.035em] leading-[1.02] text-[#141414]"
            >
              Coupé Large.{' '}
              <span className="font-serif-editorial italic font-normal text-[#5E5E5A] block sm:inline">
                Conçu au Maroc.
              </span>
            </motion.h1>

            {/* Support */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
              className="max-w-lg text-sm sm:text-base text-[#5E5E5A] leading-relaxed"
            >
              Streetwear oversize taillé dans un molleton lourd 480 GSM. Une silhouette boxy
              architecturale, pensée à Casablanca pour le quotidien — sans compromis sur la coupe.
            </motion.p>

            {/* CTAs — clickable immediately */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onExplore}
                className="inline-flex items-center gap-2 rounded-full bg-[#141414] px-6 py-3.5 text-xs sm:text-sm font-semibold text-[#FAFAF8] hover:bg-[#2A2A28] transition-colors cursor-pointer"
              >
                Explorer la collection
                <ArrowDownRight className="w-4 h-4" />
              </motion.button>

              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={onSelectPacks}
                className="inline-flex items-center gap-2 rounded-full border border-[#141414]/20 bg-white px-6 py-3.5 text-xs sm:text-sm font-semibold text-[#141414] hover:border-[#141414] transition-colors cursor-pointer"
              >
                Pack 2 Capuches — 450 DH
              </motion.button>
            </motion.div>

            {/* Trust Micro-Badges */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.28 }}
              className="pt-4 border-t border-[#E4E4DF] flex flex-wrap items-center gap-6 text-xs text-[#5E5E5A]"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#141414]" />
                <span>Tu reçois d’abord. Tu paies après.</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#141414]" />
                <span>Expédition 24–48h partout au Maroc</span>
              </div>
            </motion.div>
          </div>

          {/* Right Editorial Lookbook Visual */}
          <div className="lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, clipPath: 'inset(6% 0% 6% 0% round 18px)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 18px)' }}
              transition={{ duration: 0.75, delay: 0.1, ease: EASE_OUT }}
              className="relative aspect-[4/3] sm:aspect-[16/12] lg:aspect-[5/4] overflow-hidden rounded-[18px] bg-[#E8E8E4] border border-[#E4E4DF]"
            >
              <motion.img
                src="/images/hero-editorial.jpg"
                alt="PINOTIC Streetwear Oversize Lookbook"
                style={{ scale: imageScale, y: imageY }}
                className="h-full w-full object-cover object-center will-change-transform"
              />

              {/* Subtle Editorial Floating Tag */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.45, ease: EASE_OUT }}
                className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-72 rounded-xl bg-[#FAFAF8]/92 backdrop-blur-md p-3.5 border border-white/60 shadow-lg"
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-[#5E5E5A]">
                  <span>Drop 04 • Casablanca</span>
                  <span className="font-semibold text-[#141414]">480 GSM</span>
                </div>
                <p className="mt-1 text-xs font-semibold text-[#141414]">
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
