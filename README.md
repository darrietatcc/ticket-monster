# Ticket App — Sistema de tickets con QR (web + mobile + backend)

Monorepo con:

```
/backend        → API REST (Node/Express/Mongo) — ver backend/README.md para detalle
/packages
  /shared-types  → Contratos de datos (JSDoc) entre web y mobile
  /api-client    → Cliente HTTP único, usado por web y mobile
  /shared-ui     → Componentes Vue3 atómicos compartidos (TicketCard, EventCard)
/apps
  /web           → Vue3 + Vuetify — compra de tickets, perfil con QR
  /mobile        → Vue3 + Vuetify + Capacitor — compra + escaneo de QR con cámara
```

## Instalación (todo el monorepo)

```bash
npm install
```

npm workspaces resuelve automáticamente `@ticket-app/api-client` y
`@ticket-app/shared-ui` como enlaces locales a `/packages`, así que no
necesitas publicarlos a ningún registro.

## Levantar todo en desarrollo

Puertos usados (elegidos para no chocar con otros proyectos locales):

| Servicio | Puerto |
|----------|--------|
| MongoDB  | 27017  |
| backend  | 4100   |
| web      | 5180   |
| mobile   | 5181   |

Terminal 1 — Mongo local y persistente (solo la primera vez copia el `.env`):
```bash
cp backend/.env.example backend/.env   # y completa los secretos
npm run mongo
```

Terminal 2 — backend:
```bash
npm run dev:backend
npm run seed   # crea admin, control y un evento de prueba
```

Terminal 3 — web → http://localhost:5180
```bash
npm run dev:web
```

Terminal 4 — mobile (como PWA en el navegador durante desarrollo) → http://localhost:5181
```bash
npm run dev:mobile
```

> **Importante — no uses el Mongo en memoria si vas a sembrar datos.**
> Si `MONGODB_URI` está vacía, el backend arranca un `mongodb-memory-server`
> propio de ese proceso. `npm run seed` levantaría *otra* base distinta, así
> que los datos sembrados nunca aparecen en la API, y además se pierde todo en
> cada reinicio de nodemon. Por eso `npm run mongo` levanta un Mongo real,
> persistente y compartido, al que apunta `MONGODB_URI` en `backend/.env`.
> No requiere instalar Mongo ni Docker: reutiliza el binario que
> `mongodb-memory-server` ya descargó.

Ambas apps leen la URL de la API desde `VITE_API_URL` (ver `.env` y `.env.local`
en `apps/web` y `apps/mobile`); por defecto apuntan a `http://localhost:4100`.
`.env.local` tiene prioridad sobre `.env` en Vite.

El backend acepta varios orígenes CORS separados por coma en `CLIENT_URL`
(`backend/.env`), porque web y mobile corren en puertos distintos.

Sin credenciales SMTP, los correos con el QR **no se envían**: se imprimen en la
consola del backend (modo dev de nodemailer). Es el comportamiento por defecto en local.

## Compilar la app móvil como app nativa (Android/iOS)

El escaneo de cámara (`@capacitor-mlkit/barcode-scanning`) **requiere una
app nativa real**; no funciona escaneando con la cámara dentro del
navegador de escritorio. Pasos:

```bash
cd apps/mobile
npm run build
npx cap add android      # o: npx cap add ios
npx cap sync
npm run cap:android       # abre Android Studio
```

Desde Android Studio (o Xcode para iOS) puedes compilar el APK/IPA o
correrlo en un emulador/dispositivo físico con cámara.

> Nota: para probar en un dispositivo físico, `VITE_API_URL` debe apuntar
> a la IP de tu máquina en la red local (no `localhost`), o al backend
> ya desplegado.

## Roles y flujo completo

1. Un usuario se registra (rol `comprador` por defecto) desde web o mobile.
2. Compra tickets para un evento → recibe el QR por correo y lo ve en su perfil.
3. Un admin promueve a otro usuario a rol `control` (`PATCH /api/users/:id/role`).
4. Ese usuario, desde la **app móvil**, entra a la pestaña "Escanear",
   abre la cámara y valida el ingreso de cada asistente.

## Componentes compartidos (atomicidad)

`packages/shared-ui` contiene los componentes que se ven exactamente igual
en web y mobile (`TicketCard`, `EventCard`), siguiendo Atomic Design:
átomos → moléculas (estas) → organismos/vistas específicas de cada app.
Cualquier cambio visual al "stub" de ticket se hace en un solo lugar.

## Próximos pasos sugeridos

- Integrar pasarela de pago real (Wompi, Stripe, PayU) antes de marcar
  `estadoPago: 'pagado'` en `order.controller.js`.
- Agregar tests (Jest/Vitest) para `qrToken.js` y el flujo de `scan.controller.js`,
  que son las piezas más sensibles de seguridad.
- Agregar paginación e imágenes reales en `EventsView`.
- Subir el backend a un servidor con Mongo real (Atlas) antes de producción.
