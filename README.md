# quimica

App web para escanear cartas de elementos de la tabla periódica con la cámara.

## Archivos

- `index.html`: escáner. La cámara queda activa; cada carta nueva aparece como átomo animado y entra a la mesa. Si lo que hay en la mesa forma un compuesto conocido, se fusiona solo con animación.
- `escena.js`: dibujo animado sobre la cámara (modelo de Bohr de cada elemento, animación de fusión y molécula del compuesto).
- `tarjetas.html`: genera las cartas imprimibles (nombre en grande + QR pequeño en la esquina). Mazos:
  - Esencial: 36 cartas de elementos comunes, forman 84 compuestos.
  - Básico (hasta 4 átomos): 67 cartas, 106 compuestos.
  - Medio (hasta 6 átomos): 90 cartas, 154 compuestos.
  - Completo (hasta 12 átomos): 117 cartas, 182 compuestos.
  - Tabla completa: 118 cartas, una de cada elemento.
- `elementos.js`: datos de los 118 elementos.
- `reacciones.js`: 193 compuestos reales de 56 elementos, la búsqueda, las pistas y la ecuación de formación.

## Cartas y recetas

- El QR de la carta trae el símbolo y, si es copia, su número: `H`, `H-2`, `H-3`. Así se pueden poner varias cartas del mismo elemento.
- También se puede repetir con la misma carta: si sale de la cámara unos 2,5 segundos y vuelve a mostrarse, cuenta otra vez (C + O + la misma O otra vez = CO₂).
- La receta sale de la fórmula y siempre es exacta: 2 H + O = H₂O, 2 H + 2 O = H₂O₂, C + O = CO, C + 2 O = CO₂.
- La carta nueva combina con cualquier parte de la mesa (átomos o compuestos ya formados); gana la combinación que usa más cartas. Ejemplo: FeO + FeO + O = Fe₂O₃.
- La ecuación que se muestra es la formación a partir de los elementos, balanceada automáticamente (los diatómicos H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂ se escriben como moléculas).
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
