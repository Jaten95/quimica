# quimica

App web para escanear cartas de elementos de la tabla periódica con la cámara.

## Archivos

- `index.html`: escáner. Lee el QR de la carta y muestra la ficha del elemento.
- `tarjetas.html`: genera las 118 cartas imprimibles (nombre en grande + QR pequeño en la esquina).
- `elementos.js`: datos de los 118 elementos. El QR de cada carta contiene solo el símbolo (por ejemplo, `Fe`).

## Probar en local

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000`. En el celular la cámara solo funciona con HTTPS (GitHub Pages, Netlify o Vercel).

## Próximas fases

1. Inventario de elementos escaneados y botón "Combinar" con una tabla de reacciones conocidas.
2. Overlay 2D sobre la carta.
3. Opcional: AR 3D.
