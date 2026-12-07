// Bubo, el búho que acompaña en las apps (Bubo es el nombre científico de los búhos reales).
// Se dibuja en su propio canvas, reacciona a lo que pasa y habla en un globo de texto.
// Uso:
//   const buho = new Buho(contenedor, { alTocar: () => 'dato…' });
//   buho.reaccionar('feliz', '¡Formaron agua!', { mirar: () => ({ x, y }) });
// Reacciones: 'mirar', 'feliz', 'baile', 'no'. Solo se pone a bostezar y a dormir si nadie hace nada.
// x, y de 'mirar' van en píxeles del contenedor.

const BUHO_ESTILO = `
.buho { position: absolute; left: 8px; bottom: var(--abajo, 90px); z-index: 7; width: 96px; height: 134px; cursor: pointer;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
/* El lienzo sobresale por arriba de la caja para que quepan los saltos y las plumas sueltas */
.buho canvas { position: absolute; left: 0; bottom: 0; width: 100%; height: 130%; display: block; pointer-events: none; }
.buho-globo { position: absolute; left: 100px; bottom: 56px; width: max-content; max-width: min(300px, calc(100vw - 220px));
  padding: 8px 12px; border-radius: 14px; background: #fffaf0; color: #1c2228; font: 600 15px/1.3 'Atkinson Hyperlegible', system-ui, sans-serif;
  filter: drop-shadow(0 3px 7px rgba(0, 0, 0, 0.45)); opacity: 0; transform: translateY(6px) scale(0.96); transform-origin: left bottom;
  transition: opacity 0.18s, transform 0.18s; pointer-events: none; }
/* Colita curva que sale del mismo globo; la sombra (drop-shadow) envuelve globo y colita juntos */
.buho-globo::before { content: ''; position: absolute; left: -13px; bottom: 7px; width: 22px; height: 22px; background: inherit;
  clip-path: path('M22 3 C15 5 8 9 3.5 14.5 Q1 18 5 18 C11 17.5 16 18.5 22 20 Z'); }
@supports not (clip-path: path('M0 0 L1 1 Z')) {
  .buho-globo::before { width: 0; height: 0; left: -7px; bottom: 12px; background: none; border: 7px solid transparent; border-left: 0; border-right-color: #fffaf0; }
}
.buho-globo.ver { opacity: 1; transform: none; }
.buho.chico { width: 72px; height: 100px; }
.buho.chico .buho-globo { left: 76px; bottom: 42px; font-size: 14px; max-width: min(240px, calc(100vw - 150px)); }
@media (prefers-reduced-motion: reduce) { .buho-globo { transition: none; } }
`;

