# Cactus Makeup Col — Catálogo Web

Sitio estático (HTML/CSS/JS puro, sin frameworks ni build step) para el catálogo
de Cactus Makeup Col, con búsqueda, filtros por categoría/marca, paginación,
vista de detalle y pedidos directos por WhatsApp.

## Estructura

```
cactus-makeup-col/
├── index.html
├── css/
│   ├── variables.css     Tokens de color, tipografía y easing
│   ├── base.css           Reset + tipografía base
│   ├── layout.css         Header, hero, secciones, footer
│   ├── components.css     Botones, chips, cards, controles, paginación
│   ├── modal.css          Modal de detalle de producto
│   └── animations.css     Keyframes y transiciones (reveal, marquee, skeleton, etc.)
├── js/
│   ├── config.js          Número de WhatsApp, metadata de categorías, iconos SVG
│   ├── data.js             Dataset de productos (generado a partir del catálogo)
│   ├── state.js            Estado de filtros/orden/paginación + lógica de filtrado
│   ├── ui.js                Renderizado: cards, chips, selects, paginación, skeletons
│   ├── modal.js             Apertura/cierre del modal de detalle
│   └── main.js               Punto de entrada: listeners e inicialización
└── README.md
```

## Cómo usarlo

Abre `index.html` directamente en el navegador, o sirve la carpeta con cualquier
servidor estático:

```bash
npx serve .
# o
python3 -m http.server 8080
```

## Configuración rápida

- **Número de WhatsApp:** `js/config.js` → `WHATSAPP_NUMBER`
- **Dirección / datos de la tienda:** `js/config.js` → `STORE_INFO`
- **Redes sociales:** los íconos de Instagram y TikTok en el footer (`index.html`)
  están listos como placeholders (`href="#"`) — reemplázalos por tus enlaces reales.
- **Productos:** `js/data.js` — cada producto tiene `id`, `name`, `brand`, `cat`,
  `catLabel`, `desc` y precio (`detal` + `mayor`, o `unico`).
- **Categorías e íconos:** `js/config.js` → `CATEGORY_META` / `ICONS`.

## Notas técnicas

- Sin dependencias externas aparte de Google Fonts (Fraunces, Poppins, Caveat).
- Animaciones respetan `prefers-reduced-motion`.
- Buscador con debounce (280ms), filtros combinables (categoría + marca + texto),
  orden por precio/nombre, paginación de 12 productos por página.
- Scroll reveal con `IntersectionObserver` para las secciones informativas.
