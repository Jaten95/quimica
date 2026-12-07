// Organelos de la célula y reglas para armarla.
// Cada carta impresa tiene un QR con "cel:" y el id del organelo (por ejemplo "cel:nucleo").
// donde: en qué células está ('animal', 'vegetal', 'bacteria').
const ORGANELOS = [
  {
    id: 'membrana', nombre: 'Membrana celular', color: '#ffcf6e', donde: ['animal', 'vegetal', 'bacteria'],
    funcion: 'Envuelve la célula y decide qué entra y qué sale.',
    analogia: 'Es como las paredes y la puerta de una casa, con portero.',
    dato: 'Es tan delgada que harían falta unas 10 000 juntas para igualar el grosor de una hoja de papel.'
  },
  {
    id: 'citoplasma', nombre: 'Citoplasma', color: '#8fd3e8', donde: ['animal', 'vegetal', 'bacteria'],
    funcion: 'El líquido espeso que llena la célula: ahí flotan los organelos y ocurren muchas reacciones.',
    analogia: 'Es como el piso de una fábrica, donde todo se mueve y trabaja.',
    dato: 'Es en su mayoría agua.'
  },
  {
    id: 'nucleo', nombre: 'Núcleo', color: '#9b7ad8', donde: ['animal', 'vegetal'],
    funcion: 'Guarda el ADN, con las instrucciones de la célula, y controla lo que hace.',
    analogia: 'Es el cerebro, o la oficina del director.',
    dato: 'Si se estirara el ADN de una sola célula humana, mediría unos 2 metros.'
  },
  {
    id: 'mitocondria', nombre: 'Mitocondria', color: '#f4845f', donde: ['animal', 'vegetal'],
    funcion: 'Convierte el azúcar (glucosa) y el oxígeno en la energía que usa la célula (ATP).',
    analogia: 'Es la planta eléctrica de la célula.',
    dato: 'Tiene su propio ADN, y en las personas se hereda solo de la mamá.'
  },
  {
    id: 'ribosoma', nombre: 'Ribosomas', color: '#748ffc', donde: ['animal', 'vegetal', 'bacteria'],
    funcion: 'Fabrican las proteínas siguiendo las instrucciones del ADN.',
    analogia: 'Son como impresoras 3D de proteínas.',
    dato: 'Una sola célula puede tener millones de ribosomas.'
  },
  {
    id: 'reticulo', nombre: 'Retículo endoplasmático', color: '#4dabf7', donde: ['animal', 'vegetal'],
    funcion: 'Red de canales que fabrica y transporta proteínas y grasas. La parte rugosa tiene ribosomas pegados.',
    analogia: 'Son las bandas transportadoras de la fábrica.',
    dato: 'En algunas células tiene más de la mitad de todas las membranas.'
  },
  {
    id: 'golgi', nombre: 'Aparato de Golgi', color: '#f783ac', donde: ['animal', 'vegetal'],
    funcion: 'Recibe las proteínas, las termina, las empaca en bolsitas (vesículas) y las envía a su destino.',
    analogia: 'Es la oficina de correos que empaca y despacha los paquetes.',
    dato: 'Lleva el nombre de Camillo Golgi, el científico italiano que lo describió en 1898.'
  },
  {
    id: 'lisosoma', nombre: 'Lisosomas', color: '#da77f2', donde: ['animal'],
    funcion: 'Bolsitas con enzimas que digieren la basura y las partes viejas de la célula.',
    analogia: 'Son el camión de reciclaje.',
    dato: 'Por dentro son ácidos, más o menos como el jugo de tomate.'
  },
  {
    id: 'vacuola', nombre: 'Vacuola', color: '#a5d8ff', donde: ['vegetal', 'animal'],
    funcion: 'Guarda agua, alimento y desechos. En las plantas es enorme y mantiene firme la célula.',
    analogia: 'Es la bodega, o el tanque de agua.',
    dato: 'Cuando a una planta le falta agua, sus vacuolas se encogen y por eso se marchita.'
  },
  {
    id: 'cloroplasto', nombre: 'Cloroplastos', color: '#51cf66', donde: ['vegetal'],
    funcion: 'Usan la luz del sol para fabricar azúcar con agua y dióxido de carbono: la fotosíntesis.',
    analogia: 'Son paneles solares que además cocinan.',
    dato: 'Son verdes por la clorofila, el pigmento que atrapa la luz.'
  },
  {
    id: 'pared', nombre: 'Pared celular', color: '#94c94b', donde: ['vegetal', 'bacteria'],
    funcion: 'Capa dura por fuera de la membrana que protege la célula y le da forma.',
    analogia: 'Es como la armadura, o el muro de una casa.',
    dato: 'En las plantas está hecha de celulosa, el mismo material del papel y del algodón.'
  },
  {
    id: 'centriolo', nombre: 'Centriolos', color: '#ffd43b', donde: ['animal'],
    funcion: 'Un par de tubitos que ayudan a repartir el ADN cuando la célula se divide en dos.',
    analogia: 'Son los organizadores de una mudanza.',
    dato: 'Siempre van en pareja y en ángulo recto, como una L.'
  },
  {
    id: 'flagelo', nombre: 'Flagelo', color: '#dee2e6', donde: ['bacteria', 'animal'],
    funcion: 'Una cola larga que se mueve para que la célula pueda nadar.',
    analogia: 'Es el motor y la hélice de un bote.',
    dato: 'El de algunas bacterias gira como una hélice a miles de vueltas por minuto.'
  }
];

