# Cactus Makeup Col

Catálogo de belleza adaptable a móvil, implementado con HTML, CSS y JavaScript sin dependencias de ejecución ni paso de compilación.

## Estructura

```text
cactus-makeup-col/
├── index.html
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── modal.css
│   └── animations.css
└── js/
    ├── config.js
    ├── data.js
    ├── state.js
    ├── ui.js
    ├── modal.js
    ├── cart.js
    ├── experience.js
    └── main.js
```

## Funciones

- Catálogo con búsqueda, categoría, subcategoría, marca, rango de precio, tipo de compra y orden por precio.
- Tarjetas con disponibilidad, precios detal y mayorista, carga animada de imágenes y tonos de referencia cuando un producto los incluye.
- Preventas renderizadas desde los productos existentes.
- Ideas de ramos con composición desde referencias reales del catálogo y formulario de cotización por WhatsApp.
- Bolsa persistente con cantidades, tonos, datos del comprador, progreso mayorista y cálculo por medio de pago.
- El precio mayorista aplica desde $180.000 COP elegibles, con efectivo o transferencia. Ramos, preventas y productos identificados como kits no suman al mínimo.
- Mensajes de WhatsApp enviados a `+57 314 331 8612` con productos, cantidades, tonos, datos y totales.
- Dirección, mapa y enlaces a Instagram y TikTok.

## Ejecutar

Abre `index.html` o inicia un servidor estático desde la carpeta del proyecto:

```bash
python -m http.server 8080
```

## Datos editables

- Productos, precios, imágenes y tonos: `js/data.js`.
- Datos de tienda, WhatsApp y umbral mayorista: `js/config.js`.
- Ideas de ramos y experiencia visual: `js/experience.js`.

Los tonos de ejemplo de las bases se marcan como referencia y requieren confirmación por WhatsApp. Las ideas de ramo también requieren confirmar existencias y precio. Las reseñas y fotos de pedidos reales están preparadas para agregarse cuando la tienda proporcione ese material.
