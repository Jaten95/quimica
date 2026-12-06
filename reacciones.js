// Tabla de combinaciones conocidas.
// Clave: símbolos distintos ordenados y unidos con "+" (por ejemplo "Cl+Na").
// Es una tabla fija de compuestos comunes, no una simulación química.
// ecuacion: solo cuando el compuesto se forma directamente a partir de los elementos.
const REACCIONES = {
  // --- Dos elementos ---
  "H+O": {
    formula: "H₂O", nombre: "Agua",
    ecuacion: "2H₂ + O₂ → 2H₂O",
    info: "Esencial para la vida; cubre cerca del 71 % de la superficie de la Tierra.",
    tambien: ["H₂O₂ · peróxido de hidrógeno (agua oxigenada)"]
  },
  "Cl+Na": {
    formula: "NaCl", nombre: "Cloruro de sodio", comun: "sal de mesa",
    ecuacion: "2Na + Cl₂ → 2NaCl",
    info: "Forma cristales cúbicos. Es la sal que usamos para cocinar."
  },
  "Fe+O": {
    formula: "Fe₂O₃", nombre: "Óxido de hierro(III)", comun: "herrumbre",
    ecuacion: "4Fe + 3O₂ → 2Fe₂O₃",
    info: "Principal componente del óxido rojizo que aparece en el hierro expuesto al aire y la humedad.",
    tambien: ["FeO · óxido de hierro(II)", "Fe₃O₄ · magnetita"]
  },
  "C+O": {
    formula: "CO₂", nombre: "Dióxido de carbono",
    ecuacion: "C + O₂ → CO₂",
    info: "El gas que exhalamos y que las plantas usan en la fotosíntesis.",
    tambien: ["CO · monóxido de carbono (tóxico)"]
  },
  "H+N": {
    formula: "NH₃", nombre: "Amoníaco",
    ecuacion: "N₂ + 3H₂ → 2NH₃",
    info: "Gas de olor fuerte; es la base de muchos fertilizantes."
  },
  "C+H": {
    formula: "CH₄", nombre: "Metano",
    ecuacion: "C + 2H₂ → CH₄",
    info: "Principal componente del gas natural.",
    tambien: ["C₃H₈ · propano", "C₈H₁₈ · octano (gasolina)"]
  },
  "Cl+H": {
    formula: "HCl", nombre: "Cloruro de hidrógeno",
    ecuacion: "H₂ + Cl₂ → 2HCl",
    info: "Disuelto en agua forma el ácido clorhídrico; el estómago lo produce para digerir."
  },
  "Ca+O": {
    formula: "CaO", nombre: "Óxido de calcio", comun: "cal viva",
    ecuacion: "2Ca + O₂ → 2CaO",
    info: "Se usa en construcción y para fabricar cemento."
  },
  "Mg+O": {
    formula: "MgO", nombre: "Óxido de magnesio",
    ecuacion: "2Mg + O₂ → 2MgO",
    info: "Sólido blanco; se usa como antiácido y en materiales resistentes al calor."
  },
  "Na+O": {
    formula: "Na₂O", nombre: "Óxido de sodio",
    ecuacion: "4Na + O₂ → 2Na₂O",
    info: "Sólido blanco que con agua forma hidróxido de sodio."
  },
  "Al+O": {
    formula: "Al₂O₃", nombre: "Óxido de aluminio", comun: "alúmina",
    ecuacion: "4Al + 3O₂ → 2Al₂O₃",
    info: "Muy duro; el rubí y el zafiro son alúmina con pequeñas impurezas."
  },
  "O+Si": {
    formula: "SiO₂", nombre: "Dióxido de silicio", comun: "sílice",
    ecuacion: "Si + O₂ → SiO₂",
    info: "Principal componente de la arena y el cuarzo; con él se fabrica el vidrio."
  },
  "Cu+O": {
    formula: "CuO", nombre: "Óxido de cobre(II)",
    ecuacion: "2Cu + O₂ → 2CuO",
    info: "Sólido negro; se usa para dar color a cerámicas y vidrios.",
    tambien: ["Cu₂O · óxido de cobre(I)"]
  },
  "O+S": {
    formula: "SO₂", nombre: "Dióxido de azufre",
    ecuacion: "S + O₂ → SO₂",
    info: "Gas que liberan los volcanes; también se usa como conservante en vinos."
  },
  "Fe+S": {
    formula: "FeS", nombre: "Sulfuro de hierro(II)",
    ecuacion: "Fe + S → FeS",
    info: "Sólido de color gris oscuro.",
    tambien: ["FeS₂ · pirita (el «oro de los tontos»)"]
  },
  "Cl+K": {
    formula: "KCl", nombre: "Cloruro de potasio",
    ecuacion: "2K + Cl₂ → 2KCl",
    info: "Se usa como sustituto de la sal y en fertilizantes."
  },
  "Ca+Cl": {
    formula: "CaCl₂", nombre: "Cloruro de calcio",
    ecuacion: "Ca + Cl₂ → CaCl₂",
    info: "Absorbe la humedad; se usa para derretir el hielo en las carreteras."
  },
  "Cl+Mg": {
    formula: "MgCl₂", nombre: "Cloruro de magnesio",
    ecuacion: "Mg + Cl₂ → MgCl₂",
    info: "Presente en el agua de mar; se usa para cuajar el tofu."
  },
  "F+Na": {
    formula: "NaF", nombre: "Fluoruro de sodio",
    ecuacion: "2Na + F₂ → 2NaF",
    info: "Aporta el flúor de algunas pastas dentales."
  },
  "H+S": {
    formula: "H₂S", nombre: "Sulfuro de hidrógeno",
    ecuacion: "H₂ + S → H₂S",
    info: "Gas tóxico con olor a huevo podrido."
  },
  "O+Zn": {
    formula: "ZnO", nombre: "Óxido de zinc",
    ecuacion: "2Zn + O₂ → 2ZnO",
    info: "Polvo blanco usado en protectores solares y cremas."
  },
  "Ag+Cl": {
    formula: "AgCl", nombre: "Cloruro de plata",
    ecuacion: "2Ag + Cl₂ → 2AgCl",
    info: "Se oscurece con la luz; se usó en la fotografía clásica."
  },
  "I+K": {
    formula: "KI", nombre: "Yoduro de potasio",
    ecuacion: "2K + I₂ → 2KI",
    info: "Se añade a la sal yodada."
  },
  "Br+Na": {
    formula: "NaBr", nombre: "Bromuro de sodio",
    ecuacion: "2Na + Br₂ → 2NaBr",
    info: "Sólido blanco parecido a la sal de mesa."
  },
  "Li+O": {
    formula: "Li₂O", nombre: "Óxido de litio",
    ecuacion: "4Li + O₂ → 2Li₂O",
    info: "Se usa en cerámicas y vidrios."
  },
  "N+O": {
    formula: "NO₂", nombre: "Dióxido de nitrógeno",
    ecuacion: "N₂ + 2O₂ → 2NO₂",
    info: "Gas marrón rojizo; contribuye al smog de las ciudades.",
    tambien: ["NO · monóxido de nitrógeno"]
  },
  "O+Ti": {
    formula: "TiO₂", nombre: "Dióxido de titanio",
    ecuacion: "Ti + O₂ → TiO₂",
    info: "Pigmento blanco de pinturas y protectores solares."
  },

  // --- Tres o más elementos ---
  "H+Na+O": {
    formula: "NaOH", nombre: "Hidróxido de sodio", comun: "soda cáustica",
    info: "Se usa para fabricar jabón. Es muy corrosivo."
  },
  "C+Ca+O": {
    formula: "CaCO₃", nombre: "Carbonato de calcio",
    info: "Forma la tiza, el mármol y las conchas marinas."
  },
  "C+H+O": {
    formula: "C₆H₁₂O₆", nombre: "Glucosa",
    info: "Azúcar que las células usan como fuente de energía.",
    tambien: ["C₂H₅OH · etanol", "CH₃COOH · ácido acético (vinagre)"]
  },
  "H+O+S": {
    formula: "H₂SO₄", nombre: "Ácido sulfúrico",
    info: "Muy usado en la industria y en las baterías de los carros. Es muy corrosivo."
  },
  "C+H+N+O": {
    formula: "CO(NH₂)₂", nombre: "Urea",
    info: "Se encuentra en la orina; se usa como fertilizante."
  },
  "C+H+Na+O": {
    formula: "NaHCO₃", nombre: "Bicarbonato de sodio",
    info: "Se usa en repostería y como antiácido."
  },
  "C+Na+O": {
    formula: "Na₂CO₃", nombre: "Carbonato de sodio",
    info: "Se usa para fabricar vidrio y detergentes."
  },
  "Ca+O+S": {
    formula: "CaSO₄", nombre: "Sulfato de calcio",
    info: "Su forma hidratada es el yeso, usado en construcción."
  },
  "Ca+H+O": {
    formula: "Ca(OH)₂", nombre: "Hidróxido de calcio", comun: "cal apagada",
    info: "Se usa en construcción y para nixtamalizar el maíz."
  },
  "Cu+O+S": {
    formula: "CuSO₄", nombre: "Sulfato de cobre(II)",
    info: "Hidratado forma cristales azules; se usa como fungicida."
  },
  "Cl+Na+O": {
    formula: "NaClO", nombre: "Hipoclorito de sodio", comun: "blanqueador",
    info: "Es el blanqueador de uso doméstico. No se debe mezclar con amoníaco ni con ácidos."
  }
};
