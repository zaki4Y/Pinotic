import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Truck,
} from 'lucide-react';
import { MOROCCAN_CITIES, Product, Size } from '../data/products';
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
} from '../config';
import { useDialogFocus } from '../hooks/useDialogFocus';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export interface CartItem {
  key: string;
  product: Product;
  size: Size;
  color: string;
  quantity: number;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
}

const EASE_DRAWER = [0.32, 0.72, 0, 1] as const;

export function CartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Casablanca');
  const [address, setAddress] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');

  const resetAndClose = () => {
    const wasSuccess = step === 'success';
    if (wasSuccess) onClearCart();
    onClose();
    setTimeout(() => {
      setStep('cart');
      if (wasSuccess) {
        setFullName('');
        setPhone('');
        setAddress('');
        setWhatsappUrl('');
      }
    }, 300);
  };

  // Escape / focus trap use the same reset path as the close button.
  const drawerRef = useDialogFocus<HTMLElement>(open, resetAndClose);
  useBodyScrollLock(open);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
  const shippingFee = items.length === 0 ? 0 : freeShipping ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `PNT-${Math.floor(10000 + Math.random() * 90000)}`;
    const origin = window.location.origin;
    const lines = items
      .map(
        (i) =>
          `- ${i.quantity}x ${i.product.name} (${i.color}, Taille ${i.size}) : ${
            i.product.price * i.quantity
          } DH\n  Photo : ${origin}${i.product.image}`
      )
      .join('\n');

    const message = [
      `Nouvelle commande PINOTIC (${ref})`,
      ``,
      `Client : ${fullName}`,
      `Téléphone : ${phone}`,
      `Ville : ${city}`,
      `Adresse : ${address}`,
      ``,
      `Articles :`,
      lines,
      ``,
      `Livraison : ${freeShipping ? 'Gratuite' : `${shippingFee} DH`}`,
      `Total à payer à la livraison : ${total} DH`,
    ].join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message
    )}`;
    setWhatsappUrl(url);
    setOrderRef(ref);
    setStep('success');
    // Keep the cart until the visitor actually leaves the confirmation screen
    // (or re-opens WhatsApp), so a blocked popup never loses the order.
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={resetAndClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
          />

          {/* Drawer Panel */}
          <motion.aside
            ref={drawerRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Panier"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: EASE_DRAWER }}
            className="relative z-10 w-full max-w-md bg-[#FAF9F6] h-full flex flex-col border-l border-[#E5E3DC] shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#E5E3DC] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="h-8 w-8 rounded-full hover:bg-[#F2F1EC] flex items-center justify-center cursor-pointer"
                    aria-label="Retour au panier"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <h2 className="font-display text-lg font-bold tracking-tight text-[#0E0E0D]">
                  {step === 'cart' && 'Votre Panier'}
                  {step === 'checkout' && 'Paiement à la livraison'}
                  {step === 'success' && 'Commande Confirmée'}
                </h2>
              </div>

              <button
                type="button"
                onClick={resetAndClose}
                aria-label="Fermer le panier"
                className="h-8 w-8 rounded-full hover:bg-[#F2F2EF] flex items-center justify-center text-[#141414] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {step === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center py-10 space-y-4"
                >
                  <div className="h-14 w-14 rounded-full bg-[#141414] text-white flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[11px] uppercase tracking-[0.16em] text-[#5E5E5A]">
                      Référence {orderRef}
                    </span>
                    <h3 className="font-display text-2xl font-bold text-[#141414]">
                      Merci {fullName || 'Client'} !
                    </h3>
                    <p className="text-sm text-[#5E5E5A] max-w-xs mx-auto leading-relaxed">
                      Votre commande PINOTIC est enregistrée. Notre équipe vous contactera
                      sous peu avant l’expédition vers{' '}
                      <strong className="text-[#141414]">{city}</strong> (24–48h).
                    </p>
                  </div>
                  <div className="w-full rounded-2xl bg-[#F2F2EF] p-4 text-xs text-[#5E5E5A] border border-[#E4E4DF]">
                    <strong className="text-[#141414] block mb-0.5">
                      Tu reçois d’abord. Tu paies après.
                    </strong>
                    Paiement en espèces directement au livreur à la réception.
                  </div>
                  <div className="flex flex-col w-full gap-2 pt-1">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onClearCart()}
                        className="w-full rounded-full bg-[#141414] px-6 py-3 text-xs font-semibold text-white hover:bg-[#2A2A28] transition-colors text-center"
                      >
                        Envoyer sur WhatsApp ({WHATSAPP_DISPLAY})
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="w-full rounded-full border border-[#E4E4DF] bg-white px-6 py-3 text-xs font-semibold text-[#141414] hover:border-[#141414] transition-colors cursor-pointer"
                    >
                      Continuer mes achats
                    </button>
                  </div>
                </motion.div>
              ) : step === 'checkout' ? (
                <form
                  id="cod-checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-[#F2F2EF] p-3.5 border border-[#E4E4DF] flex items-center gap-3 text-xs text-[#5E5E5A]">
                    <ShieldCheck className="w-4 h-4 text-[#141414] shrink-0" />
                    <span>
                      Aucune carte bancaire requise. Vous payez{' '}
                      <strong className="text-[#141414]">{total} DH</strong> au livreur.
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-semibold text-[#141414] mb-1.5"
                    >
                      Nom complet *
                    </label>
                    <input
                      id="checkout-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex: Yassine Bennani"
                      className="w-full h-11 rounded-xl border border-[#E4E4DF] bg-white px-3.5 text-sm focus:outline-none focus:border-[#141414]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-semibold text-[#141414] mb-1.5"
                    >
                      Téléphone (Maroc) *
                    </label>
                    <input
                      id="checkout-phone"
                      name="phone"
                      type="tel"
                      required
                      inputMode="tel"
                      autoComplete="tel"
                      pattern="[0-9+ ]{9,15}"
                      title="Numéro marocain : 06 XX XX XX XX ou +212 6 XX XX XX XX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="06 XX XX XX XX"
                      className="w-full h-11 rounded-xl border border-[#E4E4DF] bg-white px-3.5 text-sm focus:outline-none focus:border-[#141414]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-city"
                      className="block text-xs font-semibold text-[#141414] mb-1.5"
                    >
                      Ville *
                    </label>
                    <select
                      id="checkout-city"
                      name="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full h-11 rounded-xl border border-[#E4E4DF] bg-white px-3.5 text-sm focus:outline-none focus:border-[#141414]"
                    >
                      {MOROCCAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="block text-xs font-semibold text-[#141414] mb-1.5"
                    >
                      Adresse de livraison *
                    </label>
                    <textarea
                      id="checkout-address"
                      name="address"
                      required
                      autoComplete="street-address"
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Quartier, rue, numéro d’immeuble..."
                      className="w-full rounded-xl border border-[#E4E4DF] bg-white p-3.5 text-sm focus:outline-none focus:border-[#141414]"
                    />
                  </div>
                </form>
              ) : items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <p className="font-display text-lg font-bold text-[#141414]">
                    Votre panier est vide
                  </p>
                  <p className="mt-1 text-xs text-[#5E5E5A]">
                    Découvrez nos coupes oversize et nos packs d’hiver.
                  </p>
                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="mt-5 rounded-full bg-[#141414] px-5 py-2.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Voir la collection
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Free shipping progress */}
                  <div className="rounded-2xl bg-[#F2F2EF] p-3.5 border border-[#E4E4DF]">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-[#141414]">
                        <Truck className="w-3.5 h-3.5" />
                        {freeShipping
                          ? 'Livraison gratuite débloquée !'
                          : `Plus que ${FREE_SHIPPING_THRESHOLD - subtotal} DH pour la livraison gratuite`}
                      </span>
                      <span className="text-[11px] text-[#5E5E5A]">
                        {Math.min(
                          100,
                          Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100)
                        )}
                        %
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-[#E4E4DF] overflow-hidden">
                      <motion.div
                        className="h-full bg-[#141414]"
                        initial={false}
                        animate={{
                          width: `${Math.min(
                            100,
                            (subtotal / FREE_SHIPPING_THRESHOLD) * 100
                          )}%`,
                        }}
                        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                      />
                    </div>
                  </div>

                  {/* Cart Items with popLayout */}
                  <AnimatePresence mode="popLayout">
                    {items.map((item) => (
                      <motion.div
                        key={item.key}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94 }}
                        transition={{ duration: 0.25 }}
                        className="flex gap-3.5 rounded-2xl border border-[#E4E4DF] bg-white p-3"
                      >
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          decoding="async"
                          className="h-20 w-16 rounded-xl object-cover bg-[#F2F2EF] shrink-0"
                        />
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="text-xs font-semibold text-[#141414] truncate">
                                {item.product.name}
                              </h4>
                              <p className="text-[11px] text-[#5E5E5A] mt-0.5">
                                {item.color} • Taille {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              className="text-[#6E6D66] hover:text-[#141414] transition-colors cursor-pointer"
                              aria-label={`Supprimer ${item.product.name} du panier`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            <div className="inline-flex items-center rounded-full border border-[#E4E4DF] bg-[#FAFAF8]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                aria-label={`Diminuer la quantité de ${item.product.name}`}
                                className="h-6 w-6 flex items-center justify-center text-[#141414] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span
                                className="px-2 text-xs font-semibold"
                                aria-live="polite"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                aria-label={`Augmenter la quantité de ${item.product.name}`}
                                className="h-6 w-6 flex items-center justify-center text-[#141414] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <span className="text-xs font-bold text-[#141414]">
                              {item.product.price * item.quantity} DH
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && step !== 'success' && (
              <div className="p-6 border-t border-[#E4E4DF] bg-white space-y-4">
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-[#5E5E5A]">
                    <span>Sous-total</span>
                    <span>{subtotal} DH</span>
                  </div>
                  <div className="flex justify-between text-[#5E5E5A]">
                    <span>Livraison (24–48h)</span>
                    <span>{freeShipping ? 'Gratuite' : `${shippingFee} DH`}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-[#141414] pt-1.5 border-t border-[#E4E4DF]">
                    <span>Total à payer à la livraison</span>
                    <span>{total} DH</span>
                  </div>
                </div>

                {step === 'cart' ? (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="w-full h-12 rounded-full bg-[#0E0E0D] text-[#FAF9F6] text-sm font-semibold hover:bg-[#262624] transition-colors cursor-pointer"
                  >
                    Commander (Paiement à la livraison)
                  </motion.button>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    form="cod-checkout-form"
                    className="w-full h-12 rounded-full bg-[#0E0E0D] text-[#FAF9F6] text-sm font-semibold hover:bg-[#262624] transition-colors cursor-pointer"
                  >
                    Confirmer la commande — {total} DH
                  </motion.button>
                )}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
