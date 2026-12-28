# VendezúStorweb — Tu Tienda de Apps de Código Abierto

Tienda web instalable (**PWA**) hospedada en **GitHub Pages**, diseñada con estilo oscuro luminoso (violeta / azul) y casillas listas para completar con tus aplicaciones de código abierto.

- **Tienda en vivo:** https://josevendezutrejospi-crypto.github.io/openstore-apps/
- **Repositorio:** https://github.com/josevendezutrejospi-crypto/openstore-apps

## Cómo agregar o reemplazar una casilla

Edita **`apps.json`** y cambia `"isSlot": false` en la casilla deseada (o agrega un bloque nuevo):

1. Sube el **logo** de tu app en `assets/apps/`.
2. *(Opcional)* Sube un **video de referencia** en `assets/videos/` o pega un enlace de **YouTube** en `"videoUrl"`.
3. Completa `"downloadUrl"` con el enlace directo de descarga.

```json
{
  "id": "mi-app",
  "isSlot": false,
  "name": "Nombre de tu App",
  "developer": "Autor o Equipo",
  "category": "Multimedia",
  "platform": ["Android", "PC"],
  "version": "1.0.0",
  "size": "18 MB",
  "license": "MIT",
  "featured": true,
  "icon": "./assets/apps/mi-app.png",
  "shortDescription": "Descripción breve para la tarjeta.",
  "description": "Descripción completa dentro de la ficha.",
  "downloadUrl": "https://tu-enlace-de-descarga.com",
  "repoUrl": "https://github.com/usuario/mi-app",
  "videoUrl": "./assets/videos/mi-app.mp4",
  "highlights": [
    "Sin anuncios",
    "Código abierto"
  ]
}
```
