const mongoose = require('mongoose');

/**
 * Conecta a MongoDB. Si no hay MONGODB_URI definida en el entorno,
 * levanta automáticamente un servidor Mongo EN MEMORIA (mongodb-memory-server).
 * Esto permite correr todo el proyecto para desarrollo/demo sin instalar Mongo real.
 */
async function connectDB() {
  const uriFromEnv = process.env.MONGODB_URI;

  let uri = uriFromEnv;

  if (!uri) {
    // Modo emulado: solo se debe usar en desarrollo, nunca en producción.
    // Se levanta como replica set de un solo nodo porque las transacciones
    // (usadas para garantizar atomicidad en la creación de órdenes+tickets)
    // requieren replica set, incluso en Mongo emulado.
    const { MongoMemoryReplSet } = require('mongodb-memory-server');
    const mem = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    uri = mem.getUri();
    console.log('[DB] MONGODB_URI no definida. Usando Mongo EMULADO en memoria (replica set).');
    console.log(`[DB] URI en memoria: ${uri}`);
  }

  await mongoose.connect(uri, {
    // Mongoose 8 ya no requiere useNewUrlParser/useUnifiedTopology
  });

  console.log('[DB] Conectado correctamente a MongoDB.');
}

module.exports = { connectDB };
