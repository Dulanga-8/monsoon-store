/* ==========================================================================
   MONSOON — product.js
   Renders a single product from ?id=… in the URL.
   Handles: gallery, colour, size, quantity. Add-to-cart uses the real
   cart module (../modules/cart.js) and opens the drawer via ui.js.
   ========================================================================== */

import { getById, getCategoryLabel } from '../data/products.js';
import { formatPrice } from '../modules/format.js';
import { addItem } from '../modules/cart.js';
import { openCartDrawer } from '../ui.js';

export function initProduct() {
  const id = new URLSearchParams(location.search).get('id');
  const product = id ? getById(id) : null;
  const root = document.getElementById('pdp');

  if (!product) {
    document.title = 'Not found — Monsoon';
    root.innerHTML = `
      <div class="empty-state">
        <p class="eyebrow">Not found</p>
        <h1 style="margin: var(--space-3) 0;">We can't find that piece.</h1>
        <p style="color: var(--color-text-muted); margin-bottom: var(--space-5);">
          It may have sold out, or the link may be broken.
        </p>
        <a class="btn btn--primary" href="shop.html">Back to shop</a>
      </div>`;
    return;
  }

  renderProduct(product);
}

function renderProduct(p) {
  document.title = `${p.name} — Monsoon`;
  const { lkr, usd } = formatPrice(p);
  const specs = Object.entries(p.specs || {});
  const colors = p.colors || [];
  const sizes = p.sizes || [];
  const outOfStock = new Set(p.outOfStockSizes || []);

  const root = document.getElementById('pdp');
  root.innerHTML = `
    <div class="pdp-gallery">
      <div class="pdp-gallery__main">
        <img id="pdp-main-img" src="${p.images[0].src}" alt="${p.images[0].alt}" />
      </div>
      <div class="pdp-gallery__thumbs" role="group" aria-label="Product images">
        ${p.images.map((img, i) => `
          <button class="pdp-gallery__thumb" aria-pressed="${i === 0 ? 'true' : 'false'}" data-index="${i}">
            <img src="${img.src}" alt="${img.alt}" />
          </button>
        `).join('')}
      </div>
    </div>

    <div class="pdp-info">
      <header class="pdp-header">
        <p class="eyebrow">${getCategoryLabel(p.category)}</p>
        <h1 class="pdp-title">${p.name}</h1>
        <p class="pdp-price">${lkr} <span class="pdp-price-usd">${usd}</span></p>
      </header>

      <p class="pdp-desc">${p.description}</p>

      ${specs.length ? `
        <dl class="pdp-specs">
          ${specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}
        </dl>` : ''}

      ${colors.length ? `
        <div class="variant-group">
          <p class="variant-label">
            Colour: <span id="selected-color-label">${colors[0].name}</span>
          </p>
          <div class="variant-swatches" role="group" aria-label="Choose a colour">
            ${colors.map((c, i) => `
              <button class="color-swatch"
                      style="--swatch: ${c.hex};"
                      aria-pressed="${i === 0 ? 'true' : 'false'}"
                      aria-label="${c.name}"
                      data-color="${c.name}"></button>
            `).join('')}
          </div>
        </div>` : ''}

      ${sizes.length ? `
        <div class="variant-group">
          <p class="variant-label">Size</p>
          <div class="size-buttons" role="group" aria-label="Choose a size" id="size-group">
            ${sizes.map((s) => {
              const soldOut = outOfStock.has(s);
              return soldOut
                ? `<button class="size-button" disabled aria-label="${s} — out of stock">${s}</button>`
                : `<button class="size-button" aria-pressed="false" data-size="${s}">${s}</button>`;
            }).join('')}
          </div>
        </div>` : ''}

      <div class="variant-group">
        <p class="variant-label">Quantity</p>
        <div class="qty-control">
          <button type="button" aria-label="Decrease quantity" data-qty-dec disabled>−</button>
          <input type="number" value="1" min="1" max="10" aria-label="Quantity" data-qty-input />
          <button type="button" aria-label="Increase quantity" data-qty-inc>+</button>
        </div>
      </div>

      <button class="btn btn--primary btn--full" id="add-to-cart">
        Add to cart — ${lkr}
      </button>
      <p style="font-size: var(--text-small); color: var(--color-text-muted);">
        Free delivery in Colombo · 14-day returns · <a href="contact.html">Enquire</a>
      </p>
    </div>`;

  /* ----- Local state (not in URL — see file header in Phase 2 notes) ----- */
  let selectedColor = colors[0]?.name ?? null;
  let selectedSize = null;

  /* ----- Gallery: click a thumb to swap the main image ----- */
  document.querySelectorAll('.pdp-gallery__thumb').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.index);
      const img = p.images[idx];
      document.getElementById('pdp-main-img').src = img.src;
      document.getElementById('pdp-main-img').alt = img.alt;
      document.querySelectorAll('.pdp-gallery__thumb').forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  /* ----- Colour selection ----- */
  document.querySelectorAll('.color-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedColor = btn.dataset.color;
      document.getElementById('selected-color-label').textContent = selectedColor;
      document.querySelectorAll('.color-swatch').forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  /* ----- Size selection (skips disabled buttons) ----- */
  document.querySelectorAll('.size-button:not([disabled])').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSize = btn.dataset.size;
      document.querySelectorAll('.size-button').forEach((b) => {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });

  /* ----- Quantity control ----- */
  const qtyInput = document.querySelector('[data-qty-input]');
  const qtyDec = document.querySelector('[data-qty-dec]');
  const qtyInc = document.querySelector('[data-qty-inc]');
  const syncQty = () => {
    const v = Number(qtyInput.value);
    qtyDec.disabled = v <= 1;
    qtyInc.disabled = v >= 10;
  };
  qtyDec.addEventListener('click', () => {
    qtyInput.value = Math.max(1, Number(qtyInput.value) - 1);
    syncQty();
  });
  qtyInc.addEventListener('click', () => {
    qtyInput.value = Math.min(10, Number(qtyInput.value) + 1);
    syncQty();
  });
  qtyInput.addEventListener('change', () => {
    qtyInput.value = Math.max(1, Math.min(10, Math.round(Number(qtyInput.value) || 1)));
    syncQty();
  });
  syncQty();

  /* ----- Add to cart -----
     Two paths:
     1. Missing size → show a toast AND focus the first size button so
        keyboard / screen-reader users land at the thing they need to fix.
        (Just showing a toast would leave focus on the add button with
        no semantic signal to the assistive layer.)
     2. Valid → add to cart, then open the drawer. The drawer's own
        subscribe() in ui.js will re-render it from the fresh state. */
  const toast = document.getElementById('toast');
  document.getElementById('add-to-cart').addEventListener('click', () => {
    if (sizes.length && !selectedSize) {
      toast.textContent = 'Pick a size first.';
      toast.classList.add('is-visible');
      setTimeout(() => toast.classList.remove('is-visible'), 2200);
      document
        .querySelector('#size-group .size-button:not([disabled])')
        ?.focus();
      return;
    }

    addItem({
      id: p.id,
      color: selectedColor,
      size: selectedSize,
      qty: Number(qtyInput.value) || 1,
    });
    openCartDrawer();
  });
}