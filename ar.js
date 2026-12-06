// Realidad aumentada: dónde está cada carta en 3D y la forma 3D de cada sustancia.
// - Pose: con las 4 esquinas del QR (homografía) se calcula la posición y orientación de la carta
//   respecto a la cámara. Las unidades son "lados de QR" (el QR impreso mide 21 mm).
// - Seguidor: guarda la última lectura de cada carta y la suaviza cuadro a cuadro.
// - Geometría 3D: moléculas con su forma real (VSEPR, a partir de las estructuras de Lewis),
//   compuestos iónicos como un cristalito o una fila de iones, y el resto como racimo.
// Necesita elementos.js, reacciones.js, escena.js (colorDe, armarRacimo) y lewis.js.
(() => {
  // --- Vectores 3D ---
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const por = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norma = a => Math.hypot(a[0], a[1], a[2]);
  const unit = a => { const n = norma(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };

  // Foco supuesto de la cámara, en fracción del lado mayor del video (unos 63° de ancho, como la cámara de un celular)
  const FOCO = 0.85;
  // Centro de la carta impresa respecto al centro del QR (en lados de QR).
  // tarjetas.html: carta de 60,7 × 60 mm con el QR de 21,2 mm a 3,3 mm de la esquina de abajo a la derecha.
  const CENTRO_CARTA = { u: -0.78, v: -0.76 };

  // Resuelve A·x = b (8×8) por eliminación de Gauss
  function resolver(A, b) {
    const n = b.length;
    const M = A.map((fila, i) => [...fila, b[i]]);
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let f = c + 1; f < n; f++) if (Math.abs(M[f][c]) > Math.abs(M[p][c])) p = f;
      if (Math.abs(M[p][c]) < 1e-12) return null;
      [M[c], M[p]] = [M[p], M[c]];
      for (let f = 0; f < n; f++) {
        if (f === c) continue;
        const k = M[f][c] / M[c][c];
        for (let j = c; j <= n; j++) M[f][j] -= k * M[c][j];
      }
    }
    return M.map((fila, i) => fila[n] / fila[i]);
  }

  const QR_PLANO = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]; // esquinas del QR, centrado en su medio

  // Homografía que lleva las esquinas del QR (QR_PLANO) a los puntos dados
  function homografia(dst) {
    const A = [], b = [];
    for (let k = 0; k < 4; k++) {
      const [x, y] = QR_PLANO[k], u = dst[k][0], v = dst[k][1];
      A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
      A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
    }
    const h = resolver(A, b);
    return h && [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
  }

  const mul3 = (A, B) => A.map((fila, i) => [0, 1, 2].map(j => fila[0] * B[0][j] + fila[1] * B[1][j] + fila[2] * B[2][j]));
  const columna = (M, j) => [M[0][j], M[1][j], M[2][j]];

  // IPPE (Collins y Bartoli, 2014): las dos rotaciones posibles de un plano a partir de la homografía
  // (plano → imagen normalizada). Con un QR pequeño la perspectiva casi no se nota y no se sabe
  // hacia qué lado está inclinado; IPPE da las dos opciones y luego se elige.
  function ippe(H) {
    const x0 = H[0][2], y0 = H[1][2];
    const J = [[H[0][0] - H[2][0] * x0, H[0][1] - H[2][1] * x0], [H[1][0] - H[2][0] * y0, H[1][1] - H[2][1] * y0]];
    let Rv = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const tn = Math.hypot(x0, y0);
    if (tn > 1e-9) {
      const s = Math.hypot(x0, y0, 1), co = 1 / s, si = Math.sqrt(1 - 1 / (s * s));
      const K = [[0, 0, x0 / tn], [0, 0, y0 / tn], [-x0 / tn, -y0 / tn, 0]];
      const K2 = mul3(K, K);
      Rv = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + si * K[i][j] + (1 - co) * K2[i][j]));
    }
    const v = [x0, y0];
    const B = [0, 1].map(i => [0, 1].map(j => Rv[i][j] - v[i] * Rv[2][j]));
    const dt = B[0][0] * B[1][1] - B[0][1] * B[1][0];
    if (Math.abs(dt) < 1e-12) return null;
    const Bi = [[B[1][1] / dt, -B[0][1] / dt], [-B[1][0] / dt, B[0][0] / dt]];
    const A = [0, 1].map(i => [0, 1].map(j => Bi[i][0] * J[0][j] + Bi[i][1] * J[1][j]));
    const a00 = A[0][0] ** 2 + A[0][1] ** 2, a11 = A[1][0] ** 2 + A[1][1] ** 2, a01 = A[0][0] * A[1][0] + A[0][1] * A[1][1];
    const gamma = Math.sqrt(0.5 * (a00 + a11 + Math.sqrt((a00 - a11) ** 2 + 4 * a01 ** 2)));
    if (!(gamma > 0)) return null;
    const Rt = A.map(f => f.map(x => x / gamma));
    const h00 = 1 - (Rt[0][0] ** 2 + Rt[1][0] ** 2), h11 = 1 - (Rt[0][1] ** 2 + Rt[1][1] ** 2);
    const h01 = -(Rt[0][0] * Rt[0][1] + Rt[1][0] * Rt[1][1]);
    const b0 = Math.sqrt(Math.max(0, h00));
    let b1 = Math.sqrt(Math.max(0, h11));
    if (h01 < 0) b1 = -b1;
    const d = cruz([Rt[0][0], Rt[1][0], b0], [Rt[0][1], Rt[1][1], b1]);
    const M1 = [[Rt[0][0], Rt[0][1], d[0]], [Rt[1][0], Rt[1][1], d[1]], [b0, b1, d[2]]];
    const M2 = [[Rt[0][0], Rt[0][1], -d[0]], [Rt[1][0], Rt[1][1], -d[1]], [-b0, -b1, d[2]]];
    return [mul3(Rv, M1), mul3(Rv, M2)];
  }

  // Traslación (mínimos cuadrados) para una rotación dada, y el error de reproyección
  function traslacion(R, img) {
    const N = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], y = [0, 0, 0];
    const filas = [];
    QR_PLANO.forEach(([u, v], k) => {
      const q = [R[0][0] * u + R[0][1] * v, R[1][0] * u + R[1][1] * v, R[2][0] * u + R[2][1] * v];
      const [x, w] = img[k];
      filas.push([[1, 0, -x], -(q[0] - x * q[2])], [[0, 1, -w], -(q[1] - w * q[2])]);
    });
    filas.forEach(([a, b]) => {
      for (let i = 0; i < 3; i++) { y[i] += a[i] * b; for (let j = 0; j < 3; j++) N[i][j] += a[i] * a[j]; }
    });
    const t = resolver(N, y);
    if (!t || t[2] <= 0) return null;
    let error = 0;
    QR_PLANO.forEach(([u, v], k) => {
      const P = [0, 1, 2].map(i => R[i][0] * u + R[i][1] * v + t[i]);
      error += (P[0] / P[2] - img[k][0]) ** 2 + (P[1] / P[2] - img[k][1]) ** 2;
    });
    return { t, error };
  }

  // Pose de la carta: ejes r1 (derecha del QR), r2 (abajo del QR), r3 (hacia la mesa) y t (centro del QR),
  // en coordenadas de cámara (x derecha, y abajo, z hacia adelante).
  function poseDesde(esq, vw, vh) {
    const lado = Math.hypot(esq[1].x - esq[0].x, esq[1].y - esq[0].y);
    if (!(lado > 4)) return null;
    const f = FOCO * Math.max(vw, vh), cx = vw / 2, cy = vh / 2;
    const img = esq.map(p => [(p.x - cx) / f, (p.y - cy) / f]);
    const H = homografia(img);
    const Rs = H && ippe(H);
    if (!Rs) return null;
    const opciones = Rs.map(R => ({ R, ...traslacion(R, img) })).filter(o => o.t);
    if (!opciones.length) return null;
    // La perspectiva decide solo si una de las dos opciones encaja claramente peor (más de ~2 px de error).
    // Si no, la carta está sobre una mesa vista desde arriba y de frente: su cara apunta hacia arriba
    // en la imagen (r3, que va hacia la mesa, tiene y positiva).
    opciones.sort((a, b) => {
      const peor = Math.max(a.error, b.error), mejor = Math.min(a.error, b.error);
      const claro = peor > 4e-5 && peor > 4 * mejor;
      return claro ? a.error - b.error : b.R[1][2] - a.R[1][2];
    });
    const { R, t } = opciones[0];
    return { r1: columna(R, 0), r2: columna(R, 1), r3: columna(R, 2), t, f, cx, cy };
  }

  const enPlano = (p, u, v, w) => suma(suma(suma(p.t, por(p.r1, u)), por(p.r2, v)), por(p.r3, w));
  const centroDe = p => enPlano(p, CENTRO_CARTA.u, CENTRO_CARTA.v, 0);

  // --- Seguidor de cartas ---
  const RETENCION = 600; // ms que una carta sigue "a la vista" después de su última lectura

  class Seguidor {
    constructor() { this.cartas = new Map(); }

    registrar(fisica, esquinas, vw, vh, ahora) {
      const pose = poseDesde(esquinas, vw, vh);
      if (!pose) return;
      let c = this.cartas.get(fisica);
      if (!c) { c = { tramos: [] }; this.cartas.set(fisica, c); }
      const nueva = !c.visto || ahora - c.visto > 500;
      const lado = Math.hypot(esquinas[1].x - esquinas[0].x, esquinas[1].y - esquinas[0].y);
      const salto = c.suave && Math.hypot(esquinas[0].x - c.suave[0].x, esquinas[0].y - c.suave[0].y) > lado * 2;
      if (nueva || salto || !c.suave) {
        c.suave = esquinas.map(p => ({ x: p.x, y: p.y }));
        c.pose = pose;
      }
      c.crudo = esquinas;
      c.poseCruda = pose;
      c.vw = vw;
      c.vh = vh;
      c.visto = ahora;
      // Tramos en que la carta estuvo a la vista sin cortes (para saber si se sacó a propósito)
      if (nueva || !c.tramos.length) c.tramos.push([ahora, ahora]);
      else c.tramos[c.tramos.length - 1][1] = ahora;
      if (c.tramos.length > 8) c.tramos.shift();
    }

    // Suaviza las esquinas hacia la última lectura (se llama en cada cuadro de la animación)
    paso(dt) {
      const k = 1 - Math.exp(-dt * 16), ahora = performance.now();
      this.cartas.forEach(c => {
        if (!c.crudo || ahora - c.visto > 1000) return; // las que no se ven no se recalculan
        c.suave.forEach((p, i) => { p.x += (c.crudo[i].x - p.x) * k; p.y += (c.crudo[i].y - p.y) * k; });
        c.pose = poseDesde(c.suave, c.vw, c.vh) || c.poseCruda;
      });
    }

    visible(fisica, ahora, ms = RETENCION) {
      const c = this.cartas.get(fisica);
      return !!(c && c.visto && ahora - c.visto < ms);
    }

    visibles(ahora, ms = RETENCION) {
      return [...this.cartas.keys()].filter(f => this.visible(f, ahora, ms));
    }

    pose(fisica) { const c = this.cartas.get(fisica); return c && c.pose; }

    // Centro de la carta en 3D (lados de QR). cruda: sin suavizar, para decidir cercanías al momento.
    centro(fisica, cruda) {
      const c = this.cartas.get(fisica);
      const p = c && (cruda ? c.poseCruda : c.pose);
      return p ? centroDe(p) : null;
    }

    // ¿Se veía la carta en el instante t?
    vistaEn(fisica, t, tolerancia = 300) {
      const c = this.cartas.get(fisica);
      return !!c && c.tramos.some(([a, b]) => t >= a - tolerancia && t <= b + tolerancia);
    }

    // ¿Se vio sin cortes desde t hasta ahora?
    seguidaDesde(fisica, t, ahora) {
      const c = this.cartas.get(fisica);
      if (!c || !c.tramos.length) return false;
      const [a, b] = c.tramos[c.tramos.length - 1];
      return a <= t + 300 && ahora - b < 500;
    }

    olvidar() { this.cartas.clear(); }
  }

  // --- Proyección a la pantalla ---
  // Cómo se ve el video en el lienzo (object-fit: cover, y espejo con la cámara frontal)
  function vistaDe(vw, vh, cw, ch, espejo) {
    const s = Math.max(cw / vw, ch / vh);
    return { s, ox: (cw - vw * s) / 2, oy: (ch - vh * s) / 2, cw, espejo };
  }

  // Marco 3D de una figura sobre su(s) carta(s): origen en el centro de la carta, ex/ey en la mesa, ez hacia arriba.
  // lugar: desplazamiento a los lados cuando varias figuras comparten la misma carta.
  function marco(poses, lugar, vista) {
    const p0 = poses[0];
    let O = poses.map(centroDe).reduce(suma, [0, 0, 0]);
    O = por(O, 1 / poses.length);
    const ex = p0.r1, ey = p0.r2, ez = por(p0.r3, -1);
    if (lugar) O = suma(O, por(ex, lugar * 2.4));
    return { O, ex, ey, ez, f: p0.f, cx: p0.cx, cy: p0.cy, vista };
  }

  // Punto (x, y, z) del marco en la pantalla: { x, y, z: profundidad, k: píxeles por lado de QR }
  function proyectar(m, x, y, z) {
    const P = suma(suma(suma(m.O, por(m.ex, x)), por(m.ey, y)), por(m.ez, z));
    if (P[2] < 0.5) return null;
    const v = m.vista;
    const u = m.f * P[0] / P[2] + m.cx, w = m.f * P[1] / P[2] + m.cy;
    let X = v.ox + u * v.s;
    if (v.espejo) X = v.cw - X;
    return { x: X, y: v.oy + w * v.s, z: P[2], k: m.f * v.s / P[2] };
  }

  // --- Geometría 3D ---
  const RCOV = {
    H: 0.31, B: 0.84, C: 0.76, N: 0.71, O: 0.66, F: 0.57, Si: 1.11, P: 1.07, S: 1.05, Cl: 1.02,
    Br: 1.2, I: 1.39, Xe: 1.4, Kr: 1.16, Al: 1.21, Ti: 1.6, Se: 1.2, As: 1.19, Ge: 1.2, Pt: 1.36
  };
  const rcov = s => RCOV[s] || 1.3;
  const bola = s => 0.3 * rcov(s) + 0.12;
  const RION = {
    Li: 0.76, Na: 1.02, K: 1.38, Cs: 1.67, Be: 0.45, Mg: 0.72, Ca: 1.0, Sr: 1.18, Ba: 1.35, Al: 0.54,
    Fe: 0.7, Co: 0.75, Ni: 0.69, Cu: 0.73, Zn: 0.74, Ag: 1.15, Au: 0.85, Hg: 1.02, Pb: 1.19, Sn: 0.69,
    Ti: 0.61, Zr: 0.72, Mn: 0.53, Cr: 0.62, Ce: 0.87, U: 0.89, Y: 0.9, In: 0.8, Cd: 0.95, Mo: 0.65, V: 0.54,
    F: 1.33, Cl: 1.81, Br: 1.96, I: 2.2, O: 1.4, S: 1.84, Se: 1.98, Te: 2.21, N: 1.46, P: 2.12, H: 1.4
  };
  const rion = (s, carga) => RION[s] || (carga > 0 ? 0.8 : 1.8);

  // Direcciones ideales según cuántos "dominios" (enlaces + pares libres) tiene un átomo; la primera es +x
  const R3 = Math.sqrt(3) / 2, T1 = -1 / 3, T2 = 2 * Math.SQRT2 / 3;
  const DIRECCIONES = {
    1: [[1, 0, 0]],
    2: [[1, 0, 0], [-1, 0, 0]],
    3: [[1, 0, 0], [-0.5, R3, 0], [-0.5, -R3, 0]],
    4: [[1, 0, 0], [T1, T2, 0], [T1, -T2 / 2, T2 * R3], [T1, -T2 / 2, -T2 * R3]],
    5: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -0.5, R3], [0, -0.5, -R3]],
    6: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]
  };

  function perpendicular(a) {
    const otro = Math.abs(a[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
    return unit(cruz(a, otro));
  }

  // Molécula 3D a partir de la estructura de Lewis (átomos, enlaces y pares libres)
  function moleculaVSEPR(mol) {
    const n = mol.atomos.length;
    const vecinos = mol.atomos.map(() => []);
    mol.enlaces.forEach(e => { vecinos[e.a].push(e.b); vecinos[e.b].push(e.a); });
    const largo = (a, b, orden) => (rcov(mol.atomos[a].s) + rcov(mol.atomos[b].s)) * (orden === 3 ? 0.78 : orden === 2 ? 0.87 : 1);
    const ordenEntre = (a, b) => mol.enlaces.find(e => (e.a === a && e.b === b) || (e.a === b && e.b === a)).orden;
    const pos = new Array(n);

    if (mol.enlaces.length >= n) {
      // Con anillo (benceno): plano, con las posiciones del dibujo de Lewis
      mol.atomos.forEach((a, i) => { pos[i] = [a.x * 1.39, a.y * 1.39, 0]; });
    } else {
      pos[0] = [0, 0, 0];
      const base = new Array(n);
      base[0] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
      const cola = [0], hecho = new Set([0]), padre = { 0: -1 };
      while (cola.length) {
        const i = cola.shift(), a = mol.atomos[i];
        const dominios = Math.min(6, Math.max(1, vecinos[i].length + a.pares + (a.solo ? 1 : 0)));
        const dirs = DIRECCIONES[dominios];
        const [ea, eb, ec] = base[i];
        const mundo = d => unit(suma(suma(por(ea, d[0]), por(eb, d[1])), por(ec, d[2])));
        // El hueco 0 apunta al padre; los hijos van en los siguientes (los pares libres quedan en los últimos)
        let hueco = padre[i] >= 0 ? 1 : 0;
        for (const v of vecinos[i]) {
          if (hecho.has(v)) continue;
          const d = mundo(dirs[Math.min(hueco++, dirs.length - 1)]);
          pos[v] = suma(pos[i], por(d, largo(i, v, ordenEntre(i, v))));
          // Base del hijo: su eje x apunta de vuelta a este átomo; la referencia, hacia otro vecino de este
          const ax = por(d, -1);
          const otro = vecinos[i].find(w => w !== v && hecho.has(w));
          let ref = otro !== undefined ? resta(pos[otro], pos[i]) : perpendicular(ax);
          ref = resta(ref, por(ax, punto(ref, ax)));
          let by = norma(ref) > 1e-6 ? unit(ref) : perpendicular(ax);
          let bz = cruz(ax, by);
          const dv = vecinos[v].length + mol.atomos[v].pares + (mol.atomos[v].solo ? 1 : 0);
          if (dv === 4) {
            // Escalonado, como en los alcanos
            const c = Math.cos(Math.PI / 3), s = Math.sin(Math.PI / 3);
            [by, bz] = [suma(por(by, c), por(bz, s)), suma(por(by, -s), por(bz, c))];
          }
          base[v] = [ax, by, bz];
          padre[v] = i;
          hecho.add(v);
          cola.push(v);
        }
      }
    }
    return {
      atomos: mol.atomos.map((a, i) => ({ s: a.s, p: pos[i], r: bola(a.s) })),
      enlaces: mol.enlaces.map(e => ({ a: e.a, b: e.b, orden: e.orden }))
    };
  }

  // Ejes principales (Jacobi 3×3): para que la figura quede con su lado más largo horizontal y "de pie"
  function ejesPrincipales(puntos) {
    const c = puntos.reduce(suma, [0, 0, 0]).map(v => v / puntos.length);
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    puntos.forEach(p => {
      const d = resta(p, c);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) A[i][j] += d[i] * d[j];
    });
    const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    for (let barrido = 0; barrido < 12; barrido++) {
      for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
        if (Math.abs(A[p][q]) < 1e-10) continue;
        const th = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]);
        const co = Math.cos(th), si = Math.sin(th);
        for (let k = 0; k < 3; k++) {
          const akp = A[k][p], akq = A[k][q];
          A[k][p] = co * akp - si * akq;
          A[k][q] = si * akp + co * akq;
        }
        for (let k = 0; k < 3; k++) {
          const apk = A[p][k], aqk = A[q][k];
          A[p][k] = co * apk - si * aqk;
          A[q][k] = si * apk + co * aqk;
        }
        for (let k = 0; k < 3; k++) {
          const vkp = V[k][p], vkq = V[k][q];
          V[k][p] = co * vkp - si * vkq;
          V[k][q] = si * vkp + co * vkq;
        }
      }
    }
    const ejes = [0, 1, 2].map(i => ({ val: A[i][i], vec: [V[0][i], V[1][i], V[2][i]] })).sort((a, b) => b.val - a.val);
    return { c, ejes: ejes.map(e => e.vec) };
  }

  // Centra, orienta (eje largo → x, segundo → z hacia arriba, el más corto → y) y escala a radio 1
  function normalizar(geo, orientar = true) {
    const pts = geo.atomos.map(a => a.p);
    let c = pts.reduce(suma, [0, 0, 0]).map(v => v / pts.length);
    let ex = [1, 0, 0], ey = [0, 1, 0], ez = [0, 0, 1];
    if (orientar && pts.length > 2) {
      const r = ejesPrincipales(pts);
      c = r.c;
      [ex, ez, ey] = r.ejes;
    } else if (orientar && pts.length === 2) {
      ex = unit(resta(pts[1], pts[0]));
      ey = perpendicular(ex);
      ez = cruz(ex, ey);
    }
    geo.atomos.forEach(a => {
      const d = resta(a.p, c);
      a.p = [punto(d, ex), punto(d, ey), punto(d, ez)];
    });
    const ext = Math.max(...geo.atomos.map(a => norma(a.p) + a.r));
    geo.extension = ext; // radio en Å antes de escalar
    const k = 1 / ext;
    geo.atomos.forEach(a => { a.p = por(a.p, k); a.r *= k; a.color = colorDe(DATOS_ELEMENTO[a.s]); });
    return geo;
  }

  // Unir varias piezas en una sola figura, desplazando cada una
  function juntar(piezas) {
    const atomos = [], enlaces = [];
    piezas.forEach(({ geo, en }) => {
      const base = atomos.length;
      geo.atomos.forEach(a => atomos.push({ s: a.s, p: suma(a.p, en), r: a.r }));
      geo.enlaces.forEach(e => enlaces.push({ a: e.a + base, b: e.b + base, orden: e.orden }));
    });
    return { atomos, enlaces };
  }

  function centrada(geo) {
    const c = geo.atomos.map(a => a.p).reduce(suma, [0, 0, 0]).map(v => v / geo.atomos.length);
    geo.atomos.forEach(a => { a.p = resta(a.p, c); });
    geo.radio = Math.max(...geo.atomos.map(a => norma(a.p) + a.r));
    return geo;
  }

  // Compuesto iónico: 1:1 de dos iones simples → cubo de cristal (como la sal); si no, fila de iones alternados
  function ionica(est) {
    const unidades = [];
    est.piezas.forEach(p => {
      for (let k = 0; k < p.n; k++) {
        if (p.tipo === 'cation') unidades.push({ carga: p.carga, geo: centrada({ atomos: [{ s: p.s, p: [0, 0, 0], r: 0.5 * rion(p.s, 1) }], enlaces: [] }) });
        else if (p.tipo === 'anion') {
          const s = p.mol.atomos[0].s;
          unidades.push({ carga: p.carga, geo: centrada({ atomos: [{ s, p: [0, 0, 0], r: 0.5 * rion(s, -1) }], enlaces: [] }) });
        } else unidades.push({ carga: p.carga, geo: centrada(moleculaVSEPR(p.mol)) });
      }
    });
    const simples = est.piezas.every(p => p.tipo !== 'poli');
    if (simples && est.piezas.length === 2 && est.piezas.every(p => p.n === 1)) {
      const [ca, an] = est.piezas;
      const sa = ca.tipo === 'cation' ? ca.s : ca.mol.atomos[0].s;
      const sb = an.tipo === 'cation' ? an.s : an.mol.atomos[0].s;
      const a = rion(sa, 1) + rion(sb, -1);
      const atomos = [];
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) {
        const s = (i + j + k) % 2 ? sb : sa;
        atomos.push({ s, p: [i * a, j * a, k * a], r: 0.5 * rion(s, s === sa ? 1 : -1) });
      }
      return { atomos, enlaces: [], cristal: true };
    }
    // Fila de iones alternando positivos y negativos, en zigzag
    const pos = unidades.filter(u => u.carga > 0), neg = unidades.filter(u => u.carga < 0);
    const [mas, menos] = pos.length >= neg.length ? [pos, neg] : [neg, pos];
    const fila = [];
    while (mas.length || menos.length) {
      if (mas.length) fila.push(mas.shift());
      if (menos.length) fila.push(menos.shift());
    }
    let x = 0;
    const piezas = fila.map((u, i) => {
      if (i > 0) x += (fila[i - 1].geo.radio + u.geo.radio) * 1.08;
      const zig = (i % 2 ? 1 : -1) * 0.35 * u.geo.radio;
      return { geo: u.geo, en: [x, zig * 0.6, zig] };
    });
    return juntar(piezas);
  }

  // Racimo plano de escena.js puesto de pie (para sólidos de red, aleaciones y otros sin estructura de Lewis)
  function deRacimo(formula) {
    const r = armarRacimo(formula);
    return {
      atomos: r.map(p => ({ s: p.s, p: [p.x, 0, -p.y], r: p.r })),
      enlaces: r.filter(p => p.enlace >= 0).map((p, i) => ({ a: r.indexOf(p), b: p.enlace, orden: 1 }))
    };
  }

  const cache = new Map();
  function geometria3D(c) {
    if (cache.has(c.formula)) return cache.get(c.formula);
    const est = Lewis.de(c);
    let geo;
    if (est.tipo === 'molecula') geo = normalizar(moleculaVSEPR(est));
    else if (est.tipo === 'ionico') { const g = ionica(est); geo = normalizar(g, !g.cristal); geo.ionico = true; }
    else geo = normalizar(deRacimo(c.formula), false);
    cache.set(c.formula, geo);
    return geo;
  }

  window.AR = { poseDesde, Seguidor, vistaDe, marco, proyectar, geometria3D, CENTRO_CARTA, FOCO };
})();
