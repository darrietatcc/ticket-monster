# Backend - Sistema de Tickets con QR

API REST en Node.js + Express + MongoDB (Mongoose), pensada para ser consumida
tanto por la web (Vue3 + Vuetify) como por la app móvil (Vue3 + Vuetify + Capacitor).

## Instalación

```bash
cd backend
npm install
cp .env.example .env
```

Genera dos secretos aleatorios y ponlos en `.env` (`JWT_SECRET` y `QR_SIGNING_SECRET`):

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Ejecutar en modo desarrollo (Mongo EMULADO en memoria)

Si dejas `MONGODB_URI` vacío en `.env`, el backend levanta automáticamente un
**MongoDB en memoria con replica set** (soporta transacciones), ideal para
desarrollar sin instalar Mongo real. Los datos se pierden al reiniciar el proceso.

```bash
npm run dev
```

Para poblar con datos de prueba (usuario admin, usuario control y un evento):

```bash
npm run seed
```

Credenciales de prueba creadas por el seed:
- **Admin:** admin@tickets.com / admin1234
- **Control:** control@tickets.com / control1234

> ⚠️ El seed y el server son procesos distintos: si usas Mongo emulado en
> memoria, corre el seed y el server en el mismo proceso o, más simple,
> configura una `MONGODB_URI` real (ver abajo) para que ambos compartan datos.

## Ejecutar con Mongo real (recomendado también para producción)

Define en `.env`:

```
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/tickets-app
```

Mongo Atlas ya corre como replica set por defecto, así que las transacciones
(atomicidad en compras) funcionan sin configuración adicional.

## Configurar envío de correos

Si no configuras `SMTP_*` en `.env`, los correos NO se envían realmente:
se imprimen en la consola del servidor (modo desarrollo), para que puedas
ver el HTML generado sin necesidad de credenciales SMTP.

Para Gmail, usa una "contraseña de aplicación" (no tu contraseña normal) en `SMTP_PASS`.

## Endpoints principales

| Método | Ruta                     | Auth               | Descripción                                  |
|--------|--------------------------|---------------------|-----------------------------------------------|
| POST   | /api/auth/register       | pública             | Registro de comprador                         |
| POST   | /api/auth/login          | pública             | Login, devuelve JWT                           |
| GET    | /api/auth/me             | requerida           | Perfil del usuario autenticado                |
| GET    | /api/events              | pública             | Listar eventos activos                        |
| GET    | /api/events/:id          | pública             | Detalle de un evento                          |
| POST   | /api/events              | admin               | Crear evento                                  |
| PATCH  | /api/events/:id          | admin               | Editar evento                                 |
| POST   | /api/orders               | usuario autenticado | Comprar tickets (atómico) + envía email       |
| GET    | /api/orders/:id           | dueño / admin        | Detalle de una orden                          |
| GET    | /api/tickets/mine          | usuario autenticado | Tickets del perfil del usuario                |
| GET    | /api/tickets/:id           | dueño / admin        | Detalle de un ticket                          |
| GET    | /api/tickets/:id/qr        | dueño / admin        | Imagen QR (base64) de un ticket               |
| POST   | /api/scan                  | control / admin      | Escanea un QR y marca ingreso (atómico)       |
| GET    | /api/users                 | admin                 | Listar usuarios                               |
| PATCH  | /api/users/:id/role        | admin                 | Asignar rol (comprador/control/admin)         |

Todas las respuestas siguen el formato:

```json
{ "success": true, "message": "...", "data": { } }
```

## Flujo de prueba rápido (curl)

```bash
# 1. Registro
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Juan","email":"juan@test.com","password":"123456"}'

# 2. Login (guarda el token)
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"juan@test.com","password":"123456"}'

# 3. Ver eventos disponibles
curl http://localhost:4000/api/events

# 4. Comprar tickets (reemplaza TOKEN y EVENT_ID)
curl -X POST http://localhost:4000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"eventId":"EVENT_ID","cantidadTickets":2}'

# 5. Ver mis tickets
curl http://localhost:4000/api/tickets/mine -H "Authorization: Bearer TOKEN"

# 6. Escanear (usando el usuario "control", con el qrPayload de un ticket)
curl -X POST http://localhost:4000/api/scan \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN_CONTROL" \
  -d '{"qrPayload":"<uuid>.<firma>"}'
```

## Decisiones de diseño clave

- **Atomicidad de compra:** `POST /api/orders` usa una transacción Mongo
  (`session.withTransaction`) que crea la orden, descuenta cupos del evento
  y genera todos los tickets como una sola unidad. Si algo falla, no queda
  ningún cambio a medias.
- **Atomicidad de escaneo:** `POST /api/scan` usa `findOneAndUpdate` con
  filtro `estado: 'emitido'`, evitando condiciones de carrera si dos
  dispositivos de control escanean el mismo ticket casi al mismo tiempo.
- **Seguridad del QR:** el QR nunca contiene datos legibles del evento o
  usuario; solo un UUID + firma HMAC (`QR_SIGNING_SECRET`). El backend
  recalcula y compara la firma antes de tocar la base de datos.
- **Roles:** `comprador` (por defecto al registrarse), `control` (puede
  escanear) y `admin` (gestiona eventos y roles). Solo un admin puede
  ascender a alguien a `control` o `admin`.
