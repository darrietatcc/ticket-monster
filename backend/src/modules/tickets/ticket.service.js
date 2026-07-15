const QRCode = require('qrcode');
const Ticket = require('./ticket.model');
const { generateTicketCode } = require('../../utils/qrToken');
const { sendMail } = require('../../config/mailer');

/**
 * Crea N tickets para una orden dentro de una sesión de transacción Mongo,
 * y devuelve los documentos creados (sin QR aún, eso se genera después
 * porque no es necesario que esté dentro de la transacción de escritura en BD).
 */
async function createTicketsForOrder({ order, event, session }) {
  const docs = [];

  for (let i = 0; i < order.cantidadTickets; i++) {
    const { uuid, qrPayload } = generateTicketCode();
    docs.push({
      orderId: order._id,
      eventId: event._id,
      userId: order.userId,
      codigoUuid: uuid,
      qrPayload,
      estado: 'emitido',
    });
  }

  const tickets = await Ticket.insertMany(docs, { session });
  return tickets;
}

/**
 * Genera la imagen QR (data URL base64 PNG) para un ticket dado.
 */
async function generateQrImage(ticket) {
  return QRCode.toDataURL(ticket.qrPayload, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 400,
  });
}

/**
 * Envía por correo los QR de todos los tickets de una orden.
 * Los QR van embebidos como imágenes inline (cid) en el HTML del correo.
 */
async function sendTicketsEmail({ user, event, tickets }) {
  const attachments = [];
  let ticketsHtml = '';

  for (const [index, ticket] of tickets.entries()) {
    const dataUrl = await generateQrImage(ticket);
    const base64 = dataUrl.split(',')[1];
    const cid = `qr-${ticket._id}`;

    attachments.push({
      filename: `ticket-${index + 1}.png`,
      content: Buffer.from(base64, 'base64'),
      cid,
    });

    ticketsHtml += `
      <div style="margin-bottom:24px;text-align:center;">
        <p style="font-size:14px;color:#555;margin:0 0 8px;">Ticket ${index + 1} de ${tickets.length}</p>
        <img src="cid:${cid}" width="220" height="220" alt="QR ticket" />
        <p style="font-size:12px;color:#999;margin-top:8px;">Código: ${ticket.codigoUuid}</p>
      </div>
    `;
  }

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;">
      <h2 style="color:#222;">¡Tu compra fue confirmada!</h2>
      <p>Hola ${user.nombre}, aquí tienes tus entradas para <strong>${event.nombre}</strong>.</p>
      <p style="color:#555;">📅 ${new Date(event.fecha).toLocaleString()} &nbsp;|&nbsp; 📍 ${event.lugar}</p>
      <hr style="border:none;border-top:1px solid #eee;margin:20px 0;" />
      ${ticketsHtml}
      <p style="font-size:12px;color:#aaa;">Presenta cada QR (uno por persona) en el ingreso al evento. También puedes verlos en tu perfil dentro de la app.</p>
    </div>
  `;

  await sendMail({
    to: user.email,
    subject: `Tus entradas para ${event.nombre}`,
    html,
    attachments,
  });
}

module.exports = { createTicketsForOrder, generateQrImage, sendTicketsEmail };
