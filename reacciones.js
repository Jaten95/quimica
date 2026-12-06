// Compuestos conocidos (tabla fija, no es una simulación química).
// La receta sale de la fórmula:
// - Moléculas de hasta MAX_CARTAS_EXACTAS átomos: cantidad exacta de cartas (H₂O = 2 H + 1 O).
// - Moléculas más grandes (glucosa, ácido sulfúrico, urea): basta con tener sus elementos, en cualquier cantidad.
// ecuacion: solo cuando el compuesto se forma directamente a partir de los elementos.
const MAX_CARTAS_EXACTAS = 6;

const COMPUESTOS = [
  // --- Moléculas de un solo elemento ---
  { formula: "H₂", nombre: "Hidrógeno gaseoso", ecuacion: "H + H → H₂",
    info: "Así existe el hidrógeno como gas: dos átomos unidos. Es el gas más ligero." },
  { formula: "O₂", nombre: "Oxígeno gaseoso", ecuacion: "O + O → O₂",
    info: "La forma del oxígeno que respiramos; es cerca del 21 % del aire." },
  { formula: "O₃", nombre: "Ozono", ecuacion: "O₂ + O → O₃",
    info: "En la parte alta de la atmósfera nos protege de la radiación ultravioleta." },
  { formula: "N₂", nombre: "Nitrógeno gaseoso", ecuacion: "N + N → N₂",
    info: "Forma cerca del 78 % del aire." },
  { formula: "Cl₂", nombre: "Cloro gaseoso", ecuacion: "Cl + Cl → Cl₂",
    info: "Gas amarillo verdoso y tóxico." },

  // --- Dos elementos ---
  { formula: "H₂O", nombre: "Agua", ecuacion: "2H₂ + O₂ → 2H₂O",
    info: "Esencial para la vida; cubre cerca del 71 % de la superficie de la Tierra." },
  { formula: "H₂O₂", nombre: "Peróxido de hidrógeno", comun: "agua oxigenada", ecuacion: "H₂ + O₂ → H₂O₂",
    info: "Se usa como desinfectante." },
  { formula: "NaCl", nombre: "Cloruro de sodio", comun: "sal de mesa", ecuacion: "2Na + Cl₂ → 2NaCl",
    info: "Forma cristales cúbicos. Es la sal que usamos para cocinar." },
  { formula: "Fe₂O₃", nombre: "Óxido de hierro(III)", comun: "herrumbre", ecuacion: "4Fe + 3O₂ → 2Fe₂O₃",
    info: "Principal componente del óxido rojizo que aparece en el hierro expuesto al aire y la humedad.",
    tambien: ["Fe₃O₄ · magnetita"] },
  { formula: "FeO", nombre: "Óxido de hierro(II)", ecuacion: "2Fe + O₂ → 2FeO",
    info: "Óxido de hierro de color negro." },
  { formula: "CO₂", nombre: "Dióxido de carbono", ecuacion: "C + O₂ → CO₂",
    info: "El gas que exhalamos y que las plantas usan en la fotosíntesis." },
  { formula: "CO", nombre: "Monóxido de carbono", ecuacion: "2C + O₂ → 2CO",
    info: "Gas tóxico, sin color ni olor; se forma cuando algo se quema con poco oxígeno." },
  { formula: "NH₃", nombre: "Amoníaco", ecuacion: "N₂ + 3H₂ → 2NH₃",
    info: "Gas de olor fuerte; es la base de muchos fertilizantes." },
  { formula: "CH₄", nombre: "Metano", ecuacion: "C + 2H₂ → CH₄",
    info: "Principal componente del gas natural.",
    tambien: ["C₃H₈ · propano", "C₈H₁₈ · octano (gasolina)"] },
  { formula: "HCl", nombre: "Cloruro de hidrógeno", ecuacion: "H₂ + Cl₂ → 2HCl",
    info: "Disuelto en agua forma el ácido clorhídrico; el estómago lo produce para digerir." },
  { formula: "CaO", nombre: "Óxido de calcio", comun: "cal viva", ecuacion: "2Ca + O₂ → 2CaO",
    info: "Se usa en construcción y para fabricar cemento." },
  { formula: "MgO", nombre: "Óxido de magnesio", ecuacion: "2Mg + O₂ → 2MgO",
    info: "Sólido blanco; se usa como antiácido y en materiales resistentes al calor." },
  { formula: "Na₂O", nombre: "Óxido de sodio", ecuacion: "4Na + O₂ → 2Na₂O",
    info: "Sólido blanco que con agua forma hidróxido de sodio." },
  { formula: "Al₂O₃", nombre: "Óxido de aluminio", comun: "alúmina", ecuacion: "4Al + 3O₂ → 2Al₂O₃",
    info: "Muy duro; el rubí y el zafiro son alúmina con pequeñas impurezas." },
  { formula: "SiO₂", nombre: "Dióxido de silicio", comun: "sílice", ecuacion: "Si + O₂ → SiO₂",
    info: "Principal componente de la arena y el cuarzo; con él se fabrica el vidrio." },
  { formula: "CuO", nombre: "Óxido de cobre(II)", ecuacion: "2Cu + O₂ → 2CuO",
    info: "Sólido negro; se usa para dar color a cerámicas y vidrios." },
  { formula: "Cu₂O", nombre: "Óxido de cobre(I)", ecuacion: "4Cu + O₂ → 2Cu₂O",
    info: "Óxido de cobre de color rojo." },
  { formula: "SO₂", nombre: "Dióxido de azufre", ecuacion: "S + O₂ → SO₂",
    info: "Gas que liberan los volcanes; también se usa como conservante en vinos." },
  { formula: "FeS", nombre: "Sulfuro de hierro(II)", ecuacion: "Fe + S → FeS",
    info: "Sólido de color gris oscuro." },
  { formula: "FeS₂", nombre: "Disulfuro de hierro", comun: "pirita", ecuacion: "Fe + 2S → FeS₂",
    info: "Mineral dorado conocido como «oro de los tontos»." },
  { formula: "KCl", nombre: "Cloruro de potasio", ecuacion: "2K + Cl₂ → 2KCl",
    info: "Se usa como sustituto de la sal y en fertilizantes." },
  { formula: "CaCl₂", nombre: "Cloruro de calcio", ecuacion: "Ca + Cl₂ → CaCl₂",
    info: "Absorbe la humedad; se usa para derretir el hielo en las carreteras." },
  { formula: "MgCl₂", nombre: "Cloruro de magnesio", ecuacion: "Mg + Cl₂ → MgCl₂",
    info: "Presente en el agua de mar; se usa para cuajar el tofu." },
  { formula: "NaF", nombre: "Fluoruro de sodio", ecuacion: "2Na + F₂ → 2NaF",
    info: "Aporta el flúor de algunas pastas dentales." },
  { formula: "H₂S", nombre: "Sulfuro de hidrógeno", ecuacion: "H₂ + S → H₂S",
    info: "Gas tóxico con olor a huevo podrido." },
  { formula: "ZnO", nombre: "Óxido de zinc", ecuacion: "2Zn + O₂ → 2ZnO",
    info: "Polvo blanco usado en protectores solares y cremas." },
  { formula: "AgCl", nombre: "Cloruro de plata", ecuacion: "2Ag + Cl₂ → 2AgCl",
    info: "Se oscurece con la luz; se usó en la fotografía clásica." },
  { formula: "KI", nombre: "Yoduro de potasio", ecuacion: "2K + I₂ → 2KI",
    info: "Se añade a la sal yodada." },
  { formula: "NaBr", nombre: "Bromuro de sodio", ecuacion: "2Na + Br₂ → 2NaBr",
    info: "Sólido blanco parecido a la sal de mesa." },
  { formula: "Li₂O", nombre: "Óxido de litio", ecuacion: "4Li + O₂ → 2Li₂O",
    info: "Se usa en cerámicas y vidrios." },
  { formula: "ClO₂", nombre: "Dióxido de cloro", ecuacion: "Cl₂ + 2O₂ → 2ClO₂",
    info: "Gas amarillo; se usa para potabilizar el agua y blanquear papel." },
  { formula: "NO₂", nombre: "Dióxido de nitrógeno", ecuacion: "N₂ + 2O₂ → 2NO₂",
    info: "Gas marrón rojizo; contribuye al smog de las ciudades." },
  { formula: "NO", nombre: "Monóxido de nitrógeno", ecuacion: "N₂ + O₂ → 2NO",
    info: "Gas que se forma en los motores de los carros y con los rayos." },
  { formula: "TiO₂", nombre: "Dióxido de titanio", ecuacion: "Ti + O₂ → TiO₂",
    info: "Pigmento blanco de pinturas y protectores solares." },

  // --- Tres o más elementos ---
  { formula: "NaOH", nombre: "Hidróxido de sodio", comun: "soda cáustica",
    info: "Se usa para fabricar jabón. Es muy corrosivo." },
  { formula: "CaCO₃", nombre: "Carbonato de calcio",
    info: "Forma la tiza, el mármol y las conchas marinas." },
  { formula: "C₆H₁₂O₆", nombre: "Glucosa",
    info: "Azúcar que las células usan como fuente de energía.",
    tambien: ["C₂H₅OH · etanol", "CH₃COOH · ácido acético (vinagre)"] },
  { formula: "H₂SO₄", nombre: "Ácido sulfúrico",
    info: "Muy usado en la industria y en las baterías de los carros. Es muy corrosivo." },
  { formula: "CO(NH₂)₂", nombre: "Urea",
    info: "Se encuentra en la orina; se usa como fertilizante." },
  { formula: "NaHCO₃", nombre: "Bicarbonato de sodio",
    info: "Se usa en repostería y como antiácido." },
  { formula: "Na₂CO₃", nombre: "Carbonato de sodio",
    info: "Se usa para fabricar vidrio y detergentes." },
  { formula: "CaSO₄", nombre: "Sulfato de calcio",
    info: "Su forma hidratada es el yeso, usado en construcción." },
  { formula: "Ca(OH)₂", nombre: "Hidróxido de calcio", comun: "cal apagada",
    info: "Se usa en construcción y para nixtamalizar el maíz." },
  { formula: "CuSO₄", nombre: "Sulfato de cobre(II)",
    info: "Hidratado forma cristales azules; se usa como fungicida." },
  { formula: "NaClO", nombre: "Hipoclorito de sodio", comun: "blanqueador",
    info: "Es el blanqueador de uso doméstico. No se debe mezclar con amoníaco ni con ácidos." }
];

