import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, WHATSAPP_DISPLAY } from './config.ts';

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface LegalDoc {
  slug: string;
  navLabel: string;
  title: string;
  description: string;
  updated: string;
  sections: LegalSection[];
}

// ⚠️ À compléter avec les informations réelles de l'entreprise avant mise en
// ligne (obligatoires pour les Mentions légales et la politique de retour).
export const LEGAL_BUSINESS = {
  legalName: '[forme juridique et raison sociale à compléter]',
  address: '[adresse à compléter], Casablanca, Maroc',
  ice: '[à compléter]',
  rc: '[à compléter]',
  email: '[à compléter]',
  publisher: '[nom et prénom à compléter]',
  returnAddress: '[adresse à compléter], Casablanca, Maroc',
};

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: 'mentions-legales',
    navLabel: 'Mentions légales',
    title: 'Mentions légales',
    description:
      'Mentions légales du site PINOTIC : éditeur, hébergeur, propriété intellectuelle et données personnelles.',
    updated: 'Décembre 2026',
    sections: [
      {
        heading: 'Éditeur du site',
        paragraphs: ['Le site PINOTIC est édité et opéré depuis Casablanca, Maroc.'],
        bullets: [
          `Dénomination : PINOTIC — ${LEGAL_BUSINESS.legalName}`,
          `Siège social : ${LEGAL_BUSINESS.address}`,
          `Identifiant Commun de l’Entreprise (ICE) : ${LEGAL_BUSINESS.ice}`,
          `Registre du Commerce (RC) : ${LEGAL_BUSINESS.rc}`,
          `Contact : WhatsApp ${WHATSAPP_DISPLAY} — e-mail : ${LEGAL_BUSINESS.email}`,
        ],
      },
      {
        heading: 'Responsable de la publication',
        paragraphs: [
          `Responsable de la publication : ${LEGAL_BUSINESS.publisher}.`,
        ],
      },
      {
        heading: 'Hébergement',
        paragraphs: [
          'Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis — https://vercel.com.',
        ],
      },
      {
        heading: 'Propriété intellectuelle',
        paragraphs: [
          'L’ensemble des éléments composant ce site (marque PINOTIC, logo, textes, visuels, photographies de produits, mise en page et créations graphiques) est protégé par les droits de propriété intellectuelle applicables.',
          'Toute reproduction, représentation, adaptation ou utilisation, totale ou partielle, sans autorisation écrite préalable de PINOTIC est interdite.',
        ],
      },
      {
        heading: 'Données personnelles et cookies',
        paragraphs: [
          'PINOTIC ne collecte que les informations nécessaires au traitement et à la livraison des commandes. Le détail des données traitées et de vos droits figure dans notre politique de confidentialité.',
          'Le site n’utilise aucun cookie publicitaire ni outil de mesure d’audience tiers à ce jour. Seul un stockage local dans votre navigateur conserve le contenu de votre panier.',
        ],
      },
      {
        heading: 'Liens et responsabilité',
        paragraphs: [
          'Le site peut contenir des liens vers des services tiers (par exemple WhatsApp). PINOTIC n’est pas responsable du contenu ni des politiques de ces services.',
          'PINOTIC s’efforce d’assurer l’exactitude des informations affichées (prix, descriptions, disponibilités) mais ne peut garantir l’absence totale d’erreurs ou d’interruptions temporaires du site.',
        ],
      },
    ],
  },
  {
    slug: 'cgv',
    navLabel: 'Conditions générales de vente',
    title: 'Conditions générales de vente',
    description:
      'Conditions générales de vente PINOTIC : commande, prix, paiement à la livraison, livraison au Maroc et droits applicables.',
    updated: 'Janvier 2027',
    sections: [
      {
        heading: 'Champ d’application',
        paragraphs: [
          'Les présentes conditions générales de vente (CGV) s’appliquent à toutes les commandes passées auprès de PINOTIC via ce site ou via notre service client WhatsApp, à destination des clients situés au Maroc.',
          'En validant une commande, le client déclare avoir pris connaissance des présentes CGV et les accepte sans réserve.',
        ],
      },
      {
        heading: 'Produits',
        paragraphs: [
          'Les produits proposés sont des articles de streetwear (capuches, sweats, t-shirts, vestes, joggings et packs) décrits avec le maximum de précision : coupe, grammage, tailles disponibles (S à XL), coloris et prix en dirhams marocains (MAD).',
          'Les visuels sont fournis à titre indicatif : de légères variations de teinte, de texture ou de rendu peuvent exister selon l’écran ou le lot de fabrication. Les produits sont proposés dans la limite des stocks disponibles.',
        ],
      },
      {
        heading: 'Commande',
        paragraphs: [
          `La commande peut être passée depuis le panier du site : le récapitulatif y est d’abord enregistré avec un numéro de commande de type PN-2701-0001 et le statut « En attente », puis le client peut envoyer ce récapitulatif sur WhatsApp au ${WHATSAPP_DISPLAY} pour accélérer le traitement. Elle peut aussi être passée directement par WhatsApp au ${WHATSAPP_DISPLAY}.`,
          'La commande reste au statut « En attente » tant qu’elle n’a pas été confirmée. La confirmation est effectuée par notre équipe après vérification des articles, de la taille, du coloris et de l’adresse de livraison, par téléphone ou WhatsApp. La commande confirmée est ensuite préparée et expédiée.',
          'Le numéro de commande permet de suivre la réservation auprès de notre service client.',
        ],
      },
      {
        heading: 'Prix et paiement',
        paragraphs: [
          'Les prix sont indiqués en dirhams marocains (MAD), tous frais compris hors frais de livraison.',
          'Le paiement se fait exclusivement à la livraison (cash on delivery) : le client règle le montant en espèces directement au livreur, après réception et vérification de son colis. Aucun paiement en ligne n’est demandé et aucune carte bancaire n’est nécessaire.',
        ],
      },
      {
        heading: 'Livraison',
        paragraphs: [
          'Les commandes confirmées sont préparées et expédiées sous 24 heures ouvrables depuis Casablanca. La livraison est assurée partout au Maroc sous 24 à 48 heures ouvrables selon la ville.',
          `Les frais de livraison sont de ${SHIPPING_FEE} DH et offerts pour toute commande dont le sous-total atteint ${FREE_SHIPPING_THRESHOLD} DH.`,
          'Le client s’engage à fournir un numéro de téléphone joignable et une adresse précise. En cas de colis non récupéré après plusieurs tentatives de contact, PINOTIC se réserve le droit de refuser les commandes suivantes.',
        ],
      },
      {
        heading: 'Réception du colis',
        paragraphs: [
          'Le client est invité à vérifier son colis devant le livreur (article, taille, coloris, état général) avant de régler.',
          'Toute anomalie constatée (article manquant, erreur de taille ou de coloris, défaut visible) doit être signalée à PINOTIC via WhatsApp dans les plus brefs délais.',
        ],
      },
      {
        heading: 'Échanges, retours et remboursements',
        paragraphs: [
          'Les conditions détaillées d’échange, de retour et de remboursement sont précisées dans notre politique de retours et remboursements, accessible depuis le pied de page du site.',
        ],
      },
      {
        heading: 'Droit applicable et litiges',
        paragraphs: [
          'Les présentes CGV sont soumises au droit marocain.',
          'En cas de désaccord, le client est invité à contacter d’abord PINOTIC sur WhatsApp afin de rechercher une solution amiable. À défaut d’accord, les tribunaux compétents de Casablanca seront seuls saisis.',
        ],
      },
    ],
  },
  {
    slug: 'confidentialite',
    navLabel: 'Politique de confidentialité',
    title: 'Politique de confidentialité',
    description:
      'Politique de confidentialité PINOTIC : données collectées pour les commandes COD, stockage local du panier, droits des clients.',
    updated: 'Janvier 2027',
    sections: [
      {
        heading: 'Données que nous traitons',
        paragraphs: [
          'PINOTIC ne demande pas de création de compte et ne traite aucun paiement en ligne. Pour préparer et livrer une commande, nous avons besoin des informations suivantes :',
        ],
        bullets: [
          'Identité : nom et prénom',
          'Contact : numéro de téléphone (WhatsApp)',
          'Livraison : ville et adresse',
          'Commande : articles, tailles, coloris et quantités',
          'Commande : numéro de commande, statut, date de la commande et note interne éventuelle',
        ],
      },
      {
        heading: 'Pourquoi ces données sont utilisées',
        paragraphs: [
          'Ces informations servent uniquement à confirmer la commande, préparer le colis, organiser la livraison avec notre transporteur et assurer le service après-vente (échanges, réclamations).',
          'Lorsque le client valide son panier, le formulaire enregistre la commande côté serveur (numéro, statut « En attente » et récapitulatif) afin de permettre sa confirmation par notre équipe et le suivi de son statut. L’envoi du récapitulatif sur WhatsApp reste optionnel : il permet d’accélérer le traitement, et WhatsApp est un service tiers édité par Meta dont les propres règles de confidentialité s’appliquent.',
        ],
      },
      {
        heading: 'Transmission à des tiers',
        paragraphs: [
          'Les coordonnées de livraison (nom, téléphone, ville, adresse) sont transmises uniquement au livreur ou au transporteur chargé d’acheminer le colis.',
          'Les informations de commande sont hébergées via Google Sheets (Google) dans un tableur privé accessible uniquement à PINOTIC. Le site est hébergé par Vercel (Vercel Inc.), qui traite techniquement la requête d’enregistrement de la commande.',
          'PINOTIC ne vend, ne loue et ne partage aucune donnée personnelle à des fins commerciales ou publicitaires.',
        ],
      },
      {
        heading: 'Conservation',
        paragraphs: [
          'Les commandes enregistrées dans le tableur sont conservées pendant 12 mois après la livraison (ou après la dernière interaction si la commande n’est pas livrée ou est annulée), puis supprimées.',
          'Les données nécessaires au traitement des échanges et au respect de nos obligations légales et comptables peuvent être conservées plus longtemps conformément à la loi.',
        ],
      },
      {
        heading: 'Stockage local du panier',
        paragraphs: [
          'Pour conserver votre panier entre deux visites, le site enregistre son contenu dans le stockage local (localStorage) de votre navigateur, sous la clé « pinotic_cart_v1 ». Ce stockage reste sur votre appareil.',
          'Vous pouvez le supprimer à tout moment en vidant votre panier ou en effaçant les données du site depuis les réglages de votre navigateur.',
        ],
      },
      {
        heading: 'Cookies et mesure d’audience',
        paragraphs: [
          'À ce jour, le site n’utilise aucun cookie publicitaire, aucun pixel de réseau social et aucun outil d’analyse tiers. Si un tel outil est ajouté ultérieurement, la présente politique sera mise à jour et votre consentement sera recueilli lorsque la loi l’exige.',
        ],
      },
      {
        heading: 'Vos droits',
        paragraphs: [
          'Conformément à la loi marocaine n° 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel, vous pouvez demander l’accès à vos données, leur rectification ou leur suppression.',
          `Pour exercer ces droits, contactez-nous sur WhatsApp au ${WHATSAPP_DISPLAY} ou par e-mail à ${LEGAL_BUSINESS.email}. Nous répondons dans les meilleurs délais.`,
        ],
      },
      {
        heading: 'Sécurité',
        paragraphs: [
          'PINOTIC met en œuvre des mesures raisonnables pour protéger les informations confiées contre la perte, l’usage abusif ou l’accès non autorisé. Le site est servi en HTTPS. L’accès au tableur des commandes est restreint et protégé par une vérification d’autorisation côté serveur.',
        ],
      },
    ],
  },
  {
    slug: 'retours',
    navLabel: 'Retours & remboursements',
    title: 'Politique de retours et remboursements',
    description:
      'Politique de retour, échange et remboursement PINOTIC : 7 jours après réception, conditions, procédure WhatsApp.',
    updated: 'Décembre 2026',
    sections: [
      {
        heading: 'Délai pour demander un échange',
        paragraphs: [
          `Vous disposez de 7 jours calendaires après la réception de votre colis pour demander un échange de taille ou de coloris, en contactant notre service client WhatsApp au ${WHATSAPP_DISPLAY}.`,
        ],
      },
      {
        heading: 'Conditions d’éligibilité',
        bullets: [
          'L’article doit être non porté, non lavé, non repassé et sans odeur (tabac, parfum, etc.)',
          'Les étiquettes et emballages d’origine doivent être conservés',
          'L’article ne doit pas avoir été modifié ou personnalisé',
          'Le numéro de commande ou le récapitulatif WhatsApp doit être fourni',
        ],
      },
      {
        heading: 'Procédure',
        bullets: [
          `Contactez-nous sur WhatsApp au ${WHATSAPP_DISPLAY} en précisant votre numéro de commande, l’article concerné et le motif (taille, coloris, défaut).`,
          `Notre équipe vous indique si l’échange est possible et vous communique l’adresse de retour : ${LEGAL_BUSINESS.returnAddress}.`,
          'Une fois l’article reçu et vérifié conforme, nous expédions la nouvelle taille ou le nouveau coloris, sous réserve de disponibilité.',
        ],
      },
      {
        heading: 'Frais de retour',
        bullets: [
          'En cas d’erreur de notre part (mauvais article, mauvaise taille ou coloris) ou de produit défectueux, les frais de retour et de renvoi sont pris en charge par PINOTIC.',
          'En cas de simple changement d’avis (taille ou coloris), les frais de retour restent à la charge du client.',
        ],
      },
      {
        heading: 'Remboursement',
        paragraphs: [
          'Si l’article ne peut pas être échangé (taille ou coloris indisponible) ou s’il présente un défaut confirmé, PINOTIC propose au choix un remboursement du montant de l’article ou un avoir valable sur une prochaine commande.',
          'Le remboursement est effectué selon le mode convenu avec notre équipe (espèces ou virement) dans un délai raisonnable après réception et vérification de l’article retourné.',
        ],
      },
      {
        heading: 'Articles non éligibles',
        paragraphs: [
          'Les articles portés, lavés, endommagés par le client ou retournés au-delà du délai de 7 jours ne peuvent pas être échangés ni remboursés.',
          'Pour toute question sur un cas particulier, contactez-nous sur WhatsApp avant de renvoyer un article.',
        ],
      },
    ],
  },
];

export function getLegalDoc(slug: string | null | undefined): LegalDoc | undefined {
  return LEGAL_DOCS.find((doc) => doc.slug === slug);
}
