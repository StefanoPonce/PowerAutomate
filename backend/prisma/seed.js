// prisma/seed.js
// Ejecutar con: npx prisma db seed
 
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
 
async function main() {
  // ─── Limpiar tablas en orden correcto ───────────────────
  await prisma.itemPedido.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.producto.deleteMany();
  await prisma.category.deleteMany();
 
  // ─── Categorías ─────────────────────────────────────────
  const categorias = await Promise.all([
    prisma.category.create({ data: { id: 1, name: "Medicamentos",  icon: "💊", count: 248 } }),
    prisma.category.create({ data: { id: 2, name: "Diagnóstico",   icon: "🩺", count: 85  } }),
    prisma.category.create({ data: { id: 3, name: "Natural",       icon: "🌿", count: 132 } }),
    prisma.category.create({ data: { id: 4, name: "Vitaminas",     icon: "💉", count: 94  } }),
    prisma.category.create({ data: { id: 5, name: "Dermatología",  icon: "🧴", count: 67  } }),
    prisma.category.create({ data: { id: 6, name: "Pediatría",     icon: "👶", count: 53  } }),
    prisma.category.create({ data: { id: 7, name: "Cardiología",   icon: "❤️", count: 41  } }),
    prisma.category.create({ data: { id: 8, name: "Dental",        icon: "🦷", count: 38  } }),
  ]);
  console.log(`✅ ${categorias.length} categorías creadas`);
 
  // ─── Productos ──────────────────────────────────────────
  const productos = await prisma.producto.createMany({
    data: [
      // ── Medicamentos (cat 1) ──
      { name: "Paracetamol 500mg",   desc: "Analgésico y antipirético de acción rápida. Caja x 20 tabletas.", price: 45.00,  oldPrice: null,  icon: "💊", badge: null,   stock: 50, categoryId: 1 },
      { name: "Ibuprofeno 400mg",    desc: "Antiinflamatorio no esteroideo para dolor e inflamación.",          price: 62.50,  oldPrice: 75.00, icon: "💊", badge: "sale", stock: 30, categoryId: 1 },
      { name: "Amoxicilina 500mg",   desc: "Antibiótico de amplio espectro. Requiere receta médica.",           price: 110.00, oldPrice: null,  icon: "💊", badge: "rx",   stock: 20, categoryId: 1 },
      { name: "Loratadina 10mg",     desc: "Antihistamínico para alergias sin somnolencia. Caja x 10.",         price: 38.00,  oldPrice: null,  icon: "💊", badge: null,   stock: 50, categoryId: 1 },
      { name: "Metformina 850mg",    desc: "Control de glucemia en diabetes tipo 2. Con receta.",               price: 95.00,  oldPrice: null,  icon: "💊", badge: "rx",   stock: 20, categoryId: 1 },
      { name: "Omeprazol 20mg",      desc: "Protector gástrico para gastritis y reflujo. Caja x 14.",           price: 78.00,  oldPrice: 90.00, icon: "💊", badge: "sale", stock: 30, categoryId: 1 },
 
      // ── Diagnóstico (cat 2) ──
      { name: "Tensiómetro Digital", desc: "Medición automática de presión arterial para uso doméstico.",       price: 850.00, oldPrice: null,   icon: "🩺", badge: "new",  stock: 40, categoryId: 2 },
      { name: "Glucómetro Premium",  desc: "Control de glucosa con memoria para 500 lecturas.",                 price: 620.00, oldPrice: 720.00, icon: "🩺", badge: "sale", stock: 30, categoryId: 2 },
      { name: "Termómetro Digital",  desc: "Lectura en 10 segundos. Apto para toda la familia.",               price: 145.00, oldPrice: null,   icon: "🌡️", badge: null,  stock: 50, categoryId: 2 },
      { name: "Oxímetro de Pulso",   desc: "Mide saturación de oxígeno y frecuencia cardíaca.",                price: 390.00, oldPrice: 450.00, icon: "🩺", badge: "sale", stock: 30, categoryId: 2 },
 
      // ── Natural (cat 3) ──
      { name: "Equinácea & Propóleo",  desc: "Refuerza el sistema inmunológico. 60 cápsulas vegetales.",       price: 180.00, oldPrice: null,   icon: "🌿", badge: "new",  stock: 40, categoryId: 3 },
      { name: "Manzanilla Orgánica",   desc: "Té relajante y digestivo. 20 sobres premium.",                   price: 55.00,  oldPrice: null,   icon: "🌿", badge: null,   stock: 50, categoryId: 3 },
      { name: "Aloe Vera Gel Puro",    desc: "100% natural, sin parabenos. Hidratación y cicatrización.",       price: 125.00, oldPrice: 150.00, icon: "🌿", badge: "sale", stock: 30, categoryId: 3 },
      { name: "Jengibre & Cúrcuma",    desc: "Antiinflamatorio natural. 90 cápsulas de alta concentración.",   price: 210.00, oldPrice: null,   icon: "🌿", badge: null,   stock: 50, categoryId: 3 },
 
      // ── Vitaminas (cat 4) ──
      { name: "Vitamina C 1000mg",   desc: "Antioxidante premium con zinc y rosa mosqueta. x 60.",             price: 195.00, oldPrice: 240.00, icon: "🍊", badge: "sale", stock: 30, categoryId: 4 },
      { name: "Vitamina D3 2000 UI", desc: "Esencial para huesos e inmunidad. 90 cápsulas blandas.",           price: 165.00, oldPrice: null,   icon: "☀️", badge: null,   stock: 50, categoryId: 4 },
      { name: "Complejo B",          desc: "8 vitaminas del grupo B para energía y sistema nervioso.",          price: 145.00, oldPrice: null,   icon: "💊", badge: "new",  stock: 40, categoryId: 4 },
      { name: "Omega 3 Fish Oil",    desc: "1000mg EPA + DHA. Corazón y articulaciones sanos. x 90.",          price: 285.00, oldPrice: 380.00, icon: "🐟", badge: "sale", stock: 30, categoryId: 4 },
 
      // ── Dermatología (cat 5) ──
      { name: "Protector Solar SPF 50+",     desc: "Protección UVA/UVB sin dejar residuo blanco. 75ml.",       price: 220.00, oldPrice: 260.00, icon: "🧴", badge: "sale", stock: 30, categoryId: 5 },
      { name: "Crema Hidratante Urea 10%",   desc: "Tratamiento intensivo para piel seca y escamosa.",          price: 175.00, oldPrice: null,   icon: "🧴", badge: null,   stock: 50, categoryId: 5 },
      { name: "Gel Antiacné Benzac",         desc: "Peróxido de benzoilo 5%. Reduce imperfecciones en 48h.",   price: 135.00, oldPrice: null,   icon: "🧴", badge: "new",  stock: 40, categoryId: 5 },
 
      // ── Pediatría (cat 6) ──
      { name: "Paracetamol Infantil",       desc: "Suspensión 150mg/5ml. Sabor fresa. Frasco 60ml.",           price: 55.00,  oldPrice: 68.00, icon: "👶", badge: "sale", stock: 30, categoryId: 6 },
      { name: "Vitaminas Infantiles Gummy", desc: "Multivitamínico masticable con Omega 3. x 60 gomitas.",      price: 185.00, oldPrice: null,  icon: "🍬", badge: "new",  stock: 40, categoryId: 6 },
      { name: "Suero Oral Pedialyte",       desc: "Rehidratación oral con electrolitos. Sabor manzana. 1L.",    price: 75.00,  oldPrice: null,  icon: "💧", badge: null,   stock: 50, categoryId: 6 },
 
      // ── Cardiología (cat 7) ──
      { name: "Atenolol 50mg",      desc: "Betabloqueador para hipertensión. Requiere receta.",                 price: 88.00,  oldPrice: null,   icon: "❤️", badge: "rx",   stock: 20, categoryId: 7 },
      { name: "Aspirina Cardio 100mg", desc: "Prevención cardiovascular. Cubierta entérica. x 30.",            price: 72.00,  oldPrice: 85.00,  icon: "❤️", badge: "sale", stock: 30, categoryId: 7 },
      { name: "Colágeno + Magnesio", desc: "Soporte articular y cardíaco. 60 comprimidos.",                     price: 235.00, oldPrice: null,   icon: "💪", badge: null,   stock: 50, categoryId: 7 },
 
      // ── Dental (cat 8) ──
      { name: "Enjuague Bucal Clorhexidina", desc: "Antiséptico oral de uso profesional. 500ml.",              price: 98.00,  oldPrice: null,   icon: "🦷", badge: null,   stock: 50, categoryId: 8 },
      { name: "Pasta Blanqueadora Sensodyne", desc: "Blanqueamiento suave para dientes sensibles. 100g.",       price: 115.00, oldPrice: 130.00, icon: "🦷", badge: "sale", stock: 30, categoryId: 8 },
      { name: "Hilo Dental Premium",          desc: "Con flúor y cera natural. 50m. Pack x 3 unidades.",       price: 65.00,  oldPrice: null,   icon: "🦷", badge: "new",  stock: 40, categoryId: 8 },
    ],
  });
 
  console.log(`✅ ${productos.count} productos creados`);
}
 
main()
  .catch((e) => {
    console.error("❌ Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
 