// --- Fórmula → { símbolo: cantidad }. Entiende subíndices y paréntesis: Ca(OH)₂, CO(NH₂)₂ ---
const SUBINDICES = '₀₁₂₃₄₅₆₇₈₉';

function atomosDe(formula) {
  let i = 0;
  const numero = () => {
    let n = '';
    while (i < formula.length && SUBINDICES.includes(formula[i])) n += SUBINDICES.indexOf(formula[i++]);
    return n ? parseInt(n, 10) : 1;
  };
  const grupo = () => {
    const cuenta = {};
    const sumar = (s, k) => { cuenta[s] = (cuenta[s] || 0) + k; };
    while (i < formula.length && formula[i] !== ')') {
      const ch = formula[i];
      if (ch === '(') {
        i++;
        const interno = grupo();
        i++; // cierra ')'
        const m = numero();
        for (const s in interno) sumar(s, interno[s] * m);
      } else if (ch >= 'A' && ch <= 'Z') {
        let s = ch;
        i++;
        if (i < formula.length && formula[i] >= 'a' && formula[i] <= 'z') s += formula[i++];
        sumar(s, numero());
      } else {
        i++;
      }
    }
    return cuenta;
  };
  return grupo();
}

// --- Búsqueda ---
const totalDe = conteo => Object.values(conteo).reduce((a, b) => a + b, 0);
const claveConteo = conteo => Object.keys(conteo).sort().map(s => s + conteo[s]).join('+');
const claveElementos = conteo => Object.keys(conteo).sort().join('+');

