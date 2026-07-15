const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    rol: {
      type: String,
      enum: ['comprador', 'control', 'admin'],
      default: 'comprador',
    },
    // Si rol === 'control', a qué eventos puede escanear.
    // Vacío o no definido + rol control => puede escanear cualquier evento (ajustar según negocio).
    eventosAsignados: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
  },
  { timestamps: true }
);

userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id,
    nombre: this.nombre,
    email: this.email,
    rol: this.rol,
  };
};

module.exports = mongoose.model('User', userSchema);
