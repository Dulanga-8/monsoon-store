# Monsoon

A storefront for a fictional Sri Lankan sportswear brand — built to demonstrate a real premium e-commerce frontend, not a tutorial clone.

**Live:** (deploy to Netlify after review — see Phase 4)
**Stack:** HTML, CSS, vanilla JS (ES modules). FastAPI + PostgreSQL arrive in Phase 3.

## The brief
Performance gear engineered for 32°C and 90% humidity. Every piece carries a *conditions spec* — tested-at temperature, fabric weight, dry time, and the place it was tested.

## What's built
- Design system with token-driven colour, type, spacing (`assets/css/tokens.css`)
- Six pages: Home, Shop, Product, Lookbook, Story, Contact
- Cart with localStorage persistence, drawer UI, focus trap, cross-tab sync
- Filter and sort state in the URL — bookmarkable, back-button-safe
- WCAG 2.1 AA throughout — skip link, focus rings, live regions, reduced-motion, contrast-checked
- Enquiry fallback since there's no backend yet

## What it proves
- Data, display, and UI are separated behind clear seams — swapping the frontend data layer for an API is a one-file change
- State is derived, never stored (cart subtotals, URL filters)
- Accessibility isn't retrofitted — it's in the tokens (`--color-on-action` exists because white-on-orange fails contrast)

## The decisions worth reading
- **Cart stores references, not copies.** Product details look up live so price changes propagate.
- **Line identity is `id|color|size`.** Two M's collapse; M and L don't.
- **URL is the source of truth for filters.** `history.pushState` on every change → back button walks filter history.
- **Semantic level ≠ visual size.** `h1` defaults to `h2` size; `.text-hero` opts in.
- **`.btn` is `min-height: 44px`.** Every action meets WCAG tap-target minimum for free.

## Accessibility
- WCAG 2.1 AA target. Focus-visible rings, `aria-live` on dynamic counts, `aria-pressed` on all toggle buttons, focus trap on the cart drawer, `inert` on closed dialogs, skip link, reduced-motion guard.
- Contrast: `--color-on-action` (ink on heat, ~5.2:1) deliberately chosen over white (fails at ~3.5:1).

## Running locally