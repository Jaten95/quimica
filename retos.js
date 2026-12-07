// Retos: la app pide un compuesto y hay que formarlo con las cartas.
// Dos tipos: por nombre ("Cloruro de sodio") o por descripción de la vida real ("Le da sabor a la comida…").
// Todos se pueden formar con el mazo esencial de tarjetas.html (y con sus copias para realidad aumentada:
// como mucho 6 cartas del mismo elemento).
// nivel: 1 fácil, 2 medio, 3 difícil.

// Por nombre. Fácil: el nombre dice los elementos y cuántos (o es muy conocido).
// Medio: hay que saber la valencia o la fórmula de un compuesto famoso. Difícil: ácidos, sales con oxígeno y orgánicos.
const RETOS_NOMBRE = {
  1: ['H₂O', 'H₂', 'O₂', 'N₂', 'Cl₂', 'CO', 'CO₂', 'NO', 'NO₂', 'SO₂', 'SO₃', 'SiO₂', 'CS₂', 'CCl₄',
    'NaCl', 'KCl', 'HCl', 'MgO', 'CaO', 'ZnO', 'FeO', 'CuO', 'ZnS', 'FeS', 'NaH'],
  2: ['O₃', 'NH₃', 'CH₄', 'H₂O₂', 'H₂S', 'CaCl₂', 'MgCl₂', 'CuCl₂', 'ZnCl₂', 'Na₂O', 'K₂O', 'Cu₂O', 'NaOH',
    'KOH', 'Al₂O₃', 'Fe₂O₃', 'AlCl₃', 'FeCl₃', 'CaH₂', 'Mg₃N₂', 'Cu₂S', 'FeS₂', 'SiC', 'N₂O', 'HClO', 'NaClO'],
  3: ['H₂SO₄', 'HNO₃', 'H₂CO₃', 'H₃PO₄', 'CaCO₃', 'Na₂CO₃', 'NaHCO₃', 'K₂CO₃', 'MgCO₃', 'CaSO₄', 'CuSO₄',
    'Na₂SO₄', 'MgSO₄', 'ZnSO₄', 'KNO₃', 'NaNO₃', 'Ca(NO₃)₂', 'Na₃PO₄', 'Ca(OH)₂', 'Mg(OH)₂', 'Al(OH)₃',
    'NH₄Cl', 'CH₃OH', 'C₂H₅OH', 'C₂H₆', 'CH₃COOH', 'C₆H₆', 'Ca(ClO)₂']
};

