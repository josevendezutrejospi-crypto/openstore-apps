# VendezúStorweb

Tienda web estática responsive con estética oscura Liquid Glass, navegación inferior tipo píldora y fichas de aplicaciones.

## Implementación
1. Descomprime el ZIP.
2. Copia `index.html`, `styles.css`, `app.js` y `apps.js` a la raíz del repositorio (o conserva la carpeta completa).
3. Configura el repositorio para publicar el directorio raíz (GitHub Pages: Settings → Pages → Deploy from a branch → `/ (root)`).
4. Abre `index.html` localmente para una prueba rápida o usa un servidor estático.

No requiere Node, compilación ni dependencias.

## Editar catálogo
Modifica `apps.js`. Cada objeto contiene `name`, `description`, `category`, `icon`, `download`, `source` y notas. Usa siempre URLs directas al archivo APK en `download`; nunca pongas la URL de un repositorio como descarga. Si no tienes un enlace directo verificado, deja `download: null` y se mostrará como pendiente.

## Notas de distribución
- Los iconos se cargan desde favicons de los dominios oficiales como aproximación visual; reemplaza `icon` por la URL directa del icono oficial de cada proyecto cuando dispongas de ella.
- Xuper Hydra conserva el asset `Xuper.Hydra.HDR.4KP.apk` que solicitó el propietario. El proyecto no puede garantizar que funcione sin VPN ni en todos los teléfonos: eso depende del proveedor y de la versión distribuida.
- El enlace de Mochy Music queda deshabilitado hasta verificar el APK directo. No se debe presentar un enlace de repositorio como botón de descarga.
- Verifica licencias, permisos, hashes y procedencia de APK antes de redistribuirlos.

## Estructura
- `index.html`: estructura de la tienda.
- `styles.css`: diseño responsive Liquid Glass.
- `apps.js`: catálogo editable.
- `app.js`: renderizado, filtros, búsqueda y modal.
