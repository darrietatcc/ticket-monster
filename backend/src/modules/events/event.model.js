const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    descripcion: { type: String, default: '' },
    fecha: { type: Date, required: true },
    lugar: { type: String, required: true },
    precio: { type: Number, required: true, min: 0 },
    cantidadDisponible: { type: Number, required: true, min: 0 },
    cantidadVendida: { type: Number, default: 0, min: 0 },
    imagen: { type: String, default: '' },
    estado: {
      type: String,
      enum: ['activo', 'cerrado'],
      default: 'activo',
    },
    creadoPor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

eventSchema.virtual('cuposDisponibles').get(function () {
  return this.cantidadDisponible - this.cantidadVendida;
});

eventSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
