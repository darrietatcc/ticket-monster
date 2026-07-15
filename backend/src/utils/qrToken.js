const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

/**
 * IMPORTANTE (seguridad):
 * El QR NUNCA debe contener datos del evento/usuario en texto plano editable.
 * Cada ticket tiene un UUID único + una firma HMAC generada con un secreto
 * que solo conoce el backend. El contenido final del QR es: "<uuid>.<firma>"
 *
 * Al escanear, el backend:
 *   1. separa uuid y firma
 *   2. recalcula la firma esperada para ese uuid
 *   3. compara con comparación segura (timing-safe)
 *   4. solo si coincide, busca el ticket en la base de datos
 *
 * Esto evita que alguien fabrique un QR válido sin conocer QR_SIGNING_SECRET.
 */

function generateTicketCode() {
  const uuid = uuidv4();
  const signature = signUuid(uuid);
  return { uuid, signature, qrPayload: `${uuid}.${signature}` };
}

function signUuid(uuid) {
  const secret = process.env.QR_SIGNING_SECRET;
  if (!secret) throw new Error('QR_SIGNING_SECRET no está configurado en el entorno');
  return crypto.createHmac('sha256', secret).update(uuid).digest('hex');
}

/**
 * Verifica el payload leído desde la cámara.
 * @returns {{ valid: boolean, uuid: string|null }}
 */
function verifyQrPayload(payload) {
  if (!payload || typeof payload !== 'string' || !payload.includes('.')) {
    return { valid: false, uuid: null };
  }

  const [uuid, signature] = payload.split('.');
  if (!uuid || !signature) return { valid: false, uuid: null };

  const expected = signUuid(uuid);

  const a = Buffer.from(signature, 'hex');
  const b = Buffer.from(expected, 'hex');

  if (a.length !== b.length) return { valid: false, uuid: null };
  const isValid = crypto.timingSafeEqual(a, b);

  return { valid: isValid, uuid: isValid ? uuid : null };
}

module.exports = { generateTicketCode, verifyQrPayload };
