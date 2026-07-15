#!/bin/bash
# Levanta un MongoDB LOCAL y PERSISTENTE (replica set de 1 nodo) en el puerto 27017.
#
# Por que existe este script:
#   Sin MONGODB_URI, el backend usa mongodb-memory-server. Ese modo crea una
#   base NUEVA por cada proceso, asi que `npm run seed` sembraba una base
#   distinta a la del backend y los datos nunca aparecian en la API. Ademas se
#   perdia todo en cada reinicio de nodemon.
#
# Se usa el binario de mongod que mongodb-memory-server ya descargo, por lo que
# no hace falta instalar Mongo ni Docker.
#
# El replica set es obligatorio: la creacion de ordenes+tickets usa transacciones.

set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
MONGOD=$(find "$ROOT/node_modules/.cache/mongodb-memory-server" -name "mongod-*" -type f 2>/dev/null | head -1)
DBPATH="$ROOT/.mongo-data"
PORT=27017

if [ -z "$MONGOD" ]; then
  echo "ERROR: no se encontro el binario de mongod."
  echo "Corre 'npm install' en la raiz para que mongodb-memory-server lo descargue."
  exit 1
fi

if ss -tln 2>/dev/null | grep -q ":$PORT "; then
  echo "Mongo ya esta escuchando en $PORT. Nada que hacer."
  exit 0
fi

mkdir -p "$DBPATH"
echo "Iniciando mongod en el puerto $PORT (dbpath: $DBPATH)..."
"$MONGOD" --replSet rs0 --port "$PORT" --bind_ip 127.0.0.1 \
  --dbpath "$DBPATH" --storageEngine wiredTiger --fork \
  --logpath "$DBPATH/mongod.log"

# Inicializa el replica set solo la primera vez; si ya existe, no hace nada.
node -e "
const { MongoClient } = require('mongodb');
(async () => {
  const c = new MongoClient('mongodb://127.0.0.1:$PORT/?directConnection=true');
  await c.connect();
  try {
    await c.db('admin').command({ replSetInitiate: { _id: 'rs0', members: [{ _id: 0, host: '127.0.0.1:$PORT' }] } });
    console.log('Replica set rs0 inicializado.');
  } catch (e) {
    if ((e.codeName || '') === 'AlreadyInitialized') console.log('Replica set rs0 ya estaba inicializado.');
    else throw e;
  } finally {
    await c.close();
  }
})();
"

echo "Mongo listo en mongodb://127.0.0.1:$PORT/ticket-app?replicaSet=rs0"
