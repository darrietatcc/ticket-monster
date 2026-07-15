const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // uuid único que identifica al ticket (va dentro del QR junto a la firma)
    codigoUuid: { type: String, required: true, unique: true },
    // payload completo firmado que efectivamente se codifica en el QR ("uuid.firma")
    qrPayload: { type: String, required: true },

    estado: {
      type: String,
      enum: ['emitido', 'ingresado', 'anulado'],
      default: 'emitido',
    },

    fechaIngreso: { type: Date, default: null },
    escaneadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);
