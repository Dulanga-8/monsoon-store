/* ==========================================================================
   MONSOON — format.js
   Converts stored data into display strings. Nothing else.

   Two design rules:
   1. These functions return STRINGS, never HTML. Pages compose HTML.
      Mixing HTML into a formatting module makes escaping bugs easy and
      harder to reason about later.
   2. They don't know where the value came from — just the number.
      Cart totals, product prices, and order subtotals all call the
      same function.
   ========================================================================== */

/* LKR_PER_USD lives in products.js today because it's the "catalogue"
   module. It's technically a display concern, so when we refactor, it
   moves here. For now, one import keeps a single source of truth. */
import { LKR_PER_USD } from '../data/products.js';

/* Format an integer rupee amount as "Rs 9,500".
   Uses Intl.NumberFormat so the grouping separator is locale-aware —
   en-LK uses commas like en-US, so this reads "9,500". If the brand
   ever localises to e.g. Hindi (en-IN), the function does not change;
   only the locale argument does. */
export function formatLKR(amount) {
  if (!Number.isFinite(amount)) return 'Rs —';
  return (
    'Rs ' +
    new Intl.NumberFormat('en-LK', { maximumFractionDigits: 0 }).format(amount)
  );
}

/* Format the same LKR amount as a USD approximation: "≈ $31".
   Rounds to the nearest whole dollar — the point is scale, not
   precision. A real FX conversion would fetch a rate and never be
   shown with this approximation marker. */
export function formatUSDApprox(lkrAmount) {
  if (!Number.isFinite(lkrAmount)) return '≈ $—';
  const usd = Math.round(lkrAmount / LKR_PER_USD);
  return `≈ $${usd.toLocaleString('en-US')}`;
}

/* Combined helper — most price lines in the store show both.
   Returns { lkr, usd } so the page can wrap them however it likes
   without this module knowing about <span> tags. */
export function formatPrice(product) {
  return {
    lkr: formatLKR(product.priceLKR),
    usd: formatUSDApprox(product.priceLKR),
  };
}

/* Pluralise a count. Used by the cart drawer ("1 item" / "3 items").
   Not clever — English-only, deliberately. If we ever localise, this
   becomes a lookup, not an algorithm. */
export function pluralize(count, singular, plural = singular + 's') {
  return count === 1 ? `${count} ${singular}` : `${count} ${plural}`;
}