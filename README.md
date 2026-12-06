# quimica

App web para escanear cartas de elementos de la tabla periódica con la cámara.

## Archivos

- `index.html`: escáner. La cámara queda activa; cada carta nueva aparece como átomo animado y entra a la mesa. Si lo que hay en la mesa forma un compuesto conocido, se fusiona solo con animación.
- `escena.js`: dibujo animado sobre la cámara (modelo de Bohr de cada elemento, animación de fusión y molécula del compuesto).
- `tarjetas.html`: genera las 118 cartas imprimibles (nombre en grande + QR pequeño en la esquina).
- `elementos.js`: datos de los 118 elementos. El QR de cada carta contiene solo el símbolo (por ejemplo, `Fe`).
- `reacciones.js`: tabla fija de compuestos conocidos. La clave son los símbolos distintos ordenados y unidos con `+` (por ejemplo, `Cl+Na`).

## Probar en local

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000`. En el celular la cámara solo funciona con HTTPS (GitHub Pages, Netlify o Vercel).

## Próximas fases

1. ~~Mesa de elementos escaneados y combinación.~~ Hecho.
2. ~~Animación del elemento y de la fusión sobre la cámara.~~ Hecho.
3. Anclar la animación a la posición de la carta en la cámara.
4. Opcional: AR 3D.
