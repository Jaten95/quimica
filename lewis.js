// Estructuras de Lewis.
// - Elementos: símbolo con sus electrones de valencia como puntos (solo grupos principales).
// - Moléculas covalentes: átomos, enlaces (- simple, = doble, # triple) y cargas formales;
//   los pares libres se calculan solos: valencia − electrones en enlaces − carga.
// - Compuestos iónicos: iones con corchetes y carga (Na⁺ [Cl]⁻, Ca²⁺ [CO₃]²⁻).
// - Redes cristalinas, aleaciones y moléculas muy grandes: una nota en vez de un dibujo.
// Necesita elementos.js, reacciones.js y apariencia.js (grupoDe, CATEGORIAS_METAL).
// Uso: Lewis.de(compuesto), Lewis.elemento(el), Lewis.dibujar(ctx, estructura, caja, opciones)
(() => {
  const POR = Object.fromEntries(ELEMENTOS.map(e => [e.s, e]));
  const ORDEN = { '-': 1, '=': 2, '#': 3 };

  // Electrones de valencia: grupos 1-2 → 1-2; 3-12 → número de grupo; 13-18 → grupo − 10
  function valencia(s) {
    if (s === 'He') return 2;
    const g = grupoDe(POR[s].n);
    if (!g) return null;
    return g <= 12 ? g : g - 10;
  }
  const esTransicion = s => { const g = grupoDe(POR[s].n); return !g || (g >= 3 && g <= 12); };

  // Cadena de n carbonos con sus hidrógenos (metano, etano, propano, butano, octano)
  function alcano(n) {
    const a = Array(n).fill('C'), e = [];
    for (let i = 0; i < n - 1; i++) e.push(i + '-' + (i + 1));
    let h = n;
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 4 : (i === 0 || i === n - 1 ? 3 : 2);
      for (let j = 0; j < k; j++) { a.push('H'); e.push(i + '-' + h++); }
    }
    return { a: a.join(' '), e: e.join(' ') };
  }

  // Benceno: anillo con enlaces dobles alternados (posiciones fijas)
  const BENCENO = (() => {
    const pos = [], e = [];
    for (let k = 0; k < 6; k++) {
      const ang = -Math.PI / 2 + k * Math.PI / 3;
      pos[k] = [Math.cos(ang), Math.sin(ang)];
      pos[k + 6] = [2 * Math.cos(ang), 2 * Math.sin(ang)];
      e.push(k + (k % 2 ? '-' : '=') + ((k + 1) % 6), k + '-' + (k + 6));
    }
    return { a: 'C C C C C C H H H H H H', e: e.join(' '), pos };
  })();

  // Moléculas covalentes. El átomo 0 es el punto de partida del dibujo.
  // c: cargas formales "índice:carga".
  const MOLECULAS = {
    'H₂': { a: 'H H', e: '0-1' },
    'O₂': { a: 'O O', e: '0=1' },
    'O₃': { a: 'O O O', e: '0=1 0-2', c: '0:1 2:-1' },
    'N₂': { a: 'N N', e: '0#1' },
    'F₂': { a: 'F F', e: '0-1' },
    'Cl₂': { a: 'Cl Cl', e: '0-1' },
    'Br₂': { a: 'Br Br', e: '0-1' },
    'I₂': { a: 'I I', e: '0-1' },
    'H₂O': { a: 'O H H', e: '0-1 0-2' },
    'H₂O₂': { a: 'O O H H', e: '0-1 0-2 1-3' },
    'HF': { a: 'F H', e: '0-1' },
    'HCl': { a: 'Cl H', e: '0-1' },
    'HBr': { a: 'Br H', e: '0-1' },
    'HI': { a: 'I H', e: '0-1' },
    'H₂S': { a: 'S H H', e: '0-1 0-2' },
    'NH₃': { a: 'N H H H', e: '0-1 0-2 0-3' },
    'N₂H₄': { a: 'N N H H H H', e: '0-1 0-2 0-3 1-4 1-5' },
    'PH₃': { a: 'P H H H', e: '0-1 0-2 0-3' },
    'SiH₄': { a: 'Si H H H H', e: '0-1 0-2 0-3 0-4' },
    'CH₄': alcano(1),
    'C₂H₂': { a: 'C C H H', e: '0#1 0-2 1-3' },
    'C₂H₄': { a: 'C C H H H H', e: '0=1 0-2 0-3 1-4 1-5' },
    'C₂H₆': alcano(2),
    'C₃H₈': alcano(3),
    'C₄H₁₀': alcano(4),
    'C₈H₁₈': alcano(8),
    'C₆H₆': BENCENO,
    'CH₃OH': { a: 'C O H H H H', e: '0-1 1-2 0-3 0-4 0-5' },
    'C₂H₅OH': { a: 'C C O H H H H H H', e: '0-1 0-2 2-3 0-4 0-5 1-6 1-7 1-8' },
    'CH₂O': { a: 'C O H H', e: '0=1 0-2 0-3' },
    'HCOOH': { a: 'C O O H H', e: '0=1 0-2 2-3 0-4' },
    'CH₃COOH': { a: 'C C O O H H H H', e: '0-1 0=2 0-3 3-4 1-5 1-6 1-7',
      pos: [[0, 0], [-1, 0], [0, -1], [1, 0], [2, 0], [-2, 0], [-1, -1], [-1, 1]] },
    'CH₃COCH₃': { a: 'C C C O H H H H H H', e: '0-1 0-2 0=3 1-4 1-5 1-6 2-7 2-8 2-9' },
    'CO(NH₂)₂': { a: 'C O N N H H H H', e: '0=1 0-2 0-3 2-4 2-5 3-6 3-7',
      pos: [[0, 0], [0, -1], [-1, 0], [1, 0], [-2, 0], [-1, 1], [2, 0], [1, 1]] },
    'NH₂CH₂COOH': { a: 'C N C O O H H H H H', e: '0-1 0-2 1-5 1-6 0-7 0-8 2=3 2-4 4-9',
      pos: [[0, 0], [-1, 0], [1, 0], [1, -1], [2, 0], [-2, 0], [-1, -1], [0, -1], [0, 1], [3, 0]] },
    'HNO₃': { a: 'N O O O H', e: '0=1 0-2 0-3 3-4', c: '0:1 2:-1' },
    'H₂CO₃': { a: 'C O O O H H', e: '0=1 0-2 0-3 2-4 3-5' },
    'H₃PO₄': { a: 'P O O O O H H H', e: '0=1 0-2 0-3 0-4 2-5 3-6 4-7' },
    'H₂SO₄': { a: 'S O O O O H H', e: '0=1 0=2 0-3 0-4 3-5 4-6' },
    'HClO': { a: 'O H Cl', e: '0-1 0-2' },
    'H₃BO₃': { a: 'B O O O H H H', e: '0-1 0-2 0-3 1-4 2-5 3-6' },
    'CO': { a: 'C O', e: '0#1', c: '0:-1 1:1' },
    'CO₂': { a: 'C O O', e: '0=1 0=2' },
    'NO': { a: 'N O', e: '0=1' },
    'NO₂': { a: 'N O O', e: '0=1 0-2', c: '0:1 2:-1' },
    'N₂O': { a: 'N N O', e: '0#1 0-2', c: '0:1 2:-1' },
    'SO₂': { a: 'S O O', e: '0=1 0=2' },
    'SO₃': { a: 'S O O O', e: '0=1 0=2 0=3' },
    'ClO₂': { a: 'Cl O O', e: '0=1 0=2' },
    'CCl₄': { a: 'C Cl Cl Cl Cl', e: '0-1 0-2 0-3 0-4' },
    'CHCl₃': { a: 'C H Cl Cl Cl', e: '0-1 0-2 0-3 0-4' },
    'CS₂': { a: 'C S S', e: '0=1 0=2' },
    'SF₆': { a: 'S F F F F F F', e: '0-1 0-2 0-3 0-4 0-5 0-6',
      pos: [[0, 0], ...[0, 1, 2, 3, 4, 5].map(k => [1.5 * Math.cos(k * Math.PI / 3), 1.5 * Math.sin(k * Math.PI / 3)])] },
    'XeF₂': { a: 'Xe F F', e: '0-1 0-2' },
    'XeF₄': { a: 'Xe F F F F', e: '0-1 0-2 0-3 0-4' },
    'KrF₂': { a: 'Kr F F', e: '0-1 0-2' },
    'AlCl₃': { a: 'Al Cl Cl Cl', e: '0-1 0-2 0-3' },
    'TiCl₄': { a: 'Ti Cl Cl Cl Cl', e: '0-1 0-2 0-3 0-4' }
  };

  // Iones de varios átomos (q: carga total)
  const IONES = {
    OH: { a: 'O H', e: '0-1', c: '0:-1', q: -1 },
    CO3: { a: 'C O O O', e: '0=1 0-2 0-3', c: '2:-1 3:-1', q: -2 },
    HCO3: { a: 'C O O O H', e: '0=1 0-2 0-3 3-4', c: '2:-1', q: -1 },
    SO4: { a: 'S O O O O', e: '0=1 0=2 0-3 0-4', c: '3:-1 4:-1', q: -2 },
    NO3: { a: 'N O O O', e: '0=1 0-2 0-3', c: '0:1 2:-1 3:-1', q: -1 },
    PO4: { a: 'P O O O O', e: '0=1 0-2 0-3 0-4', c: '2:-1 3:-1 4:-1', q: -3 },
    ClO: { a: 'Cl O', e: '0-1', c: '1:-1', q: -1 },
    NH4: { a: 'N H H H H', e: '0-1 0-2 0-3 0-4', c: '0:1', q: 1 },
    S2O3: { a: 'S S O O O', e: '0=1 0=2 0-3 0-4', c: '3:-1 4:-1', q: -2 },
    C2: { a: 'C C', e: '0#1', c: '0:-1 1:-1', q: -2 },
    S2: { a: 'S S', e: '0-1', c: '0:-1 1:-1', q: -2 }
  };

  // Sales: lista de iones. "2Na+" = dos iones Na⁺; "SO4" = un ion sulfato.
  const SALES = {
    'NaOH': ['Na+', 'OH'], 'KOH': ['K+', 'OH'], 'LiOH': ['Li+', 'OH'],
    'Ca(OH)₂': ['Ca2+', '2OH'], 'Mg(OH)₂': ['Mg2+', '2OH'], 'Al(OH)₃': ['Al3+', '3OH'], 'Cu(OH)₂': ['Cu2+', '2OH'],
    'CaCO₃': ['Ca2+', 'CO3'], 'Na₂CO₃': ['2Na+', 'CO3'], 'NaHCO₃': ['Na+', 'HCO3'], 'K₂CO₃': ['2K+', 'CO3'],
    'Li₂CO₃': ['2Li+', 'CO3'], 'MgCO₃': ['Mg2+', 'CO3'], 'FeCO₃': ['Fe2+', 'CO3'],
    'CaMg(CO₃)₂': ['Ca2+', 'Mg2+', '2CO3'], 'Cu₂CO₃(OH)₂': ['2Cu2+', 'CO3', '2OH'],
    'CaSO₄': ['Ca2+', 'SO4'], 'CuSO₄': ['Cu2+', 'SO4'], 'Na₂SO₄': ['2Na+', 'SO4'], 'K₂SO₄': ['2K+', 'SO4'],
    'MgSO₄': ['Mg2+', 'SO4'], 'BaSO₄': ['Ba2+', 'SO4'], 'FeSO₄': ['Fe2+', 'SO4'], 'ZnSO₄': ['Zn2+', 'SO4'],
    'Al₂(SO₄)₃': ['2Al3+', '3SO4'], '(NH₄)₂SO₄': ['2NH4', 'SO4'], 'KAl(SO₄)₂': ['K+', 'Al3+', '2SO4'],
    'KNO₃': ['K+', 'NO3'], 'NaNO₃': ['Na+', 'NO3'], 'AgNO₃': ['Ag+', 'NO3'], 'Ca(NO₃)₂': ['Ca2+', '2NO3'],
    'Na₃PO₄': ['3Na+', 'PO4'], 'Ca₃(PO₄)₂': ['3Ca2+', '2PO4'], 'LiFePO₄': ['Li+', 'Fe2+', 'PO4'],
    'NaClO': ['Na+', 'ClO'], 'Ca(ClO)₂': ['Ca2+', '2ClO'], 'NH₄Cl': ['NH4', 'Cl-'], 'Na₂S₂O₃': ['2Na+', 'S2O3'],
    'CaC₂': ['Ca2+', 'C2'], 'FeS₂': ['Fe2+', 'S2'], 'Fe₃O₄': ['Fe2+', '2Fe3+', '4O2-']
  };

  const RED = 'Es un sólido de red: sus átomos se unen en una red enorme y no en moléculas sueltas, así que no tiene una sola estructura de Lewis.';
  const NOTAS = {
    'SiO₂': RED, 'B₂O₃': RED, 'GeO₂': RED, 'SiC': RED, 'BN': RED, 'Si₃N₄': RED, 'GaN': RED, 'TiN': RED,
    'WC': RED, 'Fe₃C': RED, 'Mg₂SiO₄': RED, 'ZrSiO₄': RED, 'Be₃Al₂Si₆O₁₈': RED, 'LiCoO₂': RED,
    'BaTiO₃': RED, 'CaTiO₃': RED, 'YBa₂Cu₃O₇': RED, 'Bi₂Te₃': RED, 'LaB₆': RED, 'Na₂SiO₃': RED, 'Na₂B₄O₇': RED,
    'GaAs': RED, 'Sb₂S₃': RED,
    'Nd₂Fe₁₄B': 'Es una aleación: sus átomos se unen con enlace metálico, que no se representa con estructuras de Lewis.',
    'C₆H₁₂O₆': 'Es una molécula grande (24 átomos): su estructura de Lewis es demasiado extensa para mostrarla aquí.',
    'C₁₂H₂₂O₁₁': 'Es una molécula grande (45 átomos): su estructura de Lewis es demasiado extensa para mostrarla aquí.',
    'As₂O₃': 'En realidad forma moléculas As₄O₆, con una estructura de Lewis grande que no se muestra aquí.',
    'KMnO₄': 'El ion permanganato tiene un metal de transición con enlaces que no se describen bien con puntos de Lewis.',
    'Pt(NH₃)₂Cl₂': 'Es un compuesto de coordinación: el platino se une a sus vecinos de una forma que no se describe bien con puntos de Lewis.',
    'V₂O₅': 'Sus enlaces son muy covalentes y forman una red; no tiene una sola estructura de Lewis.'
  };

  // Carga de los aniones de un solo átomo en compuestos iónicos binarios
  const CARGA_ANION = { H: -1, N: -3, P: -3, O: -2, S: -2, Se: -2, Te: -2, F: -1, Cl: -1, Br: -1, I: -1 };

  // --- Construcción ---
  const DER = [1, 0], IZQ = [-1, 0], ARRIBA = [0, -1], ABAJO = [0, 1];
  const CARD = [DER, IZQ, ARRIBA, ABAJO];    // orden para poner átomos enlazados
  const PARES = [ARRIBA, ABAJO, IZQ, DER];   // orden para poner pares libres
  const DIAG = [[1, -1], [-1, -1], [1, 1], [-1, 1]];
  const clave = (x, y) => Math.round(x * 10) + ',' + Math.round(y * 10);

  function molecula(def) {
    const atomos = def.a.split(' ').map(s => ({ s }));
    const enlaces = def.e.split(' ').map(t => {
      const m = /^(\d+)([-=#])(\d+)$/.exec(t);
      return { a: +m[1], b: +m[3], orden: ORDEN[m[2]] };
    });
    const cargas = {};
    (def.c || '').split(' ').filter(Boolean).forEach(t => { const [i, q] = t.split(':'); cargas[+i] = +q; });
    atomos.forEach((a, i) => {
      const enlazados = enlaces.reduce((t, e) => t + (e.a === i || e.b === i ? e.orden : 0), 0);
      a.carga = cargas[i] || 0;
      a.libres = valencia(a.s) - enlazados - a.carga;
      a.pares = Math.floor(a.libres / 2);
      a.solo = a.libres % 2;
    });
    posicionar(atomos, enlaces, def.pos);
    return { tipo: 'molecula', atomos, enlaces };
  }

  // Acomoda los átomos en una cuadrícula: cada vecino sigue en línea recta si puede, si no a los lados.
  function posicionar(atomos, enlaces, fijas) {
    const vecinos = atomos.map(() => []);
    enlaces.forEach(e => { vecinos[e.a].push(e.b); vecinos[e.b].push(e.a); });
    const ocupado = new Set();
    if (fijas) {
      fijas.forEach(([x, y], i) => { atomos[i].x = x; atomos[i].y = y; ocupado.add(clave(x, y)); });
    } else {
      atomos[0].x = 0; atomos[0].y = 0;
      ocupado.add(clave(0, 0));
      const puesto = new Set([0]), cola = [0];
      while (cola.length) {
        const i = cola.shift(), a = atomos[i];
        // Primero los átomos pesados, así la cadena principal queda recta y los H a los lados
        const pendientes = vecinos[i].filter(v => !puesto.has(v)).sort((p, q) => (atomos[p].s === 'H') - (atomos[q].s === 'H'));
        const pref = a.dir ? [a.dir, [-a.dir[1], a.dir[0]], [a.dir[1], -a.dir[0]], ...DIAG] : [...CARD, ...DIAG];
        for (const v of pendientes) {
          let d = pref.find(q => !ocupado.has(clave(a.x + q[0], a.y + q[1])));
          for (let paso = 2; !d; paso++) {
            d = [...CARD, ...DIAG].map(q => [q[0] * paso, q[1] * paso]).find(q => !ocupado.has(clave(a.x + q[0], a.y + q[1])));
          }
          const b = atomos[v];
          b.x = a.x + d[0];
          b.y = a.y + d[1];
          b.dir = [Math.sign(d[0]), Math.sign(d[1])];
          ocupado.add(clave(b.x, b.y));
          puesto.add(v);
          cola.push(v);
        }
      }
    }
    // Lugares para pares libres: ni encima de un enlace ni hacia otro átomo
    atomos.forEach((a, i) => {
      const hacia = vecinos[i].map(v => unitario([atomos[v].x - a.x, atomos[v].y - a.y]));
      const libres = [...PARES, ...DIAG]
        .map((d, k) => ({ d, k, u: unitario(d) }))
        .filter(o => hacia.every(h => punto2(h, o.u) < 0.9) && !ocupado.has(clave(a.x + o.d[0], a.y + o.d[1])));
      a.lugares = elegirLugares(libres, hacia, a.pares + a.solo);
    });
  }

  const unitario = d => { const n = Math.hypot(d[0], d[1]); return [d[0] / n, d[1] / n]; };
  const punto2 = (p, q) => p[0] * q[0] + p[1] * q[1];

  // Entre los lugares libres elige los n que quedan más separados de los enlaces y entre sí;
  // si empatan: menos esquinas, más simetría respecto a los enlaces y luego el orden de preferencia.
  function elegirLugares(libres, hacia, n) {
    if (n === 0) return [];
    if (libres.length <= n) return libres.map(o => o.d);
    const sumaB = hacia.reduce((t, h) => [t[0] + h[0], t[1] + h[1]], [0, 0]);
    let mejor = null, nota = null;
    const probar = combo => {
      const vs = [...hacia, ...combo.map(o => o.u)];
      let min = Math.PI, suma = 0;
      for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) {
        const ang = Math.acos(Math.max(-1, Math.min(1, punto2(vs[i], vs[j]))));
        min = Math.min(min, ang);
        suma += ang;
      }
      const sc = combo.reduce((t, o) => [t[0] + o.u[0], t[1] + o.u[1]], [0, 0]);
      const diagonales = combo.filter(o => o.d[0] && o.d[1]).length;
      const r = [-min, diagonales, Math.abs(sc[0] * sumaB[1] - sc[1] * sumaB[0]), -suma, combo.reduce((t, o) => t + o.k, 0)];
      const k = nota ? r.findIndex((v, j) => Math.abs(v - nota[j]) > 1e-6) : -1;
      if (!nota || (k >= 0 && r[k] < nota[k])) { mejor = combo; nota = r; }
    };
    const armar = (desde, combo) => {
      if (combo.length === n) { probar(combo); return; }
      for (let k = desde; k < libres.length; k++) armar(k + 1, [...combo, libres[k]]);
    };
    armar(0, []);
    return mejor.map(o => o.d);
  }

  function ionico(lista) {
    const piezas = lista.map(t => {
      const m = /^(\d*)([A-Z][a-z]?)(\d*)([+-])$/.exec(t);
      if (m) {
        const n = m[1] ? +m[1] : 1, s = m[2];
        const carga = (m[3] ? +m[3] : 1) * (m[4] === '+' ? 1 : -1);
        if (carga > 0) return { tipo: 'cation', s, carga, n };
        const electrones = s === 'H' ? 2 : 8;
        const atomo = { s, carga: 0, x: 0, y: 0, pares: electrones / 2, solo: 0, lugares: s === 'H' ? [DER] : [...PARES] };
        return { tipo: 'anion', mol: { atomos: [atomo], enlaces: [] }, carga, n };
      }
      const p = /^(\d*)(.+)$/.exec(t);
      const def = IONES[p[2]];
      return { tipo: 'poli', mol: molecula(def), carga: def.q, n: p[1] ? +p[1] : 1, clave: p[2] };
    });
    return { tipo: 'ionico', piezas };
  }

  // Compuestos de un metal y un no metal: los iones salen de las cargas típicas
  function binario(c) {
    const els = Object.keys(c.receta);
    if (els.length !== 2) return null;
    const metal = els.find(s => CATEGORIAS_METAL.includes(POR[s].categoria));
    const otro = els.find(s => s !== metal);
    if (!metal || !(otro in CARGA_ANION)) return null;
    const qa = CARGA_ANION[otro];
    const carga = -qa * c.receta[otro] / c.receta[metal];
    if (!Number.isInteger(carga) || carga < 1 || carga > 4) return null;
    const n = k => (k > 1 ? k : '');
    return ionico([n(c.receta[metal]) + metal + n(carga) + '+', n(c.receta[otro]) + otro + n(-qa) + '-']);
  }

  const cache = new Map();
  function de(c) {
    if (cache.has(c.formula)) return cache.get(c.formula);
    let r;
    if (NOTAS[c.formula]) r = { tipo: 'nota', texto: NOTAS[c.formula] };
    else if (MOLECULAS[c.formula]) r = molecula(MOLECULAS[c.formula]);
    else if (SALES[c.formula]) r = ionico(SALES[c.formula]);
    else r = binario(c) || { tipo: 'nota', texto: 'Todavía no hay una estructura de Lewis para este compuesto.' };
    cache.set(c.formula, r);
    return r;
  }

  function elemento(el) {
    const v = valencia(el.s);
    return { tipo: 'elemento', s: el.s, electrones: v === null || esTransicion(el.s) ? null : v };
  }

  // --- Dibujo ---
  const FUENTE = "'Barlow Condensed', 'Arial Narrow', system-ui, sans-serif";
  const textoCarga = q => (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−');

  function cajaMol(mol) {
    const xs = mol.atomos.map(a => a.x), ys = mol.atomos.map(a => a.y);
    return { x0: Math.min(...xs) - 0.75, x1: Math.max(...xs) + 0.75, y0: Math.min(...ys) - 0.75, y1: Math.max(...ys) + 0.75 };
  }

  function punto(c, x, y, r) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }

  // Mitad del ancho de un símbolo dibujado con u px por unidad
  function medio(c, s, u) {
    c.font = '700 ' + Math.round(u * 0.62) + 'px ' + FUENTE;
    return c.measureText(s).width / 2;
  }

  // Pares libres (o un electrón solo) en la dirección d alrededor de un símbolo de media anchura hw
  function electrones(c, x, y, d, cuantos, u, hw) {
    const n = Math.hypot(d[0], d[1]), dx = d[0] / n, dy = d[1] / n;
    // En diagonal los puntos van a la esquina del símbolo; si no, a 0.42u (o más allá del ancho del símbolo)
    const dist = Math.abs(dx) * Math.max(u * 0.42, hw + u * 0.17) + Math.abs(dy) * u * 0.42;
    const cx = dx && dy ? x + Math.sign(dx) * (hw + u * 0.1) : x + dx * dist;
    const cy = dx && dy ? y + Math.sign(dy) * u * 0.4 : y + dy * dist;
    const r = Math.max(1.4, u * 0.055);
    if (cuantos === 1) { punto(c, cx, cy, r); return; }
    // El par va perpendicular a su dirección; en las esquinas, acostado como los de arriba y abajo
    const sep = u * 0.1, px = dx && dy ? 1 : -dy, py = dx && dy ? 0 : dx;
    punto(c, cx - px * sep, cy - py * sep, r);
    punto(c, cx + px * sep, cy + py * sep, r);
  }

  function simbolo(c, s, x, y, u, color) {
    c.fillStyle = color;
    c.font = '700 ' + Math.round(u * 0.62) + 'px ' + FUENTE;
    c.fillText(s, x, y + u * 0.03);
  }

  function carga(c, q, x, y, u, op) {
    c.fillStyle = op.acento;
    c.font = '700 ' + Math.round(u * 0.34) + 'px ' + FUENTE;
    c.fillText(textoCarga(q), x, y);
  }

  // Dibuja una molécula con el origen de la cuadrícula en (ox, oy) y u px por unidad
  function pintarMol(c, mol, ox, oy, u, op, base, sinCargas) {
    const P = a => [ox + a.x * u, oy + a.y * u];
    const puntos = [];
    c.strokeStyle = op.color;
    c.lineWidth = Math.max(1.5, u * 0.07);
    c.lineCap = 'round';
    mol.enlaces.forEach(e => {
      if (base + e.a === op.oculto || base + e.b === op.oculto) return;
      const A = mol.atomos[e.a], B = mol.atomos[e.b];
      const [x1, y1] = P(A), [x2, y2] = P(B);
      const dx = x2 - x1, dy = y2 - y1, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n;
      const ra = Math.abs(ux) * (medio(c, A.s, u) + u * 0.06) + Math.abs(uy) * u * 0.33;
      const rb = Math.abs(ux) * (medio(c, B.s, u) + u * 0.06) + Math.abs(uy) * u * 0.33;
      const offs = e.orden === 1 ? [0] : e.orden === 2 ? [-0.08, 0.08] : [-0.14, 0, 0.14];
      offs.forEach(o => {
        const px = -uy * o * u, py = ux * o * u;
        c.beginPath();
        c.moveTo(x1 + ux * ra + px, y1 + uy * ra + py);
        c.lineTo(x2 - ux * rb + px, y2 - uy * rb + py);
        c.stroke();
      });
    });
    mol.atomos.forEach((a, i) => {
      const [x, y] = P(a);
      puntos.push({ x, y, r: u * 0.38, s: a.s });
      if (base + i === op.oculto) return;
      const hw = medio(c, a.s, u);
      simbolo(c, a.s, x, y, u, op.color);
      c.fillStyle = op.color;
      for (let k = 0; k < a.pares && k < a.lugares.length; k++) electrones(c, x, y, a.lugares[k], 2, u, hw);
      if (a.solo && a.lugares[a.pares]) electrones(c, x, y, a.lugares[a.pares], 1, u, hw);
      if (a.carga && !sinCargas) {
        c.textAlign = 'left';
        carga(c, a.carga, x + hw + u * 0.02, y - u * 0.36, u, op);
        c.textAlign = 'center';
      }
    });
    return puntos;
  }

  // Corchetes alrededor de un ion, con su carga arriba a la derecha
  function corchetes(c, x0, y0, x1, y1, q, u, op) {
    const t = u * 0.16;
    c.strokeStyle = op.color;
    c.lineWidth = Math.max(1.3, u * 0.05);
    c.beginPath();
    c.moveTo(x0 + t, y0); c.lineTo(x0, y0); c.lineTo(x0, y1); c.lineTo(x0 + t, y1);
    c.moveTo(x1 - t, y0); c.lineTo(x1, y0); c.lineTo(x1, y1); c.lineTo(x1 - t, y1);
    c.stroke();
    c.textAlign = 'left';
    carga(c, q, x1 + u * 0.08, y0 + u * 0.12, u, op);
    c.textAlign = 'center';
  }

  // Ancho y alto (en unidades) de cada pieza de un compuesto iónico
  function medir(p) {
    if (p.tipo === 'cation') return { w: 1.1 + (p.s.length > 1 ? 0.3 : 0) + 0.5, h: 1.3 };
    const b = cajaMol(p.mol);
    return { w: b.x1 - b.x0 + 0.5 + 0.6, h: b.y1 - b.y0 + 0.2, b };
  }

  // Hasta 2 iones de un átomo se dibujan repetidos; más, o iones de varios átomos, con un número delante
  const HUECO = 0.35;
  function filaIonica(est) {
    const lista = [];
    est.piezas.forEach(p => {
      if (p.n > 2 || (p.n > 1 && p.tipo === 'poli')) lista.push({ coef: p.n }, p);
      else for (let k = 0; k < p.n; k++) lista.push(p);
    });
    const medidas = lista.map(p => (p.coef ? { w: 0.9, h: 1 } : medir(p)));
    const W = medidas.reduce((t, m) => t + m.w, 0) + HUECO * (lista.length - 1);
    const H = Math.max(...medidas.map(m => m.h));
    return { lista, medidas, W, H };
  }

  // Tamaño del dibujo en unidades (para escalarlo: u px por unidad)
  function tamano(est) {
    if (!est || est.tipo === 'nota') return null;
    if (est.tipo === 'molecula') { const b = cajaMol(est); return { w: b.x1 - b.x0, h: b.y1 - b.y0 }; }
    if (est.tipo === 'ionico') { const f = filaIonica(est); return { w: f.W, h: f.H }; }
    return { w: 1.6, h: 1.6 };
  }

  function pintarIonico(c, est, caja, op) {
    const { lista, medidas, W, H } = filaIonica(est);
    const hueco = HUECO;
    const u = Math.min(caja.w / W, caja.h / H, op.uMax);
    let x = caja.x + caja.w / 2 - W * u / 2;
    const cy = caja.y + caja.h / 2;
    const puntos = [];
    lista.forEach((p, k) => {
      const m = medidas[k];
      if (p.coef) {
        c.fillStyle = op.color;
        c.font = '600 ' + Math.round(u * 0.5) + 'px ' + FUENTE;
        c.fillText(p.coef + ' ×', x + m.w * u / 2, cy);
      } else if (p.tipo === 'cation') {
        const sx = x + (m.w - 0.5) * u / 2;
        puntos.push({ x: sx, y: cy, r: u * 0.4, s: p.s });
        if (puntos.length - 1 !== op.oculto) {
          const hw = medio(c, p.s, u);
          simbolo(c, p.s, sx, cy, u, op.color);
          c.textAlign = 'left';
          carga(c, p.carga, sx + hw + u * 0.02, cy - u * 0.36, u, op);
          c.textAlign = 'center';
        }
      } else {
        const b = m.b;
        const bx0 = x + 0.25 * u, bx1 = x + (m.w - 0.6) * u;
        const ox = bx0 - b.x0 * u + 0.1 * u;
        const oy = cy - (b.y0 + (b.y1 - b.y0) / 2) * u;
        puntos.push(...pintarMol(c, p.mol, ox, oy, u, op, puntos.length, true));
        corchetes(c, bx0, oy + b.y0 * u + 0.1 * u, bx1, oy + b.y1 * u - 0.1 * u, p.carga, u, op);
      }
      x += (m.w + hueco) * u;
    });
    return puntos;
  }

  function pintarElemento(c, est, caja, op) {
    const u = Math.min(caja.w / 1.6, caja.h / 1.6, op.uMax);
    const x = caja.x + caja.w / 2, y = caja.y + caja.h / 2;
    if (op.oculto !== 0) {
      simbolo(c, est.s, x, y, u, op.color);
      if (est.electrones) {
        // Un electrón por lado (arriba, derecha, abajo, izquierda) y luego se completan en pares
        const lados = [ARRIBA, DER, ABAJO, IZQ], cuenta = [0, 0, 0, 0];
        if (est.s === 'He') cuenta[1] = 2;
        else for (let k = 0; k < est.electrones; k++) cuenta[k % 4]++;
        const hw = medio(c, est.s, u);
        c.fillStyle = op.color;
        lados.forEach((d, k) => { if (cuenta[k]) electrones(c, x, y, d, cuenta[k], u, hw); });
      }
    }
    return [{ x, y, r: u * 0.4, s: est.s }];
  }

  // caja: { x, y, w, h } en px. Devuelve la posición de cada átomo dibujado (para poder tocarlos).
  function dibujar(c, est, caja, opciones = {}) {
    const op = { color: '#ffffff', acento: '#ffd166', uMax: 60, oculto: -1, ...opciones };
    if (!est || est.tipo === 'nota') return [];
    c.save();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    let puntos;
    if (est.tipo === 'molecula') {
      const b = cajaMol(est), w = b.x1 - b.x0, h = b.y1 - b.y0;
      const u = Math.min(caja.w / w, caja.h / h, op.uMax);
      const ox = caja.x + caja.w / 2 - (b.x0 + w / 2) * u;
      const oy = caja.y + caja.h / 2 - (b.y0 + h / 2) * u;
      puntos = pintarMol(c, est, ox, oy, u, op, 0, false);
    } else if (est.tipo === 'ionico') {
      puntos = pintarIonico(c, est, caja, op);
    } else {
      puntos = pintarElemento(c, est, caja, op);
    }
    c.restore();
    return puntos;
  }

  window.Lewis = { de, elemento, dibujar, tamano, valencia, MOLECULAS, IONES, SALES, NOTAS };
})();
