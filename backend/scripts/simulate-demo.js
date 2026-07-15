/**
 * Simulación de caso de uso completo contra el backend corriendo en :4100.
 *
 * Flujo: admin crea eventos -> compradores se registran y compran tickets
 * -> se intenta una sobreventa (debe fallar) -> control escanea QRs en puerta
 * (ingreso OK, reingreso rechazado, QR falso rechazado).
 *
 * Uso: node scripts/simulate-demo.js <MONGODB_URI-del-servidor>
 * (la URI sale del log del server: "[DB] URI en memoria: ...")
 * Se necesita la URI porque admin/control no pueden crearse por registro público.
 */
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../src/modules/users/user.model');
const Ticket = require('../src/modules/tickets/ticket.model');

const API = 'http://localhost:' + (process.env.PORT || 4100);

function signUuid(uuid) {
  return crypto.createHmac('sha256', process.env.QR_SIGNING_SECRET).update(uuid).digest('hex');
}

async function api(method, path, body, token) {
  const res = await fetch(API + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, ...json };
}

async function loginOrRegister(nombre, email, password) {
  const reg = await api('POST', '/api/auth/register', { nombre, email, password });
  if (reg.status === 201) return reg.data.token;
  const log = await api('POST', '/api/auth/login', { email, password });
  return log.data.token;
}

