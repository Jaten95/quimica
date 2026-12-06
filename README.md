# quimica

App web para escanear cartas de elementos de la tabla periódica con la cámara.

## Archivos

- `index.html`: escáner. La cámara queda activa; cada carta nueva aparece como átomo animado y entra a la mesa. Si lo que hay en la mesa forma un compuesto conocido, se fusiona solo con animación.
- `escena.js`: dibujo animado sobre la cámara (modelo de Bohr de cada elemento, animación de fusión y molécula del compuesto).
- `tarjetas.html`: genera las cartas imprimibles (nombre en grande + QR pequeño en la esquina). Modo "mazo para combinar" (35 cartas, con las copias que piden las recetas) o "tabla completa" (118, una de cada).
- `elementos.js`: datos de los 118 elementos.
- `reacciones.js`: tabla fija de compuestos conocidos y la lógica para buscarlos y dar pistas.

## Cartas y recetas

- El QR de la carta trae el símbolo y, si es copia, su número: `H`, `H-2`, `H-3`. Así se pueden poner dos cartas del mismo elemento.
- La receta sale de la fórmula. Hasta 6 átomos cuenta la cantidad exacta: 2 H + O = H₂O, 2 H + 2 O = H₂O₂, C + O = CO, C + 2 O = CO₂.
- Las moléculas más grandes (glucosa, ácido sulfúrico, urea) se forman con tener sus elementos, en cualquier cantidad.
- Si no se forma nada, la app sugiere qué carta falta ("+1 H → H₂O").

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
