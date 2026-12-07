// Bubo, el búho que acompaña en las apps (Bubo es el nombre científico de los búhos reales).
// Se dibuja en su propio canvas, reacciona a lo que pasa y habla en un globo de texto.
// Uso:
//   const buho = new Buho(contenedor, { alTocar: () => 'dato…' });
//   buho.reaccionar('feliz', '¡Formaron agua!', { mirar: () => ({ x, y }) });
// Reacciones: 'mirar', 'feliz', 'baile', 'no'. Solo se pone a bostezar y a dormir si nadie hace nada.
// x, y de 'mirar' van en píxeles del contenedor.

const BUHO_ESTILO = `
.buho { position: absolute; left: 8px; bottom: var(--abajo, 90px); z-index: 7; width: 96px; height: 124px; cursor: pointer;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
.buho canvas { width: 100%; height: 100%; display: block; }
.buho-globo { position: absolute; left: 100px; bottom: 46px; width: max-content; max-width: min(300px, calc(100vw - 220px));
  padding: 8px 12px; border-radius: 14px; background: #fffaf0; color: #1c2228; font: 600 15px/1.3 'Atkinson Hyperlegible', system-ui, sans-serif;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.4); opacity: 0; transform: translateY(6px) scale(0.96); transform-origin: left bottom;
  transition: opacity 0.18s, transform 0.18s; pointer-events: none; }
.buho-globo::before { content: ''; position: absolute; left: -7px; bottom: 14px; border: 7px solid transparent; border-left: 0; border-right-color: #fffaf0; }
.buho-globo.ver { opacity: 1; transform: none; }
.buho.chico { width: 72px; height: 93px; }
.buho.chico .buho-globo { left: 76px; bottom: 34px; font-size: 14px; max-width: min(240px, calc(100vw - 150px)); }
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
    const dur = { mirar: 1.2, feliz: 1.1, baile: 2.6, no: 0.9 }[tipo] || 1;
    this.estado = { tipo, inicio: t, fin: t + dur };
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
    this.ahora = t;
    const dpr = window.devicePixelRatio || 1;
    const w = this.caja.clientWidth, h = this.caja.clientHeight;
    if (!w || !h) return;
    if (this.canvas.width !== Math.round(w * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    const c = this.ctx;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    if (t > this.globoHasta && this.globo.classList.contains('ver')) this.globo.classList.remove('ver');

    // Sin eventos: a los 25 s bosteza; a los 50 s se duerme
    const quieto = t - this.ultimoEvento;
    if (quieto > 25 && !this.bostezo && quieto < 50) this.bostezo = t;
    const dormido = quieto > 50;

    const u = w / 100; // unidades del dibujo: el búho mide 100 × 130
    const e = this.estado, q = e.fin > e.inicio ? Math.min(1, (t - e.inicio) / (e.fin - e.inicio)) : 1;
    const activo = t < e.fin ? e.tipo : 'quieto';

    let dy = 0, giro = 0, alas = -0.05 * Math.sin(t * 2), sacude = 0, ojos = 'abiertos';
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
    if (bostezando) pico = 5 * Math.sin(Math.min(1, (t - this.bostezo) / 1.6) * Math.PI);

    c.save();
    c.scale(u, u);
    // Sombra en el piso
    c.fillStyle = 'rgba(0, 0, 0, 0.35)';
    c.beginPath();
    c.ellipse(50, 126, 26 * (1 + dy / 60), 3.5, 0, 0, Math.PI * 2);
    c.fill();
    c.translate(50, 126 + dy);
    c.rotate(giro);
    c.scale(1, respira);
    c.translate(-50, -126);
    this.dibujar(c, { alas, sacude, ojos, mx, my, pico });
    c.restore();
    if (dormido) this.dibujarZetas(c, u, t);
  }

  dibujar(c, { alas, sacude, ojos, mx, my, pico }) {
    const cafe = '#9a6440', oscuro = '#6f4428', claro = '#f3e1c2';
    // Patas
    c.fillStyle = '#f4a640';
    [41, 59].forEach(x => {
      [-3.5, 0, 3.5].forEach(d => {
        c.beginPath();
        c.ellipse(x + d, 123, 2.2, 3.4, d * 0.12, 0, Math.PI * 2);
        c.fill();
      });
    });
    // Orejitas
    c.fillStyle = oscuro;
    c.beginPath();
    c.moveTo(22, 48); c.lineTo(17, 24); c.lineTo(36, 38); c.closePath();
    c.moveTo(78, 48); c.lineTo(83, 24); c.lineTo(64, 38); c.closePath();
    c.fill();
    // Cuerpo con forma de huevo
    const g = c.createRadialGradient(42, 58, 6, 50, 78, 50);
    g.addColorStop(0, '#c4895b');
    g.addColorStop(1, '#85532f');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(50, 32);
    c.bezierCurveTo(78, 32, 88, 62, 86, 86);
    c.bezierCurveTo(84, 110, 68, 121, 50, 121);
    c.bezierCurveTo(32, 121, 16, 110, 14, 86);
    c.bezierCurveTo(12, 62, 22, 32, 50, 32);
    c.fill();
    // Barriga con plumitas
    c.fillStyle = claro;
    c.beginPath();
    c.ellipse(50, 95, 22, 22, 0, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#d4b387';
    c.lineWidth = 1.4;
    c.lineCap = 'round';
    [[84, [-10, 0, 10]], [93, [-14, -5, 5, 14]], [102, [-10, 0, 10]], [110, [-5, 5]]].forEach(([y, xs]) => {
      xs.forEach(x => {
        c.beginPath();
        c.moveTo(50 + x - 3, y);
        c.quadraticCurveTo(50 + x, y + 3, 50 + x + 3, y);
        c.stroke();
      });
    });
    // Alas (giran desde el hombro)
    [[1, 19], [-1, 81]].forEach(([lado, x]) => {
      c.save();
      c.translate(x, 70);
      c.rotate(lado * alas);
      c.fillStyle = oscuro;
      c.beginPath();
      c.moveTo(0, -4);
      c.quadraticCurveTo(-lado * 12, 12, -lado * 3, 38);
      c.quadraticCurveTo(lado * 6, 22, lado * 3, -2);
      c.fill();
      c.strokeStyle = '#4f2f1b';
      c.lineWidth = 1.2;
      [12, 20, 28].forEach(y => {
        c.beginPath();
        c.moveTo(-lado * 4, y);
        c.lineTo(lado * 1.5, y - 4);
        c.stroke();
      });
      c.restore();
    });
    // Cara: disco claro alrededor de los ojos
    c.save();
    c.translate(sacude, 0);
    c.fillStyle = '#ead2ab';
    c.beginPath();
    c.arc(37, 56, 15.5, 0, Math.PI * 2);
    c.arc(63, 56, 15.5, 0, Math.PI * 2);
    c.fill();
    // Ojos
    [37, 63].forEach(x => this.ojo(c, x, 56, ojos, mx, my));
    // Gafas de profe
    c.strokeStyle = '#3b2a20';
    c.lineWidth = 1.8;
    [37, 63].forEach(x => { c.beginPath(); c.arc(x, 56, 13.5, 0, Math.PI * 2); c.stroke(); });
    c.beginPath();
    c.moveTo(47.5, 53);
    c.quadraticCurveTo(50, 50.5, 52.5, 53);
    c.stroke();
    // Cejas preocupadas
    if (ojos === 'preocupados') {
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(28, 38); c.lineTo(42, 41);
      c.moveTo(72, 38); c.lineTo(58, 41);
      c.stroke();
    }
    // Pico
    c.fillStyle = '#f4a640';
    c.strokeStyle = '#c97c1c';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(45, 66); c.lineTo(55, 66); c.lineTo(50, 72.5); c.closePath();
    c.fill();
    c.stroke();
    if (pico > 0.3) {
      c.fillStyle = '#5a2412';
      c.beginPath();
      c.moveTo(46.5, 70); c.lineTo(53.5, 70); c.lineTo(50, 70 + pico * 1.3); c.closePath();
      c.fill();
      c.fillStyle = '#f4a640';
      c.beginPath();
      c.moveTo(47, 70 + pico); c.lineTo(53, 70 + pico); c.lineTo(50, 74 + pico); c.closePath();
      c.fill();
    }
    c.restore();
  }

  ojo(c, x, y, ojos, mx, my) {
    c.save();
    if (ojos === 'felices' || ojos === 'cerrados' || ojos === 'dormidos') {
      c.strokeStyle = '#2a1a10';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      c.beginPath();
      if (ojos === 'felices') c.arc(x, y + 3, 6.5, Math.PI * 1.15, Math.PI * 1.85);
      else c.arc(x, y - 2, 6.5, Math.PI * 0.15, Math.PI * 0.85);
      c.stroke();
      c.restore();
      return;
    }
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(x, y, 11, 0, Math.PI * 2);
    c.fill();
    const px = x + mx * 4, py = y + my * 3.5;
    c.fillStyle = '#5b3a1e';
    c.beginPath();
    c.arc(px, py, 6.8, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#1b0f08';
    c.beginPath();
    c.arc(px, py, 4.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.arc(px - 2, py - 2.3, 1.8, 0, Math.PI * 2);
    c.fill();
    if (ojos === 'cansados') {
      // Párpado a media asta
      c.fillStyle = '#9a6440';
      c.beginPath();
      c.arc(x, y, 11.3, Math.PI, Math.PI * 2);
      c.fill();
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
      c.fillText('z', (70 + q * 18 + k * 2) * u, (40 - q * 34) * u);
    }
    c.restore();
  }
}

// Frase al azar de una lista
const unaDe = lista => lista[Math.floor(Math.random() * lista.length)];
