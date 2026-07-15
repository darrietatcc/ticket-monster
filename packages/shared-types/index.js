/**
 * @file Definiciones de tipos compartidos entre /apps/web y /apps/mobile.
 * Se usan como JSDoc typedefs (proyecto en JS, no TS) para tener autocompletado
 * y una única fuente de verdad sobre la forma de los datos que devuelve la API.
 */

/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} nombre
 * @property {string} email
 * @property {'comprador'|'control'|'admin'} rol
 */

/**
 * @typedef {Object} EventItem
 * @property {string} _id
 * @property {string} nombre
 * @property {string} descripcion
 * @property {string} fecha
 * @property {string} lugar
 * @property {number} precio
 * @property {number} cantidadDisponible
 * @property {number} cantidadVendida
 * @property {number} cuposDisponibles
 * @property {string} imagen
 * @property {'activo'|'cerrado'} estado
 */

/**
 * @typedef {Object} Order
 * @property {string} _id
 * @property {string} userId
 * @property {string} eventId
 * @property {number} cantidadTickets
 * @property {number} total
 * @property {'pendiente'|'pagado'|'cancelado'} estadoPago
 */

/**
 * @typedef {Object} Ticket
 * @property {string} _id
 * @property {string} orderId
 * @property {EventItem|string} eventId
 * @property {string} userId
 * @property {string} codigoUuid
 * @property {'emitido'|'ingresado'|'anulado'} estado
 * @property {string|null} fechaIngreso
 */

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success
 * @property {string} message
 * @property {*} data
 */

module.exports = {}; // Este archivo solo aporta los typedefs de arriba vía JSDoc.