// Por descripción (también se muestran como dato curioso al formar el compuesto)
const RETOS = [
  // --- Fácil ---
  { formula: 'H₂O', nivel: 1, pista: 'Sin ella no hay vida: la tomas todos los días y cubre casi tres cuartas partes de la Tierra.' },
  { formula: 'CO₂', nivel: 1, pista: 'El gas que sacas al exhalar. Las plantas lo usan para fabricar su alimento.' },
  { formula: 'NaCl', nivel: 1, pista: 'Le da sabor a la comida y hace que el agua del mar sea salada.' },
  { formula: 'O₂', nivel: 1, pista: 'El gas del aire que necesitas respirar para vivir.' },
  { formula: 'H₂', nivel: 1, pista: 'El gas más liviano que existe. Algunos carros lo usan como combustible y solo botan agua.' },
  { formula: 'N₂', nivel: 1, pista: 'El gas que más hay en el aire: casi 4 de cada 5 partes.' },
  { formula: 'CO', nivel: 1, pista: 'Gas invisible y sin olor, muy peligroso, que sale de motores y estufas en lugares cerrados.' },
  { formula: 'HCl', nivel: 1, pista: 'El ácido fuerte que tiene tu estómago para digerir la comida.' },
  { formula: 'Cl₂', nivel: 1, pista: 'Gas amarillo verdoso que se usa para desinfectar el agua de las piscinas y los acueductos.' },
  { formula: 'CaO', nivel: 1, pista: 'La cal viva: un polvo blanco de construcción que se calienta mucho si le cae agua.' },
  { formula: 'MgO', nivel: 1, pista: 'El polvo blanco que queda cuando se quema una cinta de magnesio con una luz muy brillante.' },
  { formula: 'KCl', nivel: 1, pista: 'La sal que usan las personas que deben comer con poco sodio.' },
  { formula: 'H₂S', nivel: 1, pista: 'Gas con olor a huevo podrido que sale de algunos volcanes y aguas termales.' },
  { formula: 'ZnO', nivel: 1, pista: 'Polvo blanco de los protectores solares y de las cremas para la pañalitis.' },
  { formula: 'NO', nivel: 1, pista: 'Gas que se forma en el aire cuando cae un rayo en una tormenta.' },

  // --- Medio ---
  { formula: 'NH₃', nivel: 2, pista: 'Gas de olor muy fuerte que tienen algunos limpiavidrios y que se usa para fabricar abonos.' },
  { formula: 'CH₄', nivel: 2, pista: 'El gas natural de la estufa. Las vacas también lo producen al hacer la digestión.' },
  { formula: 'H₂O₂', nivel: 2, pista: 'El agua oxigenada: hace burbujas cuando se pone en una herida.' },
  { formula: 'O₃', nivel: 2, pista: 'Forma una capa alta en el cielo que nos protege de los rayos ultravioleta del Sol.' },
  { formula: 'SO₂', nivel: 2, pista: 'Gas que sale de los volcanes y de quemar carbón; es una de las causas de la lluvia ácida.' },
  { formula: 'NaOH', nivel: 2, pista: 'La soda cáustica: se usa para hacer jabón y para destapar cañerías.' },
  { formula: 'CaCO₃', nivel: 2, pista: 'Está en la tiza, en el mármol y en la cáscara del huevo.' },
  { formula: 'Fe₂O₃', nivel: 2, pista: 'El óxido rojizo que le sale al hierro cuando se moja y se queda al aire.' },
  { formula: 'SiO₂', nivel: 2, pista: 'La arena de la playa y el cuarzo. Fundido, se convierte en vidrio.' },
  { formula: 'Al₂O₃', nivel: 2, pista: 'Mineral durísimo. Con un poquito de otros metales se vuelve rubí o zafiro.' },
  { formula: 'Ca(OH)₂', nivel: 2, pista: 'La cal apagada: se usa para blanquear paredes y para pelar el maíz.' },
  { formula: 'N₂O', nivel: 2, pista: 'El gas de la risa: algunos dentistas lo usan para calmar a los pacientes.' },
  { formula: 'NO₂', nivel: 2, pista: 'Gas café rojizo que se ve en el esmog de las ciudades con mucho tráfico.' },
  { formula: 'CaCl₂', nivel: 2, pista: 'Sal que atrapa la humedad del aire; en países fríos se riega en las carreteras para derretir el hielo.' },
  { formula: 'NaClO', nivel: 2, pista: 'Lo que desinfecta en el blanqueador (el «cloro») para la ropa y los pisos.' },
  { formula: 'C₂H₂', nivel: 2, pista: 'El gas de los sopletes que cortan y sueldan metal con una llama muy caliente.' },
  { formula: 'C₂H₄', nivel: 2, pista: 'Gas que sueltan las frutas al madurar; por eso un plátano maduro hace madurar a los demás.' },

  // --- Difícil ---
  { formula: 'H₂SO₄', nivel: 3, pista: 'El ácido de las baterías de los carros. Es el químico que más se fabrica en el mundo.' },
  { formula: 'C₂H₅OH', nivel: 3, pista: 'El alcohol del gel antibacterial y de las bebidas alcohólicas.' },
  { formula: 'CH₃COOH', nivel: 3, pista: 'Le da el sabor ácido y el olor al vinagre.' },
  { formula: 'NaHCO₃', nivel: 3, pista: 'El bicarbonato: hace esponjosas las tortas y burbujea con vinagre.' },
  { formula: 'HNO₃', nivel: 3, pista: 'Ácido muy fuerte que se usa para fabricar abonos para los cultivos.' },
  { formula: 'H₃PO₄', nivel: 3, pista: 'El ácido que le da el toque ácido a las gaseosas de cola.' },
  { formula: 'CO(NH₂)₂', nivel: 3, pista: 'Está en la orina y es el abono más usado en el mundo.' },
  { formula: 'Na₂CO₃', nivel: 3, pista: 'Se usa para fabricar vidrio y detergentes en polvo.' },
  { formula: 'CaSO₄', nivel: 3, pista: 'Con él se hace el yeso de la construcción y el que inmoviliza un hueso roto.' },
  { formula: 'KNO₃', nivel: 3, pista: 'El salitre: abono para las plantas y parte de la pólvora de los fuegos artificiales.' },
  { formula: 'CuSO₄', nivel: 3, pista: 'Cristales de un azul intenso que se usan contra los hongos de los cultivos y las algas de las piscinas.' },
  { formula: 'MgSO₄', nivel: 3, pista: 'La sal de Epsom: se disuelve en el agua del baño para relajar los músculos.' },
  { formula: 'H₂CO₃', nivel: 3, pista: 'El ácido que se forma cuando el gas de las gaseosas se disuelve en el agua.' },
  { formula: 'NH₂CH₂COOH', nivel: 3, pista: 'El aminoácido más sencillo: uno de los ladrillos con los que se arman las proteínas.' },
  { formula: 'CH₃OH', nivel: 3, pista: 'El alcohol de madera: parece alcohol común, pero es muy tóxico.' },
  { formula: 'C₆H₆', nivel: 3, pista: 'Un anillo de seis carbonos; con él se fabrican plásticos, tintes y medicinas.' },
  { formula: 'NH₄Cl', nivel: 3, pista: 'Sal que va dentro de las pilas secas y que limpia los metales antes de soldarlos.' }
];

