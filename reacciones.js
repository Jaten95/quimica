// Compuestos reales (tabla fija, no es una simulación química).
// La receta sale de la fórmula y siempre es exacta: H₂O = 2 H + 1 O; CH₃COOH = 2 C + 4 H + 2 O.
// La ecuación de formación a partir de los elementos se calcula sola (ver ecuacionDe).
// comun: nombre popular, opcional.

const COMPUESTOS_CRUDOS = [
  { seccion: "Molécula de un elemento" }, // --- Moléculas de un solo elemento ---
  { formula: "H₂", nombre: "Hidrógeno gaseoso", info: "Así existe el hidrógeno como gas: dos átomos unidos. Es el gas más ligero." },
  { formula: "O₂", nombre: "Oxígeno gaseoso", info: "La forma del oxígeno que respiramos; es cerca del 21 % del aire." },
  { formula: "O₃", nombre: "Ozono", info: "En la parte alta de la atmósfera nos protege de la radiación ultravioleta." },
  { formula: "N₂", nombre: "Nitrógeno gaseoso", info: "Forma cerca del 78 % del aire." },
  { formula: "F₂", nombre: "Flúor gaseoso", info: "Gas amarillo pálido; es el elemento más reactivo de todos." },
  { formula: "Cl₂", nombre: "Cloro gaseoso", info: "Gas amarillo verdoso y tóxico." },
  { formula: "Br₂", nombre: "Bromo", info: "Líquido rojo oscuro; con el mercurio, es uno de los dos elementos líquidos a temperatura ambiente." },
  { formula: "I₂", nombre: "Yodo", info: "Sólido gris oscuro que al calentarse da un vapor violeta." },

  { seccion: "Compuesto con hidrógeno" }, // --- Con hidrógeno ---
  { formula: "H₂O", nombre: "Agua", info: "Esencial para la vida; cubre cerca del 71 % de la superficie de la Tierra." },
  { formula: "H₂O₂", nombre: "Peróxido de hidrógeno", comun: "agua oxigenada", info: "Se usa como desinfectante." },
  { formula: "HF", nombre: "Fluoruro de hidrógeno", info: "Disuelto en agua forma ácido fluorhídrico, que ataca el vidrio." },
  { formula: "HCl", nombre: "Cloruro de hidrógeno", info: "Disuelto en agua forma el ácido clorhídrico; el estómago lo produce para digerir." },
  { formula: "HBr", nombre: "Bromuro de hidrógeno", info: "Gas que disuelto en agua forma ácido bromhídrico." },
  { formula: "HI", nombre: "Yoduro de hidrógeno", info: "Gas que disuelto en agua forma ácido yodhídrico, uno de los ácidos más fuertes." },
  { formula: "H₂S", nombre: "Sulfuro de hidrógeno", info: "Gas tóxico con olor a huevo podrido." },
  { formula: "NH₃", nombre: "Amoníaco", info: "Gas de olor fuerte; es la base de muchos fertilizantes." },
  { formula: "N₂H₄", nombre: "Hidracina", info: "Líquido usado como combustible en los propulsores de satélites." },
  { formula: "PH₃", nombre: "Fosfina", info: "Gas tóxico con olor a ajo o a pescado podrido." },
  { formula: "SiH₄", nombre: "Silano", info: "Gas que arde solo al contacto con el aire; se usa para fabricar chips." },
  { formula: "LiH", nombre: "Hidruro de litio", info: "Sólido que puede almacenar hidrógeno." },
  { formula: "NaH", nombre: "Hidruro de sodio", info: "Base muy fuerte usada en laboratorios de química orgánica." },
  { formula: "CaH₂", nombre: "Hidruro de calcio", info: "Se usa para quitarle el agua a otros líquidos." },

  { seccion: "Hidrocarburo" }, // --- Hidrocarburos ---
  { formula: "CH₄", nombre: "Metano", info: "Principal componente del gas natural." },
  { formula: "C₂H₂", nombre: "Acetileno", info: "Gas que se usa en los sopletes para soldar y cortar metal." },
  { formula: "C₂H₄", nombre: "Etileno", info: "Hace madurar las frutas y es la base del plástico polietileno." },
  { formula: "C₂H₆", nombre: "Etano", info: "Segundo componente más abundante del gas natural." },
  { formula: "C₃H₈", nombre: "Propano", info: "Junto con el butano, forma el gas de las pipetas de cocina." },
  { formula: "C₄H₁₀", nombre: "Butano", info: "El gas de los encendedores." },
  { formula: "C₆H₆", nombre: "Benceno", info: "Anillo de seis carbonos; base de muchos productos industriales. Es tóxico." },
  { formula: "C₈H₁₈", nombre: "Octano", info: "Componente de la gasolina; de él viene el «octanaje»." },

  { seccion: "Compuesto orgánico" }, // --- Orgánicos con oxígeno o nitrógeno ---
  { formula: "CH₃OH", nombre: "Metanol", comun: "alcohol de madera", info: "Combustible y solvente. Es tóxico: no se debe beber." },
  { formula: "C₂H₅OH", nombre: "Etanol", info: "El alcohol de las bebidas y del alcohol antiséptico." },
  { formula: "CH₂O", nombre: "Formaldehído", info: "Gas de olor fuerte; disuelto en agua (formol) conserva muestras biológicas." },
  { formula: "HCOOH", nombre: "Ácido fórmico", info: "Lo producen las hormigas; causa el ardor de su picadura." },
  { formula: "CH₃COOH", nombre: "Ácido acético", info: "Le da el sabor ácido al vinagre." },
  { formula: "CH₃COCH₃", nombre: "Acetona", info: "Solvente del quitaesmalte." },
  { formula: "C₆H₁₂O₆", nombre: "Glucosa", info: "Azúcar que las células usan como fuente de energía." },
  { formula: "C₁₂H₂₂O₁₁", nombre: "Sacarosa", comun: "azúcar de mesa", info: "Se extrae de la caña de azúcar y de la remolacha." },
  { formula: "CO(NH₂)₂", nombre: "Urea", info: "Se encuentra en la orina; se usa como fertilizante." },
  { formula: "NH₂CH₂COOH", nombre: "Glicina", info: "El aminoácido más simple; forma parte de las proteínas." },

  { seccion: "Ácido" }, // --- Ácidos ---
  { formula: "HNO₃", nombre: "Ácido nítrico", info: "Ácido fuerte que se usa para fabricar fertilizantes. Es corrosivo." },
  { formula: "H₂CO₃", nombre: "Ácido carbónico", info: "Se forma cuando el CO₂ se disuelve en agua, como en las gaseosas." },
  { formula: "H₃PO₄", nombre: "Ácido fosfórico", info: "Se usa en fertilizantes y le da acidez a algunas gaseosas de cola." },
  { formula: "H₂SO₄", nombre: "Ácido sulfúrico", info: "Muy usado en la industria y en las baterías de los carros. Es muy corrosivo." },
  { formula: "HClO", nombre: "Ácido hipocloroso", info: "Se forma al clorar el agua y es lo que la desinfecta." },
  { formula: "H₃BO₃", nombre: "Ácido bórico", info: "Antiséptico suave; también se usa contra las cucarachas." },

  { seccion: "Óxido de no metal" }, // --- Óxidos de no metales ---
  { formula: "CO", nombre: "Monóxido de carbono", info: "Gas tóxico, sin color ni olor; se forma cuando algo se quema con poco oxígeno." },
  { formula: "CO₂", nombre: "Dióxido de carbono", info: "El gas que exhalamos y que las plantas usan en la fotosíntesis." },
  { formula: "NO", nombre: "Monóxido de nitrógeno", info: "Gas que se forma en los motores de los carros y con los rayos." },
  { formula: "NO₂", nombre: "Dióxido de nitrógeno", info: "Gas marrón rojizo; contribuye al smog de las ciudades." },
  { formula: "N₂O", nombre: "Óxido nitroso", comun: "gas de la risa", info: "Se usa como anestésico y para hacer crema batida en sifón." },
  { formula: "SO₂", nombre: "Dióxido de azufre", info: "Gas que liberan los volcanes; también se usa como conservante en vinos." },
  { formula: "SO₃", nombre: "Trióxido de azufre", info: "Con el agua de las nubes forma ácido sulfúrico: una causa de la lluvia ácida." },
  { formula: "ClO₂", nombre: "Dióxido de cloro", info: "Gas amarillo; se usa para potabilizar el agua y blanquear papel." },
  { formula: "SiO₂", nombre: "Dióxido de silicio", comun: "sílice", info: "Principal componente de la arena y el cuarzo; con él se fabrica el vidrio." },
  { formula: "B₂O₃", nombre: "Óxido de boro", info: "Se usa en vidrios resistentes al calor, como los de laboratorio." },
  { formula: "GeO₂", nombre: "Dióxido de germanio", info: "Se usa en la fibra óptica." },
  { formula: "As₂O₃", nombre: "Trióxido de arsénico", info: "Veneno famoso en la historia; hoy también es un medicamento contra un tipo de leucemia." },

  { seccion: "Óxido de metal" }, // --- Óxidos de metales ---
  { formula: "Li₂O", nombre: "Óxido de litio", info: "Se usa en cerámicas y vidrios." },
  { formula: "Na₂O", nombre: "Óxido de sodio", info: "Sólido blanco que con agua forma hidróxido de sodio." },
  { formula: "K₂O", nombre: "Óxido de potasio", info: "El potasio de los fertilizantes se expresa como K₂O en las etiquetas." },
  { formula: "BeO", nombre: "Óxido de berilio", info: "Cerámica que conduce muy bien el calor. Su polvo es tóxico." },
  { formula: "MgO", nombre: "Óxido de magnesio", info: "Sólido blanco; se usa como antiácido y en materiales resistentes al calor." },
  { formula: "CaO", nombre: "Óxido de calcio", comun: "cal viva", info: "Se usa en construcción y para fabricar cemento." },
  { formula: "BaO", nombre: "Óxido de bario", info: "Recubría los cátodos de los tubos de los televisores antiguos." },
  { formula: "Al₂O₃", nombre: "Óxido de aluminio", comun: "alúmina", info: "Muy duro; el rubí y el zafiro son alúmina con pequeñas impurezas." },
  { formula: "TiO₂", nombre: "Dióxido de titanio", info: "Pigmento blanco de pinturas y protectores solares." },
  { formula: "V₂O₅", nombre: "Pentóxido de vanadio", info: "Catalizador para fabricar ácido sulfúrico." },
  { formula: "Cr₂O₃", nombre: "Óxido de cromo(III)", info: "Pigmento verde muy resistente." },
  { formula: "MnO₂", nombre: "Dióxido de manganeso", info: "Está dentro de las pilas alcalinas." },
  { formula: "FeO", nombre: "Óxido de hierro(II)", info: "Óxido de hierro de color negro." },
  { formula: "Fe₂O₃", nombre: "Óxido de hierro(III)", comun: "herrumbre", info: "El óxido rojizo que aparece en el hierro expuesto al aire y la humedad." },
  { formula: "Fe₃O₄", nombre: "Magnetita", info: "Mineral magnético; con él se hicieron las primeras brújulas." },
  { formula: "NiO", nombre: "Óxido de níquel(II)", info: "Sólido verde usado en cerámicas y baterías." },
  { formula: "CuO", nombre: "Óxido de cobre(II)", info: "Sólido negro; se usa para dar color a cerámicas y vidrios." },
  { formula: "Cu₂O", nombre: "Óxido de cobre(I)", info: "Óxido de cobre de color rojo." },
  { formula: "ZnO", nombre: "Óxido de zinc", info: "Polvo blanco usado en protectores solares y cremas." },
  { formula: "Ag₂O", nombre: "Óxido de plata", info: "Se usa en las pilas de botón de los relojes." },
  { formula: "SnO₂", nombre: "Dióxido de estaño", comun: "casiterita", info: "Principal mineral del que se obtiene el estaño." },
  { formula: "PbO", nombre: "Óxido de plomo(II)", info: "Se usó en vidrios y pinturas; es tóxico." },
  { formula: "HgO", nombre: "Óxido de mercurio(II)", info: "Calentándolo se descubrió el oxígeno en 1774." },
  { formula: "ZrO₂", nombre: "Dióxido de circonio", comun: "circonia", info: "Se usa en coronas dentales y como imitación de diamante." },
  { formula: "Y₂O₃", nombre: "Óxido de itrio", info: "Daba el color rojo en las pantallas de televisores antiguos." },
  { formula: "CeO₂", nombre: "Dióxido de cerio", info: "Polvo para pulir vidrios y lentes." },
  { formula: "In₂O₃", nombre: "Óxido de indio", info: "Mezclado con estaño forma la capa conductora transparente de las pantallas táctiles." },
  { formula: "UO₂", nombre: "Dióxido de uranio", info: "Combustible de las centrales nucleares." },

  { seccion: "Haluro" }, // --- Haluros (con F, Cl, Br, I) ---
  { formula: "NaCl", nombre: "Cloruro de sodio", comun: "sal de mesa", info: "Forma cristales cúbicos. Es la sal que usamos para cocinar." },
  { formula: "KCl", nombre: "Cloruro de potasio", info: "Se usa como sustituto de la sal y en fertilizantes." },
  { formula: "LiCl", nombre: "Cloruro de litio", info: "Absorbe con fuerza la humedad del aire." },
  { formula: "CsCl", nombre: "Cloruro de cesio", info: "Su forma de cristal es tan típica que lleva su nombre." },
  { formula: "CaCl₂", nombre: "Cloruro de calcio", info: "Absorbe la humedad; se usa para derretir el hielo en las carreteras." },
  { formula: "MgCl₂", nombre: "Cloruro de magnesio", info: "Presente en el agua de mar; se usa para cuajar el tofu." },
  { formula: "BaCl₂", nombre: "Cloruro de bario", info: "En la prueba de llama da color verde. Es tóxico." },
  { formula: "SrCl₂", nombre: "Cloruro de estroncio", info: "Se ha usado en cremas dentales para dientes sensibles." },
  { formula: "AlCl₃", nombre: "Cloruro de aluminio", info: "Se usa en algunos antitranspirantes." },
  { formula: "FeCl₃", nombre: "Cloruro de hierro(III)", info: "Se usa para tratar agua y para grabar circuitos impresos." },
  { formula: "CoCl₂", nombre: "Cloruro de cobalto(II)", info: "Cambia de azul a rosado con la humedad; se usa como indicador." },
  { formula: "CuCl₂", nombre: "Cloruro de cobre(II)", info: "En la prueba de llama da color verde azulado." },
  { formula: "ZnCl₂", nombre: "Cloruro de zinc", info: "Se usa como fundente para soldar." },
  { formula: "AgCl", nombre: "Cloruro de plata", info: "Se oscurece con la luz; se usó en la fotografía clásica." },
  { formula: "AuCl₃", nombre: "Cloruro de oro(III)", info: "Se usó para dar tonos a las fotografías antiguas." },
  { formula: "NaF", nombre: "Fluoruro de sodio", info: "Aporta el flúor de algunas cremas dentales." },
  { formula: "CaF₂", nombre: "Fluoruro de calcio", comun: "fluorita", info: "Mineral que brilla con luz ultravioleta; de él viene la palabra «fluorescencia»." },
  { formula: "SnF₂", nombre: "Fluoruro de estaño(II)", info: "Se usa en cremas dentales contra la caries." },
  { formula: "NaBr", nombre: "Bromuro de sodio", info: "Sólido blanco parecido a la sal de mesa." },
  { formula: "KBr", nombre: "Bromuro de potasio", info: "Se usó como sedante en el siglo XIX." },
  { formula: "AgBr", nombre: "Bromuro de plata", info: "La sustancia sensible a la luz de las películas fotográficas." },
  { formula: "KI", nombre: "Yoduro de potasio", info: "Se añade a la sal yodada." },
  { formula: "NaI", nombre: "Yoduro de sodio", info: "Sus cristales se usan para detectar radiación." },
  { formula: "AgI", nombre: "Yoduro de plata", info: "Se esparce en las nubes para provocar lluvia." },
  { formula: "TiCl₄", nombre: "Tetracloruro de titanio", info: "Paso clave para obtener titanio metálico; con el aire húmedo forma humo blanco." },
  { formula: "SF₆", nombre: "Hexafluoruro de azufre", info: "Gas muy denso: al inhalarlo la voz se vuelve grave. Aísla equipos eléctricos." },
  { formula: "CCl₄", nombre: "Tetracloruro de carbono", info: "Se usaba en extintores; hoy está prohibido porque daña la capa de ozono." },
  { formula: "CHCl₃", nombre: "Cloroformo", info: "Líquido que se usó como anestésico en el siglo XIX." },
  { formula: "XeF₂", nombre: "Difluoruro de xenón", info: "Uno de los pocos compuestos estables de un gas noble." },
  { formula: "XeF₄", nombre: "Tetrafluoruro de xenón", info: "Su descubrimiento en 1962 mostró que los gases nobles sí pueden reaccionar." },
  { formula: "KrF₂", nombre: "Difluoruro de criptón", info: "Compuesto raro de un gas noble; es un oxidante muy fuerte." },
  { formula: "NH₄Cl", nombre: "Cloruro de amonio", info: "Se usa en pilas secas y como fundente para soldar." },

  { seccion: "Sulfuro, nitruro o carburo" }, // --- Sulfuros, nitruros, carburos y semiconductores ---
  { formula: "FeS", nombre: "Sulfuro de hierro(II)", info: "Sólido de color gris oscuro." },
  { formula: "FeS₂", nombre: "Disulfuro de hierro", comun: "pirita", info: "Mineral dorado conocido como «oro de los tontos»." },
  { formula: "ZnS", nombre: "Sulfuro de zinc", info: "Se usa en pinturas que brillan en la oscuridad." },
  { formula: "PbS", nombre: "Sulfuro de plomo", comun: "galena", info: "Principal mineral del que se obtiene el plomo." },
  { formula: "HgS", nombre: "Sulfuro de mercurio", comun: "cinabrio", info: "Mineral rojo del que se obtiene el mercurio; se usó como pigmento bermellón." },
  { formula: "Cu₂S", nombre: "Sulfuro de cobre(I)", comun: "calcocita", info: "Mineral del que se obtiene cobre." },
  { formula: "Ag₂S", nombre: "Sulfuro de plata", info: "La capa negra que oscurece los objetos de plata." },
  { formula: "CS₂", nombre: "Disulfuro de carbono", info: "Líquido usado para fabricar rayón y celofán." },
  { formula: "MoS₂", nombre: "Disulfuro de molibdeno", info: "Lubricante sólido, como el grafito." },
  { formula: "CdS", nombre: "Sulfuro de cadmio", info: "Pigmento amarillo intenso usado por pintores." },
  { formula: "Sb₂S₃", nombre: "Trisulfuro de antimonio", comun: "estibina", info: "En el antiguo Egipto se usaba como maquillaje de ojos." },
  { formula: "Li₃N", nombre: "Nitruro de litio", info: "El litio es el único metal alcalino que reacciona con el nitrógeno del aire." },
  { formula: "Mg₃N₂", nombre: "Nitruro de magnesio", info: "Se forma cuando el magnesio arde en el aire." },
  { formula: "BN", nombre: "Nitruro de boro", info: "En una de sus formas es casi tan duro como el diamante." },
  { formula: "Si₃N₄", nombre: "Nitruro de silicio", info: "Cerámica muy resistente usada en rodamientos y motores." },
  { formula: "GaN", nombre: "Nitruro de galio", info: "El material de los LED azules y blancos." },
  { formula: "TiN", nombre: "Nitruro de titanio", info: "Recubrimiento dorado y duro de brocas y herramientas." },
  { formula: "SiC", nombre: "Carburo de silicio", comun: "carborundo", info: "Abrasivo muy duro; también se usa en electrónica de potencia." },
  { formula: "CaC₂", nombre: "Carburo de calcio", info: "Con agua libera acetileno; se usaba en las lámparas de los mineros." },
  { formula: "WC", nombre: "Carburo de wolframio", info: "Herramientas de corte y las bolitas de la punta de los bolígrafos." },
  { formula: "Fe₃C", nombre: "Carburo de hierro", comun: "cementita", info: "Le da dureza al acero." },
  { formula: "GaAs", nombre: "Arseniuro de galio", info: "Semiconductor de celulares y de paneles solares de satélites." },
  { formula: "CdTe", nombre: "Telururo de cadmio", info: "Se usa en paneles solares delgados." },
  { formula: "CdSe", nombre: "Seleniuro de cadmio", info: "Forma los puntos cuánticos de algunas pantallas." },
  { formula: "Bi₂Te₃", nombre: "Telururo de bismuto", info: "Genera electricidad a partir de diferencias de temperatura." },
  { formula: "LaB₆", nombre: "Hexaboruro de lantano", info: "Emite los electrones en los microscopios electrónicos." },

  { seccion: "Hidróxido" }, // --- Hidróxidos ---
  { formula: "NaOH", nombre: "Hidróxido de sodio", comun: "soda cáustica", info: "Se usa para fabricar jabón. Es muy corrosivo." },
  { formula: "KOH", nombre: "Hidróxido de potasio", comun: "potasa cáustica", info: "Se usa para fabricar jabones blandos y en pilas alcalinas." },
  { formula: "LiOH", nombre: "Hidróxido de litio", info: "Limpia el CO₂ del aire en naves espaciales y submarinos." },
  { formula: "Ca(OH)₂", nombre: "Hidróxido de calcio", comun: "cal apagada", info: "Se usa en construcción y para nixtamalizar el maíz." },
  { formula: "Mg(OH)₂", nombre: "Hidróxido de magnesio", comun: "leche de magnesia", info: "Antiácido y laxante." },
  { formula: "Al(OH)₃", nombre: "Hidróxido de aluminio", info: "Antiácido; también se usa como retardante de llama." },
  { formula: "Cu(OH)₂", nombre: "Hidróxido de cobre(II)", info: "Sólido azul celeste." },

  { seccion: "Carbonato" }, // --- Carbonatos ---
  { formula: "CaCO₃", nombre: "Carbonato de calcio", info: "Forma la tiza, el mármol y las conchas marinas." },
  { formula: "Na₂CO₃", nombre: "Carbonato de sodio", info: "Se usa para fabricar vidrio y detergentes." },
  { formula: "NaHCO₃", nombre: "Bicarbonato de sodio", info: "Se usa en repostería y como antiácido." },
  { formula: "K₂CO₃", nombre: "Carbonato de potasio", comun: "potasa", info: "Antes se obtenía de las cenizas de madera." },
  { formula: "Li₂CO₃", nombre: "Carbonato de litio", info: "Materia prima de las baterías de litio; también es un medicamento." },
  { formula: "MgCO₃", nombre: "Carbonato de magnesio", info: "La tiza que usan escaladores y gimnastas en las manos." },
  { formula: "FeCO₃", nombre: "Carbonato de hierro(II)", comun: "siderita", info: "Mineral del que se obtiene hierro." },
  { formula: "CaMg(CO₃)₂", nombre: "Dolomita", info: "Roca que forma montañas enteras, como los Dolomitas en Italia." },
  { formula: "Cu₂CO₃(OH)₂", nombre: "Malaquita", info: "Mineral verde con bandas; se usa en joyería." },

  { seccion: "Sulfato" }, // --- Sulfatos ---
  { formula: "CaSO₄", nombre: "Sulfato de calcio", info: "Su forma hidratada es el yeso, usado en construcción." },
  { formula: "CuSO₄", nombre: "Sulfato de cobre(II)", info: "Hidratado forma cristales azules; se usa como fungicida." },
  { formula: "Na₂SO₄", nombre: "Sulfato de sodio", info: "Se usa en los detergentes en polvo." },
  { formula: "K₂SO₄", nombre: "Sulfato de potasio", info: "Fertilizante." },
  { formula: "MgSO₄", nombre: "Sulfato de magnesio", comun: "sal de Epsom", info: "Se usa en sales de baño." },
  { formula: "BaSO₄", nombre: "Sulfato de bario", info: "Se bebe como medio de contraste para radiografías del estómago." },
  { formula: "FeSO₄", nombre: "Sulfato de hierro(II)", info: "Suplemento de hierro contra la anemia." },
  { formula: "ZnSO₄", nombre: "Sulfato de zinc", info: "Suplemento de zinc." },
  { formula: "Al₂(SO₄)₃", nombre: "Sulfato de aluminio", info: "Se usa para clarificar el agua en las plantas de tratamiento." },
  { formula: "(NH₄)₂SO₄", nombre: "Sulfato de amonio", info: "Fertilizante muy usado." },
  { formula: "KAl(SO₄)₂", nombre: "Alumbre de potasio", info: "La «piedra de alumbre» que se usa como desodorante natural." },

  { seccion: "Sal" }, // --- Nitratos, fosfatos y otras sales ---
  { formula: "KNO₃", nombre: "Nitrato de potasio", comun: "salitre", info: "Fertilizante; también se usa para curar carnes." },
  { formula: "NaNO₃", nombre: "Nitrato de sodio", comun: "salitre de Chile", info: "Fertilizante que se extrae del desierto de Atacama." },
  { formula: "AgNO₃", nombre: "Nitrato de plata", info: "Mancha la piel de negro; se usa en medicina para cauterizar." },
  { formula: "Ca(NO₃)₂", nombre: "Nitrato de calcio", info: "Fertilizante." },
  { formula: "Na₃PO₄", nombre: "Fosfato de sodio", info: "Se usa en limpiadores fuertes." },
  { formula: "Ca₃(PO₄)₂", nombre: "Fosfato de calcio", info: "El mineral principal de huesos y dientes es un fosfato de calcio." },
  { formula: "KMnO₄", nombre: "Permanganato de potasio", info: "Cristales morados; se usa como desinfectante." },
  { formula: "NaClO", nombre: "Hipoclorito de sodio", comun: "blanqueador", info: "Es el blanqueador de uso doméstico. No se debe mezclar con amoníaco ni con ácidos." },
  { formula: "Ca(ClO)₂", nombre: "Hipoclorito de calcio", info: "El «cloro en polvo» de las piscinas." },
  { formula: "Na₂SiO₃", nombre: "Silicato de sodio", comun: "vidrio líquido", info: "Se usa para sellar grietas y como adhesivo." },
  { formula: "Na₂B₄O₇", nombre: "Bórax", info: "Limpiador; también se usa para hacer slime." },
  { formula: "Na₂S₂O₃", nombre: "Tiosulfato de sodio", info: "Fijador en el revelado de fotografías." },

  { seccion: "Mineral o material" }, // --- Minerales y materiales ---
  { formula: "Mg₂SiO₄", nombre: "Olivino", info: "Mineral verde abundante en el manto de la Tierra; su gema es el peridoto." },
  { formula: "ZrSiO₄", nombre: "Circón", info: "Algunos cristales de circón son los minerales más antiguos de la Tierra." },
  { formula: "Be₃Al₂Si₆O₁₈", nombre: "Berilo", info: "Las esmeraldas son berilo con un poco de cromo." },
  { formula: "LiCoO₂", nombre: "Óxido de litio y cobalto", info: "Material de las baterías de los celulares." },
  { formula: "LiFePO₄", nombre: "Fosfato de hierro y litio", info: "Material de baterías de carros eléctricos." },
  { formula: "BaTiO₃", nombre: "Titanato de bario", info: "Está en los diminutos condensadores de los celulares." },
  { formula: "CaTiO₃", nombre: "Perovskita", info: "Da nombre a una familia de materiales para paneles solares." },
  { formula: "YBa₂Cu₃O₇", nombre: "YBCO", info: "Superconductor que funciona enfriado con nitrógeno líquido." },
  { formula: "Nd₂Fe₁₄B", nombre: "Imán de neodimio", info: "Los imanes permanentes más fuertes que existen." },
  { formula: "Pt(NH₃)₂Cl₂", nombre: "Cisplatino", info: "Medicamento contra el cáncer." }
];

