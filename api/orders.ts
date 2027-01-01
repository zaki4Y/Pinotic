// Extensions `.js` explicites : le runtime Node (ESM) de Vercel exécute le
// fichier compilé `api/orders.js` et n'ajoute pas l'extension lui-même.
// TypeScript (moduleResolution bundler) et Vite résolvent `.js` vers le `.ts`.
import { MOROCCAN_CITIES, PRODUCTS, type Size } from '../src/data/products.js';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE, SITE_URL } from '../src/config.js';

interface ApiRequest {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: unknown;
  socket?: { remoteAddress?: string };
}

interface ApiResponse {
  status(code: number): ApiResponse;
  json(body: unknown): unknown;
  setHeader?(name: string, value: string): void;
  end?(): unknown;
}

interface ReservedOrderLine {
  id: string;
  name: string;
  image: string;
  size: Size;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface ValidatedCustomer {
  name: string;
  phone: string;
  city: string;
  address: string;
}

interface ValidatedOrder {
  customer: ValidatedCustomer;
  items: ReservedOrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
}

type ValidationResult = { ok: true; order: ValidatedOrder } | { ok: false; code: string; message: string };

const MAX_BODY_CHARS = 16_384;
const MIN_FILL_DELAY_MS = 2_500;
const MAX_CLOCK_SKEW_MS = 60_000;
const MAX_ORDER_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_ORDER_LINES = 20;
const MAX_QUANTITY_PER_LINE = 99;
const MAX_TOTAL_QUANTITY = 30;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_ENTRIES = 500;
const WEBHOOK_TIMEOUT_MS = 12_000;
const DEFAULT_STATUS = 'En attente';
const TOO_FAST_MESSAGE = 'Merci de patienter un instant avant de confirmer votre commande.';
const RATE_LIMIT_MESSAGE = 'Trop de tentatives. Réessayez dans quelques minutes.';
const PHONE_REGEX = /^(?:(?:\+|00)212|0)[5-7]\d{8}$/;

// Préfixe d'instance : la Map de rate limit reste locale à chaque instance chaude.
const INSTANCE_ID = Math.random().toString(36).slice(2, 10);
const rateLimitStore = new Map<string, number[]>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getHeader(headers: Record<string, string | string[] | undefined>, name: string): string | undefined {
  const target = name.toLowerCase();
  for (const key of Object.keys(headers)) {
    if (key.toLowerCase() !== target) continue;
    const value = headers[key];
    if (Array.isArray(value)) return value.join(',');
    return value;
  }
  return undefined;
}

function getClientIp(req: ApiRequest): string {
  const headers = req.headers ?? {};

  // x-real-ip est positionné par Vercel et n'est pas usurpable côté client.
  const realIp = getHeader(headers, 'x-real-ip');
  if (typeof realIp === 'string' && realIp.trim().length > 0) return realIp.trim();

  const vercelForwarded = getHeader(headers, 'x-vercel-forwarded-for');
  if (typeof vercelForwarded === 'string') {
    const first = vercelForwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const forwarded = getHeader(headers, 'x-forwarded-for');
  if (typeof forwarded === 'string') {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }

  const socketIp = req.socket?.remoteAddress;
  if (typeof socketIp === 'string' && socketIp.trim().length > 0) return socketIp.trim();

  return 'unknown';
}

function pruneRateLimitStore(now: number): void {
  if (rateLimitStore.size <= RATE_LIMIT_MAX_ENTRIES) return;

  for (const [key, timestamps] of rateLimitStore) {
    const stillActive = timestamps.some((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);
    if (!stillActive) rateLimitStore.delete(key);
  }

  if (rateLimitStore.size <= RATE_LIMIT_MAX_ENTRIES) return;

  const overflow = rateLimitStore.size - RATE_LIMIT_MAX_ENTRIES;
  let removed = 0;
  for (const key of rateLimitStore.keys()) {
    if (removed >= overflow) break;
    rateLimitStore.delete(key);
    removed += 1;
  }
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const key = `${INSTANCE_ID}:${ip}`;
  const recent = (rateLimitStore.get(key) ?? []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS,
  );

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(key, recent);
    return true;
  }

  recent.push(now);
  rateLimitStore.set(key, recent);
  pruneRateLimitStore(now);
  return false;
}

type ParsedBody =
  | { ok: true; payload: Record<string, unknown> }
  | { ok: false; status: number; body: Record<string, unknown> };

function parseRequestBody(rawBody: unknown): ParsedBody {
  let parsed: unknown = rawBody;

  if (typeof rawBody === 'string') {
    if (rawBody.length > MAX_BODY_CHARS) {
      return { ok: false, status: 413, body: { ok: false, error: 'payload_too_large' } };
    }
    try {
      parsed = JSON.parse(rawBody);
    } catch {
      return {
        ok: false,
        status: 400,
        body: { ok: false, error: 'validation', code: 'payload', message: 'Données invalides.' },
      };
    }
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      status: 400,
      body: { ok: false, error: 'validation', code: 'payload', message: 'Données invalides.' },
    };
  }

  // Vercel fournit déjà un objet parsé : contrôler aussi sa taille sérialisée.
  if (JSON.stringify(parsed).length > MAX_BODY_CHARS) {
    return { ok: false, status: 413, body: { ok: false, error: 'payload_too_large' } };
  }

  return { ok: true, payload: parsed };
}

function fail(code: string, message: string): ValidationResult {
  return { ok: false, code, message };
}

function validateOrderPayload(payload: Record<string, unknown>): ValidationResult {
  const honeypot = payload.honeypot;
  if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
    return fail('honeypot', 'Requête refusée.');
  }
  if (honeypot !== undefined && honeypot !== null && typeof honeypot !== 'string') {
    return fail('honeypot', 'Requête refusée.');
  }

