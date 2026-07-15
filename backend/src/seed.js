require('dotenv').config();
const bcrypt = require('bcryptjs');
const { connectDB } = require('./config/db');
const User = require('./modules/users/user.model');
const Event = require('./modules/events/event.model');

async function seed() {
  await connectDB();

  const passwordHash = await bcrypt.hash('admin1234', 10);

  const admin = await User.findOneAndUpdate(
    { email: 'admin@tickets.com' },
    { nombre: 'Admin', email: 'admin@tickets.com', passwordHash, rol: 'admin' },
    { upsert: true, new: true }
  );

  const controlHash = await bcrypt.hash('control1234', 10);
  const control = await User.findOneAndUpdate(
    { email: 'control@tickets.com' },
    { nombre: 'Usuario Control', email: 'control@tickets.com', passwordHash: controlHash, rol: 'control' },
    { upsert: true, new: true }
  );

  const evento = await Event.findOneAndUpdate(
    { nombre: 'Concierto de Prueba' },
    {
      nombre: 'Concierto de Prueba',
      descripcion: 'Evento de demostración para el sistema de tickets',
      fecha: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      lugar: 'Auditorio Central',
      precio: 50000,
      cantidadDisponible: 100,
      creadoPor: admin._id,
    },
    { upsert: true, new: true }
  );

  console.log('--- SEED COMPLETADO ---');
  console.log('Admin:   admin@tickets.com   / admin1234');
  console.log('Control: control@tickets.com / control1234');
  console.log('Evento:', evento.nombre, evento._id.toString());
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
