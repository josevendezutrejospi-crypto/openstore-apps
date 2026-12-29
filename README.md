# VendezúStorweb 3.0 — Apple-inspired monochrome

Esta versión cambia la dirección visual a una experiencia inspirada en App Store: blanco, negro y grises, tipografía limpia, espacios amplios, portada editorial, catálogo ordenado y píldora inferior translúcida.

## La píldora Liquid
La navegación inferior permanece fija mientras se desplaza la página. El indicador oscuro se desliza suavemente entre secciones y sigue la sección visible al hacer scroll, con efecto de cristal esmerilado.

## Instalar
1. Descomprime el ZIP.
2. Copia `index.html`, `styles.css`, `app.js`, `apps.js` y `README.md` a la raíz de tu repositorio.
3. Publica como sitio estático (por ejemplo, GitHub Pages).

No requiere frameworks ni compilación.

## Catálogo
Edita `apps.js`. Solo contiene las cuatro apps que el propietario compartió previamente. Completa `downloadUrl` con el enlace directo y estable del APK. Si el campo está vacío, no aparece un botón que pueda llevar a un destino incorrecto.
`iconUrl` puede apuntar al icono original verificado de la aplicación. No se inventan iconos ni capturas.
`source` debe ser la página oficial del proyecto; el botón de descarga debe ser el enlace directo al archivo.

## Importante
El APK de Xuper Hydra está enlazado al asset HDR 4KP solicitado anteriormente. Comprueba que el archivo siga disponible, sea el correcto y que su proveedor lo mantenga operativo. No se garantiza funcionamiento sin VPN ni compatibilidad universal.
