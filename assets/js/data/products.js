/* ==========================================================================
   MONSOON — products.js (API-BACKED)
   The seam is complete. The hardcoded array is gone.
   This file now fetches from the FastAPI backend running on port 8000.
   ========================================================================== */

const API_BASE = "https://monsoon-store-7b6f5.containers.snapdeploy.app/api";

export const LKR_PER_USD = 305;

// These are now populated dynamically by the fetch below.
let PRODUCTS = [];
let CATEGORIES = [];

// --- THE SEAM SWAP ---
// Top-level await pauses this module until the API responds.
// By the time any page imports getById() or getFeatured(), the data is ready.
try {
  const [resProducts, resCategories] = await Promise.all([
    fetch(`${API_BASE}/products`),
    fetch(`${API_BASE}/categories`)
  ]);

  if (!resProducts.ok || !resCategories.ok) throw new Error("API responded with an error");

  PRODUCTS = await resProducts.json();
  CATEGORIES = await resCategories.json();
  
  console.log(`✅ Loaded ${PRODUCTS.length} products from the Python API.`);
} catch (error) {
  console.error("❌ Failed to load products from API:", error);
  // Optional: You could set a fallback array here, but crashing loudly in dev is better.
}

export { PRODUCTS, CATEGORIES };

/* ------------------------------------------------------------------
   Accessors — exactly the same signatures as before.
   The pages don't know (or care) that the data came from the internet.
   ------------------------------------------------------------------ */

export function getById(id) {
  return PRODUCTS.find((p) => p.id === id) ?? null;
}

export function getFeatured() {
  return PRODUCTS.filter((p) => p.featured);
}

export function getByCategory(categoryId) {
  if (!categoryId || categoryId === 'all') return PRODUCTS.slice();
  return PRODUCTS.filter((p) => p.category === categoryId);
}

export function getCategoryLabel(categoryId) {
  return CATEGORIES.find((c) => c.id === categoryId)?.label ?? categoryId;
}