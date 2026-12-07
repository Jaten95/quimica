# quimica

App web para escanear cartas de elementos de la tabla periódica con la cámara.

## Archivos

- `index.html`: inicio, para escoger qué usar: química o biología.
- `quimica.html`: la app de química. En horizontal, la cámara ocupa la izquierda y la información la derecha; en vertical, la cámara va arriba. Cada carta nueva aparece como átomo animado sobre la cámara y, si lo que hay en la mesa forma un compuesto, se fusiona solo.
- `lector.js`: cámara y lectura de QR. Usa el lector nativo del navegador si existe (Android) y, si no, ZXing en WebAssembly (`vendor/zxing`, iPhone/iPad), que lee varias cartas por cuadro con sus 4 esquinas; si no carga, jsQR. Lee el cuadro completo de la cámara, así que la carta puede estar en cualquier parte de la imagen.
- `ar.js`: realidad aumentada. Calcula la posición 3D de cada carta a partir de las esquinas de su QR (IPPE), la sigue suavizada y arma la forma 3D de cada sustancia (VSEPR a partir de las estructuras de Lewis, cristalito para sales como NaCl, fila de iones para las demás).
- `escena.js`: dibujo animado sobre la cámara (modelo de Bohr de cada elemento, animación de fusión y molécula del compuesto). Con el botón de Lewis (arriba a la derecha) las figuras se dibujan como estructuras de Lewis; la app recuerda la vista elegida.
- `lewis.js`: estructuras de Lewis. Elementos con sus electrones de valencia; moléculas con enlaces (simple, doble, triple), pares libres y cargas formales; compuestos iónicos con sus iones entre corchetes. Los sólidos de red, aleaciones y moléculas muy grandes muestran una nota en el panel y en la cámara siguen como bolitas.
- `apariencia.js`: cómo se ve cada sustancia en la vida real (forma, color y descripción), estado a 25 °C, período, grupo y masa molar.
- `vista.js`: ilustración animada de "así se ve": líquido en vaso de precipitados, gas en matraz, polvo, cristales, cubos, metal, roca o mineral, y mercurio.
- `tarjetas.html`: genera las cartas imprimibles (nombre en grande + QR pequeño en la esquina). Copias: una por elemento (sin realidad aumentada se repite mostrando otra vez la carta) o, para realidad aumentada, las que piden los compuestos del mazo, hasta 6 por elemento (QR `H`, `H-2`, `H-3`…; el mazo esencial queda en 53 cartas y forma 104 compuestos). Mazos:
  - Esencial: 16 elementos comunes, con los que se forman 113 compuestos.
  - Para combinar: los 56 elementos que forman algún compuesto (los 193).
  - Tabla completa: los 118 elementos.
- `elementos.js`: datos de los 118 elementos.
- `reacciones.js`: 193 compuestos reales de 56 elementos, la búsqueda, las pistas y la ecuación de formación.

## Bubo, el búho

`buho.js`: un búho propio (Bubo es el nombre científico de los búhos reales), dibujado en canvas con estilo esponjoso (plumas gris-café, cara blanca en forma de corazón y ojos grandes con brillos), que acompaña en el inicio, en química y en la célula. Se para abajo a la izquierda de la cámara con un globo de texto, y la app le deja ese espacio libre.

- Mira y saluda las cartas nuevas, salta cuando algo se forma, niega con la cabeza cuando algo no combina y baila al completar una célula o un reto.
- Algunas reacciones explotan de verdad al formarse desde sus elementos (H₂O, HCl, HF, NaCl, KCl y MgO): bola de fuego (o fogonazo blanco en el magnesio), chispas, humo, onda expansiva, sacudón de la cámara, sonido y vibración. Bubo salta del susto, se esponja, se le salen plumas, queda tiznado un rato y luego cuenta por qué explotó. El sonido suena después de tocar la pantalla una vez (los navegadores lo piden).
- Si nadie hace nada, bosteza a los 25 s y se duerme a los 50 s; despierta con cualquier evento.
- Al tocarlo cuenta un dato curioso de lo último que apareció en el panel.
- Sus frases son reacciones y datos, no pistas de qué carta poner.

## Biología: arma una célula

`celula.html` (jaten95.github.io/quimica/celula.html) usa la misma cámara con cartas de organelos (`tarjetas-celula.html`, QR `cel:nucleo`, `cel:mitocondria`…).

- Sin membrana, cada carta es un organelo suelto animado. Al poner la membrana se forma la célula y cada organelo se acomoda en su lugar, con su nombre señalado.
- Según lo que tenga, la célula es eucariota, animal (redonda), vegetal (rectangular, con pared) o bacteria (alargada, con el ADN suelto). El panel muestra qué partes tiene y cuáles le faltan; al completarla hay confeti.
- Lo que no va se rechaza con la explicación (por ejemplo, cloroplastos en una célula animal).
- Al tocar un organelo, el panel dice qué hace, una comparación fácil, en qué células está y un dato curioso. Se puede quitar desde la lista.
- `organelos.js`: los 13 organelos, los tipos de célula y las reglas. `celula.js`: el dibujo y la animación.

## Retos

Por ahora están ocultos: el botón aparece solo abriendo la app con `?retos` al final de la dirección (`jaten95.github.io/quimica/quimica.html?retos`).

Con «Jugar retos» (arriba del panel) la app pide un compuesto y hay que formarlo con las cartas. Hay dos tipos:

