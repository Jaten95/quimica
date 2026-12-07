// Escena animada que se dibuja sobre la cámara.
// - Átomo: modelo de Bohr (núcleo + electrones girando en sus capas).
// - Compuesto: racimo de átomos enlazados que gira despacio, con su fórmula.
// - Fusión: los átomos giran en espiral al centro, destello, chispas y aparece el compuesto.
// - Modo 'lewis': átomos y moléculas como estructuras de Lewis (lewis.js), sin girar.
// - Realidad aumentada (ar = true): cada figura cuya carta se ve se dibuja en 3D parada sobre la carta
//   (ar.js calcula la pose); las demás quedan en una bandeja abajo.
// Necesita que elementos.js y reacciones.js (atomosDe) estén cargados antes.

const DATOS_ELEMENTO = Object.fromEntries(ELEMENTOS.map(e => [e.s, e]));

// Colores CPK (convención de modelos moleculares) para los elementos más comunes
const COLOR_ELEMENTO = {
  H: '#ffffff', He: '#d9ffff', Li: '#cc80ff', Be: '#c2ff00', B: '#ffb5b5', C: '#9a9a9a',
  N: '#3050f8', O: '#ff0d0d', F: '#90e050', Ne: '#b3e3f5', Na: '#ab5cf2', Mg: '#8aff00',
  Al: '#bfa6a6', Si: '#f0c8a0', P: '#ff8000', S: '#ffff30', Cl: '#1ff01f', Ar: '#80d1e3',
  K: '#8f40d4', Ca: '#3dff00', Ti: '#bfc2c7', Cr: '#8a99c7', Mn: '#9c7ac7', Fe: '#e06633',
  Co: '#f090a0', Ni: '#50d050', Cu: '#c88033', Zn: '#7d80b0', Br: '#a62929', Ag: '#c0c0c0',
  I: '#940094', Pt: '#d0d0e0', Au: '#ffd123', Hg: '#b8b8d0', Pb: '#575961', U: '#008fff'
};

// Para el resto, un color por categoría
const COLOR_CATEGORIA = {
  'no metal': '#9be28f', 'gas noble': '#7fd1ff', 'alcalino': '#ab5cf2', 'alcalinotérreo': '#56c271',
  'metal de transición': '#e0a060', 'metal postransición': '#a0a8b8', 'metaloide': '#c9b26b',
  'halógeno': '#4fe07a', 'lantánido': '#ff9ec7', 'actínido': '#ff6f6f'
};

function colorDe(el) {
  return COLOR_ELEMENTO[el.s] || COLOR_CATEGORIA[el.categoria] || '#cccccc';
}

// --- Electrones por capa (regla de llenado + excepciones conocidas) ---
const SUBCAPAS = [[1, 2], [2, 2], [2, 6], [3, 2], [3, 6], [4, 2], [3, 10], [4, 6], [5, 2], [4, 10],
  [5, 6], [6, 2], [4, 14], [5, 10], [6, 6], [7, 2], [5, 14], [6, 10], [7, 6]];

const EXCEPCIONES_CAPAS = {
  24: [2, 8, 13, 1], 29: [2, 8, 18, 1], 41: [2, 8, 18, 12, 1], 42: [2, 8, 18, 13, 1],
  44: [2, 8, 18, 15, 1], 45: [2, 8, 18, 16, 1], 46: [2, 8, 18, 18], 47: [2, 8, 18, 18, 1],
  57: [2, 8, 18, 18, 9, 2], 58: [2, 8, 18, 19, 9, 2], 64: [2, 8, 18, 25, 9, 2],
  78: [2, 8, 18, 32, 17, 1], 79: [2, 8, 18, 32, 18, 1], 89: [2, 8, 18, 32, 18, 9, 2],
  90: [2, 8, 18, 32, 18, 10, 2], 91: [2, 8, 18, 32, 20, 9, 2], 92: [2, 8, 18, 32, 21, 9, 2],
  93: [2, 8, 18, 32, 22, 9, 2], 96: [2, 8, 18, 32, 25, 9, 2], 103: [2, 8, 18, 32, 32, 8, 3]
};

function capasDe(z) {
  if (EXCEPCIONES_CAPAS[z]) return EXCEPCIONES_CAPAS[z];
  const capas = [];
  let resto = z;
  for (const [n, cupo] of SUBCAPAS) {
    if (resto <= 0) break;
    const e = Math.min(cupo, resto);
    capas[n - 1] = (capas[n - 1] || 0) + e;
    resto -= e;
  }
  return Array.from(capas, c => c || 0);
}

// --- Racimo de átomos para dibujar un compuesto (coordenadas normalizadas a radio ~0.9) ---
function radioRelativo(s) {
  if (s === 'H') return 0.32;
  return DATOS_ELEMENTO[s].n <= 10 ? 0.42 : 0.52;
}

