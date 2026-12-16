# Farmacia Garmendia — sitio web

Sitio de Farmacia Garmendia (Garmendia 3402, Laferrere). Se publica en Netlify desde GitHub: cada push a `main` actualiza el sitio.

## Páginas
- `index.html` — portada: datos de la farmacia, horarios, servicios y accesos.
- `tienda.html` — catálogo y ofertas (se leen de Supabase; si no responde, usa un respaldo incluido en la página).
- `farmaclick.html` — farmacias de turno de La Matanza.
- `admin.html` — panel privado (`/admin`): avisos de turnos, productos y ofertas. Requiere sesión de Supabase.
- `data/turnos-db.js` — farmacias y calendario de turnos (lo usan FarmaClick y el admin).
- `js/contar.js` — contador de visitas (ver más abajo).

## Datos (Supabase)
Tablas `productos`, `ofertas` y `turnos_avisos`, y el bucket de fotos `productos`. Lectura pública solo de lo publicado; escribe únicamente el admin con sesión iniciada. Los avisos de turno se borran solos a las 8:30 hs (fin del turno).
Una función programada de Netlify (`netlify/functions/supabase-keepalive.mjs`) hace una consulta por día para que el proyecto gratuito no se pause.

## Precios y presentaciones
Los precios **no se muestran en la tienda** y tampoco los puede leer el público desde la base: viven en la tabla `presentaciones` (nombre, código de barras, precio), visible solo para el admin. Cada producto tiene una o más presentaciones (tamaños, blister). Desde /admin → Productos se editan, y con **Importar lista de precios** se actualizan los precios de todas las presentaciones con código de barras subiendo el archivo de la droguería (`código;nombre;stock;precio`). Esa carga también guarda toda la lista en la tabla `catalogo_drogueria` (solo admin): al escribir o escanear un código de barras en una presentación, el admin busca el producto y completa el precio solo.

## Contador de visitas (propio, sin cookies)
- `js/contar.js` avisa una visita por página y los toques a WhatsApp, teléfono y mapa. Solo cuenta en el sitio real, respeta "No rastrear" y no cuenta al dueño (el admin marca el dispositivo al iniciar sesión).
- `netlify/functions/visita.mjs` recibe el aviso, descarta robots, le suma la ubicación aproximada que da Netlify y lo guarda en Supabase.
- En Supabase: tabla `visitas` (nadie puede leerla ni escribirla directo), función `registrar_visita` y función `estadisticas_visitas` (solo con sesión de admin). No se guarda la IP: se usa para una huella que cambia todos los días. Se conservan unos 13 meses.
- Se ve en `/admin` → **Visitas**.

## Mantenimiento anual: calendario de turnos
`data/turnos-db.js` tiene un campo por año: `calendario` (2026) y `calendario2027` (2027). Para cargar otro año, agregar su campo (`calendario2028`) y una línea en `CAL_CAMPOS` de `farmaclick.html`, y subir el `max` del selector de fecha. Si falta el calendario del año en curso, FarmaClick muestra "Calendario pendiente" con un botón de WhatsApp.

## Imágenes
- `img/` — fotos y logos del sitio (con una semana de caché).
- `img/p/` — versiones livianas (WebP) de las fotos pesadas de productos y ofertas; `tienda.html` las usa a través del mapa `IMG_OPT`.
- Las fotos originales de productos siguen en [imagenes-farmacia](https://github.com/Pelu-garmendia/imagenes-farmacia); las que se suben desde `/admin` van a Supabase Storage.
