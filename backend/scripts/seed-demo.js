/**
 * Datos de demo para probar la app: usuarios de cada rol + 22 eventos variados.
 *
 * Idempotente: usa upsert por email/nombre, asi que puedes correrlo las veces
 * que quieras sin duplicar. Ejecuta:  npm run seed:demo
 *
 * Requiere que MONGODB_URI apunte al Mongo persistente (npm run mongo). Con el
 * Mongo en memoria cada proceso crea su propia base y estos datos no llegarian
 * a la API.
 */
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB } = require('../src/config/db');
const User = require('../src/modules/users/user.model');
const Event = require('../src/modules/events/event.model');

const USUARIOS = [
  { nombre: 'Admin', email: 'admin@tickets.com', password: 'admin1234', rol: 'admin' },
  { nombre: 'Usuario Control', email: 'control@tickets.com', password: 'control1234', rol: 'control' },
  { nombre: 'Carla Núñez', email: 'carla@tickets.com', password: 'demo1234', rol: 'comprador' },
  { nombre: 'Diego Ramos', email: 'diego@tickets.com', password: 'demo1234', rol: 'comprador' },
  { nombre: 'Lucía Fernández', email: 'lucia@tickets.com', password: 'demo1234', rol: 'comprador' },
  { nombre: 'Marta Ibáñez', email: 'marta@tickets.com', password: 'demo1234', rol: 'control' },
];

// dias: dias desde hoy (negativo = evento pasado)
// vendidos: para provocar el estado "Agotado" cuando iguala a cupos
const EVENTOS = [
  { nombre: 'Concierto de Prueba', lugar: 'Auditorio Central', dias: 7, precio: 50000, cupos: 100, vendidos: 0 },
  { nombre: 'Festival Sonora 2026', lugar: 'Parque Metropolitano', dias: 14, precio: 120000, cupos: 500, vendidos: 320 },
  { nombre: 'Noche de Jazz', lugar: 'Teatro Colón', dias: 3, precio: 45000, cupos: 80, vendidos: 80 },
  { nombre: 'Stand Up: Risas Sueltas', lugar: 'Club La Comedia', dias: 10, precio: 35000, cupos: 120, vendidos: 45 },
  { nombre: 'Clásica bajo las estrellas', lugar: 'Jardín Botánico', dias: 21, precio: 60000, cupos: 200, vendidos: 12 },
  { nombre: 'Rock en el Muelle', lugar: 'Muelle Norte', dias: 30, precio: 95000, cupos: 800, vendidos: 640 },
  { nombre: 'Electrónica Sunset', lugar: 'Terraza Mirador', dias: 5, precio: 80000, cupos: 300, vendidos: 300 },
  { nombre: 'Teatro: El Sueño', lugar: 'Sala Menor', dias: 12, precio: 40000, cupos: 90, vendidos: 30 },
  { nombre: 'Ballet de Primavera', lugar: 'Teatro Municipal', dias: 25, precio: 70000, cupos: 250, vendidos: 88 },
  { nombre: 'Feria Gastronómica', lugar: 'Plaza Mayor', dias: 8, precio: 15000, cupos: 1000, vendidos: 410 },
  { nombre: 'Cine al Aire Libre', lugar: 'Parque del Río', dias: 4, precio: 12000, cupos: 150, vendidos: 60 },
  { nombre: 'Salsa Brava', lugar: 'Casa del Son', dias: 18, precio: 38000, cupos: 180, vendidos: 95 },
  { nombre: 'Indie Fest', lugar: 'Galpón 7', dias: 40, precio: 65000, cupos: 400, vendidos: 120 },
  { nombre: 'Ópera: La Traviata', lugar: 'Teatro Colón', dias: 35, precio: 150000, cupos: 300, vendidos: 210 },
  { nombre: 'Hip Hop Underground', lugar: 'Subsuelo Club', dias: 9, precio: 30000, cupos: 220, vendidos: 220 },
  { nombre: 'Reggae Sunset', lugar: 'Playa Sur', dias: 28, precio: 55000, cupos: 350, vendidos: 140 },
  { nombre: 'Maratón de la Ciudad', lugar: 'Av. Libertador', dias: 45, precio: 25000, cupos: 2000, vendidos: 890 },
  { nombre: 'Expo Tecnología', lugar: 'Centro de Convenciones', dias: 16, precio: 48000, cupos: 600, vendidos: 175 },
  { nombre: 'Tributo a los 80', lugar: 'Arena Sur', dias: 22, precio: 42000, cupos: 450, vendidos: 300 },
  { nombre: 'Folclore Nacional', lugar: 'Anfiteatro Abierto', dias: 33, precio: 28000, cupos: 380, vendidos: 65 },
  // Eventos ya pasados / cerrados -> estado "No disponible"
  { nombre: 'Concierto de Año Nuevo', lugar: 'Plaza Central', dias: -20, precio: 90000, cupos: 700, vendidos: 700, estado: 'cerrado' },
  { nombre: 'Festival de Invierno', lugar: 'Domo Norte', dias: -5, precio: 75000, cupos: 400, vendidos: 260, estado: 'cerrado' },
];

async function seedDemo() {
  await connectDB();

  const usuarios = {};
  for (const u of USUARIOS) {
    const passwordHash = await bcrypt.hash(u.password, 10);
    usuarios[u.email] = await User.findOneAndUpdate(
      { email: u.email },
      { nombre: u.nombre, email: u.email, passwordHash, rol: u.rol },
      { upsert: true, new: true }
    );
  }

  const admin = usuarios['admin@tickets.com'];

  for (const e of EVENTOS) {
    await Event.findOneAndUpdate(
      { nombre: e.nombre },
      {
        nombre: e.nombre,
        descripcion: `${e.nombre} — evento de demostración en ${e.lugar}.`,
        fecha: new Date(Date.now() + e.dias * 24 * 60 * 60 * 1000),
        lugar: e.lugar,
        precio: e.precio,
        cantidadDisponible: e.cupos,
        cantidadVendida: e.vendidos,
        estado: e.estado || 'activo',
        creadoPor: admin._id,
      },
      { upsert: true, new: true }
    );
  }

  const totalEventos = await Event.countDocuments();
  const totalUsuarios = await User.countDocuments();

  console.log('--- DATOS DE DEMO LISTOS ---');
  console.log(`Eventos: ${totalEventos} | Usuarios: ${totalUsuarios}`);
  console.log('');
  console.log('  admin@tickets.com    / admin1234     (admin)');
  console.log('  control@tickets.com  / control1234   (control)');
  console.log('  marta@tickets.com    / demo1234      (control)');
  console.log('  carla@tickets.com    / demo1234      (comprador)');
  console.log('  diego@tickets.com    / demo1234      (comprador)');
  console.log('  lucia@tickets.com    / demo1234      (comprador)');
  process.exit(0);
}

seedDemo().catch((err) => {
  console.error(err);
  process.exit(1);
});
