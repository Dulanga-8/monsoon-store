/* ==========================================================================
   MONSOON — cart.js
   Cart state persisted in localStorage. Pure logic — no DOM access here.
   Pages/drawer subscribe to changes and re-render themselves.

   Data shape stored: [{ id, color, size, qty }]. Product details (name,
   price) are looked up live so price changes propagate. See file header
   in products.js for the seam this creates for Phase 3.
   ========================================================================== */

import { getById } from '../data/products.js';

/* Versioned key: if we ever change the stored shape, bump the version
   and the old key is silently ignored (no crash on stale data). */
const STORAGE_KEY = 'monsoon:cart:v1';
const MAX_QTY = 10;

/* ----- Safe read/write -----
   localStorage can throw (Safari private mode, storage full) and can
   hold garbage from another site or an old version. Both are handled
   silently — the cart just starts empty rather than crashing the page. */

function safeRead() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isValidItem) : [];
  } catch {
    return [];
  }
}

function isValidItem(item) {
  return (
    item &&
    typeof item.id === 'string' &&
    Number.isInteger(item.qty) &&
    item.qty > 0 &&
    item.qty <= MAX_QTY &&
    (item.color == null || typeof item.color === 'string') &&
    (item.size == null || typeof item.size === 'string')
  );
}

function save(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable — cart won't persist, but the UI still works
       because we return the in-memory version to callers. */
  }
  notify(items);
}

/* ----- Subscriptions ----- */
const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  fn(getCartSummary());          // fire immediately with current state
  return () => listeners.delete(fn);
}

function notify(items = safeRead()) {
  const summary = summarize(items);
  listeners.forEach((fn) => fn(summary));
}

/* Cross-tab sync: if the cart changes in another tab, mirror it. */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) notify();
  });
}

/* ----- Public API ----- */

export function getItems() {
  return safeRead();
}

/* Line identity: id|color|size. Two lines with the same triple are the
   same line (qty combines). Two lines that differ on any of the three
   are separate. */
function lineKey(item) {
  return `${item.id}|${item.color ?? ''}|${item.size ?? ''}`;
}

export function addItem({ id, color = null, size = null, qty = 1 }) {
  const items = safeRead();
  const key = lineKey({ id, color, size });
  const existing = items.find((item) => lineKey(item) === key);

  if (existing) {
    existing.qty = Math.min(MAX_QTY, existing.qty + qty);
  } else {
    items.push({ id, color, size, qty: Math.min(MAX_QTY, qty) });
  }
  save(items);
}

export function updateQty(id, color, size, qty) {
  const items = safeRead();
  const key = lineKey({ id, color, size });
  const item = items.find((i) => lineKey(i) === key);
  if (!item) return;

  if (qty <= 0) {
    removeItem(id, color, size);
    return;
  }
  item.qty = Math.min(MAX_QTY, qty);
  save(items);
}

export function removeItem(id, color, size) {
  const items = safeRead();
  const key = lineKey({ id, color, size });
  save(items.filter((item) => lineKey(item) !== key));
}

export function clearCart() {
  save([]);
}

/* Derived summary used by every UI consumer. Products that have been
   removed from the catalogue (e.g. mid-session during Phase 3) are
   silently dropped — never render a cart line for a product that
   doesn't exist. */
function summarize(items) {
  let subtotal = 0;
  let count = 0;
  const lines = [];

  for (const item of items) {
    const product = getById(item.id);
    if (!product) continue;
    const lineTotal = product.priceLKR * item.qty;
    subtotal += lineTotal;
    count += item.qty;
    lines.push({ ...item, product, lineTotal });
  }

  return { lines, subtotal, count };
}

export function getCartSummary() {
  return summarize(safeRead());
}