const ORGANELO = Object.fromEntries(ORGANELOS.map(o => [o.id, o]));
const NOMBRE_DONDE = { animal: 'Animal', vegetal: 'Vegetal', bacteria: 'Bacteria' };

// Partes de cada tipo de célula (en el orden en que se muestran)
const PARTES = {
  animal: ['membrana', 'citoplasma', 'nucleo', 'mitocondria', 'ribosoma', 'reticulo', 'golgi', 'lisosoma', 'centriolo'],
  vegetal: ['pared', 'membrana', 'citoplasma', 'nucleo', 'mitocondria', 'ribosoma', 'reticulo', 'golgi', 'cloroplasto', 'vacuola'],
  bacteria: ['pared', 'membrana', 'citoplasma', 'ribosoma'],
  eucariota: ['membrana', 'citoplasma', 'nucleo', 'mitocondria', 'ribosoma', 'reticulo', 'golgi']
};

// Lo que delata a una célula animal o vegetal, y por qué no se mezclan
const SOLO_ANIMAL = ['centriolo', 'lisosoma'];
const SOLO_VEGETAL = ['cloroplasto', 'pared'];
// Organelos con membrana: solo los tienen las células con núcleo (eucariotas)
const CON_MEMBRANA = ['mitocondria', 'reticulo', 'golgi', 'lisosoma', 'vacuola', 'cloroplasto', 'centriolo'];

const MOTIVO = {
  cloroplasto: 'las células animales no tienen cloroplastos: los animales no hacen fotosíntesis, consiguen su energía comiendo.',
  pared: 'las células animales no tienen pared celular, solo membrana; por eso son flexibles.',
  centriolo: 'las células de las plantas no tienen centriolos: se dividen sin ellos.',
  lisosoma: 'las células de las plantas casi no tienen lisosomas: la vacuola hace ese trabajo de digerir.'
};

// Si 'nuevo' no puede ir en una célula con 'presentes', el porqué; si puede, null
function conflicto(presentes, nuevo) {
  const tiene = lista => lista.some(id => presentes.has(id));
  if (SOLO_VEGETAL.includes(nuevo) && tiene(SOLO_ANIMAL)) return MOTIVO[nuevo];
  if (SOLO_ANIMAL.includes(nuevo) && tiene(SOLO_VEGETAL)) return MOTIVO[nuevo];
  return null;
}

// Qué célula se está armando: { tipo, titulo, texto, partes (lista para revisar), completa }
function clasificar(presentes) {
  const tiene = id => presentes.has(id);
  const algun = lista => lista.some(tiene);
  const r = (tipo, titulo, texto, partes) => ({
    tipo, titulo, texto, partes: partes || [],
    completa: !!partes && partes.every(tiene) && tipo !== 'eucariota'
  });
  if (!presentes.size) return r('vacia', 'Todavía no hay nada', 'Muestra una carta a la cámara para empezar a armar tu célula.');
  if (!tiene('membrana')) {
    return r('ninguna', 'Todavía no es una célula', 'Toda célula necesita una membrana que la encierre. Por ahora son organelos sueltos.');
  }
  if (!tiene('citoplasma')) {
    return r('incompleta', 'Casi una célula', 'Ya tiene membrana, pero le falta el citoplasma: el líquido donde flotan los organelos.');
  }
  if (!tiene('nucleo')) {
    if (algun(CON_MEMBRANA)) {
      return r('incompleta', 'Célula sin núcleo', 'Tiene organelos con membrana, así que es eucariota, pero le falta el núcleo.', PARTES.eucariota);
    }
    return r('bacteria', 'Bacteria (célula procariota)', 'No tiene núcleo: su ADN flota suelto en el citoplasma. Es el tipo de célula más simple.', PARTES.bacteria);
  }
  if (algun(SOLO_ANIMAL)) return r('animal', 'Célula animal', 'Tiene núcleo y no tiene pared celular ni cloroplastos.', PARTES.animal);
  if (algun(SOLO_VEGETAL)) return r('vegetal', 'Célula vegetal', 'Tiene núcleo, pared celular y cloroplastos para hacer fotosíntesis.', PARTES.vegetal);
  return r('eucariota', 'Célula eucariota', 'Tiene núcleo. Todavía no se sabe si es animal o vegetal: depende de qué otros organelos tenga.', PARTES.eucariota);
}

// "cel:nucleo" → 'nucleo' (las cartas de química no son de la célula)
function organeloDeCarta(texto) {
  const m = /^cel:([a-z]+)$/.exec(String(texto).trim());
  return m && ORGANELO[m[1]] ? m[1] : null;
}