class Buho {
  constructor(contenedor, opciones = {}) {
    if (!document.getElementById('buho-estilo')) {
      const st = document.createElement('style');
      st.id = 'buho-estilo';
      st.textContent = BUHO_ESTILO;
      document.head.appendChild(st);
    }
    this.contenedor = contenedor;
    this.alTocar = opciones.alTocar || null;
    this.caja = document.createElement('div');
    this.caja.className = 'buho' + (opciones.clase ? ' ' + opciones.clase : '');
    this.caja.setAttribute('role', 'button');
    this.caja.setAttribute('tabindex', '0');
    this.caja.setAttribute('aria-label', 'Bubo, el búho: toca para un dato curioso');
    this.canvas = document.createElement('canvas');
    this.globo = document.createElement('div');
    this.globo.className = 'buho-globo';
    this.globo.setAttribute('role', 'status');
    this.caja.append(this.canvas, this.globo);
    contenedor.appendChild(this.caja);
    this.ctx = this.canvas.getContext('2d');

    this.estado = { tipo: 'quieto', inicio: 0, fin: 0 };
    this.mirarA = null;          // () => { x, y } en píxeles del contenedor
    this.mirarHasta = 0;
    this.hablaHasta = 0;
    this.globoHasta = 0;
    this.ultimoEvento = performance.now() / 1000;
    this.proximoParpadeo = 2;
    this.bostezo = 0;            // segundo en que empezó a bostezar
    this.tizne = -99;            // segundo de la última explosión (le queda la cara tiznada un rato)
    this.sueltas = [];           // plumas que se le salen del susto
    this.ahora = 0;

    const tocar = () => {
      this.despertar();
      const texto = this.alTocar ? this.alTocar() : '';
      this.reaccionar('feliz', texto || '¡Hola! Soy Bubo.', { ms: 6000 });
    };
    this.caja.addEventListener('click', tocar);
    this.caja.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); } });

    const bucle = ms => { this.cuadro(ms / 1000); requestAnimationFrame(bucle); };
    requestAnimationFrame(bucle);
  }

  // Alto en píxeles que ocupa (para que la app no dibuje debajo)
  get alto() { return this.caja.offsetHeight; }

  despertar() { this.ultimoEvento = this.ahora; this.bostezo = 0; }

  reaccionar(tipo, texto, op = {}) {
    const t = this.ahora;
    this.despertar();
    const dur = { mirar: 1.2, feliz: 1.1, baile: 2.6, no: 0.9, susto: 1.9 }[tipo] || 1;
    this.estado = { tipo, inicio: t, fin: t + dur };
    if (tipo === 'susto') { this.tizne = t; this.soltoPlumas = false; }
    if (op.mirar) { this.mirarA = op.mirar; this.mirarHasta = t + 2.5; }
    if (texto) this.decir(texto, op.ms);
  }

  decir(texto, ms) {
    const t = this.ahora;
    this.globo.textContent = texto;
    this.globo.classList.add('ver');
    this.hablaHasta = t + Math.min(2, 0.35 + texto.length * 0.035);
    this.globoHasta = t + (ms || Math.max(3200, texto.length * 70)) / 1000;
  }

  // --- Animación ---
  cuadro(t) {
    const dt = Math.min(0.05, Math.max(0, t - this.ahora));
    this.ahora = t;
    const dpr = window.devicePixelRatio || 1;
    const w = this.caja.clientWidth, h = this.caja.clientHeight;
    const H = this.canvas.clientHeight; // un poco más alto que la caja
    if (!w || !h || !H) return;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(H * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(H * dpr);
    }
    const c = this.ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, H);
    c.translate(0, H - h); // el dibujo sigue usando las medidas de la caja
    if (t > this.globoHasta && this.globo.classList.contains('ver')) this.globo.classList.remove('ver');

    // Sin eventos: a los 25 s bosteza; a los 50 s se duerme
    const quieto = t - this.ultimoEvento;
    if (quieto > 25 && !this.bostezo && quieto < 50) this.bostezo = t;
    const dormido = quieto > 50;

    const u = w / 100; // unidades del dibujo: el búho mide 100 × 140 (con espacio arriba para saltar)
    const e = this.estado, q = e.fin > e.inicio ? Math.min(1, (t - e.inicio) / (e.fin - e.inicio)) : 1;
    const activo = t < e.fin ? e.tipo : 'quieto';

    let dy = 0, giro = 0, alas = -0.05 * Math.sin(t * 2), sacude = 0, ojos = 'abiertos', dx = 0, inflado = 1;
    const respira = 1 + (dormido ? 0.025 : 0.015) * Math.sin(t * (dormido ? 1.3 : 2.2));
    if (activo === 'feliz') {
      dy = -Math.abs(Math.sin(q * Math.PI * 2)) * 12;
      alas = -0.9 * Math.abs(Math.sin(t * 14));
      ojos = 'felices';
    } else if (activo === 'baile') {
      dy = -Math.abs(Math.sin(t * 9)) * 9;
      giro = 0.14 * Math.sin(t * 9);
      alas = -0.4 - 0.45 * Math.sin(t * 13);
      ojos = 'felices';
    } else if (activo === 'no') {
      sacude = 3.2 * Math.sin(t * 34) * (1 - q);
      ojos = 'preocupados';
    } else if (activo === 'mirar') {
      dy = -Math.sin(q * Math.PI) * 4;
    } else if (activo === 'susto') {
      // Salta del susto, se esponja, abre las alas y tiembla
      const s = t - e.inicio;
      dy = s < 0.42 ? -24 * Math.sin(s / 0.42 * Math.PI) : -3 * Math.abs(Math.sin((s - 0.42) * 14)) * Math.max(0, 1 - (s - 0.42) / 0.5);
      if (s > 0.42) dx = 1.6 * Math.sin(t * 60) * (1 - q);
      inflado = 1 + 0.1 * (1 - q) * (1 - q);
      // En lo alto del salto se le salen unas plumas de la cabeza
      if (!this.soltoPlumas && s >= 0.2) {
        this.soltoPlumas = true;
        for (let k = 0; k < 7; k++) {
          const a = -Math.PI * (0.08 + 0.84 * (k + Math.random() * 0.6) / 7);
          const x = 50 + 38 * Math.cos(a), y = 50 + 35 * Math.sin(a);
          this.sueltas.push({
            x: 50 + (x - 50) * inflado, y: 126 + (y - 126) * inflado + dy,
            vx: Math.cos(a) * (18 + Math.random() * 14), vy: -12 - Math.random() * 14,
            ang: a + Math.PI / 2, vang: (Math.random() - 0.5) * 6, fase: Math.random() * 6, vida: 0, max: 2.4 + Math.random()
          });
        }
      }
      alas = (1.75 + 0.3 * Math.sin(t * 34)) * (1 - Math.max(0, (q - 0.55) / 0.45));
      ojos = 'asustados';
    }
    if (dormido) ojos = 'dormidos';
    const bostezando = this.bostezo && t - this.bostezo < 1.6;
    if (bostezando) ojos = 'cansados';
    // Parpadeo
    if (t > this.proximoParpadeo) this.proximoParpadeo = t + 2.5 + Math.random() * 3;
    if (ojos === 'abiertos' && this.proximoParpadeo - t > 2.36 && this.proximoParpadeo - t < 2.5) ojos = 'cerrados';

    // Hacia dónde mira: lo que pasó en la cámara, o un vaivén suave
    let mx = Math.sin(t * 0.4) * 0.3, my = Math.sin(t * 0.27) * 0.2;
    if (this.mirarA && t < this.mirarHasta) {
      const p = this.mirarA();
      if (p && isFinite(p.x) && isFinite(p.y)) {
        const yo = this.caja.getBoundingClientRect(), su = this.contenedor.getBoundingClientRect();
        const ox = yo.left - su.left + w / 2, oy = yo.top - su.top + h * 0.38;
        const d = Math.hypot(p.x - ox, p.y - oy) || 1;
        mx = (p.x - ox) / d;
        my = (p.y - oy) / d;
      }
    }

    // Pico: se mueve al hablar; muy abierto al bostezar
    let pico = 0;
    if (t < this.hablaHasta) pico = 2.2 * Math.abs(Math.sin(t * 17));
    if (activo === 'susto') pico = Math.max(pico, 4.5 * (1 - q));
    if (bostezando) pico = 5 * Math.sin(Math.min(1, (t - this.bostezo) / 1.6) * Math.PI);

    c.save();
    c.scale(u, u);
    c.translate(0, 9);
    // Sombra en el piso
    c.fillStyle = 'rgba(0, 0, 0, 0.35)';
    c.beginPath();
    c.ellipse(50, 126, 26 * (1 + dy / 60), 3.5, 0, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.translate(50 + dx, 126 + dy);
    c.rotate(giro);
    c.scale(inflado, respira * inflado);
    c.translate(-50, -126);
    const tizne = Math.max(0, Math.min(1, 1 - (t - this.tizne - 1.5) / 4));
    this.dibujar(c, { alas, sacude, ojos, mx, my, pico, tizne });
    c.restore();
    this.dibujarSueltas(c, dt);
    c.restore();
    if (dormido) this.dibujarZetas(c, u, t);
  }

  // Plumas del borde: se calculan una vez (siempre iguales) para que el contorno se vea esponjoso
  plumas() {
    if (this._plumas) return this._plumas;
    let semilla = 7;
    const azar = () => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
    const borde = [];
    // Cabeza (círculo grande) y cuerpo (óvalo de abajo)
    for (let k = 0; k < 84; k++) {
      const a = k / 84 * Math.PI * 2;
      if (a > 0.2 * Math.PI && a < 0.8 * Math.PI) continue; // lo tapa el cuerpo
      borde.push({ x: 50 + 37 * Math.cos(a), y: 50 + 34 * Math.sin(a), a, l: 2.2 + azar() * 2.6, j: (azar() - 0.5) * 0.5, t: azar() });
    }
    for (let k = 0; k < 60; k++) {
      const a = k / 60 * Math.PI * 2;
      if (a > 1.25 * Math.PI && a < 1.75 * Math.PI) continue; // lo tapa la cabeza
      borde.push({ x: 50 + 31 * Math.cos(a), y: 94 + 29 * Math.sin(a), a, l: 1.8 + azar() * 2.2, j: (azar() - 0.5) * 0.5, t: azar() });
    }
    // Borde de la cara blanca
    const cara = [];
    [[37, 1], [63, -1]].forEach(([cx, lado]) => {
      for (let k = 0; k < 26; k++) {
        const a = -Math.PI * 0.95 + k / 25 * Math.PI * 1.45 * 1;
        const ang = lado > 0 ? Math.PI - a : a;
        cara.push({ x: cx + 19 * Math.cos(ang), y: 51 + 19 * Math.sin(ang), a: ang, l: 1.6 + azar() * 1.8, j: (azar() - 0.5) * 0.6 });
      }
    });
    this._plumas = { borde, cara };
    return this._plumas;
  }

  // Plumas sueltas que flotan y caen meciéndose
  dibujarSueltas(c, dt) {
    this.sueltas = this.sueltas.filter(p => (p.vida += dt) < p.max);
    this.sueltas.forEach(p => {
      p.vy += 26 * dt;
      p.vy = Math.min(p.vy, 14);
      p.vx *= 0.97;
      p.x += (p.vx + Math.sin(p.vida * 5 + p.fase) * 9) * dt;
      p.y += p.vy * dt;
      p.ang += p.vang * dt;
      c.save();
      c.globalAlpha = Math.min(1, (p.max - p.vida) * 2);
      c.translate(p.x, p.y);
      c.rotate(p.ang + Math.sin(p.vida * 5 + p.fase) * 0.5);
      c.fillStyle = '#b7ada8';
      c.beginPath();
      c.ellipse(0, 0, 1.9, 5, 0, 0, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#7d726d';
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(0, -4.5); c.lineTo(0, 6.5);
      c.stroke();
      c.restore();
    });
  }

  dibujar(c, { alas, sacude, ojos, mx, my, pico, tizne = 0 }) {
    const base = '#8d817c', oscuro = '#6a5f5b', claro = '#b7ada8', blanco = '#f6f1ed';
    const { borde, cara } = this.plumas();
    c.lineCap = 'round';

    // Patas gorditas
    [41, 59].forEach(x => {
      [-4, 0, 4].forEach(d => {
        const g = c.createLinearGradient(0, 118, 0, 128);
        g.addColorStop(0, '#f6b24a');
        g.addColorStop(1, '#d9861f');
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(x + d * 1.05, 124, 2.6, 3.8, d * 0.1, 0, Math.PI * 2);
        c.fill();
      });
    });

    // Orejitas esponjosas
    [[1, 21], [-1, 79]].forEach(([lado, x]) => {
      c.fillStyle = base;
      c.beginPath();
      c.moveTo(x + lado * 6, 34);
      c.quadraticCurveTo(x - lado * 4, 22, x - lado * 2, 10);
      c.quadraticCurveTo(x + lado * 8, 16, x + lado * 15, 26);
      c.closePath();
      c.fill();
      c.strokeStyle = claro;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - lado * 1, 14); c.lineTo(x + lado * 2, 22);
      c.moveTo(x + lado * 3, 15); c.lineTo(x + lado * 5, 22);
      c.stroke();
    });

    // Cuerpo y cabeza, con luz desde arriba a la izquierda
    const luz = c.createRadialGradient(36, 30, 4, 52, 70, 66);
    luz.addColorStop(0, '#b5aaa5');
    luz.addColorStop(0.55, base);
    luz.addColorStop(1, '#5f5551');
    c.fillStyle = luz;
    c.beginPath();
    c.ellipse(50, 94, 31, 29, 0, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.arc(50, 50, 37, 0, Math.PI * 2);
    c.fill();
    // Plumas del contorno
    borde.forEach(p => {
      c.strokeStyle = p.y < 40 ? (p.t > 0.5 ? claro : base) : (p.t > 0.6 ? base : oscuro);
      c.lineWidth = 1.4 + p.t;
      c.beginPath();
      c.moveTo(p.x - Math.cos(p.a) * 1.5, p.y - Math.sin(p.a) * 1.5);
      c.lineTo(p.x + Math.cos(p.a + p.j) * p.l, p.y + Math.sin(p.a + p.j) * p.l);
      c.stroke();
    });
    // Copete
    c.strokeStyle = '#d8d1cc';
    c.lineWidth = 1.1;
    [[-3, -0.35], [0, 0], [3, 0.35]].forEach(([dx, ang]) => {
      c.beginPath();
      c.moveTo(50 + dx * 0.4, 17);
      c.quadraticCurveTo(50 + dx, 10, 50 + dx * 2 + Math.sin(ang) * 3, 6);
      c.stroke();
    });

    // Barriga blanca con plumitas
    const panza = c.createRadialGradient(46, 88, 4, 50, 98, 26);
    panza.addColorStop(0, '#fffdfb');
    panza.addColorStop(1, '#e4dad4');
    c.fillStyle = panza;
    c.beginPath();
    c.ellipse(50, 98, 22.5, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#d3c8c2';
    c.lineWidth = 1.1;
    [[84, [-9, 0, 9]], [91, [-14, -4.5, 4.5, 14]], [98, [-16, -7, 2, 11]], [105, [-12, -3, 6, 15]], [112, [-7, 2, 10]]].forEach(([y, xs]) => {
      xs.forEach(x => {
        if (Math.abs(x) > 15) return;
        c.beginPath();
        c.moveTo(50 + x - 3, y - 1);
        c.quadraticCurveTo(50 + x, y + 2.6, 50 + x + 3, y - 1);
        c.stroke();
      });
    });

    // Alas con capas de plumas (giran desde el hombro)
    [[1, 21], [-1, 79]].forEach(([lado, x]) => {
      c.save();
      c.translate(x, 80);
      c.rotate(lado * alas);
      const g = c.createLinearGradient(0, 0, 0, 36);
      g.addColorStop(0, base);
      g.addColorStop(1, '#a8a6b3');
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(0, -4);
      c.quadraticCurveTo(-lado * 13, 10, -lado * 6, 36);
      c.quadraticCurveTo(lado * 4, 24, lado * 4, -2);
      c.fill();
      c.strokeStyle = 'rgba(225, 226, 236, 0.9)';
      c.lineWidth = 1;
      [10, 17, 24, 30].forEach((y, k) => {
        c.beginPath();
        c.moveTo(-lado * (5 - k * 0.3), y);
        c.quadraticCurveTo(-lado * 2, y + 2.5, lado * 1.5, y - 2);
        c.stroke();
      });
      c.restore();
    });

    // Cara: disco blanco en forma de corazón, con la "V" oscura de la frente
    c.save();
    c.translate(sacude, 0);
    c.fillStyle = blanco;
    c.beginPath();
    c.arc(37, 51, 19, 0, Math.PI * 2);
    c.arc(63, 51, 19, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(24, 60); c.quadraticCurveTo(50, 84, 76, 60); c.lineTo(50, 52); c.closePath();
    c.fill();
    cara.forEach(p => {
      if (p.y > 64) return;
      c.strokeStyle = blanco;
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(p.x - Math.cos(p.a) * 1.2, p.y - Math.sin(p.a) * 1.2);
      c.lineTo(p.x + Math.cos(p.a + p.j) * p.l, p.y + Math.sin(p.a + p.j) * p.l);
      c.stroke();
    });
    c.fillStyle = base;
    c.beginPath();
    c.moveTo(43, 30); c.quadraticCurveTo(50, 36, 57, 30); c.lineTo(50, 58); c.closePath();
    c.fill();
    // Cachetes
    c.fillStyle = 'rgba(255, 150, 160, 0.22)';
    c.beginPath();
    c.ellipse(27, 64, 5, 3, 0, 0, Math.PI * 2);
    c.ellipse(73, 64, 5, 3, 0, 0, Math.PI * 2);
    c.fill();

    // Tizne de la explosión: manchas oscuras que se van borrando
    if (tizne > 0) {
      c.fillStyle = `rgba(48, 40, 37, ${0.5 * tizne})`;
      [[29, 66, 6, 3.6, 0.3], [70, 63, 5, 3, -0.4], [44, 37, 4, 2.4, 0.2], [61, 72, 3.2, 2, 0], [24, 52, 2.6, 2, 0]].forEach(([x, y, rx, ry, r]) => {
        c.beginPath();
        c.ellipse(x, y, rx, ry, r, 0, Math.PI * 2);
        c.fill();
      });
    }

    // Ojos
    this.ojo(c, 37, 50, ojos, mx, my, 1);
    this.ojo(c, 63, 50, ojos, mx, my, -1);

    // Cejas preocupadas
    if (ojos === 'preocupados') {
      c.strokeStyle = '#4a3f3b';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(26, 33); c.lineTo(41, 36.5);
      c.moveTo(74, 33); c.lineTo(59, 36.5);
      c.stroke();
    }

    // Boca sonriente (se abre al hablar) y pico
    const abre = Math.max(pico, ojos === 'felices' ? 1.6 : 0);
    if (abre > 0.3) {
      c.fillStyle = '#7a2a22';
      c.beginPath();
      c.moveTo(45.5, 68.5);
      c.quadraticCurveTo(50, 70 + abre * 1.6, 54.5, 68.5);
      c.closePath();
      c.fill();
      c.fillStyle = '#f08a9a';
      c.beginPath();
      c.ellipse(50, 69 + abre * 0.9, 2.4, Math.max(0.6, abre * 0.45), 0, 0, Math.PI * 2);
      c.fill();
    }
    const g = c.createLinearGradient(50, 59, 50, 70);
    g.addColorStop(0, '#ffc15a');
    g.addColorStop(1, '#e98d22');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(44.5, 61);
    c.quadraticCurveTo(50, 57.5, 55.5, 61);
    c.quadraticCurveTo(53, 66, 50, 70.5);
    c.quadraticCurveTo(47, 66, 44.5, 61);
    c.fill();
    c.fillStyle = 'rgba(255, 255, 255, 0.55)';
    c.beginPath();
    c.ellipse(48, 61, 2, 0.9, -0.3, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  ojo(c, x, y, ojos, mx, my, lado) {
    c.save();
    if (ojos === 'felices' || ojos === 'cerrados' || ojos === 'dormidos') {
      c.strokeStyle = '#231814';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      c.beginPath();
      if (ojos === 'felices') c.arc(x, y + 4, 7.5, Math.PI * 1.15, Math.PI * 1.85);
      else c.arc(x, y - 2, 7.5, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
      c.restore();
      return;
    }
    if (ojos === 'asustados') {
      // Ojos como platos: blanco grande y pupila chiquita
      c.fillStyle = '#140c0a';
      c.beginPath();
      c.arc(x, y, 13.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(x, y, 12, 0, Math.PI * 2);
      c.fill();
      const ix = x + mx * 1.5, iy = y + my * 1.5;
      c.fillStyle = '#a7492b';
      c.beginPath();
      c.arc(ix, iy, 4.6, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#0c0706';
      c.beginPath();
      c.arc(ix, iy, 2.8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(ix + 1.3, iy - 1.4, 1.1, 0, Math.PI * 2);
      c.fill();
      c.restore();
      return;
    }
    // Ojo grande: aro negro, iris café rojizo, pupila enorme y brillos
    c.fillStyle = '#140c0a';
    c.beginPath();
    c.arc(x, y, 13, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(x, y, 11.6, 0, Math.PI * 2);
    c.clip();
    const ix = x + mx * 2.4, iy = y + my * 2.2;
    const iris = c.createRadialGradient(ix, iy, 4, ix, iy, 12);
    iris.addColorStop(0, '#5a2414');
    iris.addColorStop(0.7, '#a7492b');
    iris.addColorStop(1, '#d7804f');
    c.fillStyle = iris;
    c.fillRect(x - 13, y - 13, 26, 26);
    c.fillStyle = '#0c0706';
    c.beginPath();
    c.arc(ix, iy, 8, 0, Math.PI * 2);
    c.fill();
    c.restore();
    // Brillos
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(ix + 2.6 * lado * 0 + 2.4, iy - 3, 3.2, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 0.8;
    c.beginPath();
    c.arc(ix - 2.8, iy + 3, 1.4, 0, Math.PI * 2);
    c.fill();
    c.globalAlpha = 1;
    // Línea de pestañas arriba
    c.strokeStyle = '#140c0a';
    c.lineWidth = 2.2;
    c.beginPath();
    c.arc(x, y, 13.6, Math.PI * 1.08, Math.PI * 1.92);
    c.stroke();
    if (ojos === 'cansados') {
      // Párpado a media asta
      c.fillStyle = '#f6f1ed';
      c.beginPath();
      c.arc(x, y, 13.8, Math.PI, Math.PI * 2);
      c.fill();
      c.strokeStyle = '#140c0a';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(x - 13, y);
      c.lineTo(x + 13, y);
      c.stroke();
    }
    c.restore();
  }

  dibujarZetas(c, u, t) {
    c.save();
    c.font = `700 ${Math.round(12 * u)}px 'Barlow Condensed', system-ui, sans-serif`;
    for (let k = 0; k < 3; k++) {
      const q = ((t * 0.5 + k / 3) % 1);
      c.globalAlpha = 1 - q;
      c.fillStyle = '#ffffff';
      c.fillText('z', (74 + q * 16 + k * 2) * u, (40 - q * 30) * u);
    }
    c.restore();
  }
}

// Frase al azar de una lista
const unaDe = lista => lista[Math.floor(Math.random() * lista.length)];
