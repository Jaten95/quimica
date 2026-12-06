// Cómo se ve cada sustancia en la vida real (a temperatura ambiente) y datos derivados.
// Formas que sabe dibujar vista.js:
//   gas · liquido · liquido_metal · polvo · cubos · cristales · metal · roca · desconocido
// Color: hex aproximado del aspecto real; null = incoloro.
// Marcas: 'burbujas', 'metalico' (brillo metálico), 'bandas', 'disuelto' (solo existe o se vende disuelto en agua).
// Necesita elementos.js y reacciones.js.

const APARIENCIA_COMPUESTOS = {
  // Moléculas de un elemento
  'H₂': ['gas', null, 'Gas incoloro e inodoro'],
  'O₂': ['gas', null, 'Gas incoloro e inodoro'],
  'O₃': ['gas', '#9fc4ff', 'Gas azul pálido de olor picante'],
  'N₂': ['gas', null, 'Gas incoloro e inodoro'],
  'F₂': ['gas', '#efef9a', 'Gas amarillo pálido'],
  'Cl₂': ['gas', '#c6e46c', 'Gas amarillo verdoso'],
  'Br₂': ['liquido', '#7a1a0c', 'Líquido rojo oscuro que suelta vapores naranjas'],
  'I₂': ['cristales', '#3b2d48', 'Cristales gris violeta con brillo metálico', 'metalico'],
  // Con hidrógeno
  'H₂O': ['liquido', '#a9d8ff', 'Líquido transparente'],
  'H₂O₂': ['liquido', null, 'Líquido incoloro; se vende disuelto en agua'],
  'HF': ['gas', null, 'Gas incoloro que humea en el aire húmedo'],
  'HCl': ['gas', null, 'Gas incoloro de olor picante'],
  'HBr': ['gas', null, 'Gas incoloro de olor picante'],
  'HI': ['gas', null, 'Gas incoloro'],
  'H₂S': ['gas', null, 'Gas incoloro con olor a huevo podrido'],
  'NH₃': ['gas', null, 'Gas incoloro de olor muy fuerte'],
  'N₂H₄': ['liquido', null, 'Líquido incoloro parecido al agua'],
  'PH₃': ['gas', null, 'Gas incoloro'],
  'SiH₄': ['gas', null, 'Gas incoloro'],
  'LiH': ['polvo', '#d9dade', 'Sólido blanco grisáceo'],
  'NaH': ['polvo', '#b9bcc2', 'Polvo gris'],
  'CaH₂': ['polvo', '#d7d7d2', 'Polvo blanco grisáceo'],
  // Hidrocarburos
  'CH₄': ['gas', null, 'Gas incoloro e inodoro'],
  'C₂H₂': ['gas', null, 'Gas incoloro'],
  'C₂H₄': ['gas', null, 'Gas incoloro de olor dulce'],
  'C₂H₆': ['gas', null, 'Gas incoloro e inodoro'],
  'C₃H₈': ['gas', null, 'Gas incoloro; se guarda líquido a presión'],
  'C₄H₁₀': ['gas', null, 'Gas incoloro; en los encendedores está líquido a presión'],
  'C₆H₆': ['liquido', null, 'Líquido incoloro de olor dulce'],
  'C₈H₁₈': ['liquido', null, 'Líquido incoloro'],
  // Orgánicos
  'CH₃OH': ['liquido', null, 'Líquido incoloro'],
  'C₂H₅OH': ['liquido', null, 'Líquido incoloro'],
  'CH₂O': ['gas', null, 'Gas incoloro de olor penetrante'],
  'HCOOH': ['liquido', null, 'Líquido incoloro de olor picante'],
  'CH₃COOH': ['liquido', null, 'Líquido incoloro con olor a vinagre'],
  'CH₃COCH₃': ['liquido', null, 'Líquido incoloro que se evapora rápido'],
  'C₆H₁₂O₆': ['polvo', '#f7f7f2', 'Polvo blanco'],
  'C₁₂H₂₂O₁₁': ['cristales', '#f4f4ee', 'Cristales blancos'],
  'CO(NH₂)₂': ['polvo', '#f5f5f5', 'Gránulos blancos'],
  'NH₂CH₂COOH': ['polvo', '#f6f6f6', 'Polvo blanco de sabor dulce'],
  // Ácidos
  'HNO₃': ['liquido', null, 'Líquido incoloro que humea; con el tiempo se pone amarillo'],
  'H₂CO₃': ['liquido', null, 'Solo existe disuelto en agua con gas', 'burbujas disuelto'],
  'H₃PO₄': ['liquido', null, 'Líquido espeso e incoloro; se vende disuelto en agua'],
  'H₂SO₄': ['liquido', null, 'Líquido aceitoso e incoloro'],
  'HClO': ['liquido', '#eef5c8', 'Solo existe disuelto en agua', 'disuelto'],
  'H₃BO₃': ['polvo', '#f7f7f7', 'Polvo blanco'],
  // Óxidos de no metales
  'CO': ['gas', null, 'Gas incoloro e inodoro'],
  'CO₂': ['gas', null, 'Gas incoloro; congelado es el hielo seco'],
  'NO': ['gas', null, 'Gas incoloro'],
  'NO₂': ['gas', '#a5461f', 'Gas marrón rojizo'],
  'N₂O': ['gas', null, 'Gas incoloro de olor dulce'],
  'SO₂': ['gas', null, 'Gas incoloro de olor sofocante'],
  'SO₃': ['liquido', null, 'Líquido incoloro que humea; se solidifica a 17 °C'],
  'ClO₂': ['gas', '#d9cc3e', 'Gas amarillo'],
  'SiO₂': ['cristales', '#eef4ff', 'Cristales transparentes (cuarzo) o arena'],
  'B₂O₃': ['cristales', '#f0f4f8', 'Sólido transparente parecido al vidrio'],
  'GeO₂': ['polvo', '#f5f5f5', 'Polvo blanco'],
  'As₂O₃': ['polvo', '#f5f5f5', 'Polvo blanco'],
  // Óxidos de metales
  'Li₂O': ['polvo', '#f5f5f5', 'Polvo blanco'],
  'Na₂O': ['polvo', '#f3f3f3', 'Polvo blanco'],
  'K₂O': ['polvo', '#efe7bf', 'Sólido amarillo pálido'],
  'BeO': ['polvo', '#f5f5f5', 'Polvo blanco'],
  'MgO': ['polvo', '#f7f7f7', 'Polvo blanco'],
  'CaO': ['roca', '#f1efe8', 'Trozos o polvo blanco'],
  'BaO': ['polvo', '#f2f2f2', 'Polvo blanco'],
  'Al₂O₃': ['polvo', '#f6f6f6', 'Polvo blanco; en cristal forma el rubí y el zafiro'],
  'TiO₂': ['polvo', '#fbfbfb', 'Polvo blanco muy intenso'],
  'V₂O₅': ['polvo', '#e0962e', 'Polvo amarillo anaranjado'],
  'Cr₂O₃': ['polvo', '#4f7a3a', 'Polvo verde oscuro'],
  'MnO₂': ['polvo', '#2e2a28', 'Polvo negro'],
  'FeO': ['polvo', '#262422', 'Polvo negro'],
  'Fe₂O₃': ['polvo', '#9b3b1f', 'Polvo rojo óxido'],
  'Fe₃O₄': ['roca', '#2b2b2e', 'Mineral negro que atrae a los imanes', 'metalico'],
  'NiO': ['polvo', '#6e8f4a', 'Polvo verde'],
  'CuO': ['polvo', '#232120', 'Polvo negro'],
  'Cu₂O': ['polvo', '#a3271b', 'Polvo rojo'],
  'ZnO': ['polvo', '#fafafa', 'Polvo blanco'],
  'Ag₂O': ['polvo', '#3a2b24', 'Polvo marrón negruzco'],
  'SnO₂': ['polvo', '#f0eee8', 'Polvo blanco; su mineral es marrón oscuro'],
  'PbO': ['polvo', '#e9c33f', 'Polvo amarillo o rojizo'],
  'HgO': ['polvo', '#d4561f', 'Polvo rojo anaranjado'],
  'ZrO₂': ['polvo', '#f7f7f7', 'Polvo blanco; en cristal parece diamante'],
  'Y₂O₃': ['polvo', '#f7f7f7', 'Polvo blanco'],
  'CeO₂': ['polvo', '#efe6c4', 'Polvo amarillo pálido'],
  'In₂O₃': ['polvo', '#eadf9a', 'Polvo amarillo pálido'],
  'UO₂': ['polvo', '#26262a', 'Polvo negro'],
  // Haluros
  'NaCl': ['cubos', '#f4f6f8', 'Cristales cúbicos blancos'],
  'KCl': ['cubos', '#f4f6f8', 'Cristales blancos'],
  'LiCl': ['polvo', '#f6f6f6', 'Polvo blanco'],
  'CsCl': ['cubos', '#f4f6f8', 'Cristales blancos'],
  'CaCl₂': ['polvo', '#f5f5f5', 'Gránulos blancos'],
  'MgCl₂': ['cristales', '#f2f4f6', 'Cristales blancos'],
  'BaCl₂': ['cristales', '#f3f5f7', 'Cristales blancos'],
  'SrCl₂': ['cristales', '#f3f5f7', 'Cristales blancos'],
  'AlCl₃': ['polvo', '#f1ecd2', 'Polvo blanco amarillento'],
  'FeCl₃': ['polvo', '#4a2a17', 'Sólido marrón oscuro; disuelto es naranja'],
  'CoCl₂': ['cristales', '#2f56b8', 'Cristales azules (rosados si absorben agua)'],
  'CuCl₂': ['cristales', '#3aa59a', 'Cristales verde azulado'],
  'ZnCl₂': ['polvo', '#f6f6f6', 'Polvo blanco'],
  'AgCl': ['polvo', '#f4f4f0', 'Polvo blanco que se oscurece con la luz'],
  'AuCl₃': ['cristales', '#b8321e', 'Cristales rojos'],
  'NaF': ['polvo', '#f6f6f6', 'Polvo blanco'],
  'CaF₂': ['cubos', '#9b74c9', 'Cristales cúbicos, a menudo morados o verdes'],
  'SnF₂': ['polvo', '#f6f6f6', 'Polvo blanco'],
  'NaBr': ['cubos', '#f4f6f8', 'Cristales blancos'],
  'KBr': ['cubos', '#f4f6f8', 'Cristales blancos'],
  'AgBr': ['polvo', '#f0e7a8', 'Polvo amarillo pálido'],
  'KI': ['cubos', '#f4f6f8', 'Cristales blancos'],
  'NaI': ['polvo', '#f6f6f6', 'Polvo blanco'],
  'AgI': ['polvo', '#e9d55a', 'Polvo amarillo'],
  'TiCl₄': ['liquido', null, 'Líquido incoloro que humea en el aire'],
  'SF₆': ['gas', null, 'Gas incoloro e inodoro'],
  'CCl₄': ['liquido', null, 'Líquido incoloro'],
  'CHCl₃': ['liquido', null, 'Líquido incoloro de olor dulce'],
  'XeF₂': ['cristales', '#f2f6fa', 'Cristales incoloros'],
  'XeF₄': ['cristales', '#f2f6fa', 'Cristales incoloros'],
  'KrF₂': ['cristales', '#f2f6fa', 'Cristales incoloros'],
  'NH₄Cl': ['polvo', '#f6f6f6', 'Polvo blanco'],
  // Sulfuros, nitruros, carburos y semiconductores
  'FeS': ['roca', '#3b3a38', 'Sólido gris oscuro'],
  'FeS₂': ['cubos', '#c9a64a', 'Cubos dorados con brillo metálico', 'metalico'],
  'ZnS': ['polvo', '#f3f1e6', 'Polvo blanco'],
  'PbS': ['cubos', '#7f838c', 'Cubos grises con brillo metálico', 'metalico'],
  'HgS': ['roca', '#b3261e', 'Mineral rojo intenso'],
  'Cu₂S': ['roca', '#3d3f44', 'Mineral gris oscuro', 'metalico'],
  'Ag₂S': ['polvo', '#1f1f22', 'Polvo negro'],
  'CS₂': ['liquido', null, 'Líquido incoloro'],
  'MoS₂': ['polvo', '#3a3d42', 'Polvo gris oscuro brillante'],
  'CdS': ['polvo', '#f2c21b', 'Polvo amarillo intenso'],
  'Sb₂S₃': ['roca', '#5d6068', 'Mineral gris en forma de agujas', 'metalico'],
  'Li₃N': ['polvo', '#9a3a5a', 'Sólido rojo púrpura'],
  'Mg₃N₂': ['polvo', '#d9d48a', 'Polvo amarillo verdoso'],
  'BN': ['polvo', '#f7f7f7', 'Polvo blanco'],
  'Si₃N₄': ['polvo', '#9a9ca0', 'Sólido gris'],
  'GaN': ['polvo', '#e8e0a8', 'Sólido amarillo pálido'],
  'TiN': ['metal', '#d4b04e', 'Sólido dorado'],
  'SiC': ['cristales', '#2a3135', 'Cristales negros con reflejos de colores', 'metalico'],
  'CaC₂': ['roca', '#6b6b6b', 'Trozos grises'],
  'WC': ['polvo', '#6d7076', 'Polvo gris'],
  'Fe₃C': ['metal', '#8f9399', 'Sólido gris metálico'],
  'GaAs': ['metal', '#5a5f68', 'Sólido gris oscuro brillante (en obleas)'],
  'CdTe': ['polvo', '#232323', 'Sólido negro'],
  'CdSe': ['polvo', '#3a1a18', 'Sólido rojo muy oscuro'],
  'Bi₂Te₃': ['metal', '#8a8d93', 'Sólido gris'],
  'LaB₆': ['polvo', '#6b3fa0', 'Polvo violeta'],
  // Hidróxidos
  'NaOH': ['polvo', '#fafafa', 'Escamas o perlas blancas'],
  'KOH': ['polvo', '#fafafa', 'Escamas blancas'],
  'LiOH': ['polvo', '#fafafa', 'Polvo blanco'],
  'Ca(OH)₂': ['polvo', '#fafafa', 'Polvo blanco'],
  'Mg(OH)₂': ['polvo', '#fafafa', 'Polvo blanco; en agua forma la leche de magnesia'],
  'Al(OH)₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'Cu(OH)₂': ['polvo', '#5aa9d6', 'Polvo azul celeste'],
  // Carbonatos
  'CaCO₃': ['roca', '#f0eee6', 'Polvo blanco; en roca es caliza o mármol'],
  'Na₂CO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'NaHCO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'K₂CO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'Li₂CO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'MgCO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'FeCO₃': ['roca', '#8a6a45', 'Mineral marrón'],
  'CaMg(CO₃)₂': ['roca', '#e8dfd6', 'Roca blanca o rosada'],
  'Cu₂CO₃(OH)₂': ['roca', '#1f8a5a', 'Mineral verde con bandas', 'bandas'],
  // Sulfatos
  'CaSO₄': ['polvo', '#f8f8f8', 'Polvo blanco'],
  'CuSO₄': ['cristales', '#1f6fd1', 'Cristales azul intenso (hidratados)'],
  'Na₂SO₄': ['polvo', '#fafafa', 'Polvo blanco'],
  'K₂SO₄': ['polvo', '#fafafa', 'Cristales blancos'],
  'MgSO₄': ['cristales', '#f2f5f8', 'Cristales blancos'],
  'BaSO₄': ['polvo', '#fbfbfb', 'Polvo blanco'],
  'FeSO₄': ['cristales', '#9fd0a8', 'Cristales verde pálido (hidratados)'],
  'ZnSO₄': ['cristales', '#f2f5f8', 'Cristales blancos'],
  'Al₂(SO₄)₃': ['polvo', '#fafafa', 'Polvo blanco'],
  '(NH₄)₂SO₄': ['cristales', '#f2f5f8', 'Cristales blancos'],
  'KAl(SO₄)₂': ['cristales', '#eef4fa', 'Cristales transparentes'],
  // Sales
  'KNO₃': ['cristales', '#f2f5f8', 'Cristales blancos'],
  'NaNO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'AgNO₃': ['cristales', '#f2f5f8', 'Cristales incoloros'],
  'Ca(NO₃)₂': ['polvo', '#fafafa', 'Gránulos blancos'],
  'Na₃PO₄': ['polvo', '#fafafa', 'Polvo blanco'],
  'Ca₃(PO₄)₂': ['polvo', '#fafafa', 'Polvo blanco'],
  'KMnO₄': ['cristales', '#4a1650', 'Cristales morado oscuro'],
  'NaClO': ['liquido', '#eef3c0', 'Se vende disuelto en agua: líquido amarillo verdoso pálido', 'disuelto'],
  'Ca(ClO)₂': ['polvo', '#f6f6f2', 'Polvo o gránulos blancos'],
  'Na₂SiO₃': ['liquido', null, 'Líquido espeso e incoloro (disuelto en agua)', 'disuelto'],
  'Na₂B₄O₇': ['cristales', '#f2f5f8', 'Cristales blancos'],
  'Na₂S₂O₃': ['cristales', '#eef4fa', 'Cristales transparentes'],
  // Minerales y materiales
  'Mg₂SiO₄': ['cristales', '#8aa63a', 'Cristales verde oliva'],
  'ZrSiO₄': ['cristales', '#8a4a2a', 'Cristales marrón rojizo'],
  'Be₃Al₂Si₆O₁₈': ['cristales', '#1f9a5a', 'Cristales verdes (esmeralda) o de otros colores'],
  'LiCoO₂': ['polvo', '#2f3034', 'Polvo gris oscuro'],
  'LiFePO₄': ['polvo', '#5a5c60', 'Polvo gris'],
  'BaTiO₃': ['polvo', '#fafafa', 'Polvo blanco'],
  'CaTiO₃': ['roca', '#2f2a28', 'Mineral negro o marrón oscuro', 'metalico'],
  'YBa₂Cu₃O₇': ['polvo', '#1d1d20', 'Sólido negro'],
  'Nd₂Fe₁₄B': ['metal', '#c8ccd2', 'Metal plateado (los imanes van niquelados)'],
  'Pt(NH₃)₂Cl₂': ['polvo', '#f0dc58', 'Polvo amarillo']
};

