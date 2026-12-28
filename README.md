# OpenStore — Tienda de Apps de Código Abierto (PWA)

Tienda de aplicaciones web instalable (**PWA**) hospedada en **GitHub Pages**. Quien abra el enlace puede **instalarla como acceso directo** en Android, iPhone/iPad o PC, explorar el catálogo, ver el **logo y video de referencia** de cada app, y tocar **Descargar** para ir directo al enlace oficial.

## Cómo agregar o actualizar una aplicación

Solo edita el archivo **`apps.json`** y guarda los cambios en GitHub:

1. Sube el **logo** de tu app en `assets/apps/` (por ejemplo: `assets/apps/mi-app.png`).
2. *(Opcional)* Sube un **video de referencia** de la interfaz en `assets/videos/` (por ejemplo: `assets/videos/mi-app.mp4`) o usa un enlace de **YouTube**.
3. Añade un bloque nuevo dentro de `"apps"` en `apps.json`:

```json
{
  "id": "mi-app",
  "name": "Nombre de tu App",
  "developer": "Autor o Equipo",
  "category": "Utilidades",
  "platform": ["Android", "Windows"],
  "version": "1.0.0",
  "size": "18 MB",
  "license": "MIT",
  "featured": true,
  "icon": "./assets/apps/mi-app.png",
  "shortDescription": "Descripción breve para la tarjeta.",
  "description": "Descripción completa que se muestra al abrir la app.",
  "downloadUrl": "https://tu-enlace-de-descarga.com",
  "repoUrl": "https://github.com/usuario/mi-app",
  "videoUrl": "./assets/videos/mi-app.mp4",
  "videoPoster": "",
  "highlights": [
    "Sin anuncios",
    "Código abierto"
  ]
}
```

## Cómo compartir una app específica

Puedes enviar el enlace directo con `#app=ID`:

```
https://josevendezutrejospi-crypto.github.io/openstore-apps/#app=localsend
```

Al abrirlo, la tienda se carga y muestra automáticamente la ficha y el botón de descarga de esa app.

## Estructura del proyecto

```text
openstore-apps/
├── index.html       # Página principal e integración PWA
├── styles.css       # Diseño responsivo (tema claro y oscuro)
├── app.js           # Buscador, categorías, videos, modales e instalador PWA
├── apps.json        # Catálogo editable de aplicaciones
├── manifest.json    # Configuración del acceso directo instalable
├── sw.js            # Service Worker (carga rápida y actualizaciones)
└── assets/
    ├── icons/       # Logo e íconos PWA de OpenStore
    ├── apps/        # Logos de las aplicaciones
    └── videos/      # Videos de referencia (.mp4 / .webm)
```