// Cada compuesto toma el tipo de la sección en la que está
const COMPUESTOS = [];
COMPUESTOS_CRUDOS.reduce((tipo, c) => {
  if (c.seccion) return c.seccion;
  COMPUESTOS.push({ ...c, tipo });
  return tipo;
}, '');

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

const INDICE = {};
COMPUESTOS.forEach(c => {
  c.receta = atomosDe(c.formula);
  c.cartas = totalDe(c.receta);
  INDICE[claveConteo(c.receta)] = c;
});

// conteo: { H: 2, O: 1 } → compuesto o null
function buscarCompuesto(conteo) {
  if (totalDe(conteo) < 2) return null;
  return INDICE[claveConteo(conteo)] || null;
}

// Compuestos a los que les faltan 1 o 2 cartas para formarse con lo que hay
function pistas(conteo, max = 2) {
  if (totalDe(conteo) === 0) return [];
  const opciones = [];
  COMPUESTOS.forEach(c => {
    if (Object.keys(conteo).some(s => conteo[s] > (c.receta[s] || 0))) return;
    const faltan = {};
    for (const s in c.receta) {
      const d = c.receta[s] - (conteo[s] || 0);
      if (d > 0) faltan[s] = d;
    }
    const n = totalDe(faltan);
    if (n < 1 || n > 2) return;
    const mismos = Object.keys(faltan).every(s => conteo[s]) ? 1 : 0; // solo repetir cartas que ya tienes
    opciones.push({ c, faltan, n, mismos });
  });
  opciones.sort((a, b) => a.n - b.n || b.mismos - a.mismos || a.c.cartas - b.c.cartas);
  return opciones.slice(0, max);
}

