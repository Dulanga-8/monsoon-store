/* ==========================================================================
   MONSOON — shop.js
   Filter + sort state, mirrored into the URL. Every filter change pushes
   a new history entry so back-button walks the filter history.
   ========================================================================== */

import { getByCategory, CATEGORIES } from '../data/products.js';
import { formatPrice } from '../modules/format.js';

const SORTS = ['featured', 'price-asc', 'price-desc', 'newest'];

/* Read category + sort from the current URL.
   Fall back to defaults if missing or invalid. */
function readState() {
  const params = new URLSearchParams(location.search);
  const category = params.get('category') || 'all';
  const sort = params.get('sort') || 'featured';
  return {
    category: CATEGORIES.some((c) => c.id === category) ? category : 'all',
    sort: SORTS.includes(sort) ? sort : 'featured',
  };
}

/* Write state into URL without reload. */
function writeState({ category, sort }) {
  const params = new URLSearchParams();
  if (category !== 'all') params.set('category', category);
  if (sort !== 'featured') params.set('sort', sort);
  const qs = params.toString();
  const url = location.pathname + (qs ? `?${qs}` : '');
  history.pushState({ category, sort }, '', url);
}

/* Filter + sort product list based on current state. */
function applyState(state) {
  const items = getByCategory(state.category);
  switch (state.sort) {
    case 'price-asc':  items.sort((a, b) => a.priceLKR - b.priceLKR); break;
    case 'price-desc': items.sort((a, b) => b.priceLKR - a.priceLKR); break;
    case 'newest':     items.sort((a, b) => b.createdAt.localeCompare(a.createdAt)); break;
    case 'featured':
    default:
      items.sort((a, b) => Number(b.featured) - Number(a.featured));
      break;
  }
  return items;
}

/* Rebuild the grid + chip states from a state object. */
function render(state) {
  const items = applyState(state);
  const grid = document.getElementById('shop-grid');
  const empty = document.getElementById('shop-empty');
  const count = document.getElementById('shop-count');

  grid.innerHTML = '';
  if (items.length === 0) {
    grid.hidden = true;
    empty.hidden = false;
  } else {
    grid.hidden = false;
    empty.hidden = true;
    for (const p of items) {
      const { lkr, usd } = formatPrice(p);
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <a class="product-card__link" href="product.html?id=${encodeURIComponent(p.id)}">
          <div class="product-card__media">
            ${p.badge ? `<span class="badge badge--accent product-card__badge">${p.badge}</span>` : ''}
            <img class="product-card__img" src="${p.images[0].src}" alt="${p.images[0].alt}" loading="lazy" />
          </div>
          <div class="product-card__info">
            <h3 class="product-card__title">${p.name}</h3>
            <p class="product-card__meta">${p.shortDesc}</p>
            <p class="product-card__price">${lkr} <span class="product-card__price-usd">${usd}</span></p>
          </div>
        </a>`;
      grid.appendChild(card);
    }
  }

  count.textContent = items.length === 1 ? '1 piece' : `${items.length} pieces`;

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.setAttribute(
      'aria-pressed',
      chip.dataset.category === state.category ? 'true' : 'false'
    );
  });
  document.getElementById('sort-select').value = state.sort;
}

/* Wire up the page. Runs once at module load. */
export function initShop() {
  const state = readState();

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.category;
      writeState(state);
      render(state);
    });
  });

  document.getElementById('sort-select').addEventListener('change', (e) => {
    state.sort = e.target.value;
    writeState(state);
    render(state);
  });

  // Browser back/forward → re-read URL, re-render.
  window.addEventListener('popstate', () => {
    const next = readState();
    state.category = next.category;
    state.sort = next.sort;
    render(state);
  });

  render(state);
}