const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  // Si no hay configuración SMTP, se usa un transporte "stream" que solo
  // imprime el correo en consola (útil para desarrollo sin credenciales reales).
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.warn('[MAILER] SMTP no configurado. Los correos se imprimirán en consola (modo dev).');
    transporter = nodemailer.createTransport({ streamTransport: true, newline: 'unix', buffer: true });
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  return transporter;
}

async function sendMail({ to, subject, html, attachments }) {
  const t = getTransporter();
  const info = await t.sendMail({
    from: process.env.SMTP_FROM || 'Tickets App <no-reply@tickets-app.com>',
    to,
    subject,
    html,
    attachments,
  });

  if (info.message) {
    // Modo stream (dev): mostramos el correo "enviado" en consola
    console.log('--- EMAIL (modo dev, no enviado realmente) ---');
    console.log(info.message.toString());
    console.log('-----------------------------------------------');
  }

  return info;
}

module.exports = { sendMail };
