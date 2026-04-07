// src/services/auth.js
const API = "http://localhost:4000/api/auth";

const getToken = () => localStorage.getItem("fv_token");

function authHeaders() {
  return { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` };
}

// ── Registro ─────────────────────────────────────────────────
export async function register({ nombre, email, password, telefono }) {
  const res  = await fetch(`${API}/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ nombre, email, password, telefono }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  localStorage.setItem("fv_token", data.token);
  localStorage.setItem("fv_user",  JSON.stringify(data.user));
  return data.user;
}

// ── Login ────────────────────────────────────────────────────
export async function login({ email, password }) {
  const res  = await fetch(`${API}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  localStorage.setItem("fv_token", data.token);
  localStorage.setItem("fv_user",  JSON.stringify(data.user));
  return data.user;
}

// ── Logout ───────────────────────────────────────────────────
export function logout() {
  localStorage.removeItem("fv_token");
  localStorage.removeItem("fv_user");
}

// ── Usuario guardado (persiste entre recargas) ────────────────
export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem("fv_user")); } catch { return null; }
}

// ── Perfil completo desde la API ──────────────────────────────
export async function getMe() {
  const res  = await fetch(`${API}/me`, { headers: authHeaders() });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// ── Guardar dirección ────────────────────────────────────────
export async function saveDireccion(dir) {
  const res  = await fetch(`${API}/direccion`, { method: "POST", headers: authHeaders(), body: JSON.stringify(dir) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// ── Agregar método de pago ────────────────────────────────────
export async function addPago(pago) {
  const res  = await fetch(`${API}/pago`, { method: "POST", headers: authHeaders(), body: JSON.stringify(pago) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

// ── Eliminar método de pago ───────────────────────────────────
export async function deletePago(id) {
  await fetch(`${API}/pago/${id}`, { method: "DELETE", headers: authHeaders() });
}

// ── Checkout ──────────────────────────────────────────────────
export async function checkout({ items, total }) {
  const res  = await fetch(`${API}/checkout`, { method: "POST", headers: authHeaders(), body: JSON.stringify({ items, total }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