// Elementos: por defecto, los metales se ven como metal plateado y los gases nobles como gas incoloro.
const APARIENCIA_ELEMENTOS = {
  H: ['gas', null, 'Gas incoloro e inodoro'],
  He: ['gas', null, 'Gas incoloro; en tubos de luz brilla rosado anaranjado'],
  Ne: ['gas', null, 'Gas incoloro; en los avisos luminosos brilla rojo anaranjado'],
  Ar: ['gas', null, 'Gas incoloro; en tubos de luz brilla violeta'],
  Kr: ['gas', null, 'Gas incoloro; en tubos de luz brilla blanco azulado'],
  Xe: ['gas', null, 'Gas incoloro; en tubos de luz brilla azul'],
  Rn: ['gas', null, 'Gas incoloro y radiactivo'],
  N: ['gas', null, 'Gas incoloro e inodoro'],
  O: ['gas', null, 'Gas incoloro e inodoro'],
  F: ['gas', '#efef9a', 'Gas amarillo pálido'],
  Cl: ['gas', '#c6e46c', 'Gas amarillo verdoso'],
  Br: ['liquido', '#7a1a0c', 'Líquido rojo oscuro que suelta vapores naranjas'],
  I: ['cristales', '#3b2d48', 'Cristales gris violeta con brillo metálico', 'metalico'],
  C: ['roca', '#2b2b2b', 'Sólido negro (grafito); también forma el diamante', 'metalico'],
  B: ['polvo', '#4b3d33', 'Sólido negro o marrón oscuro'],
  Si: ['cristales', '#6f7884', 'Sólido gris con brillo metálico', 'metalico'],
  P: ['polvo', '#a83a2e', 'Sólido rojo (fósforo rojo) o blanco como cera'],
  S: ['polvo', '#f0d040', 'Sólido amarillo'],
  Se: ['roca', '#55565a', 'Sólido gris', 'metalico'],
  As: ['roca', '#8a8d92', 'Sólido gris metálico', 'metalico'],
  Ge: ['metal', '#a3a7ad', 'Sólido gris brillante'],
  Sb: ['metal', '#b4b8bf', 'Sólido plateado brillante'],
  Te: ['metal', '#a9adb5', 'Sólido plateado brillante'],
  Hg: ['liquido_metal', '#d7dbe0', 'Metal líquido plateado'],
  Ga: ['metal', '#c9cdd3', 'Metal plateado que se derrite en la mano'],
  Cs: ['metal', '#e2cf8f', 'Metal dorado pálido muy blando'],
  Au: ['metal', '#e7c158', 'Metal amarillo brillante'],
  Cu: ['metal', '#cd8152', 'Metal rojizo, color cobre'],
  Ag: ['metal', '#e6e8ec', 'Metal blanco plateado muy brillante'],
  Fe: ['metal', '#a9adb3', 'Metal gris'],
  Pb: ['metal', '#7f838e', 'Metal gris azulado, blando y pesado'],
  Zn: ['metal', '#bcc6d3', 'Metal gris azulado'],
  Os: ['metal', '#9eb0c5', 'Metal gris azulado; el elemento más denso'],
  Bi: ['metal', '#d9c7d6', 'Metal plateado rosado; sus cristales forman escalones de colores'],
  Al: ['metal', '#cfd3d8', 'Metal plateado y ligero'],
  Li: ['metal', '#c8ccd2', 'Metal plateado, tan ligero que flota en aceite'],
  Na: ['metal', '#c8ccd2', 'Metal plateado tan blando que se corta con cuchillo'],
  K: ['metal', '#c8ccd2', 'Metal plateado tan blando que se corta con cuchillo']
};

