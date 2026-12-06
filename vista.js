// "Así se ve": ilustración animada de cómo luce una sustancia en la vida real.
// Uso: const v = new VistaReal(canvas); v.mostrar(apariencia, clave);
// apariencia viene de apariencia.js: { forma, color, burbujas, metalico, bandas }.
(() => {
  // --- Color ---
  const rgbDe = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mezcla = (hex, otro, f) => { const a = rgbDe(hex), b = rgbDe(otro); return a.map((v, i) => Math.round(v + (b[i] - v) * f)); };
  const css = (c, alfa = 1) => `rgba(${c[0]},${c[1]},${c[2]},${alfa})`;
  const claro = (hex, f, alfa = 1) => css(mezcla(hex, '#ffffff', f), alfa);
  const oscuro = (hex, f, alfa = 1) => css(mezcla(hex, '#000000', f), alfa);
  const luz = hex => { const [r, g, b] = rgbDe(hex); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

  // --- Azar repetible (cada sustancia se dibuja siempre igual) ---
  function semillaDe(texto) {
    let h = 2166136261;
    for (const ch of texto) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function generador(semilla) {
    let a = semilla;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  class VistaReal {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ap = null;
      this.w = 0;
      this.h = 0;
      this.quieto = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)').matches : false;
      requestAnimationFrame(t => this.cuadro(t));
    }

    mostrar(ap, clave) {
      this.ap = ap;
      this.clave = clave;
      this.prep = null;
      this.inicio = performance.now();
    }

    ajustar() {
      const caja = this.canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      if (caja.width !== this.w || caja.height !== this.h) {
        this.w = caja.width;
        this.h = caja.height;
        this.canvas.width = Math.round(this.w * dpr);
        this.canvas.height = Math.round(this.h * dpr);
        this.prep = null;
      }
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Datos al azar que se calculan una vez por sustancia y tamaño
    preparar(fn) {
      if (!this.prep) this.prep = fn(generador(semillaDe(this.clave + this.ap.forma)));
      return this.prep;
    }

    cuadro(t) {
      requestAnimationFrame(tt => this.cuadro(tt));
      if (!this.ap || !this.canvas.offsetParent) return;
      this.ajustar();
      if (this.w < 10 || this.h < 10) return;
      const s = this.quieto ? 1.2 : (t - this.inicio) / 1000;
      this.ctx.clearRect(0, 0, this.w, this.h);
      this.piso = this.h * 0.84;
      this.fondo();
      const dibujar = this[this.ap.forma] || this.polvo;
      dibujar.call(this, s);
    }

    // Mesa de laboratorio
    fondo() {
      const c = this.ctx, W = this.w, H = this.h, piso = this.piso;
      const pared = c.createLinearGradient(0, 0, 0, piso);
      pared.addColorStop(0, '#22303e');
      pared.addColorStop(1, '#1a2632');
      c.fillStyle = pared;
      c.fillRect(0, 0, W, piso);
      const mesa = c.createLinearGradient(0, piso, 0, H);
      mesa.addColorStop(0, '#34414e');
      mesa.addColorStop(1, '#1d2731');
      c.fillStyle = mesa;
      c.fillRect(0, piso, W, H - piso);
      c.fillStyle = 'rgba(255,255,255,0.10)';
      c.fillRect(0, piso, W, 1);
    }

    sombra(cx, rx) {
      const c = this.ctx, y = this.piso + 3;
      c.save();
      c.translate(cx, y);
      c.scale(1, 0.18);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, 'rgba(0,0,0,0.5)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, rx, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    destello(x, y, tam, alfa) {
      if (alfa <= 0.02) return;
      const c = this.ctx;
      c.save();
      c.globalAlpha = alfa;
      c.strokeStyle = '#ffffff';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(x - tam, y); c.lineTo(x + tam, y);
      c.moveTo(x, y - tam); c.lineTo(x, y + tam);
      c.stroke();
      c.restore();
    }

    // --- Líquido en un vaso de precipitados ---
    liquido(s) {
      const c = this.ctx, W = this.w, piso = this.piso, ap = this.ap;
      const alto = Math.min(this.h * 0.66, W * 0.5);
      const ancho = alto * 0.8;
      const x0 = W / 2 - ancho / 2, x1 = W / 2 + ancho / 2, arriba = piso - alto, r = ancho * 0.09;
      const nivel = arriba + alto * 0.3;
      const color = ap.color || '#d6e9ff';
      const transparente = !ap.color || luz(ap.color) > 0.62;
      const alfa = !ap.color ? 0.16 : transparente ? 0.42 : 0.9;
      const ola = x => nivel + Math.sin(x * 0.05 + s * 2.2) * 2 + Math.sin(x * 0.021 - s * 1.3) * 1.5;

      this.sombra(W / 2, ancho * 0.75);

      // Interior del vaso
      c.save();
      c.beginPath();
      c.moveTo(x0, arriba + 8);
      c.lineTo(x0, piso - r);
      c.quadraticCurveTo(x0, piso, x0 + r, piso);
      c.lineTo(x1 - r, piso);
      c.quadraticCurveTo(x1, piso, x1, piso - r);
      c.lineTo(x1, arriba + 8);
      c.closePath();
      c.clip();

      c.beginPath();
      c.moveTo(x0, piso);
      for (let x = x0; x <= x1 + 4; x += 4) c.lineTo(x, ola(x));
      c.lineTo(x1, piso);
      c.closePath();
      const g = c.createLinearGradient(0, nivel, 0, piso);
      g.addColorStop(0, claro(color, 0.15, alfa));
      g.addColorStop(1, oscuro(color, transparente ? 0.12 : 0.4, Math.min(1, alfa + 0.08)));
      c.fillStyle = g;
      c.fill();

      c.beginPath();
      for (let x = x0; x <= x1 + 4; x += 4) (x === x0 ? c.moveTo(x, ola(x)) : c.lineTo(x, ola(x)));
      c.strokeStyle = transparente ? 'rgba(255,255,255,0.55)' : claro(color, 0.35, 0.8);
      c.lineWidth = 1.5;
      c.stroke();

      if (ap.burbujas) {
        const burbujas = this.preparar(rnd => Array.from({ length: 16 }, () => ({ x: 0.12 + rnd() * 0.76, v: 18 + rnd() * 30, f: rnd() * 100, r: 1.5 + rnd() * 2.5 })));
        c.strokeStyle = 'rgba(255,255,255,0.7)';
        c.lineWidth = 1;
        burbujas.forEach(b => {
          const recorrido = piso - nivel - 6;
          const y = piso - 4 - ((s * b.v + b.f) % recorrido);
          c.beginPath();
          c.arc(x0 + ancho * b.x + Math.sin(s * 3 + b.f) * 2, y, b.r, 0, Math.PI * 2);
          c.stroke();
        });
      }
      c.restore();

      // Vidrio
      c.beginPath();
      c.moveTo(x0 - 7, arriba);
      c.lineTo(x0, arriba + 8);
      c.lineTo(x0, piso - r);
      c.quadraticCurveTo(x0, piso, x0 + r, piso);
      c.lineTo(x1 - r, piso);
      c.quadraticCurveTo(x1, piso, x1, piso - r);
      c.lineTo(x1, arriba + 8);
      c.lineTo(x1 + 7, arriba);
      c.strokeStyle = 'rgba(214,236,250,0.8)';
      c.lineWidth = 2.5;
      c.stroke();

      // Marcas de medida
      c.strokeStyle = 'rgba(214,236,250,0.55)';
      c.lineWidth = 1.2;
      for (let k = 1; k <= 4; k++) {
        const y = piso - alto * 0.17 * k;
        c.beginPath();
        c.moveTo(x1 - ancho * (k % 2 ? 0.14 : 0.22), y);
        c.lineTo(x1 - 5, y);
        c.stroke();
      }

      // Reflejo
      const rx = x0 + ancho * 0.1;
      const reflejo = c.createLinearGradient(rx, 0, rx + ancho * 0.08, 0);
      reflejo.addColorStop(0, 'rgba(255,255,255,0)');
      reflejo.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      reflejo.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = reflejo;
      c.fillRect(rx, arriba + alto * 0.12, ancho * 0.08, alto * 0.76);
    }

    // --- Metal líquido (mercurio): charco y gotas ---
    liquido_metal(s) {
      const c = this.ctx, W = this.w, piso = this.piso, color = this.ap.color || '#d7dbe0';
      const base = Math.min(W * 0.22, this.h * 0.45);
      const gotas = this.preparar(rnd => {
        const lista = [{ x: 0, r: base, charco: true }];
        for (let i = 0; i < 6; i++) lista.push({ x: (rnd() - 0.5) * base * 3.2, r: base * (0.12 + rnd() * 0.2), f: rnd() * 6 });
        return lista;
      });
      this.sombra(W / 2, base * 1.6);
      gotas.forEach(g => {
        const cx = W / 2 + g.x;
        const rx = g.r;
        const ry = g.charco ? g.r * 0.22 : g.r * (0.72 + 0.04 * Math.sin(s * 3 + g.f));
        const cy = piso - ry * 0.85;
        const grad = c.createRadialGradient(cx - rx * 0.35, cy - ry * 0.45, 1, cx, cy, Math.max(rx, ry));
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.25, claro(color, 0.3));
        grad.addColorStop(0.7, color);
        grad.addColorStop(1, oscuro(color, 0.55));
        c.fillStyle = grad;
        c.beginPath();
        c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        c.fill();
      });
    }

    // --- Gas en un matraz ---
    gas(s) {
      const c = this.ctx, W = this.w, piso = this.piso, ap = this.ap;
      const R = Math.min(this.h * 0.25, W * 0.2);
      const cx = W / 2, cy = piso - R - 2;
      const cuello = R * 0.42;
      const arriba = cy - R * 1.85;
      const a = Math.asin(cuello / 2 / R);
      const unionY = cy - R * Math.cos(a);
      const contorno = () => {
        c.beginPath();
        c.moveTo(cx - cuello / 2, arriba);
        c.lineTo(cx - cuello / 2, unionY);
        c.arc(cx, cy, R, -Math.PI / 2 - a, -Math.PI / 2 + a - Math.PI * 2, true);
        c.lineTo(cx + cuello / 2, arriba);
      };

      this.sombra(cx, R * 1.1);

      c.save();
      contorno();
      c.closePath();
      c.clip();
      if (ap.color) {
        const g = c.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.2);
        g.addColorStop(0, css(rgbDe(ap.color), 0.6));
        g.addColorStop(1, css(rgbDe(ap.color), 0.32));
        c.fillStyle = g;
      } else {
        c.fillStyle = 'rgba(255,255,255,0.04)';
      }
      c.fillRect(cx - R - 2, arriba, R * 2 + 4, piso - arriba);

      const particulas = this.preparar(rnd => Array.from({ length: 48 }, () => {
        const ang = rnd() * Math.PI * 2, dist = Math.sqrt(rnd()) * R * 0.82;
        return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, r: 1.4 + rnd() * 1.4, f1: rnd() * 6, f2: rnd() * 6, v1: 0.6 + rnd(), v2: 0.6 + rnd() };
      }));
      c.fillStyle = ap.color ? claro(ap.color, 0.25, 0.75) : 'rgba(255,255,255,0.4)';
      particulas.forEach(p => {
        const x = cx + p.x + Math.sin(s * p.v1 + p.f1) * R * 0.08;
        const y = cy + p.y + Math.cos(s * p.v2 + p.f2) * R * 0.08;
        c.beginPath();
        c.arc(x, y, p.r, 0, Math.PI * 2);
        c.fill();
      });
      c.restore();

      contorno();
      c.strokeStyle = 'rgba(214,236,250,0.8)';
      c.lineWidth = 2.5;
      c.stroke();
      // Boca del matraz
      c.beginPath();
      c.moveTo(cx - cuello / 2 - 5, arriba);
      c.lineTo(cx + cuello / 2 + 5, arriba);
      c.stroke();
      // Reflejo
      c.beginPath();
      c.arc(cx, cy, R * 0.78, Math.PI * 1.05, Math.PI * 1.35);
      c.strokeStyle = 'rgba(255,255,255,0.28)';
      c.lineWidth = 3;
      c.stroke();
    }

    // --- Polvo en un vidrio de reloj ---
    polvo() {
      const c = this.ctx, W = this.w, piso = this.piso;
      const color = this.ap.color || '#eeeeee';
      const ancho = Math.min(W * 0.6, this.h * 1.25);
      const alto = ancho * 0.33;
      const cx = W / 2, base = piso - 6;
      const curva = x => alto * Math.exp(-((x / (ancho * 0.3)) ** 2));

      const granos = this.preparar(rnd => Array.from({ length: 520 }, () => {
        const x = (rnd() - 0.5) * ancho * 0.96;
        return { x, y: rnd() * curva(x), r: 0.7 + rnd() * 1.2, f: rnd() };
      }));

      this.sombra(cx, ancho * 0.6);
      // Vidrio de reloj
      c.beginPath();
      c.ellipse(cx, base + 2, ancho * 0.6, ancho * 0.07, 0, 0, Math.PI * 2);
      c.fillStyle = 'rgba(214,236,250,0.12)';
      c.fill();
      c.strokeStyle = 'rgba(214,236,250,0.45)';
      c.lineWidth = 1.5;
      c.stroke();

      // Montículo
      c.save();
      c.beginPath();
      c.moveTo(cx - ancho / 2, base);
      for (let x = -ancho / 2; x <= ancho / 2; x += 3) c.lineTo(cx + x, base - curva(x));
      c.lineTo(cx + ancho / 2, base);
      c.closePath();
      const g = c.createLinearGradient(cx - ancho * 0.25, base - alto, cx + ancho * 0.3, base);
      g.addColorStop(0, claro(color, 0.25));
      g.addColorStop(0.5, css(rgbDe(color)));
      g.addColorStop(1, oscuro(color, 0.32));
      c.fillStyle = g;
      c.fill();
      c.clip();
      granos.forEach(p => {
        c.fillStyle = p.f < 0.5 ? claro(color, 0.3 * p.f, 0.8) : oscuro(color, 0.35 * (p.f - 0.5), 0.8);
        c.fillRect(cx + p.x, base - p.y, p.r, p.r);
      });
      c.restore();
    }

    // --- Cristales cúbicos amontonados ---
    cubos(s) {
      const c = this.ctx, W = this.w, piso = this.piso, ap = this.ap;
      const color = ap.color || '#f4f6f8';
      const ancho = Math.min(W * 0.62, this.h * 1.3);
      const cubos = this.preparar(rnd => {
        const lista = [];
        [4, 3, 2].forEach((n, fila) => {
          for (let j = 0; j < n; j++) {
            const a = ancho * 0.1 * (0.85 + rnd() * 0.35);
            lista.push({ x: (j - (n - 1) / 2) * ancho * 0.17 + (rnd() - 0.5) * 8, fila, a, f: rnd() * 6 });
          }
        });
        return lista;
      });
      const cx = W / 2;
      this.sombra(cx, ancho * 0.45);
      const contraste = ap.metalico ? 0.45 : 0.28;
      cubos.forEach(q => {
        const a = q.a, dx = a * 0.87, dy = a * 0.5;
        const x = cx + q.x, y = piso - 4 - q.fila * a * 0.95;
        const B = [x, y], L = [x - dx, y - dy], R = [x + dx, y - dy];
        const TC = [x, y - a], LT = [x - dx, y - dy - a], RT = [x + dx, y - dy - a], BT = [x, y - 2 * dy - a];
        const cara = (pts, fill) => {
          c.beginPath();
          c.moveTo(...pts[0]);
          pts.slice(1).forEach(p => c.lineTo(...p));
          c.closePath();
          c.fillStyle = fill;
          c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.28)';
          c.lineWidth = 1;
          c.stroke();
        };
        cara([TC, LT, BT, RT], claro(color, ap.metalico ? 0.4 : 0.2));
        cara([B, L, LT, TC], oscuro(color, contraste * 0.35));
        cara([B, R, RT, TC], oscuro(color, contraste));
        if (q.fila === 2 || q.f > 4.5) this.destello(TC[0], TC[1], 5, 0.5 + 0.5 * Math.sin(s * 2.5 + q.f) - 0.3);
      });
    }

    // --- Cristales prismáticos ---
    cristales(s) {
      const c = this.ctx, W = this.w, piso = this.piso, ap = this.ap;
      const color = ap.color || '#eef4fa';
      const alto = Math.min(this.h * 0.68, W * 0.5);
      const transparente = luz(color) > 0.78;
      const cristales = this.preparar(rnd => Array.from({ length: 7 }, (_, i) => {
        const ang = (rnd() - 0.5) * 1.2;
        const largo = alto * (0.5 + rnd() * 0.45) * (1 - Math.abs(ang) * 0.35);
        return { ang, largo, ancho: largo * (0.2 + rnd() * 0.08), x: (rnd() - 0.5) * alto * 0.5, f: rnd() * 6, i };
      }).sort((a, b) => b.largo - a.largo));
      const cx = W / 2;
      this.sombra(cx, alto * 0.55);

      // Base de roca
      c.beginPath();
      c.ellipse(cx, piso - 4, alto * 0.42, alto * 0.08, 0, Math.PI, 0);
      c.fillStyle = oscuro(color, 0.6);
      c.fill();

      cristales.forEach(k => {
        c.save();
        c.translate(cx + k.x, piso - 6);
        c.rotate(k.ang);
        const w = k.ancho, L = k.largo, cuerpo = L * 0.8;
        const alfa = transparente ? 0.72 : 0.95;
        // Mitad izquierda (iluminada) y derecha (sombra)
        c.beginPath();
        c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -cuerpo); c.lineTo(0, -L); c.lineTo(0, 0); c.closePath();
        c.fillStyle = transparente ? `rgba(225,238,250,${alfa})` : claro(color, 0.18, alfa);
        c.fill();
        c.beginPath();
        c.moveTo(w / 2, 0); c.lineTo(w / 2, -cuerpo); c.lineTo(0, -L); c.lineTo(0, 0); c.closePath();
        c.fillStyle = transparente ? `rgba(170,196,220,${alfa})` : oscuro(color, 0.3, alfa);
        c.fill();
        // Aristas
        c.strokeStyle = 'rgba(255,255,255,0.5)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-w / 2, 0); c.lineTo(-w / 2, -cuerpo); c.lineTo(0, -L); c.lineTo(w / 2, -cuerpo); c.lineTo(w / 2, 0);
        c.moveTo(0, 0); c.lineTo(0, -L);
        c.moveTo(-w / 2, -cuerpo); c.lineTo(0, -cuerpo + w * 0.15); c.lineTo(w / 2, -cuerpo);
        c.stroke();
        if (ap.metalico) {
          c.fillStyle = 'rgba(255,255,255,0.18)';
          c.fillRect(-w * 0.32, -cuerpo * 0.95, w * 0.12, cuerpo * 0.85);
        }
        c.restore();
        // Destello en la punta
        const px = cx + k.x + Math.sin(k.ang) * L, py = piso - 6 - Math.cos(k.ang) * L;
        this.destello(px, py, 5, Math.sin(s * 2 + k.f) * 0.8);
      });
    }

    // --- Lingote de metal ---
    metal(s) {
      const c = this.ctx, W = this.w, piso = this.piso;
      const color = this.ap.color || '#c3c7ce';
      const abajo = Math.min(W * 0.56, this.h * 1.15);
      const arribaAncho = abajo * 0.78;
      const alto = abajo * 0.22;
      const fondo = abajo * 0.2;
      const cx = W / 2, y0 = piso - 4, y1 = y0 - alto, y2 = y1 - fondo;
      const k = abajo * 0.05;

      this.sombra(cx, abajo * 0.6);
      const frente = [[cx - abajo / 2, y0], [cx + abajo / 2, y0], [cx + arribaAncho / 2, y1], [cx - arribaAncho / 2, y1]];
      const tapa = [[cx - arribaAncho / 2, y1], [cx + arribaAncho / 2, y1], [cx + arribaAncho / 2 - k, y2], [cx - arribaAncho / 2 + k, y2]];
      const poligono = pts => { c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); };

      const gf = c.createLinearGradient(cx - abajo / 2, 0, cx + abajo / 2, 0);
      gf.addColorStop(0, oscuro(color, 0.4));
      gf.addColorStop(0.25, claro(color, 0.35));
      gf.addColorStop(0.5, css(rgbDe(color)));
      gf.addColorStop(0.72, claro(color, 0.5));
      gf.addColorStop(1, oscuro(color, 0.45));
      poligono(frente);
      c.fillStyle = gf;
      c.fill();

      const gt = c.createLinearGradient(0, y2, 0, y1);
      gt.addColorStop(0, claro(color, 0.55));
      gt.addColorStop(1, claro(color, 0.2));
      poligono(tapa);
      c.fillStyle = gt;
      c.fill();

      // Reflejo que recorre el lingote
      const fase = ((s * 0.35) % 1.8) - 0.4;
      const bx = cx - abajo / 2 + abajo * fase;
      c.save();
      poligono([[cx - abajo / 2, y0], [cx + abajo / 2, y0], [cx + arribaAncho / 2, y1], [cx + arribaAncho / 2 - k, y2], [cx - arribaAncho / 2 + k, y2], [cx - arribaAncho / 2, y1]]);
      c.clip();
      c.beginPath();
      c.moveTo(bx, y0); c.lineTo(bx + abajo * 0.07, y0); c.lineTo(bx + abajo * 0.07 + alto, y2); c.lineTo(bx + alto, y2); c.closePath();
      c.fillStyle = 'rgba(255,255,255,0.35)';
      c.fill();
      c.restore();

      c.strokeStyle = 'rgba(255,255,255,0.55)';
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(cx - arribaAncho / 2, y1); c.lineTo(cx + arribaAncho / 2, y1);
      c.stroke();
    }

    // --- Roca o mineral ---
    roca(s) {
      const c = this.ctx, W = this.w, piso = this.piso, ap = this.ap;
      const color = ap.color || '#888888';
      const rx = Math.min(W * 0.27, this.h * 0.55), ry = rx * 0.62;
      const cx = W / 2, cy = piso - ry * 0.92;
      const forma = this.preparar(rnd => ({
        puntos: Array.from({ length: 13 }, (_, i) => {
          const a = i / 13 * Math.PI * 2;
          const f = 0.82 + rnd() * 0.22;
          return [Math.cos(a) * rx * f, Math.min(Math.sin(a) * ry * f, ry * 0.9)];
        }),
        manchas: Array.from({ length: 40 }, () => ({ x: (rnd() - 0.5) * rx * 1.8, y: (rnd() - 0.5) * ry * 1.6, r: 2 + rnd() * 7, f: rnd() })),
        facetas: Array.from({ length: 6 }, () => ({ x: (rnd() - 0.5) * rx * 1.2, y: (rnd() - 0.6) * ry, f: rnd() * 6 }))
      }));
      this.sombra(cx, rx * 1.05);
      c.save();
      c.beginPath();
      forma.puntos.forEach(([x, y], i) => (i ? c.lineTo(cx + x, cy + y) : c.moveTo(cx + x, cy + y)));
      c.closePath();
      const g = c.createRadialGradient(cx - rx * 0.3, cy - ry * 0.45, 2, cx, cy, rx * 1.1);
      g.addColorStop(0, claro(color, 0.3));
      g.addColorStop(0.55, css(rgbDe(color)));
      g.addColorStop(1, oscuro(color, 0.5));
      c.fillStyle = g;
      c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.3)';
      c.lineWidth = 1.5;
      c.stroke();
      c.clip();
      forma.manchas.forEach(m => {
        c.fillStyle = m.f < 0.5 ? claro(color, 0.2, 0.35) : oscuro(color, 0.3, 0.35);
        c.beginPath();
        c.ellipse(cx + m.x, cy + m.y, m.r, m.r * 0.6, m.f * 3, 0, Math.PI * 2);
        c.fill();
      });
      if (ap.bandas) {
        for (let i = 1; i < 9; i++) {
          c.strokeStyle = i % 2 ? oscuro(color, 0.4, 0.8) : claro(color, 0.25, 0.7);
          c.lineWidth = 3 + (i % 3);
          c.beginPath();
          c.ellipse(cx + rx * 0.35, cy + ry * 0.5, rx * 0.16 * i, ry * 0.14 * i, -0.3, 0, Math.PI * 2);
          c.stroke();
        }
      }
      c.restore();
      if (ap.metalico) forma.facetas.forEach(f => this.destello(cx + f.x, cy + f.y, 4, Math.sin(s * 2.2 + f.f) * 0.8));
    }

    // --- Nadie lo ha visto: unos pocos átomos ---
    desconocido(s) {
      const c = this.ctx, W = this.w, cx = W / 2, cy = this.piso * 0.55;
      for (let i = 0; i < 4; i++) {
        const a = s * (0.6 + i * 0.2) + i * 1.7;
        const x = cx + Math.cos(a) * 26 * (1 + i * 0.4), y = cy + Math.sin(a * 1.3) * 18 * (1 + i * 0.3);
        const brillo = 0.35 + 0.65 * Math.abs(Math.sin(s * 3 + i));
        const g = c.createRadialGradient(x, y, 0, x, y, 12);
        g.addColorStop(0, `rgba(255,230,160,${brillo})`);
        g.addColorStop(1, 'rgba(255,230,160,0)');
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, 12, 0, Math.PI * 2);
        c.fill();
      }
    }
  }

  window.VistaReal = VistaReal;
})();
