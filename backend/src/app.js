const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const eventRoutes = require('./modules/events/event.routes');
const orderRoutes = require('./modules/orders/order.routes');
const ticketRoutes = require('./modules/tickets/ticket.routes');
const scanRoutes = require('./modules/scan/scan.routes');

const { errorHandler } = require('./middlewares/error.middleware');
const { fail } = require('./utils/apiResponse');

const app = express();

app.use(helmet());
// CLIENT_URL admite varios origenes separados por coma (web y mobile)
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : '*' }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/scan', scanRoutes);

// 404 para rutas no encontradas
app.use((req, res) => fail(res, 'Ruta no encontrada', 404));

// Manejador de errores centralizado (siempre al final)
app.use(errorHandler);

module.exports = app;