// Nunca se ha juntado una cantidad visible de estos elementos
function esInvisible(el) {
  return el.n >= 100 || el.s === 'Fr' || el.s === 'At';
}

const CATEGORIAS_METAL = ['alcalino', 'alcalinotérreo', 'metal de transición', 'metal postransición', 'lantánido', 'actínido'];

function aparienciaElemento(el) {
  let d = APARIENCIA_ELEMENTOS[el.s];
  if (esInvisible(el)) d = ['desconocido', null, 'Solo se han producido unos pocos átomos; nadie lo ha visto a simple vista'];
  if (!d && el.categoria === 'gas noble') d = ['gas', null, 'Gas incoloro'];
  if (!d && CATEGORIAS_METAL.includes(el.categoria)) d = ['metal', '#c3c7ce', 'Metal plateado'];
  if (!d) d = ['polvo', '#9a9a9a', 'Sólido'];
  return armarApariencia(d);
}

function aparienciaCompuesto(c) {
  return armarApariencia(APARIENCIA_COMPUESTOS[c.formula] || ['polvo', '#f2f2f2', 'Sólido']);
}

function armarApariencia([forma, color, descripcion, marcas = '']) {
  const m = marcas.split(' ');
  return {
    forma, color, descripcion,
    burbujas: m.includes('burbujas'),
    metalico: m.includes('metalico'),
    bandas: m.includes('bandas'),
    disuelto: m.includes('disuelto')
  };
}

