import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Minus, Banknote, Truck, RefreshCw } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from '../config';

// Honest service commitments shown in place of unverified customer reviews.
// Replace with real customer testimonials (with their consent) when available.
const PROMISES = [
  {
    icon: Banknote,
    title: 'Paiement à la réception',
    desc: 'Vous réglez en espèces directement au livreur, après réception et vérification de votre colis. Aucune carte bancaire n’est demandée.',
  },
  {
    icon: Truck,
    title: 'Livraison 24–48h partout au Maroc',
    desc: `Commande préparée sous 24h depuis Casablanca. Livraison offerte dès ${FREE_SHIPPING_THRESHOLD} DH d’achat, sinon ${SHIPPING_FEE} DH.`,
  },
  {
    icon: RefreshCw,
    title: 'Échange sous 7 jours',
    desc: 'Une taille ou un coloris qui ne convient pas ? Contactez-nous sur WhatsApp dans les 7 jours après réception pour organiser un échange.',
  },
];

const FAQS = [
  {
    q: 'Comment fonctionne le paiement à la livraison ?',
    a: 'Vous passez commande en ligne ou via WhatsApp sans aucune carte bancaire. Vous réglez le montant total en espèces directement au livreur à la réception de votre colis.',
  },
  {
    q: 'Quel est le délai de livraison partout au Maroc ?',
    a: 'Nous expédions sous 24h depuis Casablanca. La livraison prend entre 24h et 48h ouvrables vers toutes les villes du Maroc (Rabat, Marrakech, Tanger, Agadir, Fès, etc.).',
  },
  {
    q: 'Comment choisir ma taille Oversize ?',
    a: 'Nos pièces sont déjà patronnées « Coupé Large » (boxy fit). Prenez votre taille habituelle pour un rendu oversize maîtrisé, ou une taille au-dessus pour un effet très ample.',
  },
  {
    q: 'Puis-je échanger si la taille ne me convient pas ?',
    a: `Oui, vous disposez de 7 jours après réception pour demander un échange de taille ou de couleur via notre service client WhatsApp (${WHATSAPP_DISPLAY}).`,
  },
];

export function ReviewsAndFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="border-t border-[#E5E3DC] bg-[#FAF9F6] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Service commitments */}
        <div>
          <div className="mb-8">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
              Service client • Maroc
            </span>
            <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0E0E0D]">
              Nos engagements{' '}
              <span className="font-serif-editorial italic font-normal text-[#5C5B57]">
                avant, pendant et après.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PROMISES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#E5E3DC] bg-white p-5 flex flex-col gap-3"
                >
                  <span className="h-9 w-9 rounded-full bg-[#0E0E0D] text-[#FAF9F6] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold text-[#0E0E0D]">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5C5B57] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-8 border-t border-[#E5E3DC]">
          <div className="lg:col-span-4 space-y-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
              Questions Fréquentes
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0E0E0D]">
              Tout savoir avant{' '}
              <span className="font-serif-editorial italic font-normal text-[#5C5B57]">
                de commander.
              </span>
            </h2>
            <p className="text-xs text-[#5C5B57] leading-relaxed pt-1">
              Une question spécifique ? Contactez-nous sur WhatsApp au{' '}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0E0E0D] underline underline-offset-4"
              >
                {WHATSAPP_DISPLAY}
              </a>
              .
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#E5E3DC] rounded-2xl border border-[#E5E3DC] bg-white px-5 sm:px-6">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-xs sm:text-sm font-semibold text-[#0E0E0D]">
                      {faq.q}
                    </span>
                    <span className="h-6 w-6 rounded-full bg-[#F2F1EC] flex items-center justify-center text-[#0E0E0D] shrink-0">
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`faq-panel-${idx}`}
                        role="region"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{
                          duration: 0.26,
                          ease: [0.23, 1, 0.32, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <p className="pt-2.5 text-xs sm:text-sm text-[#5C5B57] leading-relaxed">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