const days = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function main() {
  const uri = process.argv[2];
  if (!uri) {
    console.error('Uso: node scripts/simulate-demo.js <MONGODB_URI>');
    process.exit(1);
  }
  await mongoose.connect(uri);

  // ---- 1. Usuarios de staff (directo en BD: el registro público solo crea rol comprador)
  await User.findOneAndUpdate(
    { email: 'admin@tickets.com' },
    { nombre: 'Admin Demo', email: 'admin@tickets.com', passwordHash: await bcrypt.hash('admin1234', 10), rol: 'admin' },
    { upsert: true }
  );
  await User.findOneAndUpdate(
    { email: 'control@tickets.com' },
    { nombre: 'Control Puerta 1', email: 'control@tickets.com', passwordHash: await bcrypt.hash('control1234', 10), rol: 'control' },
    { upsert: true }
  );
  console.log('[1] Staff listo: admin@tickets.com/admin1234 y control@tickets.com/control1234');

  // ---- 2. Admin crea eventos
  const adminLogin = await api('POST', '/api/auth/login', { email: 'admin@tickets.com', password: 'admin1234' });
  const adminToken = adminLogin.data.token;

  const eventDefs = [
    { nombre: 'Concierto Rock Andino 2026', descripcion: 'Festival con bandas locales e internacionales', fecha: days(14), lugar: 'Estadio Nacional', precio: 85000, cantidadDisponible: 500 },
    { nombre: 'Tech Summit LATAM', descripcion: 'Conferencia de tecnología: IA, cloud y desarrollo', fecha: days(30), lugar: 'Centro de Convenciones', precio: 120000, cantidadDisponible: 200 },
    { nombre: 'Obra: La Casa de Bernarda Alba', descripcion: 'Teatro clásico en sala íntima', fecha: days(7), lugar: 'Teatro Municipal', precio: 45000, cantidadDisponible: 80 },
    { nombre: 'Meetup DevOps (aforo reducido)', descripcion: 'Charla técnica con cupos muy limitados', fecha: days(3), lugar: 'Coworking Central', precio: 10000, cantidadDisponible: 5 },
  ];

  const events = [];
  for (const def of eventDefs) {
    const r = await api('POST', '/api/events', def, adminToken);
    if (r.status !== 201 && r.status !== 200) throw new Error(`Creando evento ${def.nombre}: ${r.status} ${r.message}`);
    events.push(r.data);
    console.log(`[2] Evento creado: ${r.data.nombre} (${r.data.cantidadDisponible} cupos, $${r.data.precio})`);
  }
  const [concierto, summit, teatro, meetup] = events;

  // ---- 3. Compradores se registran y compran
  const ana = await loginOrRegister('Ana Torres', 'ana@example.com', 'ana12345');
  const bruno = await loginOrRegister('Bruno Díaz', 'bruno@example.com', 'bruno12345');
  const carla = await loginOrRegister('Carla Ruiz', 'carla@example.com', 'carla12345');
  console.log('[3] Compradores registrados: ana, bruno, carla (password: <nombre>12345)');

  const compras = [
    ['Ana', ana, concierto, 2],
    ['Ana', ana, teatro, 1],
    ['Bruno', bruno, concierto, 3],
    ['Bruno', bruno, summit, 2],
    ['Carla', carla, meetup, 3],
    ['Carla', carla, summit, 1],
  ];
  for (const [quien, token, evento, cant] of compras) {
    const r = await api('POST', '/api/orders', { eventId: evento._id, cantidadTickets: cant }, token);
    if (r.status >= 400) throw new Error(`Orden de ${quien} en ${evento.nombre}: ${r.status} ${r.message}`);
    console.log(`[4] ${quien} compró ${cant} ticket(s) para "${evento.nombre}" — total $${r.data.order?.total ?? r.data.total ?? '?'}`);
  }

  // ---- 4. Intento de sobreventa: al meetup (5 cupos) le quedan 2 y Bruno pide 4
  const overbuy = await api('POST', '/api/orders', { eventId: meetup._id, cantidadTickets: 4 }, bruno);
  console.log(`[5] Sobreventa simulada en "${meetup.nombre}": HTTP ${overbuy.status} -> "${overbuy.message}" (esperado: rechazo 409)`);
  const okBuy = await api('POST', '/api/orders', { eventId: meetup._id, cantidadTickets: 2 }, bruno);
  console.log(`[5] Bruno compra los 2 cupos restantes: HTTP ${okBuy.status} -> evento agotado`);

  // ---- 5. Control escanea en puerta
  const ctrlLogin = await api('POST', '/api/auth/login', { email: 'control@tickets.com', password: 'control1234' });
  const ctrlToken = ctrlLogin.data.token;

  const anaUser = await User.findOne({ email: 'ana@example.com' });
  const anaTicket = await Ticket.findOne({ userId: anaUser._id, estado: 'emitido' });
  const qrPayload = `${anaTicket.codigoUuid}.${signUuid(anaTicket.codigoUuid)}`;

  const scan1 = await api('POST', '/api/scan', { qrPayload }, ctrlToken);
  console.log(`[6] Scan ticket de Ana: HTTP ${scan1.status} -> ${scan1.data?.resultado ?? scan1.message}`);
  const scan2 = await api('POST', '/api/scan', { qrPayload }, ctrlToken);
  console.log(`[6] Re-scan del mismo ticket: HTTP ${scan2.status} -> "${scan2.message}" (esperado: ya ingresado)`);
  const scanFake = await api('POST', '/api/scan', { qrPayload: `${crypto.randomUUID()}.${'0'.repeat(64)}` }, ctrlToken);
  console.log(`[6] Scan de QR falsificado: HTTP ${scanFake.status} -> "${scanFake.message}" (esperado: QR inválido)`);

  // ---- Resumen
  const list = await api('GET', '/api/events');
  console.log('\n--- RESUMEN DE EVENTOS ---');
  for (const e of list.data) {
    console.log(`  ${e.nombre}: ${e.cantidadVendida}/${e.cantidadDisponible} vendidos (${e.cantidadDisponible - e.cantidadVendida} libres) [${e.estado}]`);
  }
  const totalTickets = await Ticket.countDocuments();
  const ingresados = await Ticket.countDocuments({ estado: 'ingresado' });
  console.log(`  Tickets emitidos: ${totalTickets} | ya ingresados: ${ingresados}`);

  await mongoose.disconnect();
  console.log('\n--- SIMULACIÓN COMPLETADA ---');
}

main().catch((err) => {
  console.error('ERROR:', err.message);
  process.exit(1);
});
