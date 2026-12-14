const API_BASE = "https://monsoon-store-7b6f5.containers.snapdeploy.app/api";

export const LKR_PER_USD = 305;

let PRODUCTS = [];
let CATEGORIES = [];

console.log("⏳ Loading products — if backend was asleep, this can take up to 90–120s…");

try {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 180000); // 3 minutes for cold start

  const [resProducts, resCategories] = await Promise.all([
    fetch(`${API_BASE}/products`, { signal: controller.signal }),
    fetch(`${API_BASE}/categories`, { signal: controller.signal })
  ]);
  clearTimeout(timer);

  if (!resProducts.ok || !resCategories.ok) throw new Error("API error");

  PRODUCTS = await resProducts.json();
  CATEGORIES = await resCategories.json();
  console.log(`✅ Loaded ${PRODUCTS.length} products`);
} catch (error) {
  console.error("❌ Failed to load products:", error);
}

export { PRODUCTS, CATEGORIES };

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