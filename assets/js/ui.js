/* ==========================================================================
   MONSOON — ui.js
   Every shared behaviour for every page. Grows by adding an initialiser
   and calling it at the bottom. Do NOT create a new module for each
   widget — a single entry point keeps order and dependencies obvious.
   ========================================================================== */

import { subscribe, getCartSummary } from './modules/cart.js';
import { formatLKR, formatUSDApprox, pluralize } from './modules/format.js';

/* ----- Mobile nav (from File 3, unchanged) ----- */
function initNav() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    setOpen(!open);
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('.site-nav__link')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* ----- Cart drawer -----
   Markup is injected once so every page gets it without copy-paste.
   iner t on close removes it from tab order and screen readers — a
   tab-order trap is not "hidden", and translateX alone wouldn't help
   screen-reader users. */
const DRAWER_HTML = `
  <div class="drawer-backdrop" data-cart-backdrop></div>
  <aside class="drawer" data-cart-drawer role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">
    <header class="drawer__head">
      <h2 class="drawer__title" id="drawer-title">Your cart</h2>
      <button class="drawer__close" type="button" aria-label="Close cart" data-cart-close>✕</button>
    </header>
    <div class="drawer__body" data-cart-body></div>
    <footer class="drawer__foot" data-cart-foot></footer>
  </aside>`;