  const now = Date.now();
  const startedAt = payload.startedAt;
  if (typeof startedAt !== 'number' || !Number.isFinite(startedAt)) {
    return fail('too_fast', TOO_FAST_MESSAGE);
  }
  const elapsed = now - startedAt;
  if (elapsed > MAX_ORDER_AGE_MS) {
    return fail('order_expired', 'Votre session a expiré. Rechargez la page puis réessayez.');
  }
  if (startedAt > now + MAX_CLOCK_SKEW_MS) {
    return fail('clock_skew', 'Horloge du navigateur invalide. Vérifiez la date de votre appareil.');
  }
  if (elapsed < MIN_FILL_DELAY_MS) {
    return fail('too_fast', TOO_FAST_MESSAGE);
  }

  const customerRaw = payload.customer;
  if (!isRecord(customerRaw)) {
    return fail('customer', 'Informations client manquantes.');
  }

  const name = typeof customerRaw.name === 'string' ? customerRaw.name.trim() : '';
  if (name.length < 2 || name.length > 80) {
    return fail('customer_name', 'Veuillez indiquer un nom complet (2 à 80 caractères).');
  }

  const rawPhone = typeof customerRaw.phone === 'string' ? customerRaw.phone.trim() : '';
  const phone = rawPhone.replace(/[\s.\-]/g, '');
  if (!PHONE_REGEX.test(phone)) {
    return fail('customer_phone', 'Veuillez indiquer un numéro de téléphone marocain valide.');
  }

  const city = typeof customerRaw.city === 'string' ? customerRaw.city.trim() : '';
  if (!MOROCCAN_CITIES.includes(city)) {
    return fail('customer_city', 'Veuillez sélectionner une ville de livraison valide.');
  }

  const address = typeof customerRaw.address === 'string' ? customerRaw.address.trim() : '';
  if (address.length < 5 || address.length > 300) {
    return fail('customer_address', 'Veuillez indiquer une adresse de livraison complète (5 à 300 caractères).');
  }

