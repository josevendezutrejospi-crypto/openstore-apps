# VendezúStorweb

## Agregar una app
1. Sube el icono a `assets/apps/`.
2. Pega este bloque dentro de `"apps": [ ]` en `apps.json` (separa varias con comas).

```json
{
  "name": "Mi app",
  "type": "app",
  "featured": true,
  "category": "Utilidades",
  "subtitle": "Frase corta",
  "developer": "Autor",
  "description": "Descripción completa.",
  "icon": "./assets/apps/mi-app.png",
  "cover": "",
  "screenshots": [],
  "downloadUrl": "https://...",
  "version": "1.0",
  "size": "10 MB",
  "license": "MIT"
}
```

- `"type": "juego"` la muestra en la pestaña Juegos.
- `"featured": true` la muestra como tarjeta grande en Hoy (`cover` es su imagen de fondo).