const NIVELES_RETO = { 1: 'Fácil', 2: 'Medio', 3: 'Difícil' };
const PUNTOS_NIVEL = { 1: 100, 2: 200, 3: 300 };

// Puntos de un reto resuelto: cada pista quita un 30 % y, con tiempo, lo que sobra suma hasta la mitad más
function puntosReto(nivel, pistas, restante, limite) {
  const base = PUNTOS_NIVEL[nivel] * Math.max(0.4, 1 - 0.3 * pistas);
  const rapidez = limite ? Math.round(PUNTOS_NIVEL[nivel] * 0.5 * Math.max(0, restante) / limite) : 0;
  return Math.round(base) + rapidez;
}

// Dato de la vida real de un compuesto, si lo hay
function datoDe(formula) {
  const r = RETOS.find(x => x.formula === formula);
  return r ? r.pista : '';
}

// Elige 'cuantos' retos al azar del tipo ('nombre' o 'descripcion') y nivel pedidos ('mezclado': de fácil a difícil)
function elegirRetos(tipo, nivel, cuantos) {
  const todos = tipo === 'descripcion' ? RETOS
    : [1, 2, 3].flatMap(n => RETOS_NOMBRE[n].map(formula => ({ formula, nivel: n })));
  const barajar = lista => lista.map(r => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  if (nivel !== 'mezclado') return barajar(todos.filter(r => r.nivel === nivel)).slice(0, cuantos);
  // Un tercio de cada nivel (el sobrante, al medio): 10 → 3 fáciles, 4 medios y 3 difíciles
  const porNivel = [1, 2, 3].map(n => barajar(todos.filter(r => r.nivel === n)));
  const tercio = Math.floor(cuantos / 3);
  return [...porNivel[0].slice(0, tercio), ...porNivel[1].slice(0, cuantos - 2 * tercio), ...porNivel[2].slice(0, tercio)];
}