const INDICE_EXACTO = {};
const INDICE_ELEMENTOS = {};
COMPUESTOS.forEach(c => {
  c.receta = atomosDe(c.formula);
  c.exacta = totalDe(c.receta) <= MAX_CARTAS_EXACTAS;
  if (c.exacta) INDICE_EXACTO[claveConteo(c.receta)] = c;
  else INDICE_ELEMENTOS[claveElementos(c.receta)] = c;
});

// conteo: { H: 2, O: 1 } → compuesto o null
function buscarCompuesto(conteo) {
  if (totalDe(conteo) < 2) return null;
  return INDICE_EXACTO[claveConteo(conteo)] || INDICE_ELEMENTOS[claveElementos(conteo)] || null;
}

// Compuestos a los que les faltan 1 o 2 cartas para formarse con lo que hay
function pistas(conteo, max = 2) {
  if (totalDe(conteo) === 0) return [];
  const opciones = [];
  COMPUESTOS.forEach(c => {
    const faltan = {};
    if (c.exacta) {
      if (Object.keys(conteo).some(s => conteo[s] > (c.receta[s] || 0))) return;
      for (const s in c.receta) {
        const d = c.receta[s] - (conteo[s] || 0);
        if (d > 0) faltan[s] = d;
      }
    } else {
      if (Object.keys(conteo).some(s => !c.receta[s])) return;
      for (const s in c.receta) if (!conteo[s]) faltan[s] = 1;
    }
    const n = totalDe(faltan);
    if (n < 1 || n > 2) return;
    const mismos = Object.keys(faltan).every(s => conteo[s]) ? 1 : 0; // solo repetir cartas que ya tienes
    opciones.push({ c, faltan, n, mismos });
  });
  opciones.sort((a, b) => a.n - b.n || b.mismos - a.mismos || totalDe(a.c.receta) - totalDe(b.c.receta));
  return opciones.slice(0, max);
}

// Otros compuestos exactos con los mismos elementos (por ejemplo, H₂O → H₂O₂)
function otrasCantidades(c) {
  const clave = claveElementos(c.receta);
  return COMPUESTOS.filter(o => o !== c && o.exacta && claveElementos(o.receta) === clave);
}

// { H: 2, O: 1 } → "2 H + O"
function textoConteo(conteo) {
  return Object.entries(conteo).map(([s, k]) => (k > 1 ? k + ' ' : '') + s).join(' + ');
}
