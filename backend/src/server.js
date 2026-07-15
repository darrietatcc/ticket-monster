require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[SERVER] API corriendo en http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[SERVER] Error fatal al iniciar:', err);
  process.exit(1);
});
