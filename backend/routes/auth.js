// routes/auth.js
const express = require("express");
const bcrypt  = require("bcrypt");
const jwt     = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
 
const router = express.Router();
const prisma = new PrismaClient();
const JWT_SECRET  = process.env.JWT_SECRET || "farmaverde_secret_cambiar_en_prod";
const SALT_ROUNDS = 10;
 
// ── Middleware: verificar token ──────────────────────────────
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ error: "Token requerido." });
  const token = header.split(" ")[1];
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido o expirado." });
  }
}
 
// ── POST /api/auth/register ──────────────────────────────────
router.post("/register", async (req, res) => {
  const { nombre, email, password, telefono } = req.body;
  if (!nombre || !email || !password)
    return res.status(400).json({ error: "Nombre, email y contraseña son requeridos." });
  if (password.length < 6)
    return res.status(400).json({ error: "La contraseña debe tener al menos 6 caracteres." });
  try {
    const existe = await prisma.user.findUnique({ where: { email } });
    if (existe) return res.status(409).json({ error: "Ya existe una cuenta con ese correo." });
    const hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: { nombre, email, password: hash, telefono: telefono || null },
    });
    const token = jwt.sign({ id: user.id, email: user.email, nombre: user.nombre }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { id: user.id, nombre: user.nombre, email: user.email, telefono: user.telefono } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor." });
  }
});
 
// ── POST /api/auth/login ─────────────────────────────────────
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email y contraseña son requeridos." });
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    const token = jwt.sign({ id: user.id, email: user.email, nombre: user.nombre }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, nombre: user.nombre, email: user.email, telefono: user.telefono } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno del servidor." });
  }
});
 
// ── GET /api/auth/me ─────────────────────────────────────────
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        direccion: true,
        pagos: true,
        pedidos: {
          include: { items: { include: { producto: true } } },
          orderBy: { createdAt: "desc" },
        },
      },
    });
    if (!user) return res.status(404).json({ error: "Usuario no encontrado." });
    const { password, ...safe } = user;
    res.json(safe);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno." });
  }
});
 
// ── POST /api/auth/direccion ─────────────────────────────────
router.post("/direccion", authMiddleware, async (req, res) => {
  const { calle, ciudad, departamento, referencia } = req.body;
  if (!calle || !ciudad || !departamento)
    return res.status(400).json({ error: "Calle, ciudad y departamento son requeridos." });
  try {
    const dir = await prisma.direccion.upsert({
      where:  { userId: req.user.id },
      update: { calle, ciudad, departamento, referencia: referencia || null },
      create: { calle, ciudad, departamento, referencia: referencia || null, userId: req.user.id },
    });
    res.json(dir);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno." });
  }
});
 
// ── POST /api/auth/pago ──────────────────────────────────────
router.post("/pago", authMiddleware, async (req, res) => {
  const { tipo, nombre, ultimos4, expiracion } = req.body;
  if (!tipo || !nombre || !ultimos4 || !expiracion)
    return res.status(400).json({ error: "Todos los campos de pago son requeridos." });
  try {
    const pago = await prisma.metodoPago.create({
      data: { tipo, nombre, ultimos4, expiracion, userId: req.user.id },
    });
    res.status(201).json(pago);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Error interno." });
  }
});
 
// ── DELETE /api/auth/pago/:id ────────────────────────────────
router.delete("/pago/:id", authMiddleware, async (req, res) => {
  try {
    await prisma.metodoPago.deleteMany({
      where: { id: Number(req.params.id), userId: req.user.id },
    });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Error interno." });
  }
});
 
// ── POST /api/auth/checkout ──────────────────────────────────
// El frontend manda items con: { id, price, qty, name, icon, ... }
router.post("/checkout", authMiddleware, async (req, res) => {
  const { items, total } = req.body;
  if (!items || !items.length)
    return res.status(400).json({ error: "El carrito está vacío." });
 
  try {
    // 1. Obtener productos actuales con su stock
    const ids = items.map((i) => Number(i.id));
    const productos = await prisma.producto.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, stock: true },
    });
 
    // 2. Verificar que todos existen
    if (productos.length !== ids.length) {
      return res.status(400).json({ error: "Uno o más productos no existen." });
    }
 
    // 3. Verificar stock suficiente para cada producto
    const sinStock = [];
    for (const item of items) {
      const producto = productos.find((p) => p.id === Number(item.id));
      if (producto.stock < Number(item.qty)) {
        sinStock.push(`"${producto.name}" (stock disponible: ${producto.stock})`);
      }
    }
    if (sinStock.length > 0) {
      return res.status(400).json({
        error: `Stock insuficiente para: ${sinStock.join(", ")}.`,
      });
    }
 
    // 4. Crear el pedido y descontar stock en una transacción atómica
    //    (si algo falla, todo se revierte — nunca queda stock inconsistente)
    const pedido = await prisma.$transaction(async (tx) => {
      // Crear el pedido con sus items
      const nuevoPedido = await tx.pedido.create({
        data: {
          total:  Number(total),
          userId: req.user.id,
          items: {
            create: items.map((i) => ({
              cantidad:   Number(i.qty),
              precio:     Number(i.price),
              productoId: Number(i.id),
            })),
          },
        },
        include: { items: true },
      });
 
      // Descontar stock de cada producto comprado
      await Promise.all(
        items.map((i) =>
          tx.producto.update({
            where: { id: Number(i.id) },
            data:  { stock: { decrement: Number(i.qty) } },
          })
        )
      );
 
      return nuevoPedido;
    });
 
    res.status(201).json(pedido);
  } catch (err) {
    console.error("Error en checkout:", err);
    res.status(500).json({ error: "Error interno al procesar el pedido." });
  }
});
 
module.exports = { router, authMiddleware };
 