function estadoDe(ap) {
  if (ap.disuelto) return 'Disuelto en agua';
  if (ap.forma === 'gas') return 'Gas';
  if (ap.forma === 'liquido' || ap.forma === 'liquido_metal') return 'Líquido';
  if (ap.forma === 'desconocido') return 'Desconocido';
  return 'Sólido';
}

// --- Posición en la tabla ---
function periodoDe(z) {
  return [2, 10, 18, 36, 54, 86, 118].findIndex(limite => z <= limite) + 1;
}

// null para lantánidos y actínidos (van en la franja de abajo)
function grupoDe(z) {
  if (z === 1) return 1;
  if (z === 2) return 18;
  const p = periodoDe(z);
  const pos = z - [0, 1, 3, 11, 19, 37, 55, 87][p] + 1;
  if (p <= 3) return pos <= 2 ? pos : pos + 10;
  if (p <= 5) return pos;
  if (pos <= 2) return pos;
  if (pos <= 17) return null;
  return pos - 14;
}

// --- Masa ---
function masaDe(s) {
  const el = ELEMENTOS.find(e => e.s === s);
  return parseFloat(el.masa.replace(/[\[\]]/g, ''));
}

// [{ s, cantidad, masa, porcentaje }] y masa molar total
function composicionDe(c) {
  const partes = Object.entries(c.receta).map(([s, cantidad]) => ({ s, cantidad, masa: masaDe(s) * cantidad }));
  const total = partes.reduce((a, p) => a + p.masa, 0);
  partes.forEach(p => { p.porcentaje = p.masa / total * 100; });
  return { partes, total };
}
