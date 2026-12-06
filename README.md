# quimica

App web para escanear cartas de elementos de la tabla periódica con la cámara.

## Archivos

- `index.html`: escáner. Lee el QR de la carta, muestra la ficha y pone el elemento en la mesa. Con dos o más elementos en la mesa, "Combinar" muestra el compuesto.
- `tarjetas.html`: genera las 118 cartas imprimibles (nombre en grande + QR pequeño en la esquina).
- `elementos.js`: datos de los 118 elementos. El QR de cada carta contiene solo el símbolo (por ejemplo, `Fe`).
- `reacciones.js`: tabla fija de compuestos conocidos. La clave son los símbolos distintos ordenados y unidos con `+` (por ejemplo, `Cl+Na`).

## Probar en local

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000`. En el celular la cámara solo funciona con HTTPS (GitHub Pages, Netlify o Vercel).

## Próximas fases

1. ~~Mesa de elementos escaneados y botón "Combinar".~~ Hecho.
2. Overlay 2D sobre la carta.
3. Opcional: AR 3D.
