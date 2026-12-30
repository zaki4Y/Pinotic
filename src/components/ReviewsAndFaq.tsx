import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Star, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../config';

const REVIEWS = [
  {
    name: 'Amine E.',
    city: 'Casablanca',
    item: 'Capuche Oversize Noir (L)',
    quote:
      'Qualité incroyable du molleton 480 GSM. La coupe boxy tombe exactement comme sur les photos, livraison reçue en 24h.',
  },
  {
    name: 'Saad B.',
    city: 'Rabat',
    item: 'Pack Duo 2 Capuches (M)',
    quote:
      'Le pack à 450 DH est imbattable. J’ai payé en espèces au livreur après avoir vérifié mon colis, service ultra pro.',
  },
  {
    name: 'Youssef M.',
    city: 'Marrakech',
    item: 'Veste Polaire Sherpa (XL)',
    quote:
      'Chaude, épaisse et finitions très propres. C’est ma troisième commande chez PINOTIC et la coupe reste toujours parfaite.',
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
    a: 'Oui, vous disposez de 7 jours après réception pour demander un échange de taille ou de couleur via notre service client WhatsApp (06 21 96 31 72).',
  },
];

export function ReviewsAndFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <section className="border-t border-[#E5E3DC] bg-[#FAF9F6] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Verified Reviews */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5C5B57]">
                Avis Vérifiés • Maroc
              </span>
              <h2 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-[#0E0E0D]">
                Ils portent{' '}
                <span className="font-serif-editorial italic font-normal text-[#5C5B57]">
                  PINOTIC.
                </span>
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E0E0D]">
              <div className="flex text-[#B8A88A]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span className="tabular-nums">4.9 / 5 • +400 commandes</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {REVIEWS.map((rev) => (
              <div
                key={rev.name}
                className="rounded-2xl border border-[#E5E3DC] bg-white p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex text-[#B8A88A]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#5C5B57]">
                      <CheckCircle2 className="w-3 h-3 text-[#0E0E0D]" />
                      Achat vérifié
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#0E0E0D] leading-relaxed">
                    « {rev.quote} »
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5E3DC] flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#0E0E0D]">
                    {rev.name} • {rev.city}
                  </span>
                  <span className="text-[#6E6D66]">{rev.item}</span>
                </div>
              </div>
            ))}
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