function initCartDrawer() {
  document.body.insertAdjacentHTML('beforeend', DRAWER_HTML);

  const drawer = document.querySelector('[data-cart-drawer]');
  const backdrop = document.querySelector('[data-cart-backdrop]');
  const body = drawer.querySelector('[data-cart-body]');
  const foot = drawer.querySelector('[data-cart-foot]');
  const closeBtn = drawer.querySelector('[data-cart-close]');
  const openBtn = document.querySelector('[data-cart-open]');
  if (!openBtn) return;

  let lastFocus = null;

  const setOpen = (open) => {
    drawer.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (open) {
      lastFocus = document.activeElement;
      drawer.inert = false;
      closeBtn.focus();
    } else {
      drawer.inert = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  };

  drawer.inert = true;
  openBtn.addEventListener('click', () => setOpen(true));
  closeBtn.addEventListener('click', () => setOpen(false));
  backdrop.addEventListener('click', () => setOpen(false));

  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return setOpen(false);
    if (e.key !== 'Tab') return;
    /* Focus trap: cycle focus between first and last focusable element
       inside the drawer. Without this, Tab escapes into the page behind
       the modal, which is a WCAG 2.4.3 violation. */
    const focusables = drawer.querySelectorAll(
      'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* Subscribe to cart updates → re-render drawer contents + header count. */
  subscribe(render);

  function render(summary) {
    const countEl = document.querySelector('[data-cart-count]');
    if (countEl) countEl.textContent = String(summary.count);
    if (openBtn) {
      openBtn.setAttribute(
        'aria-label',
        summary.count === 0 ? 'Open cart, empty' : `Open cart, ${pluralize(summary.count, 'item')}`
      );
    }

    if (!summary.lines.length) {
      body.innerHTML = `
        <div class="empty-state" style="border:0;">
          <p class="eyebrow">Empty</p>
          <h3 style="margin: var(--space-3) 0;">Nothing here yet.</h3>
          <p style="color: var(--color-text-muted);">Browse the drop — every piece carries a conditions spec.</p>
          <a href="shop.html" class="btn btn--primary" style="margin-top: var(--space-4);">Shop all pieces</a>
        </div>`;
      foot.innerHTML = '';
      return;
    }

    body.innerHTML = summary.lines.map((line) => {
      const img = line.product.images[0];
      const meta = [line.color, line.size].filter(Boolean).join(' · ');
      return `
        <div class="cart-line" style="display:grid; grid-template-columns: 64px 1fr auto; gap: var(--space-3); padding: var(--space-4) 0; border-bottom: 1px solid var(--color-border);">
          <img src="${img.src}" alt="" style="width:64px; height:80px; object-fit:cover; border-radius: var(--radius-sm);" />
          <div>
            <p style="font-weight: var(--weight-semibold);">${line.product.name}</p>
            <p style="font-size: var(--text-small); color: var(--color-text-muted);">${meta || '—'}</p>
            <div style="display: flex; align-items: center; gap: var(--space-2); margin-top: var(--space-2);">
              <button class="btn btn--ghost" style="min-height:32px; padding: 0 var(--space-2);" aria-label="Decrease quantity of ${line.product.name}" data-dec data-id="${line.id}" data-color="${line.color ?? ''}" data-size="${line.size ?? ''}">−</button>
              <span aria-live="polite">${line.qty}</span>
              <button class="btn btn--ghost" style="min-height:32px; padding: 0 var(--space-2);" aria-label="Increase quantity of ${line.product.name}" data-inc data-id="${line.id}" data-color="${line.color ?? ''}" data-size="${line.size ?? ''}">+</button>
              <button class="btn btn--ghost" style="min-height:32px; padding: 0 var(--space-2); font-size: var(--text-small); color: var(--color-text-muted);" data-remove data-id="${line.id}" data-color="${line.color ?? ''}" data-size="${line.size ?? ''}">Remove</button>
            </div>
          </div>
          <div style="text-align:right;">
            <p style="font-weight: var(--weight-semibold);">${formatLKR(line.lineTotal)}</p>
            <p style="font-size: var(--text-small); color: var(--color-text-muted);">${formatUSDApprox(line.lineTotal)}</p>
          </div>
        </div>`;
    }).join('');

    foot.innerHTML = `
      <div style="display:flex; justify-content: space-between; align-items: baseline;">
        <span>Subtotal</span>
        <span style="font-weight: var(--weight-bold);">${formatLKR(summary.subtotal)} <span style="font-size: var(--text-small); color: var(--color-text-muted); font-weight: var(--weight-regular);">${formatUSDApprox(summary.subtotal)}</span></span>
      </div>
      <a href="contact.html?enquiry=1" class="btn btn--primary btn--full" data-enquiry>Send as enquiry</a>
      <p style="font-size: var(--text-small); color: var(--color-text-muted); text-align:center;">
        No online checkout yet. Enquiries are answered by email.
      </p>`;

    /* Delegated listeners: wire the buttons freshly rendered each cycle.
       Using event delegation on a parent would be cheaper, but re-binding
       per render is simpler to reason about at this size. */
    body.querySelectorAll('[data-inc]').forEach((b) => {
      b.addEventListener('click', () => {
        const line = summary.lines.find(l => lineMatches(l, b));
        if (line) import('./modules/cart.js').then(m => m.updateQty(b.dataset.id, b.dataset.color || null, b.dataset.size || null, line.qty + 1));
      });
    });
    body.querySelectorAll('[data-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        const line = summary.lines.find(l => lineMatches(l, b));
        if (line) import('./modules/cart.js').then(m => m.updateQty(b.dataset.id, b.dataset.color || null, b.dataset.size || null, line.qty - 1));
      });
    });
    body.querySelectorAll('[data-remove]').forEach((b) => {
      b.addEventListener('click', () => {
        import('./modules/cart.js').then(m => m.removeItem(b.dataset.id, b.dataset.color || null, b.dataset.size || null));
      });
    });

    /* Enquiry handoff: stash the cart summary in sessionStorage (a fresh
       page load will lose module state, so we can't just pass it around). */
    const enquiryBtn = foot.querySelector('[data-enquiry]');
    if (enquiryBtn) {
      enquiryBtn.addEventListener('click', () => {
        const lines = summary.lines.map(l => {
          const meta = [l.color, l.size].filter(Boolean).join(' · ');
          return `- ${l.product.name}${meta ? ` (${meta})` : ''} × ${l.qty} — ${formatLKR(l.lineTotal)}`;
        });
        const msg = `Hi Monsoon — I'd like to order:\n\n${lines.join('\n')}\n\nSubtotal: ${formatLKR(summary.subtotal)} (${formatUSDApprox(summary.subtotal)})\n\nDelivery address, please:`;
        sessionStorage.setItem('monsoon:enquiry:v1', msg);
      });
    }
  }

  function lineMatches(line, btn) {
    return line.id === btn.dataset.id
      && (line.color ?? '') === btn.dataset.color
      && (line.size ?? '') === btn.dataset.size;
  }
}

/* ----- Scroll reveal -----
   Adds .is-visible to any [data-reveal] as it enters the viewport.
   CSS handles the transition; reduced-motion collapses it to 0.01ms
   (see base.css) so this is safe for users who opt out of motion. */
function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => io.observe(el));
}

/* ----- Boot ----- */
function boot() {
  initNav();
  initCartDrawer();
  initReveal();
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}

/* Export the drawer open so product.js can auto-open it after add. */
export function openCartDrawer() {
  const btn = document.querySelector('[data-cart-open]');
  if (btn) btn.click();
}