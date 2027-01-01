import type { Size } from '../data/products';

export interface OrderLineInput {
  id: string;
  size: Size;
  color: string;
  quantity: number;
}

export interface OrderCustomer {
  name: string;
  phone: string;
  city: string;
  address: string;
}

export interface ReserveOrderInput {
  items: OrderLineInput[];
  customer: OrderCustomer;
  honeypot: string;
  startedAt: number;
}

export interface ReservedOrderLine {
  id: string;
  name: string;
  size: Size;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface ReservedOrder {
  orderId: string;
  status: string;
  subtotal: number;
  shipping: number;
  total: number;
  items: ReservedOrderLine[];
}

export type ReserveOrderFailure = 'validation' | 'rate_limit' | 'unavailable';

export type ReserveOrderResult =
  | { ok: true; order: ReservedOrder }
  | { ok: false; reason: ReserveOrderFailure; message?: string };

const REQUEST_TIMEOUT_MS = 15_000;
const DEFAULT_STATUS = 'En attente';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function parseOrderLine(raw: unknown): ReservedOrderLine | null {
  if (!isRecord(raw)) return null;
  const { id, name, size, color, quantity, unitPrice, lineTotal } = raw;
  if (typeof id !== 'string' || id.length === 0) return null;
  if (typeof name !== 'string' || name.length === 0) return null;
  if (typeof size !== 'string' || size.trim().length === 0) return null;
  if (typeof color !== 'string' || color.length === 0) return null;
  if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return null;
  if (!isFiniteNumber(unitPrice) || !isFiniteNumber(lineTotal)) return null;
  return { id, name, size: size as Size, color, quantity, unitPrice, lineTotal };
}

function parseOrder(body: Record<string, unknown>): ReservedOrder | null {
  const orderId = typeof body.orderId === 'string' ? body.orderId.trim() : '';
  if (orderId.length === 0) return null;
  if (!isFiniteNumber(body.subtotal) || !isFiniteNumber(body.shipping) || !isFiniteNumber(body.total)) {
    return null;
  }
  if (!Array.isArray(body.items) || body.items.length === 0) return null;

  const items: ReservedOrderLine[] = [];
  for (const rawItem of body.items) {
    const line = parseOrderLine(rawItem);
    if (!line) return null;
    items.push(line);
  }

  const status =
    typeof body.status === 'string' && body.status.trim().length > 0 ? body.status.trim() : DEFAULT_STATUS;

  return {
    orderId,
    status,
    subtotal: body.subtotal,
    shipping: body.shipping,
    total: body.total,
    items,
  };
}

/**
 * Réserve une commande auprès de la Vercel Function `/api/orders`.
 * Ne lève jamais d'exception : toute erreur réseau/serveur devient `unavailable`.
 */
export async function reserveOrder(input: ReserveOrderInput): Promise<ReserveOrderResult> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    });

    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    const record = isRecord(body) ? body : null;
    const message =
      record && typeof record.message === 'string' && record.message.trim().length > 0
        ? record.message
        : undefined;

    if (response.status === 400) {
      return message !== undefined
        ? { ok: false, reason: 'validation', message }
        : { ok: false, reason: 'validation' };
    }

    if (response.status === 429) {
      return message !== undefined
        ? { ok: false, reason: 'rate_limit', message }
        : { ok: false, reason: 'rate_limit' };
    }

    if (response.status === 200 && record && record.ok === true) {
      const order = parseOrder(record);
      if (order) return { ok: true, order };
      // Ne pas déclencher le fallback WhatsApp : la commande est peut-être déjà enregistrée.
      return {
        ok: false,
        reason: 'validation',
        message: 'Réponse inattendue du serveur. Veuillez réessayer.',
      };
    }

    return { ok: false, reason: 'unavailable' };
  } catch {
    return { ok: false, reason: 'unavailable' };
  } finally {
    clearTimeout(timeoutId);
  }
}
