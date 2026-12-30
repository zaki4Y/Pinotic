import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, Film, ArrowUpRight } from 'lucide-react';
import { Product, PRODUCTS } from '../data/products';
import { prefersReducedMotion } from '../lib/motion';

interface CampaignFilmProps {
  onQuickView: (product: Product) => void;
  onSelectPacks: () => void;
  onExplore: () => void;
}

interface Scene {
  id: string;
  code: string;
  kicker: string;
  headline: string;
  accent: string;
  sub: string;
  image: string;
  product: Product;
  durationMs: number;
}

const SCENES: Scene[] = [
  {
    id: 'maison',
    code: '01',
    kicker: 'PINOTIC • MAISON CASABLANCA',
    headline: 'Coupé Large.',
    accent: 'Conçu au Maroc.',
    sub: 'Drop 04 — Silhouettes architecturales taillées pour le quotidien.',
    image: '/images/hero-editorial.webp',
    product: PRODUCTS[0],
    durationMs: 3600,
  },
  {
    id: 'gsm',
    code: '02',
    kicker: 'MATIÈRE SIGNATURE • 480 GSM',
    headline: 'Molleton Lourd.',
    accent: 'Tenue Parfaite.',
    sub: 'Coton peigné haute densité, épaules tombantes et capuche doublée.',
    image: '/images/hoodie-gris.webp',
    product: PRODUCTS[1],
    durationMs: 3600,
  },
  {
    id: 'pack',
    code: '03',
    kicker: 'OFFRE HIVER • ÉDITION LIMITÉE',
    headline: '2 Capuches.',
    accent: '450 DH.',
    sub: 'Livraison gratuite incluse partout au Maroc en 24–48h.',
    image: '/images/hoodie-vert.webp',
    product: PRODUCTS[7],
    durationMs: 3600,
  },
  {
    id: 'cod',
    code: '04',
    kicker: 'CONFIANCE & TRANSPARENCE',
    headline: 'Tu Reçois.',
    accent: 'Tu Paies Après.',
    sub: 'Paiement en espèces à la livraison — zéro risque, zéro carte.',
    image: '/images/veste-polaire.webp',
    product: PRODUCTS[3],
    durationMs: 3600,
  },
];

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function CampaignFilm({
  onQuickView,
  onSelectPacks,
  onExplore,
}: CampaignFilmProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());

  const scene = SCENES[sceneIdx];

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      setSceneIdx((prev) => (prev + 1) % SCENES.length);
    }, scene.durationMs);
    return () => clearTimeout(timer);
  }, [playing, sceneIdx, scene.durationMs]);

  return (
    <section
      id="top"
      className="border-b border-[#E5E3DC] bg-[#0E0E0D] text-[#FAF9F6] py-8 sm:py-12 lg:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Hero Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B8A88A]">
              <Film className="w-3.5 h-3.5" />
              <span>PINOTIC • Maison Casablanca • Automne / Hiver</span>
            </div>
            <h1 className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-[-0.04em]">
              Drop 04{' '}
              <span className="font-serif-editorial italic font-normal text-white/65">
                en Mouvement.
              </span>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-white hover:border-white/50 transition-colors cursor-pointer"
            >
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Lire
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onSelectPacks}
              className="rounded-full border border-white/25 text-white px-4 py-2 text-xs font-semibold hover:border-white transition-colors cursor-pointer tabular-nums"
            >
              Pack 450 DH
            </button>
            <button
              type="button"
              onClick={onExplore}
              className="rounded-full bg-[#FAF9F6] text-[#0E0E0D] px-5 py-2 text-xs font-semibold hover:bg-white/90 transition-colors cursor-pointer"
            >
              Explorer la collection
            </button>
          </div>
        </div>

        {/* 16:9 Motion Stage */}
        <div className="relative aspect-[16/10] sm:aspect-[16/8] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#161614] shadow-2xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT }}
              className="absolute inset-0 grid grid-cols-1 md:grid-cols-12"
            >
              {/* Left Kinetic Typography */}
              <div className="md:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-between z-10 bg-gradient-to-r from-[#0E0E0D] via-[#0E0E0D]/90 to-transparent">
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B8A88A]"
                >
                  {scene.code} — {scene.kicker}
                </motion.div>

                <div className="space-y-3 my-auto py-4">
                  <motion.h3
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.06, ease: EASE_OUT }}
                    className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.04em] leading-[0.98]"
                  >
                    {scene.headline}{' '}
                    <span className="font-serif-editorial italic font-normal text-[#B8A88A] block sm:inline">
                      {scene.accent}
                    </span>
                  </motion.h3>
                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.14, ease: EASE_OUT }}
                    className="max-w-md text-xs sm:text-sm text-white/75 leading-relaxed"
                  >
                    {scene.sub}
                  </motion.p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onQuickView(scene.product)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 backdrop-blur-md px-4 py-2 text-xs font-semibold text-white hover:bg-white hover:text-[#0E0E0D] transition-colors cursor-pointer"
                  >
                    <span>Découvrir : {scene.product.name}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Right Ken-Burns Garment Cut */}
              <div className="hidden md:block md:col-span-5 relative overflow-hidden">
                <motion.img
                  src={scene.image}
                  alt={scene.product.name}
                  decoding="async"
                  initial={{ scale: 1.08, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 3.4, ease: EASE_OUT }}
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0E0E0D] via-transparent to-transparent" />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Scene Timeline Indicators */}
          <div className="absolute bottom-3 left-6 right-6 z-20 grid grid-cols-4 gap-2">
            {SCENES.map((s, idx) => {
              const isCurrent = idx === sceneIdx;
              const isPast = idx < sceneIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSceneIdx(idx)}
                  aria-label={`Scène ${s.code}`}
                  className="group py-2 cursor-pointer text-left"
                >
                  <div className="h-[2px] w-full rounded-full bg-white/20 overflow-hidden">
                    {isCurrent && playing ? (
                      <motion.div
                        key={`${s.id}-bar`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: s.durationMs / 1000,
                          ease: 'linear',
                        }}
                        style={{ transformOrigin: '0% 50%' }}
                        className="h-full w-full bg-[#B8A88A]"
                      />
                    ) : (
                      <div
                        className={`h-full transition-all ${
                          isPast || isCurrent ? 'w-full bg-[#B8A88A]' : 'w-0'
                        }`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