- **Por su nombre** (el de siempre): «Formen: Cloruro de sodio». Fácil: el nombre dice los elementos y cuántos (monóxido de carbono, óxido de calcio). Medio: hay que saber la valencia o un compuesto famoso (cloruro de calcio, amoníaco). Difícil: ácidos, sales con oxígeno y orgánicos (ácido sulfúrico, carbonato de calcio, etanol). Al formarlo, si hay un dato de la vida real, se muestra.
- **Por una descripción**: «El gas que sacas al exhalar» → CO₂.

- Antes de empezar se elige el tipo, el nivel (fácil, medio, difícil o mezclado), cuántos retos (5, 10 o 15), el tiempo por reto (sin tiempo, 1 o 2 minutos) y los equipos (sin equipos o de 2 a 4, que juegan por turnos).
- Al empezar cada reto se limpia la mesa. Cuando se forma el compuesto pedido hay confeti, sonido y puntos: 100, 200 o 300 según el nivel, más hasta la mitad por rapidez. Cada pista resta un 30 %: la primera dice qué elementos lleva y la segunda cuántos de cada uno.
- «Saltar» o que se acabe el tiempo muestran la respuesta con su ficha en el panel.
- Al final se ve el marcador, el ganador y la lista de lo que formaron.
- Sobre la cámara hay un recuadro con el reto, el tiempo y los puntos, para proyectarlo en clase.
- `retos.js` tiene 79 retos por nombre (25 fáciles, 26 medios y 28 difíciles) y 49 por descripción (15, 17 y 17). Todos se pueden formar con el mazo esencial y, en realidad aumentada, con sus copias.

## Realidad aumentada

Con el botón del cubo (arriba a la derecha) cada carta sobre la mesa muestra su átomo o molécula en 3D, parado encima de la carta; si mueves la carta o la cámara, la figura la sigue.

- Juntar dos cartas (que se toquen o casi) combina sus figuras con lo que tengan al lado; si no forman nada, sale el rechazo.
- Separarlas separa la figura según qué cartas siguen juntas (H₂O → H₂ + O).
- Cada átomo necesita su propia carta: para H₂O, dos cartas de H y una de O. Mostrar otra vez la misma carta no suma (así no se suma por accidente al mover la cámara). Las copias se imprimen en `tarjetas.html` con la opción «Para realidad aumentada».
- Lo que está en la mesa pero cuya carta no se ve queda en una bandeja abajo.
- Con Lewis activo, la estructura flota sobre la carta. Tocar, arrastrar y el bote funcionan igual.
- La pose supone las cartas de `tarjetas.html` (QR de 21 mm abajo a la derecha) sobre una mesa vista desde arriba.

## Cartas y recetas

- El QR de la carta trae solo el símbolo (`H`). La app también acepta copias impresas con número (`H-2`, `H-3`), aunque no hacen falta.
- También se puede repetir con la misma carta: si sale de la cámara medio segundo y vuelve a mostrarse, cuenta otra vez (C + O + la misma O otra vez = CO₂).
- En la cámara se puede tocar un átomo suelto, un átomo dentro de una molécula o la molécula completa para seleccionarlo; la barra de abajo explica cómo separarlo, quitarlo o combinarlo. Con algo seleccionado aparece el bote de basura: tocarlo quita lo seleccionado.
- También se puede arrastrar: al bote de basura (abajo a la derecha) para quitar; un átomo de una molécula soltado lejos se despega y queda solo; sobre otra figura se combinan si forman un compuesto de la tabla (anillo verde) o, si no, aparece el rechazo (anillo rojo, temblor y ✕).
- Al quitar o separar, las cartas que quedan se reacomodan solas en los compuestos de la tabla, usando la mayor cantidad de cartas posible (NH₃ sin N → H₂ + H). Lo que no forma nada queda suelto.
- La receta sale de la fórmula y siempre es exacta: 2 H + O = H₂O, 2 H + 2 O = H₂O₂, C + O = CO, C + 2 O = CO₂.
- La carta nueva combina con cualquier parte de la mesa (átomos o compuestos ya formados); gana la combinación que usa más cartas. Ejemplo: FeO + FeO + O = Fe₂O₃.
- La ecuación que se muestra es la formación a partir de los elementos, balanceada automáticamente (los diatómicos H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂ se escriben como moléculas).

## Instalar y usar sin internet

La app se puede instalar como una app más (`manifest.webmanifest`, íconos en `iconos/` con Bubo) y funciona sin conexión gracias a `sw.js`:

- Con la primera visita con internet, el service worker guarda en el dispositivo las páginas, los scripts, el lector QR (ZXing y jsQR), las fuentes y los íconos. En el inicio aparece "Lista para usar sin internet".
- En Chrome, Edge o Brave el inicio muestra el botón "Instalar en este dispositivo" (o desde el menú ⋮ → Instalar app). En iPad/iPhone: Compartir → Agregar a inicio.
- Ya no se pide nada a otros sitios: las fuentes (Atkinson Hyperlegible y Barlow Condensed, licencia OFL), jsQR y qrcodejs están en `vendor/`.
- Las páginas se piden primero a la red (si hay conexión se ve lo último publicado); lo demás sale de lo guardado. Los scripts llevan `?v=N`: al cambiar un script hay que subir su número en las páginas. Si cambia algo sin número (fuentes, íconos, `vendor/`), hay que subir `VERSION` en `sw.js`.

## Probar en local

```bash
python3 -m http.server 8000
```

Abre `http://localhost:8000`. En el celular la cámara solo funciona con HTTPS (GitHub Pages, Netlify o Vercel).

## Próximas fases

1. ~~Mesa de elementos escaneados y combinación.~~ Hecho.
2. ~~Animación del elemento y de la fusión sobre la cámara.~~ Hecho.
3. ~~Anclar la animación a la posición de la carta en la cámara.~~ Hecho.
4. ~~AR 3D.~~ Hecho.
