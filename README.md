# Catálogo digital — Tienda de electrónica

App en **Next.js** con base de datos gratuita **Neon (Postgres)**. Los productos **y las fotos** se guardan en la misma base de datos (las fotos se reducen a WebP de máx. 1600 px antes de subirse para ocupar poco espacio).

- **`/`** — Catálogo para clientes: búsqueda, filtro por categoría, orden por precio, tarjetas con precio y oferta.
- **`/producto/[id]`** — Ficha del producto: galería con varias fotos (miniaturas, flechas, zoom), precio, existencia, descripción, especificaciones y botón “Pedir por WhatsApp”.
- **`/admin`** — Panel privado (contraseña): alta, edición, ocultar/mostrar y eliminación de productos; subida de varias fotos (arrastrar y soltar), ordenarlas y elegir portada.

La tabla `products` se crea sola la primera vez que la app se conecta a la base de datos.

## Variables de entorno

| Variable | Uso |
|---|---|
| `DATABASE_URL` | La crea Vercel al conectar Neon (Storage → Neon). |
| `ADMIN_PASSWORD` | Contraseña del panel `/admin`. |
| `NEXT_PUBLIC_STORE_NAME` | Nombre de la tienda (opcional). |
| `NEXT_PUBLIC_CURRENCY` | Moneda, p. ej. `MXN`, `USD`, `COP` (opcional, por defecto MXN). |
| `NEXT_PUBLIC_WHATSAPP` | Número con lada internacional, solo dígitos (opcional). |

## Desarrollo local

```bash
cp .env.example .env.local   # rellena DATABASE_URL y ADMIN_PASSWORD
npm install
npm run dev
```