function armarRacimo(formula) {
  const cuenta = atomosDe(formula);
  // Al centro va el elemento que menos se repite. Si empatan, un no metal (C en CaCO₃, S en CuSO₄,
  // N en NH₄Cl, O en NaOH); entre metales, el más pesado (Mn en KMnO₄).
  const NO_METALES = ['no metal', 'halógeno', 'metaloide', 'gas noble'];
  const esNoMetal = s => (s !== 'H' && NO_METALES.includes(DATOS_ELEMENTO[s].categoria)) ? 1 : 0;
  const z = s => DATOS_ELEMENTO[s].n;
  const orden = Object.entries(cuenta).sort((a, b) =>
    a[1] - b[1] ||
    esNoMetal(b[0]) - esNoMetal(a[0]) ||
    (esNoMetal(a[0]) ? z(a[0]) - z(b[0]) : z(b[0]) - z(a[0])));
  const lista = [];
  orden.forEach(([s, k]) => { for (let j = 0; j < k; j++) lista.push(s); });

  const externos = lista.length - 1;
  const doblado = externos === 2 && ['O', 'S', 'N', 'Cl'].includes(lista[0]); // H₂O, H₂S, SO₂, NO₂, ClO₂
  const pts = lista.map((s, i) => {
    let x = 0, y = 0;
    if (i > 0) {
      let r, a;
      if (doblado) {
        r = 1; a = Math.PI / 2 + (i === 1 ? -0.91 : 0.91);
      } else if (externos <= 6) {
        r = 1; a = -Math.PI / 2 + (i - 1) * 2 * Math.PI / externos;
      } else {
        r = 0.9 * Math.sqrt(i); a = i * 2.39996; // girasol para moléculas grandes
      }
      x = r * Math.cos(a);
      y = r * Math.sin(a);
    }
    return { s, x, y, r: radioRelativo(s), color: colorDe(DATOS_ELEMENTO[s]), enlace: -1 };
  });

  // Cada átomo se enlaza con el átomo anterior más cercano
  for (let i = 1; i < pts.length; i++) {
    let mejor = Infinity;
    for (let j = 0; j < i; j++) {
      const d = (pts[i].x - pts[j].x) ** 2 + (pts[i].y - pts[j].y) ** 2;
      if (d < mejor) { mejor = d; pts[i].enlace = j; }
    }
  }

  // Centrar y escalar
  const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  pts.forEach(p => { p.x -= cx; p.y -= cy; });
  const ext = Math.max(...pts.map(p => Math.hypot(p.x, p.y) + p.r));
  const k = 0.9 / ext;
  pts.forEach(p => { p.x *= k; p.y *= k; p.r *= k; });
  return pts;
}

// Realidad aumentada: tamaño y altura de las figuras sobre la carta, en lados de QR (la carta mide ~2,9)
const AR_TAM_ATOMO = 1.15, AR_ALTURA_ATOMO = 1.45;
const AR_TAM_COMPUESTO = 1.4, AR_ALTURA_COMPUESTO = 1.6;

// --- Utilidades de dibujo ---
const clamp01 = x => Math.max(0, Math.min(1, x));
const easeOutBack = x => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const easeOutCubic = x => 1 - Math.pow(1 - x, 3);

function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function oscuro(hex, f = 0.45) {
  const [r, g, b] = rgb(hex);
  return `rgb(${Math.round(r * f)},${Math.round(g * f)},${Math.round(b * f)})`;
}

function textoSobre(hex) {
  const [r, g, b] = rgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#111' : '#fff';
}

function esfera(c, x, y, r, color) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.3, color);
  g.addColorStop(1, oscuro(color));
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function halo(c, x, y, r) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.7, 'rgba(0,0,0,0.35)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

// Fondo oscuro redondeado para que las estructuras de Lewis se lean sobre la cámara
function fondoLewis(c, x, y, w, h) {
  c.save();
  c.fillStyle = 'rgba(15, 23, 31, 0.72)';
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, Math.min(16, w / 4, h / 4));
  else c.rect(x, y, w, h);
  c.fill();
  c.restore();
}

function texto(c, s, x, y, tam, color, negrita, sombra = true) {
  c.font = (negrita ? '700 ' : '600 ') + Math.round(tam) + "px 'Barlow Condensed', 'Arial Narrow', system-ui, sans-serif";
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  if (sombra) { c.shadowColor = 'rgba(0,0,0,0.85)'; c.shadowBlur = 6; }
  c.fillStyle = color;
  c.fillText(s, x, y);
  c.shadowBlur = 0;
}

