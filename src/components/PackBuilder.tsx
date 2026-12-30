import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles, ShoppingBag } from 'lucide-react';
import { PRODUCTS, Product, Size } from '../data/products';

interface PackBuilderProps {
  onAddPack: (product: Product, size: Size, color: string) => void;
}

const PACK_ELIGIBLE = PRODUCTS.filter(
  (p) => p.category === 'Capuches' || p.category === 'Sweat-shirts'
);

const SIZES: Size[] = ['S', 'M', 'L', 'XL'];

export function PackBuilder({ onAddPack }: PackBuilderProps) {
  const [p1Index, setP1Index] = useState(0);
  const [p1Color, setP1Color] = useState(PACK_ELIGIBLE[0].swatches[0].name);
  const [p1Size, setP1Size] = useState<Size>('L');

  const [p2Index, setP2Index] = useState(1);
  const [p2Color, setP2Color] = useState(PACK_ELIGIBLE[1].swatches[0].name);
  const [p2Size, setP2Size] = useState<Size>('L');

  const [added, setAdded] = useState(false);

  const piece1 = PACK_ELIGIBLE[p1Index];
  const piece2 = PACK_ELIGIBLE[p2Index];

  const handleSelectP1 = (idx: number) => {
    setP1Index(idx);
    setP1Color(PACK_ELIGIBLE[idx].swatches[0].name);
  };

  const handleSelectP2 = (idx: number) => {
    setP2Index(idx);
    setP2Color(PACK_ELIGIBLE[idx].swatches[0].name);
  };

  const handleAddCustomPack = () => {
    const customPack: Product = {
      id: `pack-${piece1.id}-${p1Size}-${piece2.id}-${p2Size}`,
      name: `Pack Duo (${piece1.name} + ${piece2.name})`,
      subtitle: 'Offre Spéciale 2 Pièces • Livraison Gratuite',
      category: 'Packs',
      price: 450,
      compareAtPrice: 600,
      image: piece1.image,
      badge: '-25% Pack',
      fit: 'Oversize Boxy',
      gsm: '480 GSM',
      swatches: [{ name: `${p1Color} + ${p2Color}`, hex: '#0E0E0D' }],
      sizes: ['S', 'M', 'L', 'XL'],
      description: `Pièce 1: ${piece1.name} (${p1Color}, ${p1Size}) | Pièce 2: ${piece2.name} (${p2Color}, ${p2Size})`,
      page: 3,
    };

    onAddPack(
      customPack,
      p1Size,
      `${p1Color} (${p1Size}) + ${p2Color} (${p2Size})`
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  const renderSlot = (
    slotTitle: string,
    selectedIdx: number,
    onSelectModel: (i: number) => void,
    selectedColor: string,
    onSelectColor: (c: string) => void,
    selectedSize: Size,
    onSelectSize: (s: Size) => void
  ) => {
    const item = PACK_ELIGIBLE[selectedIdx];
    const activeSwatch = item.swatches.find((s) => s.name === selectedColor);
    const activeFilter = activeSwatch?.filter ?? 'none';

    return (
      <div className="rounded-2xl border border-[#E5E3DC] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B8A88A]">
            {slotTitle}
          </span>
          <span className="text-xs font-medium text-[#5C5B57] tabular-nums">
            {item.gsm}
          </span>
        </div>

        <div className="flex gap-4 items-center">
          <div className="relative h-24 w-20 rounded-xl overflow-hidden bg-[#F2F1EC] shrink-0">
            <img
              src={item.image}
              alt={item.name}
              loading="lazy"
              decoding="async"
              style={{ filter: activeFilter }}
              className="h-full w-full object-cover transition-[filter] duration-300"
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
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <select
              value={selectedIdx}
              onChange={(e) => onSelectModel(Number(e.target.value))}
              aria-label={`${slotTitle} modèle`}
              className="w-full h-9 rounded-xl border border-[#E5E3DC] bg-[#FAF9F6] px-3 text-xs font-semibold text-[#0E0E0D] focus:outline-none focus:border-[#0E0E0D] cursor-pointer"
            >
              {PACK_ELIGIBLE.map((p, idx) => (
                <option key={p.id} value={idx}>
                  {p.name}
                </option>
              ))}
            </select>

            {/* Swatches */}
            <div className="flex items-center gap-2 flex-wrap">
              {item.swatches.map((sw) => {
                const active = selectedColor === sw.name;
                return (
                  <button
                    key={sw.name}
                    type="button"
                    onClick={() => onSelectColor(sw.name)}
                    title={sw.name}
                    aria-label={`Couleur ${sw.name}`}
                    aria-pressed={active}
                    className={`h-5 w-5 rounded-full border cursor-pointer transition-transform ${
                      active
                        ? 'scale-110 ring-1 ring-[#0E0E0D] ring-offset-2'
                        : 'border-black/15'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                );
              })}
              <span className="text-[11px] text-[#5C5B57]">{selectedColor}</span>
            </div>
          </div>
        </div>

        {/* Size */}
        <div className="grid grid-cols-4 gap-1.5">
          {SIZES.map((s) => {
            const active = selectedSize === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => onSelectSize(s)}
                aria-pressed={active}
                className={`h-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0E0E0D] text-[#FAF9F6]'
                    : 'bg-[#F2F1EC] text-[#0E0E0D] hover:bg-[#E5E3DC]'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <section
      id="pack-builder"
      className="border-b border-[#E5E3DC] bg-[#F2F1EC]/70 py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
              <Sparkles className="w-3.5 h-3.5 text-[#B8A88A]" />
              <span>Offre Signature • Économisez 150 DH</span>
            </div>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.035em] text-[#0E0E0D]">
              Compose Ton Pack{' '}
              <span className="font-serif-editorial italic font-normal text-[#5C5B57]">
                2 Pièces — 450 DH.
              </span>
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#5C5B57] max-w-md">
            Choisissez librement deux capuches ou sweats oversize, mixez les
            couleurs et les tailles. Livraison gratuite incluse partout au
            Maroc.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-4">
            {renderSlot(
              'Pièce 01',
              p1Index,
              handleSelectP1,
              p1Color,
              setP1Color,
              p1Size,
              setP1Size
            )}
          </div>
          <div className="lg:col-span-4">
            {renderSlot(
              'Pièce 02',
              p2Index,
              handleSelectP2,
              p2Color,
              setP2Color,
              p2Size,
              setP2Size
            )}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4 rounded-2xl bg-[#0E0E0D] text-[#FAF9F6] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B8A88A]">
                Votre Pack Personnalisé
              </span>
              <div className="space-y-1.5 text-xs text-white/80">
                <p>
                  • <strong className="text-white">{piece1.name}</strong> (
                  {p1Color}, {p1Size})
                </p>
                <p>
                  • <strong className="text-white">{piece2.name}</strong> (
                  {p2Color}, {p2Size})
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-white/10">
              <div className="flex items-baseline justify-between tabular-nums">
                <div>
                  <span className="text-2xl font-extrabold">450 DH</span>
                  <span className="ml-2 text-xs text-white/50 line-through">
                    600 DH
                  </span>
                </div>
                <span className="rounded-full bg-[#B8A88A]/20 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#B8A88A]">
                  Livraison Gratuite
                </span>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleAddCustomPack}
                className="w-full h-12 rounded-full bg-[#FAF9F6] text-[#0E0E0D] text-xs sm:text-sm font-semibold hover:bg-white/90 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4" />
                    Pack ajouté au panier !
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Ajouter le Pack — 450 DH
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
