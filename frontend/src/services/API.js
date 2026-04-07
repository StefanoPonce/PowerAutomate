const API_URL = "http://localhost:4000/api/products";
 
// Mapea la respuesta de la BD al formato que usa el frontend
// BD devuelve: { id, name, desc, price, oldPrice, icon, badge, categoryId, category: { name } }
// Frontend necesita: { id, name, desc, price, oldPrice, icon, badge, cat, category }
function mapProduct(p) {
  return {
    id:       p.id,
    name:     p.name,
    desc:     p.desc        ?? "",
    price:    p.price,
    oldPrice: p.oldPrice    ?? null,
    icon:     p.icon        ?? "💊",
    badge:    p.badge       ?? null,
    stock:    p.stock       ?? 0,
    cat:      p.categoryId  ?? null,
    category: p.category?.name ?? "",
  };
}
 
// ── Obtener todos ────────────────────────────────────────────
export const getProducts = async () => {
  const res  = await fetch(API_URL);
  const data = await res.json();
  return Array.isArray(data) ? data.map(mapProduct) : [];
};
 
// ── Obtener uno ──────────────────────────────────────────────
export const getProduct = async (id) => {
  const res  = await fetch(`${API_URL}/${id}`);
  const data = await res.json();
  return mapProduct(data);
};
 
// ── Crear producto ───────────────────────────────────────────
export const createProduct = async (product) => {
  const res = await fetch(API_URL, {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(product),
  });
  const data = await res.json();
  return mapProduct(data);
};
 
// ── Actualizar producto ──────────────────────────────────────
export const updateProduct = async (id, product) => {
  const res = await fetch(`${API_URL}/${id}`, {
    method:  "PUT",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify(product),
  });
  const data = await res.json();
  return mapProduct(data);
};
 
// ── Eliminar producto ────────────────────────────────────────
export const deleteProduct = async (id) => {
  await fetch(`${API_URL}/${id}`, { method: "DELETE" });
};
 