// --- Escena ---
class Escena {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.entidades = [];
    this.fusion = null;
    this.particulas = [];
    this.letreros = [];
    this.ondas = [];          // anillos de la onda expansiva
    this.w = 0;
    this.h = 0;
    this.modo = 'bolitas'; // o 'lewis'
    // Realidad aumentada: la página da las anclas de cada figura y cómo es el video
    this.ar = false;
    this.anclas = null;      // () => [{ poses, lugar } | null] alineado con las entidades
    this.datosVideo = null;  // () => { vw, vh, espejo }
    this.alCuadro = null;    // (dt) => antes de cada cuadro
    this.ahora = performance.now();
    requestAnimationFrame(t => this.cuadro(t));
  }

  atomo(el) {
    return { tipo: 'atomo', el, nacio: performance.now(), giro: Math.random() * Math.PI * 2 };
  }

  compuesto(r) {
    return { tipo: 'compuesto', r, atomos: armarRacimo(r.formula), nacio: performance.now(), giro: 0 };
  }

  fijar(entidades) {
    this.fusion = null;
    this.particulas = [];
    this.entidades = entidades;
    this.seleccion = null;
  }

  // Qué hay en el punto (x, y) del lienzo: { indice, atomo } o null.
  // atomo es el índice del átomo tocado dentro de un compuesto, o -1 si es la figura completa.
  entidadEn(x, y) {
    for (let i = this.entidades.length - 1; i >= 0; i--) {
      const e = this.entidades[i];
      if (e.x === undefined) continue;
      if (e.tipo === 'compuesto' && e.puntos) {
        const k = e.puntos.findIndex(p => Math.hypot(x - p.x, y - p.y) <= Math.max(p.r * 1.25, 16));
        if (k >= 0) return { indice: i, atomo: k };
      }
      if (Math.hypot(x - e.x, y - e.y) <= e.tam * 1.15) return { indice: i, atomo: -1 };
    }
    return null;
  }

  // --- Arrastrar ---
  // Distancia (px) a la que un átomo arrastrado se despega de su molécula
  get despegue() { return 60; }

  empezarArrastre(ent, atomo, x, y) {
    this.seleccion = null;
    this.arrastre = { ent, atomo, x, y };
    ent.oculto = atomo;
  }

  moverArrastre(x, y) {
    if (!this.arrastre) return;
    this.arrastre.x = x;
    this.arrastre.y = y;
  }

  terminarArrastre() {
    if (this.arrastre) this.arrastre.ent.oculto = -1;
    this.arrastre = null;
    this.objetivo = null;
  }

  // Temblor en las figuras y una ✕ roja donde se soltó
  rechazar(entidades, x, y) {
    const t = performance.now();
    entidades.forEach(e => { if (e) e.sacudida = t; });
    this.rechazo = { x, y, inicio: t };
  }

  // Átomo que se saca de una molécula: con un enlace estirado mientras no se despega
  dibujarAtomoArrastrado() {
    const c = this.ctx, a = this.arrastre, e = a.ent;
    const p0 = e.puntos && e.puntos[a.atomo];
    if (!p0) return;
    const s = (e.simbolosPuntos || e.atomos.map(q => q.s))[a.atomo];
    const color = colorDe(DATOS_ELEMENTO[s]);
    if (Math.hypot(a.x - p0.x, a.y - p0.y) < this.despegue) {
      c.save();
      c.strokeStyle = 'rgba(255,255,255,0.7)';
      c.lineWidth = 2;
      c.setLineDash([4, 5]);
      c.beginPath();
      c.moveTo(p0.x, p0.y);
      c.lineTo(a.x, a.y);
      c.stroke();
      c.restore();
    }
    if (this.modo === 'lewis') {
      const u = Math.max(28, p0.r / 0.38);
      fondoLewis(c, a.x - u * 0.8, a.y - u * 0.8, u * 1.6, u * 1.6);
      Lewis.dibujar(c, Lewis.elemento(DATOS_ELEMENTO[s]), { x: a.x - u * 0.8, y: a.y - u * 0.8, w: u * 1.6, h: u * 1.6 }, { uMax: u });
      return;
    }
    esfera(c, a.x, a.y, p0.r, color);
    if (p0.r > 9) texto(c, s, a.x, a.y + 1, p0.r * 0.8, textoSobre(color), true, false);
  }

  // Anillo sobre la figura de destino: verde si se puede combinar, rojo si no
  dibujarObjetivo() {
    const c = this.ctx, o = this.objetivo, e = o.ent;
    if (e.x === undefined) return;
    const color = o.r ? '#8fd694' : '#ff6b6b';
    c.save();
    c.strokeStyle = color;
    c.lineWidth = 3;
    c.beginPath();
    c.arc(e.x, e.y, e.tam * 1.15, 0, Math.PI * 2);
    c.stroke();
    c.restore();
    texto(c, o.r ? '→ ' + o.r.formula : 'No combinan', e.x, e.y - e.tam * 1.15 - 16, o.r ? 24 : 18, color, true);
  }

  dibujarRechazo(t) {
    const c = this.ctx, r = this.rechazo;
    const q = (t - r.inicio) / 700;
    if (q >= 1) { this.rechazo = null; return; }
    c.save();
    c.globalAlpha = 1 - q;
    c.strokeStyle = '#ff6b6b';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(r.x, r.y, 20 + q * 30, 0, Math.PI * 2);
    c.stroke();
    const k = 12;
    c.beginPath();
    c.moveTo(r.x - k, r.y - k); c.lineTo(r.x + k, r.y + k);
    c.moveTo(r.x + k, r.y - k); c.lineTo(r.x - k, r.y + k);
    c.stroke();
    c.restore();
  }

  // Anillo punteado que gira alrededor de lo seleccionado (la figura o uno de sus átomos)
  dibujarSeleccion(e, t, atomo) {
    const c = this.ctx;
    const p = atomo >= 0 && e.puntos ? e.puntos[atomo] : null;
    c.save();
    c.strokeStyle = '#ffd166';
    c.lineWidth = 2.5;
    c.setLineDash([8, 6]);
    c.lineDashOffset = -t / 40;
    c.beginPath();
    if (p) c.arc(p.x, p.y, p.r * 1.45 + 4, 0, Math.PI * 2);
    else c.arc(e.x, e.y, e.tam * 1.12, 0, Math.PI * 2);
    c.stroke();
    c.restore();
  }

  agregar(ent) {
    this.entidades.push(ent);
  }

  // Funde las entidades de 'indices' en el compuesto r; las demás se quedan en escena.
  // El compuesto queda al final de la lista. Se resuelve cuando termina la animación.
  // op.explota: 'fuego' o 'luz' para las reacciones que explotan; op.alExplotar se llama en el estallido.
  fusionar(r, indices, op = {}) {
    return new Promise(resolve => {
      const pos = this.posiciones();
      const desde = indices.map(i => {
        const ent = this.entidades[i];
        return ent.x === undefined ? { ent, ...pos[i] } : { ent, x: ent.x, y: ent.y, tam: ent.tam };
      });
      const inicio = performance.now();
      const nuevo = this.compuesto(r);
      nuevo.nacio = inicio + (op.explota ? 1400 : 1000); // aparece después del destello (o del humo)
      this.entidades = this.entidades.filter((_, i) => !indices.includes(i));
      this.entidades.push(nuevo);
      this.fusion = { inicio, desde, nuevo, resolve, chispas: false, explota: op.explota || null, alExplotar: op.alExplotar || null };
      this.seleccion = null;
    });
  }

  ajustarTamano() {
    const caja = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (caja.width !== this.w || caja.height !== this.h) {
      this.w = caja.width;
      this.h = caja.height;
      this.canvas.width = Math.round(this.w * dpr);
      this.canvas.height = Math.round(this.h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Hasta 4 por fila; con más cartas se acomodan en varias filas.
  // En realidad aumentada, lo anclado se queda donde está su carta y el resto va a la bandeja de abajo.
  posiciones(lista = this.entidades) {
    if (this.ar && lista === this.entidades) return this.posicionesBandeja(lista);
    const n = Math.max(lista.length, 1);
    const cols = Math.min(n, 4);
    const filas = Math.ceil(n / cols);
    // Se deja libre la franja de abajo que ocupan los avisos de la página (margenAbajo)
    const alto = Math.max(160, this.h - (this.margenAbajo || 0));
    const altoFila = alto * 0.9 / filas;
    const tam = Math.min(0.45 * this.w / cols, 0.33 * altoFila);
    return lista.map((e, i) => {
      const fila = Math.floor(i / cols);
      const enFila = Math.min(cols, n - fila * cols);
      const col = i - fila * cols;
      return {
        x: this.w * (2 * col + 1) / (2 * enFila),
        y: alto * 0.05 + altoFila * (fila + 0.45),
        tam: e.tipo === 'compuesto' ? tam * 0.85 : tam
      };
    });
  }

  posicionesBandeja(lista) {
    const libres = lista.filter(e => !e.anclada);
    const ancho = this.w - 24 - 76; // a la derecha queda el bote de basura
    const tam = Math.max(16, Math.min(28, ancho / (Math.max(libres.length, 1) * 2.9)));
    const porFila = Math.max(1, Math.floor(ancho / (tam * 2.9)));
    const base = this.h - (this.margenAbajo || 0) - tam * 1.9;
    let k = 0;
    return lista.map(e => {
      if (e.anclada) return { x: e.x, y: e.y, tam: e.tam };
      const fila = Math.floor(k / porFila), col = k % porFila;
      k++;
      return { x: 12 + tam * 1.45 + col * tam * 2.9, y: base - fila * tam * 3.1, tam };
    });
  }

  // Ancla cada figura a su carta (si se ve): marco 3D, posición en pantalla y tamaño
  anclar(t) {
    const anclas = this.ar && this.anclas ? this.anclas() : null;
    const v = anclas && this.datosVideo ? this.datosVideo() : null;
    const vista = v && v.vw ? AR.vistaDe(v.vw, v.vh, this.w, this.h, v.espejo) : null;
    this.entidades.forEach((e, i) => {
      const a = vista && anclas[i];
      const arrastrada = this.arrastre && this.arrastre.ent === e && this.arrastre.atomo < 0;
      const antes = e.anclada;
      e.marco = null;
      if (a && !arrastrada) {
        const m = AR.marco(a.poses, a.lugar, vista);
        const atomo = e.tipo === 'atomo';
        const c = AR.proyectar(m, 0, 0, atomo ? AR_ALTURA_ATOMO : AR_ALTURA_COMPUESTO);
        if (c) {
          e.marco = m;
          e.x = c.x; e.y = c.y; e.z = c.z;
          e.tam = (atomo ? AR_TAM_ATOMO : AR_TAM_COMPUESTO) * c.k;
        }
      }
      e.anclada = !!e.marco;
      if (e.anclada && !antes) e.llegoAR = t;
    });
  }

  cuadro(t) {
    const dt = Math.min(0.05, (t - this.ahora) / 1000);
    this.ahora = t;
    this.ajustarTamano();
    this.ctx.clearRect(0, 0, this.w, this.h);
    if (this.alCuadro) this.alCuadro(dt);
    this.anclar(t);

    // Cada entidad se desliza suave hacia su lugar cuando la escena se reacomoda
    const pos = this.posiciones();
    const suave = 1 - Math.exp(-dt * 10);
    const dibujos = [];
    this.entidades.forEach((e, i) => {
      const p = pos[i];
      const arrastrada = this.arrastre && this.arrastre.ent === e && this.arrastre.atomo < 0;
      if (arrastrada) {
        // La figura completa sigue al dedo
        e.x = this.arrastre.x; e.y = this.arrastre.y;
        if (e.tam === undefined) e.tam = p.tam;
      } else if (e.anclada) {
        // Ya la ubicó su carta
      } else if (e.x === undefined) {
        e.x = p.x; e.y = p.y; e.tam = p.tam;
      } else {
        e.x += (p.x - e.x) * suave;
        e.y += (p.y - e.y) * suave;
        e.tam += (p.tam - e.tam) * suave;
      }
      const elegida = this.seleccion && this.seleccion.ent === e;
      const quieta = elegida || (this.arrastre && this.arrastre.ent === e);
      if (!quieta) e.giro += dt * 1.5; // lo seleccionado o arrastrado no gira, para poder tocarlo
      // Temblor cuando una combinación no es posible
      let dx = 0;
      if (e.sacudida) {
        const q = (t - e.sacudida) / 450;
        if (q < 1) dx = Math.sin(q * Math.PI * 6) * 10 * (1 - q);
        else e.sacudida = 0;
      }
      let escala = easeOutBack(clamp01((t - e.nacio) / 600));
      if (e.anclada) escala *= easeOutBack(clamp01((t - e.llegoAR) / 450)); // aparece sobre la carta
      if (arrastrada) return; // se dibuja al final, encima de las demás
      dibujos.push({ e, i, dx, escala, elegida });
    });
    // Lo anclado va de lo más lejano a lo más cercano; la bandeja, encima
    dibujos.sort((a, b) => (a.e.anclada === b.e.anclada ? (a.e.anclada ? b.e.z - a.e.z : a.i - b.i) : a.e.anclada ? -1 : 1));
    dibujos.forEach(({ e, dx, escala, elegida }) => {
      if (e.anclada) this.dibujarEntidadAR(e, dx, escala);
      else this.dibujarEntidad(e, e.x + dx, e.y, e.tam, escala);
      if (elegida) this.dibujarSeleccion(e, t, this.seleccion.atomo);
    });
    if (this.ar) this.dibujarTituloBandeja(pos);
    // La figura arrastrada va encima, algo más pequeña y transparente para ver el destino
    if (this.arrastre && this.arrastre.atomo < 0) {
      const e = this.arrastre.ent;
      this.ctx.save();
      this.ctx.globalAlpha = 0.85;
      this.dibujarEntidad(e, e.x, e.y, e.tam * 0.8, 1);
      this.ctx.restore();
    }
    if (this.objetivo) this.dibujarObjetivo();
    if (this.arrastre && this.arrastre.atomo >= 0) this.dibujarAtomoArrastrado();
    if (this.fusion) this.dibujarFusion(t, dt);
    this.dibujarParticulas(dt);
    if (this.rechazo) this.dibujarRechazo(t);

    requestAnimationFrame(tt => this.cuadro(tt));
  }

  dibujarEntidad(e, x, y, tam, escala) {
    if (e.tipo === 'atomo') this.dibujarAtomo(e, x, y, tam, escala);
    else this.dibujarCompuesto(e, x, y, tam, escala);
  }

  dibujarAtomo(ent, x, y, tam, escala) {
    const c = this.ctx;
    const el = ent.el;
    const R = tam * escala;
    if (R <= 0.5) return;
    if (this.modo === 'lewis') {
      // Símbolo con sus electrones de valencia como puntos
      const lado = R * 1.3;
      fondoLewis(c, x - lado / 2, y - lado / 2, lado, lado);
      Lewis.dibujar(c, Lewis.elemento(el), { x: x - lado / 2, y: y - lado / 2, w: lado, h: lado }, { uMax: lado / 1.6 });
      if (escala > 0.6) texto(c, el.nombre, x, y + lado / 2 + Math.max(12, tam * 0.17), Math.max(12, tam * 0.17), '#ffffff', true);
      return;
    }
    const capas = capasDe(el.n);
    const color = colorDe(el);
    const nucleo = R * 0.2;
    const paso = (R * 0.95 - nucleo * 1.4) / capas.length;

    halo(c, x, y, R * 1.25);

    capas.forEach((num, i) => {
      const r = nucleo * 1.4 + paso * (i + 1);
      c.strokeStyle = 'rgba(255,255,255,0.25)';
      c.lineWidth = 1;
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.stroke();

      const sentido = i % 2 ? -1 : 1;
      const giro = ent.giro * sentido * (1.6 / (i + 1)); // capas externas más lentas
      const re = Math.max(1.5, Math.min(4, R * 0.035));
      c.fillStyle = '#7fd1ff';
      c.shadowColor = '#7fd1ff';
      c.shadowBlur = 6;
      for (let j = 0; j < num; j++) {
        const a = giro + j * 2 * Math.PI / num;
        c.beginPath();
        c.arc(x + r * Math.cos(a), y + r * Math.sin(a), re, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;
    });

    esfera(c, x, y, nucleo, color);
    texto(c, el.s, x, y + 1, nucleo * 0.95, textoSobre(color), true, false);
    if (escala > 0.6) texto(c, el.nombre, x, y + R + Math.max(12, tam * 0.17), Math.max(12, tam * 0.17), '#ffffff', true);
  }

  dibujarCompuesto(ent, x, y, tam, escala) {
    const c = this.ctx;
    if (this.modo === 'lewis' && this.dibujarLewis(ent, x, y, tam, escala)) return;
    const R = tam * escala * (1 + 0.025 * Math.sin(this.ahora / 400));
    if (R <= 0.5) return;
    const a = ent.giro * 0.35;
    const cos = Math.cos(a), sin = Math.sin(a);
    const pts = ent.atomos.map(p => ({
      ...p,
      px: x + (p.x * cos - p.y * sin) * R,
      py: y + (p.x * sin + p.y * cos) * R
    }));
    // Posición de cada átomo en pantalla, para poder tocarlos
    ent.puntos = pts.map(p => ({ x: p.px, y: p.py, r: p.r * R }));
    ent.simbolosPuntos = null;

    halo(c, x, y, R * 1.3);

    c.strokeStyle = 'rgba(255,255,255,0.6)';
    c.lineWidth = Math.max(2, R * 0.05);
    const oculto = ent.oculto === undefined ? -1 : ent.oculto;
    pts.forEach((p, k) => {
      if (p.enlace < 0 || k === oculto || p.enlace === oculto) return;
      const q = pts[p.enlace];
      c.beginPath();
      c.moveTo(p.px, p.py);
      c.lineTo(q.px, q.py);
      c.stroke();
    });

    pts.forEach((p, k) => {
      if (k === oculto) return;
      const r = p.r * R;
      esfera(c, p.px, p.py, r, p.color);
      if (r > 9) texto(c, p.s, p.px, p.py + 1, r * 0.8, textoSobre(p.color), true, false);
    });

    this.etiquetaCompuesto(ent, x, y + R, tam, escala);
  }

  etiquetaCompuesto(ent, x, y, tam, escala) {
    if (escala <= 0.6) return;
    const fF = Math.max(20, tam * 0.32);
    const fN = Math.max(12, tam * 0.15);
    texto(this.ctx, ent.r.formula, x, y + fF * 0.85, fF, '#ffd166', true);
    texto(this.ctx, ent.r.nombre, x, y + fF * 1.6 + fN * 0.6, fN, '#ffffff', true);
  }

  // Estructura de Lewis del compuesto, quieta y sobre un fondo oscuro.
  // Devuelve false si no tiene (sólidos de red, aleaciones…) y entonces se dibuja con bolitas.
  dibujarLewis(ent, x, y, tam, escala) {
    if (!ent.lewis) ent.lewis = Lewis.de(ent.r);
    const medida = Lewis.tamano(ent.lewis);
    if (!medida) return false;
    const c = this.ctx;
    const R = tam * escala;
    if (R <= 0.5) return true;
    // Cabe en un rectángulo de 2.3R × 2.1R (y dentro de la pantalla), sin letras más grandes que en el modelo de bolitas
    const u = Math.min(2.3 * R / medida.w, 2.1 * R / medida.h, (this.w - 24) / medida.w, R * 0.5);
    const w = medida.w * u, h = medida.h * u;
    const cx = Math.max(12 + w / 2, Math.min(this.w - 12 - w / 2, x));
    const caja = { x: cx - w / 2, y: y - h / 2, w, h };
    fondoLewis(c, caja.x - 8, caja.y - 6, w + 16, h + 12);
    const oculto = ent.oculto === undefined ? -1 : ent.oculto;
    ent.puntos = Lewis.dibujar(c, ent.lewis, caja, { uMax: u, oculto });
    ent.simbolosPuntos = ent.puntos.map(p => p.s);
    this.etiquetaCompuesto(ent, x, y + Math.max(h / 2 + 6, R * 0.6), tam, escala);
    return true;
  }

  // --- Realidad aumentada ---
  dibujarTituloBandeja(pos) {
    const libres = this.entidades.map((e, i) => (e.anclada || (this.arrastre && this.arrastre.ent === e) ? null : pos[i])).filter(Boolean);
    if (!libres.length) return;
    const arriba = Math.min(...libres.map(p => p.y - p.tam * 1.25));
    const c = this.ctx;
    c.save();
    c.font = "600 13px 'Atkinson Hyperlegible', system-ui, sans-serif";
    c.textAlign = 'left';
    c.textBaseline = 'bottom';
    c.shadowColor = 'rgba(0,0,0,0.9)';
    c.shadowBlur = 4;
    c.fillStyle = 'rgba(255,255,255,0.8)';
    c.fillText('En la mesa, sin su carta a la vista', 14, arriba - 4);
    c.restore();
  }

  dibujarEntidadAR(e, dx, escala) {
    const c = this.ctx, m = e.marco;
    if (escala <= 0.01) return;
    c.save();
    if (dx) c.translate(dx, 0);
    const atomo = e.tipo === 'atomo';
    this.dibujarBase(m, (atomo ? AR_TAM_ATOMO : AR_TAM_COMPUESTO) * 0.95 * Math.min(1, escala));
    if (this.modo === 'lewis') {
      // La estructura de Lewis flota sobre la carta como un cartel, siempre de frente
      const q = AR.proyectar(m, 0, 0, atomo ? AR_ALTURA_ATOMO : AR_ALTURA_COMPUESTO);
      this.dibujarEntidad(e, q.x, q.y, (atomo ? 1.5 : 1.4) * q.k, escala);
    } else if (atomo) this.dibujarAtomoAR(e, m, escala);
    else this.dibujarCompuestoAR(e, m, escala);
    c.restore();
  }

  // Sombra suave y anillo sobre la carta: muestra que la carta se está siguiendo
  dibujarBase(m, radio) {
    const c = this.ctx;
    const o = AR.proyectar(m, 0, 0, 0), px = AR.proyectar(m, radio, 0, 0), py = AR.proyectar(m, 0, radio, 0);
    if (!o || !px || !py) return;
    c.save();
    c.transform(px.x - o.x, px.y - o.y, py.x - o.x, py.y - o.y, o.x, o.y);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,0.45)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.2)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 1, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.save();
    c.strokeStyle = 'rgba(127, 209, 255, 0.75)';
    c.lineWidth = 2;
    c.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = k / 40 * Math.PI * 2;
      const q = AR.proyectar(m, radio * Math.cos(a), radio * Math.sin(a), 0);
      if (!q) { c.restore(); return; }
      if (k) c.lineTo(q.x, q.y); else c.moveTo(q.x, q.y);
    }
    c.stroke();
    c.restore();
  }

  // Átomo de Bohr en 3D: capas como anillos inclinados alrededor del núcleo
  dibujarAtomoAR(ent, m, escala) {
    const c = this.ctx, el = ent.el;
    const R = AR_TAM_ATOMO * escala, h = AR_ALTURA_ATOMO;
    const centro = AR.proyectar(m, 0, 0, h);
    if (!centro) return;
    const capas = capasDe(el.n);
    const color = colorDe(el);
    const nucleo = R * 0.24;
    const paso = (R * 0.95 - nucleo * 1.5) / capas.length;
    const atras = new Path2D(), frente = new Path2D();
    const electrones = [];
    capas.forEach((num, i) => {
      const r = nucleo * 1.5 + paso * (i + 1);
      const inc = 0.55 + 0.4 * (i % 3);          // inclinación del anillo
      const rumbo = i * 2.1 + ent.giro * 0.12;    // hacia dónde mira
      const u = [Math.cos(rumbo), Math.sin(rumbo), 0];
      const v = [-Math.sin(rumbo) * Math.cos(inc), Math.cos(rumbo) * Math.cos(inc), Math.sin(inc)];
      const en = th => AR.proyectar(m, r * (u[0] * Math.cos(th) + v[0] * Math.sin(th)), r * (u[1] * Math.cos(th) + v[1] * Math.sin(th)), h + r * v[2] * Math.sin(th));
      let antes = null;
      for (let k = 0; k <= 36; k++) {
        const q = en(k / 36 * Math.PI * 2);
        if (q && antes) {
          const camino = (q.z + antes.z) / 2 > centro.z ? atras : frente;
          camino.moveTo(antes.x, antes.y);
          camino.lineTo(q.x, q.y);
        }
        antes = q;
      }
      const sentido = i % 2 ? -1 : 1;
      const giro = ent.giro * sentido * (1.6 / (i + 1));
      for (let j = 0; j < num; j++) {
        const q = en(giro + j * 2 * Math.PI / num);
        if (q) electrones.push(q);
      }
    });
    const ancho = Math.max(1, R * centro.k * 0.012);
    const electron = q => {
      c.beginPath();
      c.arc(q.x, q.y, Math.max(1.5, Math.min(5, R * 0.035 * q.k)), 0, Math.PI * 2);
      c.fill();
    };
    c.save();
    c.lineWidth = ancho;
    c.strokeStyle = 'rgba(255,255,255,0.2)';
    c.stroke(atras);
    c.fillStyle = 'rgba(127, 209, 255, 0.55)';
    electrones.filter(q => q.z > centro.z).forEach(electron);
    esfera(c, centro.x, centro.y, nucleo * centro.k, color);
    texto(c, el.s, centro.x, centro.y + 1, nucleo * centro.k * 0.95, textoSobre(color), true, false);
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.stroke(frente);
    c.fillStyle = '#7fd1ff';
    c.shadowColor = '#7fd1ff';
    c.shadowBlur = 6;
    electrones.filter(q => q.z <= centro.z).forEach(electron);
    c.restore();
    if (escala > 0.6) {
      const base = AR.proyectar(m, 0, 0, 0);
      const f = Math.max(13, R * centro.k * 0.2);
      texto(c, el.nombre, centro.x, Math.max(base ? base.y : 0, centro.y + R * centro.k) + f * 0.9, f, '#ffffff', true);
    }
  }

  // Molécula en 3D (bolas y barras) que gira despacio sobre la carta
  dibujarCompuestoAR(ent, m, escala) {
    const c = this.ctx;
    const geo = ent.geo || (ent.geo = AR.geometria3D(ent.r));
    // Las moléculas chicas (H₂, H₂O) no se inflan hasta el tamaño de las grandes
    const S = AR_TAM_COMPUESTO * escala * Math.max(0.7, Math.min(1, geo.extension / 1.8)), h = AR_ALTURA_COMPUESTO;
    const a = ent.giro * 0.35, co = Math.cos(a), si = Math.sin(a);
    const pr = geo.atomos.map(at => {
      const [x, y, z] = at.p;
      const q = AR.proyectar(m, (x * co - y * si) * S, (x * si + y * co) * S, h + z * S);
      return q && { ...q, r: at.r * S * q.k, at };
    });
    if (pr.some(q => !q)) return;
    ent.puntos = pr.map(q => ({ x: q.x, y: q.y, r: q.r }));
    ent.simbolosPuntos = geo.atomos.map(at => at.s);
    const oculto = ent.oculto === undefined ? -1 : ent.oculto;

    const piezas = [];
    geo.enlaces.forEach(e => {
      if (e.a === oculto || e.b === oculto) return;
      piezas.push({ z: (pr[e.a].z + pr[e.b].z) / 2, enlace: e });
    });
    pr.forEach((q, i) => { if (i !== oculto) piezas.push({ z: q.z, atomo: i }); });
    piezas.sort((p, q) => q.z - p.z);

    c.save();
    c.lineCap = 'round';
    piezas.forEach(p => {
      if (p.enlace) {
        const A = pr[p.enlace.a], B = pr[p.enlace.b];
        const w = Math.max(2, 0.06 * S * (A.k + B.k) / 2);
        const dx = B.x - A.x, dy = B.y - A.y, n = Math.hypot(dx, dy) || 1;
        const nx = -dy / n, ny = dx / n;
        const orden = p.enlace.orden;
        const offs = orden === 1 ? [0] : orden === 2 ? [-0.75, 0.75] : [-1.3, 0, 1.3];
        const ancho = orden === 1 ? w : w * 0.6;
        offs.forEach(o => {
          const ox = nx * o * w, oy = ny * o * w;
          c.strokeStyle = 'rgba(0,0,0,0.5)';
          c.lineWidth = ancho + 2;
          c.beginPath(); c.moveTo(A.x + ox, A.y + oy); c.lineTo(B.x + ox, B.y + oy); c.stroke();
          c.strokeStyle = '#dfe6ec';
          c.lineWidth = ancho;
          c.beginPath(); c.moveTo(A.x + ox, A.y + oy); c.lineTo(B.x + ox, B.y + oy); c.stroke();
        });
      } else {
        const q = pr[p.atomo];
        esfera(c, q.x, q.y, q.r, q.at.color);
        if (q.r > 10) texto(c, q.at.s, q.x, q.y + 1, q.r * 0.75, textoSobre(q.at.color), true, false);
      }
    });
    c.restore();

    const base = AR.proyectar(m, 0, 0, 0);
    const abajo = Math.max(...pr.map(q => q.y + q.r));
    const k = pr[0].k;
    this.etiquetaCompuesto(ent, base ? base.x : pr[0].x, Math.max(abajo + 4, base ? base.y : 0), AR_TAM_COMPUESTO * k * 0.85, escala);
  }

  dibujarFusion(t, dt) {
    const f = this.fusion;
    const c = this.ctx;
    const e = t - f.inicio;
    const cx = f.nuevo.x; // los átomos van hacia donde aparecerá el compuesto
    const cy = f.nuevo.y;

    // 1) Los átomos giran en espiral hacia el centro y se encogen
    const p = clamp01(e / 900);
    if (p < 1) {
      const k = p * p * p;
      const vuelta = p * p * Math.PI * 1.5;
      const cos = Math.cos(vuelta), sin = Math.sin(vuelta);
      c.save();
      c.globalAlpha = 1 - clamp01((e - 700) / 200);
      f.desde.forEach(d => {
        d.ent.giro += dt * (2 + 12 * p);
        const dx = d.x - cx, dy = d.y - cy;
        // Si va a explotar, los átomos tiemblan cada vez más
        const tiembla = f.explota ? p * p * 9 : 0;
        const x = cx + (dx * cos - dy * sin) * (1 - k) + (Math.random() - 0.5) * tiembla;
        const y = cy + (dx * sin + dy * cos) * (1 - k) + (Math.random() - 0.5) * tiembla;
        this.dibujarEntidad(d.ent, x, y, d.tam, 1 - 0.55 * p);
      });
      c.restore();
    }

    // 2) Chispas
    if (!f.chispas && e >= 900 && f.explota) {
      f.chispas = true;
      this.explotar(cx, cy, f.explota);
      if (f.alExplotar) f.alExplotar();
    }
    if (!f.chispas && e >= 900) {
      f.chispas = true;
      const colores = f.desde.flatMap(d => d.ent.tipo === 'atomo' ? [colorDe(d.ent.el), '#7fd1ff'] : d.ent.atomos.map(a => a.color));
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = 90 + Math.random() * 220;
        this.particulas.push({
          x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          vida: 0, max: 0.6 + Math.random() * 0.6,
          color: colores[i % colores.length], r: 1.5 + Math.random() * 2.5
        });
      }
    }

    // 3) Destello (o bola de fuego si explota)
    const q = (e - 850) / 550;
    if (f.explota) {
      const qq = (e - 880) / 650;
      if (qq >= 0 && qq <= 1) {
        const radio = Math.max(1, Math.max(this.w, this.h) * 0.85 * easeOutCubic(Math.min(1, qq * 1.6)));
        const a = 1 - qq;
        const g = c.createRadialGradient(cx, cy, 0, cx, cy, radio);
        if (f.explota === 'luz') {
          g.addColorStop(0, `rgba(255,255,255,${a})`);
          g.addColorStop(0.45, `rgba(232,242,255,${0.8 * a})`);
          g.addColorStop(1, 'rgba(232,242,255,0)');
        } else {
          g.addColorStop(0, `rgba(255,255,240,${a})`);
          g.addColorStop(0.22, `rgba(255,224,102,${0.95 * a})`);
          g.addColorStop(0.5, `rgba(255,130,30,${0.75 * a})`);
          g.addColorStop(1, 'rgba(255,80,20,0)');
        }
        c.fillStyle = g;
        c.fillRect(0, 0, this.w, this.h);
      }
    } else if (q >= 0 && q <= 1) {
      const radio = Math.max(1, Math.max(this.w, this.h) * 0.7 * easeOutCubic(q));
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, radio);
      g.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - q)})`);
      g.addColorStop(0.4, `rgba(180,230,255,${0.6 * (1 - q)})`);
      g.addColorStop(1, 'rgba(180,230,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, this.w, this.h);
    }

    if (e >= (f.explota ? 2000 : 1700)) {
      this.fusion = null;
      f.resolve();
    }
  }

  // Estallido: chispas de fuego, humo, onda expansiva y un letrero
  explotar(x, y, tipo) {
    const colores = tipo === 'luz'
      ? ['#ffffff', '#f4f8ff', '#d6e8ff', '#fff6d6']
      : ['#fffbe0', '#ffe066', '#ffb238', '#ff7a1a', '#ff4d1a'];
    for (let i = 0; i < 110; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 180 + Math.random() * 620;
      this.particulas.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, roce: 0.955, raya: true,
        vida: 0, max: 0.5 + Math.random() * 0.9, color: colores[i % colores.length], r: 1.4 + Math.random() * 2.4
      });
    }
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 30 + Math.random() * 120;
      this.particulas.push({
        x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, roce: 0.97,
        humo: true, vida: 0, max: 1.6 + Math.random() * 1.2, r: 12 + Math.random() * 16,
        color: tipo === 'luz' ? '#c9ced6' : (i % 3 ? '#4a4440' : '#6b625c')
      });
    }
    this.ondas.push({ x, y, vida: 0, max: 0.55 });
    this.letreros.push({ texto: tipo === 'luz' ? '¡FLASH!' : '¡BUM!', x, y: y + 30, vida: 0, max: 1.5, color: tipo === 'luz' ? '#ffffff' : '#ff9f1c', tam: 76 });
  }

  // Confeti y un letrero que sube (por ejemplo, "+240") al resolver un reto
  celebrar(x, y, letrero) {
    const colores = ['#ffd166', '#7fd1ff', '#8fd694', '#ff8fab', '#ffffff', '#c3a6ff'];
    for (let i = 0; i < 120; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const v = 260 + Math.random() * 520;
      this.particulas.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 900, roce: 0.985,
        vida: 0, max: 1.4 + Math.random() * 1.1, color: colores[i % colores.length],
        r: 3 + Math.random() * 3.5, rect: true, ang: Math.random() * 6, vang: (Math.random() - 0.5) * 14
      });
    }
    if (letrero) this.letreros.push({ texto: letrero, x, y, vida: 0, max: 1.8 });
  }

  dibujarParticulas(dt) {
    const c = this.ctx;
    this.particulas = this.particulas.filter(p => (p.vida += dt) < p.max);
    // Onda expansiva: un anillo que crece rápido y se desvanece
    this.ondas = this.ondas.filter(o => (o.vida += dt) < o.max);
    this.ondas.forEach(o => {
      const q = o.vida / o.max;
      c.globalAlpha = 0.85 * (1 - q);
      c.strokeStyle = '#ffffff';
      c.lineWidth = Math.max(1, 14 * (1 - q));
      c.beginPath();
      c.arc(o.x, o.y, Math.max(1, Math.max(this.w, this.h) * 0.55 * easeOutCubic(q)), 0, Math.PI * 2);
      c.stroke();
    });
    this.particulas.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.g) p.vy += p.g * dt;
      p.vx *= p.roce || 0.97;
      p.vy *= p.roce || 0.97;
      c.globalAlpha = 1 - p.vida / p.max;
      c.fillStyle = p.color;
      if (p.humo) {
        // Bocanada de humo que crece y se aclara
        const q = p.vida / p.max;
        c.globalAlpha = 0.5 * (1 - q) * Math.min(1, p.vida * 6);
        c.beginPath();
        c.arc(p.x, p.y, p.r * (1 + q * 1.8), 0, Math.PI * 2);
        c.fill();
      } else if (p.raya) {
        // Chispa con estela
        c.strokeStyle = p.color;
        c.lineWidth = p.r;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(p.x, p.y);
        c.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
        c.stroke();
      } else if (p.rect) {
        p.ang += p.vang * dt;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.ang);
        c.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
        c.restore();
      } else {
        c.beginPath();
        c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        c.fill();
      }
    });
    c.globalAlpha = 1;
    this.letreros = this.letreros.filter(l => (l.vida += dt) < l.max);
    this.letreros.forEach(l => {
      const q = l.vida / l.max;
      c.globalAlpha = q < 0.75 ? 1 : 1 - (q - 0.75) / 0.25;
      const tam = Math.max(1, (l.tam || 44) * easeOutBack(Math.min(1, q * 4)));
      texto(c, l.texto, l.x, l.y - 40 - 70 * easeOutCubic(Math.min(1, q * 1.6)), tam, l.color || '#ffd166', true);
    });
    c.globalAlpha = 1;
  }
}
