import { motion } from 'motion/react';
import { ShieldCheck, Truck, Layers, MapPin } from 'lucide-react';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../config';
import { Category } from '../data/products';
import { LEGAL_DOCS } from '../legal';

const FOOTER_COLLECTIONS: { label: string; category: Category }[] = [
  { label: 'Capuches Oversize', category: 'Capuches' },
  { label: 'Sweat-shirts Boxy', category: 'Sweat-shirts' },
  { label: 'Vestes & Polaires', category: 'Vestes' },
  { label: 'Joggings Baggy', category: 'Joggings' },
  { label: 'Packs Hiver (450 DH)', category: 'Packs' },
];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Tu reçois d’abord. Tu paies après.',
    desc: 'Commande sans carte bancaire. Règle en espèces directement au livreur à la réception de ton colis.',
  },
  {
    icon: Truck,
    title: 'Livraison 24–48h au Maroc',
    desc: 'Expédition rapide vers Casablanca, Rabat, Marrakech, Tanger, Agadir, Fès et toutes les villes du Royaume.',
  },
  {
    icon: Layers,
    title: 'Molleton Lourd 480 GSM',
    desc: 'Coton peigné haute densité, épaules tombantes et coupe boxy conçue pour garder sa structure.',
  },
  {
    icon: MapPin,
    title: 'Atelier & Boutique Casablanca',
    desc: 'Pensé, patronné et sérigraphié au Maroc avec une attention obsessionnelle aux proportions.',
  },
];

interface TrustAndFooterProps {
  onSelectCategory?: (category: Category) => void;
}

export function TrustAndFooter({ onSelectCategory }: TrustAndFooterProps) {
  return (
    <>
      {/* Trust Pillars */}
      <section className="border-t border-[#E5E3DC] bg-[#F2F1EC]/70 py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.45,
                    delay: idx * 0.06,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                  className="rounded-2xl bg-[#FAF9F6] border border-[#E5E3DC] p-5"
                >
                  <div className="h-9 w-9 rounded-full bg-[#0E0E0D] text-[#FAF9F6] flex items-center justify-center mb-4">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-[#0E0E0D]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#5C5B57] leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Editorial Footer */}
      <footer id="contact" className="bg-[#0E0E0D] text-[#FAF9F6] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/10">
            <div className="md:col-span-5 space-y-3">
              <div className="font-display text-2xl font-extrabold tracking-[-0.04em]">
                PINOTIC
              </div>
              <p className="text-xs text-white/65 max-w-sm leading-relaxed">
                Streetwear oversize conçu au Maroc. Des silhouettes coupées large,
                un grammage lourd et un service paiement à la livraison simple et
                transparent.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs">
              <h4 className="font-semibold uppercase tracking-widest text-white/50 text-[10px]">
                Collections
              </h4>
              <ul className="space-y-2 text-white/80">
                {FOOTER_COLLECTIONS.map((item) => (
                  <li key={item.label}>
                    <a
                      href="#collection"
                      onClick={(e) => {
                        if (!onSelectCategory) return;
                        e.preventDefault();
                        onSelectCategory(item.category);
                      }}
                      className="underline-offset-4 hover:text-white hover:underline transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-xs">
              <h4 className="font-semibold uppercase tracking-widest text-white/50 text-[10px]">
                Service Client &amp; Boutique
              </h4>
              <p className="text-white/80">
                Casablanca, Maroc • Expédition Nationale 24–48h
              </p>
              <p className="text-white/60">
                Échanges faciles sous 7 jours • Paiement à la livraison (COD)
              </p>
              <p>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-white underline underline-offset-4 hover:text-white/80 transition-colors"
                >
                  WhatsApp Commandes : {WHATSAPP_DISPLAY}
                </a>
              </p>
            </div>
          </div>

          <div className="pt-6 flex flex-col gap-4 text-[11px] text-white/50">
            <nav
              aria-label="Informations légales"
              className="flex flex-wrap items-center justify-center sm:justify-start gap-x-5 gap-y-2"
            >
              {LEGAL_DOCS.map((doc) => (
                <a
                  key={doc.slug}
                  href={`/${doc.slug}`}
                  className="underline-offset-4 hover:text-white hover:underline transition-colors"
                >
                  {doc.navLabel}
                </a>
              ))}
            </nav>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <span>
                © {new Date().getFullYear()} PINOTIC. Tous droits réservés.
              </span>
              <span>Coupé Large • Conçu au Maroc</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
