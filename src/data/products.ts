export type Category =
  | 'Tous'
  | 'Capuches'
  | 'Sweat-shirts'
  | 'Vestes'
  | 'Joggings'
  | 'T-shirts'
  | 'Packs';

export type Size = 'S' | 'M' | 'L' | 'XL';

export interface Swatch {
  name: string;
  hex: string;
  filter?: string;
  blendHex?: string;
  blendMode?: 'screen' | 'multiply';
}

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<Category, 'Tous'>;
  price: number;
  compareAtPrice?: number;
  image: string;
  badge?: string;
  fit: string;
  gsm: string;
  swatches: Swatch[];
  sizes: Size[];
  description: string;
  page: number;
}

export const CATEGORIES: Category[] = [
  'Tous',
  'Capuches',
  'Sweat-shirts',
  'Vestes',
  'Joggings',
  'T-shirts',
  'Packs',
];

export const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tanger',
  'Agadir',
  'Fès',
  'Meknès',
  'Oujda',
  'Kénitra',
  'Tétouan',
  'Mohammédia',
  'El Jadida',
];

export const PRODUCTS: Product[] = [
  {
    id: 'pinotic-capuche-noir-480',
    name: 'Capuche Oversize Noir',
    subtitle: 'Coupé large • Molleton 480 GSM',
    category: 'Capuches',
    price: 300,
    image: '/images/hoodie-noir.webp',
    badge: 'Best-seller',
    fit: 'Oversize Boxy',
    gsm: '480 GSM',
    swatches: [
      { name: 'Noir Profond', hex: '#141414' },
      { name: 'Charcoal Délavé', hex: '#4A4A48', blendHex: '#3E3E3C', blendMode: 'screen' },
      { name: 'Gris Chiné', hex: '#9A9A95', blendHex: '#7A7A76', blendMode: 'screen' },
      { name: 'Vert Bouteille', hex: '#223B2F', blendHex: '#1B4332', blendMode: 'screen' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Conçue au Maroc avec un molleton épais 100% coton 480 GSM. Épaules tombantes, capuche doublée sans cordon et coupe boxy structurée.',
    page: 1,
  },
  {
    id: 'pinotic-capuche-gris',
    name: 'Capuche Heavyweight Gris Chiné',
    subtitle: 'Coupe boxy • Coton peigné',
    category: 'Capuches',
    price: 300,
    image: '/images/hoodie-gris.webp',
    badge: 'Nouveau',
    fit: 'Oversize Boxy',
    gsm: '480 GSM',
    swatches: [
      { name: 'Gris Chiné', hex: '#9A9A95' },
      { name: 'Charcoal', hex: '#4A4A48', blendHex: '#6E6E6A', blendMode: 'multiply' },
      { name: 'Vert Bouteille', hex: '#223B2F', blendHex: '#436B58', blendMode: 'multiply' },
      { name: 'Noir Profond', hex: '#141414', blendHex: '#383836', blendMode: 'multiply' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Notre essentiel gris chiné revisité avec une coupe courte et large ultra contemporaine. Finitions bord-côte haute densité.',
    page: 1,
  },
  {
    id: 'pinotic-capuche-vert',
    name: 'Capuche Vert Bouteille',
    subtitle: 'Édition Capsule • Coupé large',
    category: 'Capuches',
    price: 300,
    image: '/images/hoodie-vert.webp',
    fit: 'Oversize Boxy',
    gsm: '480 GSM',
    swatches: [
      { name: 'Vert Bouteille', hex: '#223B2F' },
      { name: 'Bleu Marine', hex: '#1D293D', filter: 'hue-rotate(95deg) saturate(1.1)' },
      { name: 'Bordeaux', hex: '#4A1F28', filter: 'hue-rotate(195deg) saturate(0.95) brightness(0.95)' },
      { name: 'Noir Profond', hex: '#141414', filter: 'grayscale(1) brightness(0.45) contrast(1.35)' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Teinte vert bouteille profonde obtenue par lavage enzymatique pour un toucher doux dès le premier porté.',
    page: 1,
  },
  {
    id: 'pinotic-veste-polaire',
    name: 'Veste Polaire Sherpa Charcoal',
    subtitle: 'Zip intégral • Col montant',
    category: 'Vestes',
    price: 380,
    image: '/images/veste-polaire.webp',
    badge: 'Drop Hiver',
    fit: 'Relaxed Oversize',
    gsm: '520 GSM',
    swatches: [
      { name: 'Charcoal Olive', hex: '#3A3D36' },
      { name: 'Noir Profond', hex: '#141414', filter: 'grayscale(1) brightness(0.55) contrast(1.25)' },
      { name: 'Sable', hex: '#B8AD9E', blendHex: '#7A6F5E', blendMode: 'screen' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Veste polaire épaisse à fermeture zippée YKK noir mat, doublure respirante et poches latérales passepoilées.',
    page: 1,
  },
  {
    id: 'pinotic-sweat-ecru',
    name: 'Sweat-shirt Cropped Écru',
    subtitle: 'Col rond épais • Sans capuche',
    category: 'Sweat-shirts',
    price: 250,
    image: '/images/sweat-ecru.webp',
    fit: 'Cropped Boxy',
    gsm: '440 GSM',
    swatches: [
      { name: 'Écru Naturel', hex: '#E8E4DA' },
      { name: 'Gris Chiné', hex: '#9A9A95', blendHex: '#A8A8A2', blendMode: 'multiply' },
      { name: 'Noir Délavé', hex: '#242422', blendHex: '#4A4A46', blendMode: 'multiply' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Sweat crewneck écru à la coupe légèrement raccourcie pour tomber parfaitement sur la ceinture d’un pantalon baggy.',
    page: 2,
  },
  {
    id: 'pinotic-jogging-baggy',
    name: 'Jogging Baggy Heavyweight',
    subtitle: 'Jambe large • Cordon intérieur',
    category: 'Joggings',
    price: 270,
    image: '/images/jogging-baggy.webp',
    badge: 'Best-seller',
    fit: 'Baggy Wide-Leg',
    gsm: '460 GSM',
    swatches: [
      { name: 'Noir Profond', hex: '#141414' },
      { name: 'Gris Chiné', hex: '#9A9A95', blendHex: '#666662', blendMode: 'screen' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Pantalon de survêtement à jambe large et tombé fluide sur la sneaker. Molleton lourd qui conserve sa tenue toute la journée.',
    page: 2,
  },
  {
    id: 'pinotic-tshirt-washed',
    name: 'T-shirt Boxy Washed Charcoal',
    subtitle: 'Col montant 3 cm • 300 GSM',
    category: 'T-shirts',
    price: 170,
    image: '/images/tshirt-boxy-washed.webp',
    fit: 'Boxy Oversize',
    gsm: '300 GSM',
    swatches: [
      { name: 'Écru Washed', hex: '#E8E4DA' },
      { name: 'Charcoal Délavé', hex: '#2F3032', blendHex: '#52524E', blendMode: 'multiply' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'T-shirt lourd 300 GSM au délavage vintage subtil, manches amples arrivant au coude et col côte épais.',
    page: 2,
  },
  {
    id: 'pinotic-pack-2-capuches',
    name: 'Pack Hiver — 2 Capuches',
    subtitle: 'Offre Duo • Noir + Gris Chiné',
    category: 'Packs',
    price: 450,
    compareAtPrice: 600,
    image: '/images/hoodie-noir.webp',
    badge: '-25% Pack',
    fit: 'Oversize Boxy',
    gsm: '480 GSM',
    swatches: [
      { name: 'Noir & Charcoal', hex: '#141414' },
      { name: 'Gris & Noir', hex: '#7A7A75', blendHex: '#6E6E6A', blendMode: 'screen' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Notre offre signature : deux capuches Heavyweight 480 GSM au choix pour 450 DH au lieu de 600 DH. Livraison gratuite incluse.',
    page: 3,
  },
  {
    id: 'pinotic-pack-full-fit',
    name: 'Ensemble Full Fit — Capuche + Jogging',
    subtitle: 'Look complet • Coupé large',
    category: 'Packs',
    price: 490,
    compareAtPrice: 570,
    image: '/images/pack-full-fit.webp',
    badge: 'Pack Fit',
    fit: 'Full Oversize',
    gsm: '470 GSM',
    swatches: [{ name: 'Total Noir', hex: '#141414' }],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'L’uniforme PINOTIC complet : Capuche Oversize 480 GSM assortie au Jogging Baggy 460 GSM dans la même teinte de bain.',
    page: 3,
  },
  {
    id: 'pinotic-capuche-archive',
    name: 'Capuche Imprimée « Casa Studio »',
    subtitle: 'Sérigraphie dos • Édition limitée',
    category: 'Capuches',
    price: 310,
    image: '/images/hoodie-casa-studio.webp',
    badge: 'Limité',
    fit: 'Oversize Boxy',
    gsm: '480 GSM',
    swatches: [
      { name: 'Gris Chiné', hex: '#9A9A95' },
      { name: 'Noir Profond', hex: '#141414', blendHex: '#383836', blendMode: 'multiply' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Sérigraphie haute densité réalisée à Casablanca. Encres mates ton sur ton pour une esthétique minimaliste et durable.',
    page: 3,
  },
  {
    id: 'pinotic-veste-zip-noir',
    name: 'Capuche Zippée Archive Noir',
    subtitle: 'Double zip métal • Heavyweight',
    category: 'Vestes',
    price: 320,
    image: '/images/hoodie-zip-noir.webp',
    fit: 'Boxy Zip',
    gsm: '480 GSM',
    swatches: [{ name: 'Noir Profond', hex: '#141414' }],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Hoodie zippé à double curseur permettant de styliser l’ouverture par le bas. Coupe courte et épaules larges.',
    page: 3,
  },
  {
    id: 'pinotic-sweat-olive',
    name: 'Sweat-shirt Col Rond Forest',
    subtitle: 'Coton gratté • Finition propre',
    category: 'Sweat-shirts',
    price: 250,
    image: '/images/sweat-forest.webp',
    fit: 'Oversize',
    gsm: '440 GSM',
    swatches: [{ name: 'Vert Bouteille', hex: '#223B2F' }],
    sizes: ['S', 'M', 'L', 'XL'],
    description:
      'Crewneck structuré sans capuche, idéal en superposition sur un t-shirt boxy ou sous une veste polaire.',
    page: 3,
  },
];
