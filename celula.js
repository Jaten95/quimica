// Dibujo animado de la célula y sus organelos (canvas 2D).
// - Sin membrana, cada carta es un organelo suelto. Con membrana, se forma la célula
//   (redonda si es animal, rectangular con pared si es vegetal, alargada si es bacteria)
//   y cada organelo se acomoda en su lugar, con su nombre señalado.
// Necesita organelos.js.

const lim01 = v => Math.max(0, Math.min(1, v));
const saltoSuave = q => { const c = 1.70158; return 1 + (c + 1) * Math.pow(q - 1, 3) + c * Math.pow(q - 1, 2); };
const suaveSalida = q => 1 - Math.pow(1 - q, 3);

// --- Dibujo de cada organelo: (c, x, y, s, t, ang); s ≈ radio en px, t en segundos ---
const DIBUJO = {
  membrana(c, x, y, s) {
    // Bicapa: dos filas de "cabezas" con sus colas hacia adentro
    c.save();
    c.translate(x, y);
    for (let k = -5; k <= 5; k++) {
      const px = k * s * 0.19, curva = (px / s) * (px / s) * s * 0.25;
      [-1, 1].forEach(lado => {
        const py = curva + lado * s * 0.26;
        c.strokeStyle = '#c99a3a';
        c.lineWidth = Math.max(1, s * 0.035);
        c.beginPath();
        c.moveTo(px - s * 0.03, py - lado * s * 0.05);
        c.lineTo(px - s * 0.03, py - lado * s * 0.22);
        c.moveTo(px + s * 0.03, py - lado * s * 0.05);
        c.lineTo(px + s * 0.03, py - lado * s * 0.22);
        c.stroke();
        c.fillStyle = '#ffcf6e';
        c.beginPath();
        c.arc(px, py, s * 0.085, 0, Math.PI * 2);
        c.fill();
      });
    }
    c.restore();
  },

  citoplasma(c, x, y, s, t) {
    c.save();
    c.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = k / 40 * Math.PI * 2, r = s * (1 + 0.06 * Math.sin(3 * a + t));
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85);
    }
    c.fillStyle = 'rgba(143, 211, 232, 0.35)';
    c.fill();
    c.strokeStyle = 'rgba(143, 211, 232, 0.9)';
    c.lineWidth = Math.max(1.5, s * 0.04);
    c.stroke();
    c.fillStyle = 'rgba(220, 245, 255, 0.8)';
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4 + t * 0.4, r = s * (0.25 + 0.5 * ((k * 0.37) % 1));
      c.beginPath();
      c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, Math.max(1, s * 0.04), 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  },

  nucleo(c, x, y, s) {
    c.save();
    const g = c.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s);
    g.addColorStop(0, '#c3a9f5');
    g.addColorStop(1, '#6a4bb3');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
    // Envoltura doble con poros
    c.strokeStyle = '#e0d2ff';
    c.lineWidth = Math.max(1.5, s * 0.07);
    c.setLineDash([s * 0.3, s * 0.07]);
    c.stroke();
    c.setLineDash([]);
    // Cromatina (ADN)
    c.strokeStyle = 'rgba(235, 222, 255, 0.6)';
    c.lineWidth = Math.max(1, s * 0.045);
    [[-0.6, 0.2, -0.1, -0.5, 0.3, 0.1], [-0.4, 0.5, 0.1, 0.1, 0.5, 0.45], [-0.55, -0.3, -0.2, 0.0, -0.1, -0.6]].forEach(p => {
      c.beginPath();
      c.moveTo(x + p[0] * s, y + p[1] * s);
      c.quadraticCurveTo(x + p[2] * s, y + p[3] * s, x + p[4] * s, y + p[5] * s);
      c.stroke();
    });
    // Nucléolo
    c.fillStyle = '#45297f';
    c.beginPath();
    c.arc(x + s * 0.22, y - s * 0.12, s * 0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
  },

  mitocondria(c, x, y, s, t, ang = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.fillStyle = '#f4845f';
    c.strokeStyle = '#ffd3c2';
    c.lineWidth = Math.max(1.5, s * 0.07);
    c.beginPath();
    c.ellipse(0, 0, s, s * 0.52, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#f9a77f';
    c.beginPath();
    c.ellipse(0, 0, s * 0.82, s * 0.36, 0, 0, Math.PI * 2);
    c.fill();
    // Crestas (pliegues de la membrana interna)
    c.strokeStyle = '#c4502b';
    c.lineWidth = Math.max(1.2, s * 0.07);
    c.lineJoin = 'round';
    c.beginPath();
    for (let k = 0; k <= 8; k++) {
      const px = -s * 0.7 + k * s * 0.175, py = (k % 2 ? 1 : -1) * s * 0.3;
      if (k) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.stroke();
    c.restore();
  },

  ribosoma(c, x, y, s) {
    c.save();
    c.fillStyle = '#5c7cfa';
    c.beginPath();
    c.arc(x, y + s * 0.15, s * 0.55, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#91a7ff';
    c.beginPath();
    c.ellipse(x, y - s * 0.42, s * 0.45, s * 0.3, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  },

  reticulo(c, x, y, s, t, ang = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const y0 = (k - 1) * s * 0.42;
      const camino = new Path2D();
      for (let i = 0; i <= 24; i++) {
        const px = -s + i / 24 * 2 * s;
        const py = y0 + s * 0.12 * Math.sin(px / s * Math.PI * 1.5 + k * 1.3);
        if (i) camino.lineTo(px, py); else camino.moveTo(px, py);
      }
      c.strokeStyle = '#3d8fd6';
      c.lineWidth = s * 0.24;
      c.stroke(camino);
      c.strokeStyle = '#a5d8ff';
      c.lineWidth = s * 0.1;
      c.stroke(camino);
      // Ribosomas pegados (retículo rugoso)
      c.fillStyle = '#2b3fa8';
      for (let i = 1; i < 12; i++) {
        const px = -s + i / 12 * 2 * s;
        const py = y0 + s * 0.12 * Math.sin(px / s * Math.PI * 1.5 + k * 1.3);
        c.beginPath();
        c.arc(px, py + (i % 2 ? 1 : -1) * s * 0.15, Math.max(1, s * 0.045), 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
  },

  golgi(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const py = (k - 1.5) * s * 0.3, w = s * (0.95 - Math.abs(k - 1.5) * 0.14);
      c.beginPath();
      c.moveTo(-w, py + s * 0.2);
      c.quadraticCurveTo(0, py - s * 0.25, w, py + s * 0.2);
      c.strokeStyle = '#e0608f';
      c.lineWidth = s * 0.2;
      c.stroke();
      c.strokeStyle = '#ffc9de';
      c.lineWidth = s * 0.07;
      c.stroke();
    }
    // Vesículas que salen
    c.fillStyle = '#f783ac';
    [[1.05, 0.55, 0.12], [1.25, 0.1, 0.1], [-1.1, 0.5, 0.1]].forEach(([u, v, r]) => {
      c.beginPath();
      c.arc(u * s, v * s, r * s, 0, Math.PI * 2);
      c.fill();
    });
    c.restore();
  },

  lisosoma(c, x, y, s) {
    c.save();
    const g = c.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s);
    g.addColorStop(0, '#f3c4fb');
    g.addColorStop(1, '#ae3ec9');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, s, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#f8e1fc';
    c.lineWidth = Math.max(1, s * 0.08);
    c.stroke();
    c.fillStyle = '#7b2a8f';
    for (let k = 0; k < 6; k++) {
      const a = k * 1.05 + 0.3, r = s * (k % 2 ? 0.45 : 0.25);
      c.beginPath();
      c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, Math.max(1, s * 0.11), 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  },

  vacuola(c, x, y, s, t) {
    c.save();
    c.beginPath();
    for (let k = 0; k <= 48; k++) {
      const a = k / 48 * Math.PI * 2;
      const r = s * (1 + 0.05 * Math.sin(3 * a + t * 0.8) + 0.03 * Math.sin(5 * a - t * 0.5));
      c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.88);
    }
    c.closePath();
    c.fillStyle = 'rgba(165, 216, 255, 0.55)';
    c.fill();
    c.strokeStyle = '#74c0fc';
    c.lineWidth = Math.max(1.5, s * 0.05);
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, 0.35)';
    c.beginPath();
    c.ellipse(x - s * 0.35, y - s * 0.35, s * 0.25, s * 0.12, -0.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  },

  cloroplasto(c, x, y, s, t, ang = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    c.fillStyle = '#69db7c';
    c.strokeStyle = '#2b8a3e';
    c.lineWidth = Math.max(1.5, s * 0.08);
    c.beginPath();
    c.ellipse(0, 0, s, s * 0.56, 0, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    // Grana: pilas de tilacoides unidas por láminas
    c.strokeStyle = '#2f9e44';
    c.lineWidth = Math.max(1, s * 0.04);
    c.beginPath();
    c.moveTo(-s * 0.55, 0);
    c.lineTo(s * 0.55, 0);
    c.stroke();
    c.fillStyle = '#2b8a3e';
    [-0.5, 0, 0.5].forEach(u => {
      for (let k = 0; k < 4; k++) {
        const w = s * 0.3, h = s * 0.08;
        c.beginPath();
        if (c.roundRect) c.roundRect(u * s - w / 2, -s * 0.2 + k * (h + s * 0.03), w, h, h / 2);
        else c.rect(u * s - w / 2, -s * 0.2 + k * (h + s * 0.03), w, h);
        c.fill();
      }
    });
    c.restore();
  },

  pared(c, x, y, s) {
    c.save();
    const w = s * 1.9, h = s * 1.5, r = s * 0.3;
    const marco = (dx, dy, ww, hh) => {
      c.beginPath();
      if (c.roundRect) c.roundRect(dx - ww / 2, dy - hh / 2, ww, hh, r);
      else c.rect(dx - ww / 2, dy - hh / 2, ww, hh);
    };
    marco(x, y, w, h);
    c.strokeStyle = '#94c94b';
    c.lineWidth = s * 0.22;
    c.stroke();
    c.strokeStyle = '#5c940d';
    c.lineWidth = Math.max(1, s * 0.04);
    marco(x, y, w + s * 0.22, h + s * 0.22);
    c.stroke();
    marco(x, y, w - s * 0.22, h - s * 0.22);
    c.stroke();
    // Fibras de celulosa
    c.strokeStyle = 'rgba(92, 148, 13, 0.7)';
    for (let k = -3; k <= 3; k++) {
      c.beginPath();
      c.moveTo(x + k * s * 0.27 - s * 0.05, y - h / 2 - s * 0.08);
      c.lineTo(x + k * s * 0.27 + s * 0.05, y - h / 2 + s * 0.08);
      c.stroke();
    }
    c.restore();
  },

  centriolo(c, x, y, s) {
    c.save();
    // Un tubo de lado y el otro de frente (anillo de 9 tripletes), en ángulo recto
    c.translate(x, y);
    const w = s * 1.1, h = s * 0.5;
    c.fillStyle = '#ffd43b';
    c.strokeStyle = '#e67700';
    c.lineWidth = Math.max(1, s * 0.06);
    c.beginPath();
    if (c.roundRect) c.roundRect(-s * 0.95, -h / 2, w, h, h * 0.3);
    else c.rect(-s * 0.95, -h / 2, w, h);
    c.fill();
    c.stroke();
    for (let k = 1; k < 5; k++) {
      c.beginPath();
      c.moveTo(-s * 0.95 + k * w / 5, -h / 2);
      c.lineTo(-s * 0.95 + k * w / 5, h / 2);
      c.stroke();
    }
    c.beginPath();
    c.arc(s * 0.5, 0, s * 0.42, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#e67700';
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * Math.PI * 2;
      c.beginPath();
      c.arc(s * 0.5 + Math.cos(a) * s * 0.28, Math.sin(a) * s * 0.28, Math.max(1, s * 0.06), 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  },

  flagelo(c, x, y, s, t, ang = 0, desdeBase = false) {
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    const L = s * 2.6, x0 = desdeBase ? 0 : -L / 2;
    const camino = new Path2D();
    for (let k = 0; k <= 40; k++) {
      const u = k / 40 * L;
      const v = Math.sin(u / s * 2.4 - t * 8) * s * 0.24 * (0.25 + 0.75 * u / L);
      if (k) camino.lineTo(x0 + u, v); else camino.moveTo(x0 + u, v);
    }
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    c.lineWidth = Math.max(2.5, s * 0.13);
    c.stroke(camino);
    c.strokeStyle = '#e9ecef';
    c.lineWidth = Math.max(1.5, s * 0.08);
    c.stroke(camino);
    c.fillStyle = '#adb5bd';
    c.beginPath();
    c.arc(x0, 0, Math.max(2, s * 0.1), 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
};

function dibujarOrganelo(c, id, x, y, s, t = 0, ang = 0) {
  if (DIBUJO[id]) DIBUJO[id](c, x, y, s, t, ang);
}

// ADN suelto de las bacterias (nucleoide): no es una carta, aparece solo
function dibujarNucleoide(c, x, y, s, t) {
  c.save();
  c.strokeStyle = '#b197fc';
  c.lineWidth = Math.max(1.5, s * 0.05);
  c.beginPath();
  for (let k = 0; k <= 80; k++) {
    const a = k / 80 * Math.PI * 2;
    const r = s * (0.55 + 0.25 * Math.sin(5 * a + t * 0.6) + 0.12 * Math.sin(11 * a));
    c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.55);
  }
  c.closePath();
  c.stroke();
  c.restore();
}

// --- Dónde va cada organelo dentro de la célula ---
// u, v: de -1 a 1 dentro de la célula; s: tamaño respecto al radio menor; ang: giro
const RIBOSOMAS = [
  [-0.75, 0.1], [-0.68, -0.38], [-0.3, -0.78], [0.12, -0.55], [0.7, 0.1], [0.68, 0.52], [0.2, 0.82],
  [-0.15, 0.72], [-0.55, 0.62], [0.3, -0.25], [-0.35, 0.3], [0.52, -0.68], [-0.82, -0.12], [0.85, -0.2]
];
const LUGARES = {
  redonda: {
    nucleo: [[0, -0.02, 0.3]],
    reticulo: [[0.47, -0.08, 0.2, 1.4]],
    golgi: [[0.36, 0.48, 0.16]],
    mitocondria: [[-0.52, 0.4, 0.13, 0.5], [0.55, -0.48, 0.12, -0.8], [-0.24, -0.62, 0.11, 0.2]],
    lisosoma: [[-0.66, -0.16, 0.07], [0.08, 0.68, 0.06]],
    centriolo: [[-0.14, 0.52, 0.09]],
    vacuola: [[-0.44, -0.46, 0.1]],
    cloroplasto: [[-0.62, 0.08, 0.12, 0.4], [0.62, 0.28, 0.12, -0.6]],
    ribosoma: RIBOSOMAS.map(([u, v]) => [u, v, 0.025])
  },
  rectangular: {
    vacuola: [[0.18, 0.05, 0.62]],
    nucleo: [[-0.68, -0.46, 0.25]],
    reticulo: [[-0.32, -0.62, 0.15, 0]],
    golgi: [[-0.74, 0.12, 0.13]],
    mitocondria: [[-0.38, 0.76, 0.1, 0.1], [0.5, -0.8, 0.09, 0]],
    cloroplasto: [[-0.72, 0.56, 0.13, 0.3], [0.08, -0.8, 0.12, 0], [0.82, 0.68, 0.12, -0.5], [0.85, -0.5, 0.12, 1.2], [0.25, 0.82, 0.12, 0.1]],
    lisosoma: [[-0.2, -0.82, 0.06]],
    centriolo: [[-0.85, -0.1, 0.08]],
    ribosoma: [[-0.85, 0.35], [-0.55, -0.82], [-0.12, 0.62], [0.6, -0.82], [0.95, 0.15], [-0.25, 0.85], [0.65, 0.85], [-0.48, 0.2]]
      .map(([u, v]) => [u, v, 0.025])
  },
  alargada: {
    ribosoma: [[-0.55, -0.3], [-0.3, 0.42], [0.1, -0.5], [0.42, 0.35], [0.66, -0.2], [-0.72, 0.18], [0.25, 0.05], [-0.1, 0.55]]
      .map(([u, v]) => [u, v, 0.05])
  }
};
// Lo que no tiene lugar propio en una forma va a estos
const LUGAR_RESERVA = [[-0.4, 0.1, 0.14], [0.4, 0.1, 0.14], [0, 0.45, 0.14], [0, -0.45, 0.14]];

// Cómo dibujar el organelo dentro de la célula (algunos, como los ribosomas, son puntitos)
function formaDe(tipo) {
  if (tipo === 'vegetal') return 'rectangular';
  if (tipo === 'bacteria') return 'alargada';
  return 'redonda';
}

class EscenaCelula {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.presentes = [];       // ids en el orden en que llegaron
    this.llegadas = new Map();  // id → segundo en que llegó
    this.pos = new Map();       // id → { x, y, k } posición animada del organelo (o de su grupo)
    this.rechazo = null;
    this.particulas = [];
    this.elegido = null;
    this.elegidoHasta = 0;
    this.margenAbajo = 0;
    this.ahora = 0;
    this.objetivos = [];        // para tocar: [{ id, x, y, r }]
    this.w = 0;
    this.h = 0;
    const bucle = ms => { this.cuadro(ms / 1000); requestAnimationFrame(bucle); };
    requestAnimationFrame(bucle);
  }

  fijar(ids) {
    this.presentes = [...ids];
    this.llegadas = new Map(ids.map(id => [id, -10]));
    this.pos.clear();
  }

  agregar(id) {
    this.presentes.push(id);
    this.llegadas.set(id, this.ahora);
    this.pos.set(id, { x: this.w / 2, y: this.h + 80, k: 0.2 }); // entra desde abajo
  }

  quitar(id) {
    this.presentes = this.presentes.filter(x => x !== id);
    this.llegadas.delete(id);
    this.pos.delete(id);
    if (this.elegido === id) this.elegido = null;
  }

  rechazar(id) { this.rechazo = { id, t: this.ahora }; }

  elegir(id) { this.elegido = id; this.elegidoHasta = this.ahora + 2.5; }

  // Organelo en el punto (x, y) de la pantalla
  en(x, y) {
    for (let i = this.objetivos.length - 1; i >= 0; i--) {
      const o = this.objetivos[i];
      if (Math.hypot(x - o.x, y - o.y) <= o.r) return o.id;
    }
    return null;
  }

  ajustarTamano() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.w = w;
    this.h = h;
  }

  cuadro(t) {
    const dt = Math.min(0.05, t - this.ahora);
    this.ahora = t;
    this.ajustarTamano();
    const c = this.ctx;
    c.clearRect(0, 0, this.w, this.h);
    this.objetivos = [];
    const presentes = new Set(this.presentes);
    const info = clasificar(presentes);
    if (presentes.has('membrana')) this.dibujarCelula(t, dt, info, presentes);
    else this.dibujarSueltos(t, dt);
    if (this.rechazo) this.dibujarRechazo(t);
    this.dibujarParticulas(dt);
  }

  // Lerp de la posición animada de un organelo hacia su lugar
  mover(id, x, y, dt) {
    let p = this.pos.get(id);
    if (!p) { p = { x, y, k: 1 }; this.pos.set(id, p); }
    const suave = 1 - Math.exp(-dt * 7);
    p.x += (x - p.x) * suave;
    p.y += (y - p.y) * suave;
    p.k += (1 - p.k) * suave;
    return p;
  }

  escalaLlegada(id, t) {
    const llego = this.llegadas.get(id);
    return llego === undefined ? 1 : saltoSuave(lim01((t - llego) / 0.6));
  }

  // --- Organelos sueltos (todavía sin membrana) ---
  dibujarSueltos(t, dt) {
    const c = this.ctx, ids = this.presentes;
    if (!ids.length) return;
    const arriba = 70, abajo = this.h - this.margenAbajo - 10;
    const n = ids.length, cols = Math.min(n, this.w < 520 ? 3 : 4), filas = Math.ceil(n / cols);
    const celdaW = this.w / cols, celdaH = (abajo - arriba) / filas;
    const s = Math.max(16, Math.min(celdaW * 0.28, celdaH * 0.3, 70));
    ids.forEach((id, i) => {
      const fila = Math.floor(i / cols), col = i % cols;
      const enFila = fila === filas - 1 ? n - fila * cols : cols;
      const x = this.w / 2 + (col - (enFila - 1) / 2) * celdaW;
      const y = arriba + celdaH * (fila + 0.45);
      const p = this.mover(id, x, y, dt);
      const k = this.escalaLlegada(id, t) * p.k;
      const flota = Math.sin(t * 1.3 + i) * s * 0.06;
      halo(c, p.x, p.y + flota, s * 1.5);
      dibujarOrganelo(c, id, p.x, p.y + flota, s * k, t, id === 'flagelo' ? 0 : Math.sin(t * 0.6 + i) * 0.15);
      etiqueta(c, ORGANELO[id].nombre, p.x, p.y + s * 1.35 + 8, 14, 'centro');
      this.objetivos.push({ id, x: p.x, y: p.y, r: s * 1.3 });
      if (this.elegido === id && t < this.elegidoHasta) anillo(c, p.x, p.y + flota, s * 1.3, t);
    });
  }

  // Medidas de la célula según su forma
  medidas(forma) {
    const arriba = 66, abajo = this.h - this.margenAbajo - 12;
    const altoLibre = abajo - arriba;
    const conEtiquetas = this.w >= 640;
    const anchoLibre = this.w - (conEtiquetas ? 2 * 170 : 24);
    const cx = this.w / 2, cy = arriba + altoLibre / 2;
    let hw, hh;
    if (forma === 'rectangular') {
      hw = Math.min(anchoLibre * 0.48, altoLibre * 0.62);
      hh = Math.min(hw * 0.76, altoLibre * 0.45);
    } else if (forma === 'alargada') {
      hw = Math.min(anchoLibre * 0.45, altoLibre * 0.95);
      hh = hw * 0.42;
    } else {
      hw = hh = Math.min(anchoLibre * 0.46, altoLibre * 0.46);
    }
    return { cx, cy, hw, hh, U: Math.min(hw, hh), conEtiquetas };
  }

  // Borde de la célula (membrana) como Path2D; 'crece' lo agranda (para la pared)
  borde(forma, m, t, crece = 0) {
    const p = new Path2D();
    if (forma === 'redonda') {
      for (let k = 0; k <= 72; k++) {
        const a = k / 72 * Math.PI * 2;
        const r = 1 + 0.035 * Math.sin(3 * a + t * 0.9) + 0.025 * Math.sin(5 * a - t * 0.6);
        const x = m.cx + (m.hw * r + crece) * Math.cos(a), y = m.cy + (m.hh * r + crece) * Math.sin(a);
        if (k) p.lineTo(x, y); else p.moveTo(x, y);
      }
      p.closePath();
    } else {
      const w = m.hw + crece, h = m.hh + crece;
      const r = forma === 'alargada' ? h : Math.min(w, h) * 0.18;
      if (p.roundRect) p.roundRect(m.cx - w, m.cy - h, 2 * w, 2 * h, r);
      else p.rect(m.cx - w, m.cy - h, 2 * w, 2 * h);
    }
    return p;
  }

  dibujarCelula(t, dt, info, presentes) {
    const c = this.ctx;
    const forma = formaDe(info.tipo);
    const m = this.medidas(forma);
    const lugares = LUGARES[forma];
    const en = (u, v) => [m.cx + u * m.hw, m.cy + v * m.hh];

    // Fondo oscuro para que se vea sobre la cámara
    halo(c, m.cx, m.cy, Math.max(m.hw, m.hh) * 1.45);

    // Pared celular por fuera
    if (presentes.has('pared')) {
      const grosor = Math.max(7, m.U * 0.07);
      const pared = this.borde(forma, m, t, grosor * 0.9);
      c.save();
      c.lineJoin = 'round';
      c.strokeStyle = '#5c940d';
      c.lineWidth = grosor + 3;
      c.stroke(pared);
      c.strokeStyle = '#94c94b';
      c.lineWidth = grosor;
      c.stroke(pared);
      c.restore();
    }

    const membrana = this.borde(forma, m, t);
    // Citoplasma: relleno con partículas que se mueven
    c.save();
    c.fillStyle = presentes.has('citoplasma') ? 'rgba(143, 211, 232, 0.2)' : 'rgba(0, 0, 0, 0.3)';
    c.fill(membrana);
    if (presentes.has('citoplasma')) {
      c.clip(membrana);
      c.fillStyle = 'rgba(200, 240, 255, 0.45)';
      for (let k = 0; k < 46; k++) {
        const u = Math.sin(k * 12.9898) * 0.95, v = Math.sin(k * 78.233) * 0.95;
        const [x, y] = en(u + 0.04 * Math.sin(t * 0.5 + k), v + 0.04 * Math.cos(t * 0.4 + k * 1.7));
        c.beginPath();
        c.arc(x, y, Math.max(1, m.U * 0.008), 0, Math.PI * 2);
        c.fill();
      }
    }
    c.restore();
    // Membrana: dos líneas (bicapa)
    c.save();
    c.lineJoin = 'round';
    c.strokeStyle = '#ffcf6e';
    c.lineWidth = Math.max(3, m.U * 0.025);
    c.stroke(membrana);
    c.strokeStyle = 'rgba(201, 154, 58, 0.9)';
    c.lineWidth = Math.max(1, m.U * 0.008);
    c.stroke(this.borde(forma, m, t, -Math.max(4, m.U * 0.025)));
    c.restore();

    const marcas = []; // para las etiquetas: { id, x, y }
    // Lugar de partes que son el borde o el relleno
    marcas.push({ id: 'membrana', ...xy(en(-0.62, -0.78)) });
    this.objetivos.push(...[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7], [0, -1], [0, 1], [-1, 0], [1, 0]]
      .map(([u, v]) => ({ id: 'membrana', x: en(u, v)[0], y: en(u, v)[1], r: Math.max(16, m.U * 0.08) })));
    if (presentes.has('citoplasma')) marcas.push({ id: 'citoplasma', ...xy(en(0.62, 0.7)) });
    if (presentes.has('pared')) {
      marcas.push({ id: 'pared', ...xy(en(0.5, -1.02)) });
      this.objetivos.push(...[[0.5, -1.05], [-0.5, 1.05], [1.05, 0], [-1.05, 0]].map(([u, v]) => ({ id: 'pared', x: en(u, v)[0], y: en(u, v)[1], r: 18 })));
    }

    // ADN suelto en las bacterias
    if (forma === 'alargada') {
      const [x, y] = en(-0.05, 0);
      dibujarNucleoide(c, x, y, m.hw * 0.55, t);
      marcas.push({ id: 'adn', x: x + m.hw * 0.25, y: y - m.hh * 0.22, nombre: 'ADN (nucleoide)' });
    }

    // Organelos dentro, en su orden de capas
    const orden = ['vacuola', 'reticulo', 'golgi', 'nucleo', 'mitocondria', 'cloroplasto', 'lisosoma', 'centriolo', 'ribosoma', 'flagelo'];
    let reserva = 0;
    orden.filter(id => presentes.has(id)).forEach(id => {
      const k = this.escalaLlegada(id, t);
      if (id === 'flagelo') {
        // Sale del borde de la célula (por fuera de la pared, si la hay)
        const ang = forma === 'redonda' ? Math.PI / 4 : 0;
        const fuera = presentes.has('pared') ? Math.max(9, m.U * 0.08) : 2;
        const [bx, by] = forma === 'redonda' ? en(0.72, 0.72) : en(1, 0);
        const x = bx + Math.cos(ang) * fuera, y = by + Math.sin(ang) * fuera;
        const s = m.U * (forma === 'alargada' ? 0.55 : 0.32) * k;
        DIBUJO.flagelo(c, x, y, s, t, ang, true);
        const punta = [x + Math.cos(ang) * s * 2, y + Math.sin(ang) * s * 2];
        marcas.push({ id, x: punta[0], y: punta[1] });
        this.objetivos.push({ id, x: punta[0], y: punta[1], r: Math.max(18, s) });
        return;
      }
      const lista = lugares[id] || [LUGAR_RESERVA[reserva++ % LUGAR_RESERVA.length]];
      // El grupo entero se desliza desde donde estaba (suelto o recién llegado)
      const [x0, y0] = en(lista[0][0], lista[0][1]);
      const p = this.mover(id, x0, y0, dt);
      const dx = p.x - x0, dy = p.y - y0;
      lista.forEach(([u, v, s, ang], i) => {
        const [x, y] = en(u, v);
        const tam = s * m.U * k * p.k;
        const bamboleo = Math.sin(t * 1.1 + i * 2 + u * 5) * m.U * 0.008;
        if (id === 'ribosoma') {
          c.save();
          c.fillStyle = '#5c7cfa';
          c.beginPath();
          c.arc(x + dx, y + dy + bamboleo, Math.max(2, tam), 0, Math.PI * 2);
          c.fill();
          c.restore();
        } else {
          dibujarOrganelo(c, id, x + dx, y + dy + bamboleo, tam, t, (ang || 0) + Math.sin(t * 0.7 + i) * 0.06);
        }
        this.objetivos.push({ id, x: x + dx, y: y + dy, r: Math.max(14, s * m.U * 1.05) });
      });
      marcas.push({ id, x: x0 + dx, y: y0 + dy });
      if (this.elegido === id && t < this.elegidoHasta) {
        lista.forEach(([u, v, s]) => { const [x, y] = en(u, v); anillo(c, x + dx, y + dy, Math.max(12, s * m.U * 1.2), t); });
      }
    });
    if (this.elegido && t < this.elegidoHasta && ['membrana', 'pared', 'citoplasma'].includes(this.elegido)) {
      const mk = marcas.find(x => x.id === this.elegido);
      if (mk) anillo(c, mk.x, mk.y, 20, t);
    }
    this.dibujarEtiquetas(marcas, m);
  }

  // Nombres con una línea hacia su organelo: a los lados si hay espacio; si no, al lado de cada uno
  dibujarEtiquetas(marcas, m) {
    const c = this.ctx;
    if (!m.conEtiquetas) {
      marcas.forEach(mk => etiqueta(c, mk.nombre || corto(mk.id), mk.x, mk.y + 4, 12, 'centro', true));
      return;
    }
    // A cada lado, los nombres pegados al borde de la pantalla y una línea hasta su organelo
    c.save();
    c.font = "600 13px 'Atkinson Hyperlegible', system-ui, sans-serif";
    const ancho = texto => c.measureText(texto).width;
    c.restore();
    ['izq', 'der'].forEach(lado => {
      const grupo = marcas.filter(mk => (mk.x < m.cx) === (lado === 'izq')).sort((a, b) => a.y - b.y);
      let ultimo = -Infinity;
      grupo.forEach(mk => {
        const texto = mk.nombre || ORGANELO[mk.id].nombre;
        const y = Math.max(mk.y, ultimo + 24);
        ultimo = y;
        const x = lado === 'izq' ? 12 : this.w - 12;
        const cerca = lado === 'izq' ? x + ancho(texto) + 6 : x - ancho(texto) - 6;
        c.save();
        c.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(mk.x, mk.y);
        c.lineTo(cerca, y);
        c.stroke();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(mk.x, mk.y, 2.5, 0, Math.PI * 2);
        c.fill();
        c.restore();
        etiqueta(c, texto, x, y, 13, lado === 'izq' ? 'izquierda' : 'derecha');
      });
    });
  }

  dibujarRechazo(t) {
    const r = this.rechazo, q = (t - r.t) / 1.6;
    if (q >= 1) { this.rechazo = null; return; }
    const c = this.ctx;
    const x = this.w / 2 + Math.sin(t * 40) * 10 * (1 - q), y = (66 + this.h - this.margenAbajo) / 2;
    const s = Math.min(70, this.w * 0.12);
    c.save();
    c.globalAlpha = q < 0.7 ? 1 : 1 - (q - 0.7) / 0.3;
    halo(c, x, y, s * 1.8);
    dibujarOrganelo(c, r.id, x, y, s, t);
    c.strokeStyle = '#ff6b6b';
    c.lineWidth = 5;
    c.beginPath();
    c.arc(x, y, s * 1.35, 0, Math.PI * 2);
    c.moveTo(x - s * 0.95, y - s * 0.95);
    c.lineTo(x + s * 0.95, y + s * 0.95);
    c.stroke();
    c.restore();
  }

  // Confeti al completar una célula
  celebrar() {
    const colores = ['#ffd166', '#7fd1ff', '#8fd694', '#ff8fab', '#ffffff', '#c3a6ff'];
    const x = this.w / 2, y = (66 + this.h - this.margenAbajo) / 2;
    for (let i = 0; i < 140; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 280 + Math.random() * 560;
      this.particulas.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0, max: 1.5 + Math.random() * 1.1,
        color: colores[i % colores.length], r: 3 + Math.random() * 3.5, ang: Math.random() * 6, vang: (Math.random() - 0.5) * 14
      });
    }
  }

  dibujarParticulas(dt) {
    const c = this.ctx;
    this.particulas = this.particulas.filter(p => (p.vida += dt) < p.max);
    this.particulas.forEach(p => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.ang += p.vang * dt;
      c.save();
      c.globalAlpha = 1 - p.vida / p.max;
      c.translate(p.x, p.y);
      c.rotate(p.ang);
      c.fillStyle = p.color;
      c.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9);
      c.restore();
    });
  }
}

