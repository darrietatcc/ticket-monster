const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    cantidadTickets: { type: Number, required: true, min: 1 },
    precioUnitario: { type: Number, required: true },
    total: { type: Number, required: true },
    estadoPago: {
      type: String,
      enum: ['pendiente', 'pagado', 'cancelado'],
      default: 'pendiente',
    },
    referenciaPago: { type: String, default: null }, // id de la pasarela de pago cuando se integre
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
