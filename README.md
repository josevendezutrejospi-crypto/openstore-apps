# VendezúStorweb v2 — Hybrid Apple × Play Store

Rediseño responsive con estética Liquid Glass sobria, portada editorial, navegación inferior flotante, catálogo, búsqueda, filtros, favoritos, vista de lista/cuadrícula, fichas detalladas y selector de tema.

## Implementación
1. Descomprime el ZIP.
2. Copia `index.html`, `styles.css`, `app.js` y `apps.js` a la raíz de tu repositorio (o adapta las rutas si usas otra estructura).
3. Publica con GitHub Pages u otro hosting estático.

No requiere framework ni proceso de compilación.

## Catálogo y enlaces
Edita `apps.js`. Cada aplicación tiene `downloadUrl`, `source`, `iconUrl`, `license`, `platform`, `architecture`, etc.
- `downloadUrl` debe ser la URL directa y permanente del APK, no la página del repositorio.
- Si no hay enlace verificado, déjalo vacío: el botón aparecerá deshabilitado.
- `iconUrl` puede apuntar al icono original de la app. No se generan iconos ficticios; si está vacío se muestra una abreviatura provisional.
- Verifica que cada APK proceda de la fuente oficial y comprueba su SHA-256 antes de publicarlo.

## Nota sobre Xuper Hydra
Se incluye el enlace directo del asset `Xuper.Hydra.HDR.4KP.apk` del repositorio Netxxus-Phantom, que puede cambiar o dejar de estar disponible. Comprueba el archivo y su compatibilidad antes de anunciarlo como descarga recomendada. La web no puede garantizar funcionamiento sin VPN ni compatibilidad universal.

## Funcionalidades
- Búsqueda por nombre, desarrollador, categoría y descripción.
- Categorías y filtro de favoritos.
- Favoritos guardados localmente en el navegador.
- Fichas con plataforma, versión, tamaño, licencia, arquitectura y fuente.
- Enlace de descarga en nueva pestaña; el navegador/Android puede pedir confirmación.
- Tema claro/oscuro y diseño adaptativo para móvil, tablet y escritorio.