// --- Utilidades ---
const xy = ([x, y]) => ({ x, y });
const corto = id => ({ reticulo: 'Retículo', golgi: 'Golgi', membrana: 'Membrana', pared: 'Pared', citoplasma: 'Citoplasma' }[id] || ORGANELO[id].nombre);

function halo(c, x, y, r) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(8, 14, 20, 0.55)');
  g.addColorStop(0.7, 'rgba(8, 14, 20, 0.35)');
  g.addColorStop(1, 'rgba(8, 14, 20, 0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function anillo(c, x, y, r, t) {
  c.save();
  c.strokeStyle = '#ffd166';
  c.lineWidth = 2.5;
  c.setLineDash([7, 5]);
  c.lineDashOffset = -t * 30;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
  c.restore();
}

// Texto con sombra; alinear: 'centro' | 'izquierda' | 'derecha'
function etiqueta(c, texto, x, y, tam, alinear, conFondo) {
  c.save();
  c.font = `600 ${tam}px 'Atkinson Hyperlegible', system-ui, sans-serif`;
  c.textAlign = alinear === 'centro' ? 'center' : alinear === 'derecha' ? 'right' : 'left';
  c.textBaseline = 'middle';
  if (conFondo) {
    const w = c.measureText(texto).width + 10;
    const x0 = alinear === 'centro' ? x - w / 2 : alinear === 'derecha' ? x - w : x;
    c.fillStyle = 'rgba(12, 20, 28, 0.75)';
    c.beginPath();
    if (c.roundRect) c.roundRect(x0, y - tam * 0.8, w, tam * 1.6, 6);
    else c.rect(x0, y - tam * 0.8, w, tam * 1.6);
    c.fill();
  }
  c.shadowColor = 'rgba(0, 0, 0, 0.9)';
  c.shadowBlur = 4;
  c.fillStyle = '#fff';
  c.fillText(texto, x, y);
  c.restore();
}