// Otros compuestos con los mismos elementos en otra cantidad (por ejemplo, H₂O → H₂O₂)
function otrasCantidades(c) {
  const clave = claveElementos(c.receta);
  return COMPUESTOS.filter(o => o !== c && claveElementos(o.receta) === clave);
}

// { H: 2, O: 1 } → "2 H + O"
function textoConteo(conteo) {
  return Object.entries(conteo).map(([s, k]) => (k > 1 ? k + ' ' : '') + s).join(' + ');
}

// --- Ecuación de formación a partir de los elementos (balanceada) ---
// Los elementos que en estado natural son moléculas de dos átomos se escriben como X₂.
const DIATOMICOS = ['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'];

function ecuacionDe(c) {
  const r = c.receta;
  const simbolos = Object.keys(r);
  if (simbolos.length === 1 && DIATOMICOS.includes(simbolos[0]) && r[simbolos[0]] === 2) {
    const s = simbolos[0];
    return s + ' + ' + s + ' → ' + s + '₂';
  }
  // Si algún diatómico queda impar, se duplica todo para no partir moléculas
  const k = simbolos.some(s => DIATOMICOS.includes(s) && r[s] % 2) ? 2 : 1;
  const coef = n => (n === 1 ? '' : String(n));
  const izquierda = simbolos.map(s =>
    DIATOMICOS.includes(s) ? coef(k * r[s] / 2) + s + '₂' : coef(k * r[s]) + s
  ).join(' + ');
  return izquierda + ' → ' + coef(k) + c.formula;
}