  const itemsRaw = payload.items;
  if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) {
    return fail('items', 'Votre panier est vide.');
  }
  if (itemsRaw.length > MAX_ORDER_LINES) {
    return fail('items', 'Votre panier contient trop d’articles différents (20 maximum).');
  }

  const items: ReservedOrderLine[] = [];
  let totalQuantity = 0;

  for (const rawLine of itemsRaw) {
    if (!isRecord(rawLine)) {
      return fail('item', 'Un article du panier est invalide.');
    }

    const id = typeof rawLine.id === 'string' ? rawLine.id : '';
    const product = PRODUCTS.find((entry) => entry.id === id);
    if (!product) {
      return fail('item_id', 'Un article de votre panier n’est plus disponible.');
    }

    const sizeRaw = rawLine.size;
    if (
      typeof sizeRaw !== 'string' ||
      !product.sizes.some((productSize) => productSize === sizeRaw)
    ) {
      return fail('item_size', 'Taille invalide pour un article du panier.');
    }

    const color = rawLine.color;
    if (typeof color !== 'string' || !product.swatches.some((swatch) => swatch.name === color)) {
      return fail('item_color', 'Couleur invalide pour un article du panier.');
    }

    const quantity = rawLine.quantity;
    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY_PER_LINE
    ) {
      return fail('item_quantity', 'Quantité invalide pour un article du panier.');
    }

    totalQuantity += quantity;
    if (totalQuantity > MAX_TOTAL_QUANTITY) {
      return fail('quantity_total', 'Votre commande dépasse la limite de 30 articles.');
    }

    const unitPrice = product.price;
    items.push({
      id: product.id,
      name: product.name,
      image: `${SITE_URL}${product.image}`,
      size: sizeRaw as Size,
      color,
      quantity,
      unitPrice,
      lineTotal: unitPrice * quantity,
    });
  }

  const subtotal = items.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;

  return {
    ok: true,
    order: {
      customer: { name, phone, city, address },
      items,
      subtotal,
      shipping,
      total,
    },
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  res.setHeader?.('Cache-Control', 'no-store');

  const method = (req.method ?? '').toUpperCase();
  if (method !== 'POST') {
    res.setHeader?.('Allow', 'POST');
    res.status(405).json({ ok: false, error: 'method' });
    return;
  }

  const parsed = parseRequestBody(req.body);
  if (!parsed.ok) {
    res.status(parsed.status).json(parsed.body);
    return;
  }

  // Rate limit : on compte chaque POST JSON reçu avant la validation métier.
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.status(429).json({ ok: false, error: 'rate_limit', message: RATE_LIMIT_MESSAGE });
    return;
  }

  const validation = validateOrderPayload(parsed.payload);
  if (!validation.ok) {
    res.status(400).json({
      ok: false,
      error: 'validation',
      code: validation.code,
      message: validation.message,
    });
    return;
  }

  const webhookUrl = (process.env.ORDERS_WEBHOOK_URL ?? '').trim();
  const webhookSecret = (process.env.ORDERS_WEBHOOK_SECRET ?? '').trim();
  if (!webhookUrl || !webhookSecret) {
    res.status(503).json({ ok: false, error: 'unavailable' });
    return;
  }

  const order = validation.order;
  const articles = order.items
    .map((item) => `${item.quantity}x ${item.name} (${item.color} / ${item.size}) — ${item.lineTotal} DH`)
    .join(' | ');

  let upstreamBody: unknown = null;
  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: webhookSecret,
        customer: order.customer,
        items: order.items,
        articles,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        receivedAt: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error('[api/orders] webhook HTTP', response.status);
      res.status(502).json({ ok: false, error: 'upstream' });
      return;
    }

    try {
      upstreamBody = await response.json();
    } catch {
      upstreamBody = null;
    }
  } catch {
    console.error('[api/orders] webhook unreachable');
    res.status(502).json({ ok: false, error: 'upstream' });
    return;
  }

  if (
    !isRecord(upstreamBody) ||
    upstreamBody.ok !== true ||
    typeof upstreamBody.orderId !== 'string' ||
    upstreamBody.orderId.trim().length === 0
  ) {
    console.error('[api/orders] webhook invalid response');
    if (isRecord(upstreamBody) && typeof upstreamBody.error === 'string') {
      console.error('[api/orders] webhook error', upstreamBody.error);
    }
    res.status(502).json({ ok: false, error: 'upstream' });
    return;
  }

  const orderId = upstreamBody.orderId.trim();
  const status =
    typeof upstreamBody.status === 'string' && upstreamBody.status.trim().length > 0
      ? upstreamBody.status.trim()
      : DEFAULT_STATUS;

  res.status(200).json({
    ok: true,
    orderId,
    status,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    items: order.items,
  });
}
