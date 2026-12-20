// ===== DATOS DEL PLAN MONEGROS 2027 (los mismos que la hoja) =====
'use strict';
const INICIO = '2026-12-07';          // lunes de la semana 1
const MONEGROS = '2027-04-24';        // sábado de la semana 20, Sariñena (fecha confirmada)
const PESO_OBJ = 72.5;

// Fases por semana
const FASES = [
  { n: 'Base', de: 1, a: 8, c: '#c6ff3d' },
  { n: 'Construcción', de: 9, a: 16, c: '#4cc9f0' },
  { n: 'Específica', de: 17, a: 18, c: '#ffb347' },
  { n: 'Afinado', de: 19, a: 19, c: '#ff8fab' },
  { n: 'Monegros', de: 20, a: 20, c: '#ff5d73' },
];
const DESCARGA = [4, 8, 12, 16];

// Fines de semana: [sábado, domingo] · tipo: btt | monte | paseo | descanso | carrera · h = horas
const FINDE = {
  1: [['btt', 2, '2 h suave, terreno cómodo'], ['monte', 1, '1 h de monte andando']],
  2: [['btt', 2.5, '2 h 30 suave'], ['monte', 1, '1 h de monte andando']],
  3: [['btt', 3, '3 h suave'], ['monte', 1.25, '1 h 15 de monte andando']],
  4: [['btt', 2, '2 h paseo'], ['descanso', 0, 'Descanso']],
  5: [['btt', 3, '3 h suave'], ['btt', 1.5, 'BTT 1 h 30 suave']],
  6: [['btt', 3.5, '3 h 30 suave'], ['btt', 1.5, 'BTT 1 h 30 suave']],
  7: [['btt', 3.5, '3 h 30 con subidas largas sentado'], ['btt', 1.5, 'BTT 1 h 30 suave']],
  8: [['btt', 2.5, '2 h 30 paseo'], ['descanso', 0, 'Descanso']],
  9: [['btt', 3.5, '3 h 30 con 3 subidas a ritmo alegre'], ['btt', 2, 'BTT 2 h suave']],
  10: [['btt', 4, '4 h con 4 subidas a ritmo alegre'], ['btt', 2, 'BTT 2 h suave']],
  11: [['btt', 4.5, '4 h 30 con subidas'], ['btt', 2.5, 'BTT 2 h 30 suave']],
  12: [['btt', 2.5, '2 h 30 paseo'], ['descanso', 0, 'Descanso']],
  13: [['btt', 4.5, '4 h 30, la última hora a ritmo de carrera'], ['btt', 2, 'BTT 2 h suave']],
  14: [['btt', 5, '5 h, probando la comida de carrera'], ['btt', 2.5, 'BTT 2 h 30 suave']],
  15: [['btt', 5, '5 h con subidas'], ['btt', 2, 'BTT 2 h suave']],
  16: [['btt', 2.5, '2 h 30 paseo'], ['descanso', 0, 'Descanso']],
  17: [['btt', 5.5, '5 h 30 en terreno parecido a Monegros'], ['btt', 2, 'BTT 2 h suave']],
  18: [['btt', 6, 'Simulacro: 6 h con ritmo, comida y material de carrera'], ['btt', 1.5, 'BTT 1 h 30 muy suave']],
  19: [['btt', 3, '3 h con 3 cambios de ritmo'], ['btt', 1.5, 'BTT 1 h 30 suave']],
  20: [['carrera', 0, 'ORBEA MONEGROS'], ['descanso', 0, 'Descanso: a disfrutarlo']],
};

// Ejercicios · g = grande (repeticiones según la fase) · inc = salto de peso · d = descanso en segundos
const EJ = {
  Smith_Machine_Squat: { n: 'Sentadilla en multipower', g: true, inc: 5, d: 120, pierna: true,
    t: ['Pies un poco por delante de la barra, a la anchura de los hombros.', 'Baja hasta que el muslo quede paralelo al suelo, con la espalda recta.', 'Sube con decisión empujando con todo el pie.'] },
  Leg_Press_1: { n: 'Prensa a una pierna', img: 'Leg_Press', g: true, inc: 5, d: 90, uni: true, pierna: true,
    t: ['Un pie en el centro de la plataforma y el otro fuera.', 'Peso de más o menos la mitad que con las dos piernas.', 'Baja hasta unos 90° de rodilla y empuja sin bloquear.'] },
  Lying_Leg_Curls: { n: 'Curl femoral tumbado', inc: 5, d: 60, pierna: true,
    t: ['El rodillo justo encima de los talones.', 'Cadera pegada al banco.', 'Lleva los talones hacia el glúteo y baja despacio.'] },
  Romanian_Deadlift: { n: 'Peso muerto rumano en multipower', img: 'Smith_Machine_Squat', g: true, inc: 5, d: 90, pierna: true,
    t: ['Barra pegada a las piernas, pies a la anchura de las caderas y rodillas un poco flexionadas.', 'Lleva la cadera atrás bajando la barra hasta media espinilla, con la espalda recta y el pecho abierto.', 'Sube apretando glúteo e isquiotibiales, sin arquear la lumbar al final.'] },
  Smith_Bulgarian_Split_Squat: { n: 'Sentadilla búlgara en multipower', img: 'Smith_Machine_Squat', g: true, inc: 2.5, d: 90, uni: true, pierna: true,
    t: ['Pie de delante bajo la barra y el empeine del otro apoyado en un banco detrás.', 'Baja en vertical hasta que el muslo de delante quede paralelo, con el tronco ligeramente inclinado.', 'Empuja con todo el pie de delante. Termina un lado y cambia; empieza por la pierna floja.'] },
  'Wide-Grip_Lat_Pulldown': { n: 'Jalón al pecho', g: true, inc: 2.5, d: 90,
    t: ['Agarre algo más ancho que los hombros.', 'Lleva la barra al pecho bajando los codos hacia atrás.', 'Sube despacio, sin balancearte.'] },
  Leverage_Chest_Press: { n: 'Press de pecho en máquina', g: true, inc: 2.5, d: 60,
    t: ['Agarres a la altura del pecho y la espalda pegada al respaldo.', 'Empuja sin bloquear los codos.', 'Vuelve despacio.'] },
  Pallof_Press: { n: 'Pallof press en polea', inc: 2.5, d: 45, uni: true,
    t: ['De lado a la polea, con el agarre pegado al pecho.', 'Estira los brazos al frente sin dejar que la polea te gire.', 'Aguanta 2 segundos y vuelve.'] },
  Leg_Press: { n: 'Prensa de piernas', g: true, inc: 5, d: 120, pierna: true,
    t: ['Pies a la anchura de las caderas en el centro de la plataforma.', 'Baja hasta unos 90° de rodilla sin despegar la lumbar.', 'Empuja sin bloquear las rodillas arriba.'] },
  Barbell_Hip_Thrust: { n: 'Hip thrust en multipower', g: true, inc: 5, d: 90, pierna: true,
    t: ['Espalda alta apoyada en un banco y la barra sobre la cadera con almohadilla.', 'Sube hasta que el cuerpo quede en línea.', 'Aprieta el glúteo 1 segundo arriba y baja controlado.'] },
  Standing_Calf_Raises: { n: 'Gemelo de pie en máquina', inc: 5, d: 60, pierna: true,
    t: ['Puntas de los pies en el borde y los hombros bajo las almohadillas.', 'Sube del todo.', 'Baja despacio, en 3 segundos, sin rebotes.'] },
  Leverage_High_Row: { n: 'Remo en máquina con pecho apoyado', g: true, inc: 2.5, d: 90,
    t: ['El pecho apoyado en el respaldo todo el rato.', 'Tira llevando los codos atrás.', 'Junta los omóplatos al final y vuelve despacio.'] },
  Leverage_Shoulder_Press: { n: 'Press de hombro en máquina', inc: 2.5, d: 60,
    t: ['Agarres a la altura de los hombros y la espalda pegada.', 'Empuja hacia arriba sin arquear la espalda.', 'Baja despacio.'] },
  Ab_Crunch_Machine: { n: 'Crunch en máquina', inc: 2.5, d: 45,
    t: ['Agarres a la altura de los hombros y los pies sujetos.', 'Lleva el pecho hacia las rodillas apretando el abdomen.', 'Sin tirar con los brazos; vuelve despacio.'] },
  Hip_Flexion_with_Band: { n: 'Flexión de cadera en polea', inc: 2.5, d: 60, uni: true,
    t: ['Tobillera en la polea baja, de espaldas a la máquina.', 'Sube la rodilla hasta la altura de la cadera, como en la pedalada.', 'Baja despacio. Peso ligero.'] },
  Face_Pull: { n: 'Face pull en polea', inc: 2.5, d: 60,
    t: ['Polea a la altura de la cara, con cuerda.', 'Tira hacia la frente abriendo los codos.', 'Peso ligero: es para enderezar los hombros.'] },
  // Alternativas cuando la máquina está ocupada: mismo músculo, material libre
  Alt_Goblet: { n: 'Sentadilla goblet con mancuerna', img: 'Smith_Machine_Squat', g: true, inc: 2.5, d: 90, pierna: true,
    t: ['Una mancuerna pegada al pecho, codos hacia abajo.', 'Baja hasta que el muslo quede paralelo, espalda recta.', 'Sube empujando con todo el pie.'] },
  Alt_Zancada: { n: 'Zancada con mancuernas', img: 'Leg_Press', g: true, inc: 2.5, d: 90, uni: true, pierna: true,
    t: ['Una mancuerna en cada mano, paso largo al frente.', 'Baja hasta que la rodilla de atrás casi toque el suelo.', 'Empuja con la pierna de delante y cambia de lado.'] },
  Alt_PesoMuerto: { n: 'Peso muerto rumano con mancuernas', img: 'Lying_Leg_Curls', inc: 2.5, d: 60, pierna: true,
    t: ['Mancuernas pegadas a las piernas, rodillas casi rectas.', 'Lleva la cadera atrás bajando hasta media espinilla, espalda recta.', 'Sube apretando glúteo e isquiotibiales.'] },
  Alt_RemoMancuerna: { n: 'Remo con mancuerna a una mano', img: 'Leverage_High_Row', g: true, inc: 2.5, d: 60, uni: true,
    t: ['Rodilla y mano en un banco, espalda recta.', 'Tira de la mancuerna hacia la cadera llevando el codo atrás.', 'Baja despacio y cambia de lado.'] },
  Alt_Flexiones: { n: 'Flexiones (o con manos en banco)', img: 'Leverage_Chest_Press', inc: 2.5, d: 60,
    t: ['Manos bajo los hombros, cuerpo en línea.', 'Baja el pecho casi hasta el suelo o el banco.', 'Si es fácil, pies en alto; si cuesta, manos en un banco. Peso: deja 0 kg y anota repeticiones.'] },
  Alt_PressMancuernas: { n: 'Press de pecho con mancuernas', img: 'Leverage_Chest_Press', g: true, inc: 2.5, d: 60,
    t: ['Tumbado en banco, mancuernas a la altura del pecho.', 'Empuja hacia arriba sin chocarlas.', 'Baja despacio hasta notar estiramiento.'] },
  Alt_Puente: { n: 'Puente de glúteo con mancuerna', img: 'Barbell_Hip_Thrust', g: true, inc: 2.5, d: 60, pierna: true,
    t: ['Tumbado, pies apoyados y una mancuerna sobre la cadera.', 'Sube la cadera hasta alinear tronco y muslos.', 'Aprieta el glúteo 1 segundo arriba.'] },
  Alt_GemeloMancuerna: { n: 'Gemelo de pie con mancuerna', img: 'Standing_Calf_Raises', inc: 2.5, d: 60, uni: true, pierna: true,
    t: ['Una mancuerna en la mano del lado que trabaja, la otra en la pared.', 'Sube del todo sobre la punta del pie.', 'Baja despacio, en 3 segundos.'] },
  Alt_PressHombroMancuernas: { n: 'Press de hombro con mancuernas', img: 'Leverage_Shoulder_Press', inc: 2.5, d: 60,
    t: ['Sentado o de pie, mancuernas a la altura de los hombros.', 'Empuja hacia arriba sin arquear la espalda.', 'Baja despacio.'] },
  Alt_Crunch: { n: 'Crunch en el suelo', img: 'Ab_Crunch_Machine', inc: 2.5, d: 45,
    t: ['Tumbado, rodillas flexionadas y manos en el pecho.', 'Lleva el pecho hacia las rodillas apretando el abdomen.', 'Vuelve despacio. Peso: deja 0 kg o una mancuerna ligera en el pecho.'] },
  Alt_PlanchaLateral: { n: 'Plancha lateral', img: 'Pallof_Press', inc: 2.5, d: 45, uni: true,
    t: ['De lado, antebrazo en el suelo y cuerpo en línea.', 'Aguanta sin dejar caer la cadera: cuenta las repeticiones como segundos ÷ 3.', 'Cambia de lado. Peso: deja 0 kg.'] },
};

// Si la máquina está ocupada, el botón cambia a la siguiente alternativa de la lista
const ALT = {
  Smith_Machine_Squat: ['Alt_Goblet', 'Alt_Zancada'],
  Leg_Press_1: ['Alt_Zancada', 'Alt_Goblet'],
  Leg_Press: ['Alt_Goblet', 'Alt_Zancada'],
  Lying_Leg_Curls: ['Alt_PesoMuerto'],
  Romanian_Deadlift: ['Alt_PesoMuerto', 'Alt_Puente'],
  Smith_Bulgarian_Split_Squat: ['Alt_Zancada', 'Alt_Goblet'],
  'Wide-Grip_Lat_Pulldown': ['Alt_RemoMancuerna'],
  Leverage_Chest_Press: ['Alt_PressMancuernas', 'Alt_Flexiones'],
  Pallof_Press: ['Alt_PlanchaLateral'],
  Barbell_Hip_Thrust: ['Alt_Puente', 'Alt_PesoMuerto'],
  Standing_Calf_Raises: ['Alt_GemeloMancuerna'],
  Leverage_High_Row: ['Alt_RemoMancuerna'],
  Leverage_Shoulder_Press: ['Alt_PressHombroMancuernas'],
  Ab_Crunch_Machine: ['Alt_Crunch'],
};

// Rutinas
const RUTINAS = {
  A: { dia: 'Lunes', n: 'Fuerza A', sub: 'Pierna fuerte, con espalda, pecho y core', c: '#c6ff3d', objetivo: 60,
    items: [['Smith_Machine_Squat', 3], ['Leg_Press_1', 3], ['Romanian_Deadlift', 3], ['Wide-Grip_Lat_Pulldown', 3], ['Leverage_Chest_Press', 2], ['Pallof_Press', 2]], bici: 8,
    bloques: [['Smith_Machine_Squat'], ['Leg_Press_1', 'Wide-Grip_Lat_Pulldown'], ['Romanian_Deadlift', 'Leverage_Chest_Press'], ['Pallof_Press']] },
  B: { dia: 'Miércoles', n: 'Fuerza B', sub: 'Pierna y glúteo, con espalda, hombro y core', c: '#4cc9f0', objetivo: 60,
    items: [['Smith_Bulgarian_Split_Squat', 3], ['Barbell_Hip_Thrust', 3], ['Standing_Calf_Raises', 2], ['Leverage_High_Row', 3], ['Leverage_Shoulder_Press', 2], ['Ab_Crunch_Machine', 2]], bici: 8,
    bloques: [['Smith_Bulgarian_Split_Squat'], ['Barbell_Hip_Thrust', 'Leverage_High_Row'], ['Standing_Calf_Raises', 'Leverage_Shoulder_Press'], ['Ab_Crunch_Machine']] },
  V: { dia: 'Viernes', n: 'Suave', sub: 'Soltar piernas antes de la salida', c: '#ffb347', objetivo: 45,
    items: [['Hip_Flexion_with_Band', 2], ['Face_Pull', 2]], bici: 25, biciPrimero: true,
    bloques: [['Hip_Flexion_with_Band'], ['Face_Pull']] },
};

const CALENTAMIENTO = [
  { id: 'Bicycling_Stationary', n: 'Bici estática · 3 min', t: '3 min suaves, subiendo poco a poco la resistencia. Cuenta dentro de la hora.' },
  { id: 'Bodyweight_Squat', n: 'Sentadillas sin peso · 1 min', t: '10 repeticiones tranquilas.' },
  { id: null, n: 'Serie de aproximación · 1 min', t: 'Antes del primer ejercicio de pierna, 10 repeticiones fáciles con la mitad del peso. No cuenta como serie.' },
];

const ESTIRAMIENTOS = [
  { id: 'Quad_Stretch', n: 'Cuádriceps de pie', t: 'Talón al glúteo, rodillas juntas.', s: 30, lados: true },
  { id: 'Hamstring_Stretch', n: 'Isquiotibiales', t: 'Pierna estirada en un banco, inclina el tronco con la espalda recta.', s: 30, lados: true },
  { id: 'Kneeling_Hip_Flexor', n: 'Flexor de cadera', t: 'Zancada con la rodilla de atrás en el suelo, empuja la cadera adelante.', s: 30, lados: true },
  { id: 'IT_Band_and_Glute_Stretch', n: 'Glúteo', t: 'Tumbado, tobillo sobre la rodilla contraria y tira del muslo hacia ti.', s: 30, lados: true },
  { id: 'Standing_Gastrocnemius_Calf_Stretch', n: 'Gemelo en la pared', t: 'Pierna de atrás estirada y el talón en el suelo.', s: 30, lados: true },
  { id: 'Chest_And_Front_Of_Shoulder_Stretch', n: 'Pecho en el marco de una puerta', t: 'Antebrazo apoyado y gira el cuerpo hacia fuera.', s: 30, lados: true },
  { id: 'Childs_Pose', n: 'Espalda: postura del niño', t: 'De rodillas, sentado sobre los talones y brazos estirados al frente.', s: 30, lados: false },
];

// Versión esencial de 3 min para Fuerza A/B (el viernes se mantiene la completa de 8 min).
const ESTIRAMIENTOS_CORTOS = ESTIRAMIENTOS.slice(0, 3).map(s => ({ ...s, s: 25 }));

// ---------- COMIDA ----------
const COMIDA = {
  kcal: '1.800-1.850', prot: 125,
  plato: [['½', 'Verdura o ensalada', 'libre'], ['¼', 'Proteína', 'pollo, pescado, carne, huevos o legumbre'], ['¼', 'Hidratos', 'arroz, pasta, patata o pan'], ['1', 'Cucharada de aceite', 'por plato']],
  medidas: [['Arroz o pasta en crudo', '1/3 de vaso de agua'], ['Legumbre de bote', 'Medio bote'], ['Patata', '1 mediana, como un ratón de ordenador'], ['Pollo o pavo', '1 filete grande o media pechuga'], ['Pescado', '1 lomo o 1 filete mediano'], ['Carne roja', '1 filete mediano'], ['Huevos', '2 o 3'], ['Pan', '1 rebanada de barra, del ancho de la mano']],
  desayunos: [
    '2 tostadas con 4 lonchas de pavo y tomate, más un yogur griego natural.',
    'Pincho de jamón (3 lonchas) con una loncha de queso, más café con leche.',
    'Revuelto de 3 huevos con una tostada con tomate y una pieza de fruta.',
    '2 tostadas con una lata de atún al natural y tomate, más café con leche.',
    'Días de salida: un bol de corn flakes con leche, un yogur griego y un plátano.',
  ],
  salida: ['La cena de la víspera: pasta con atún o boloñesa.', 'Desayuno: el de los días de salida (corn flakes, yogur y plátano).', 'Durante, en salidas de más de 2 h: cada hora un plátano o una barrita y medio bocadillo, y 500-750 ml de bebida.', 'Al volver: comida normal con el doble de hidratos.'],
  restaurante: 'De primero ensalada o verdura, de segundo carne o pescado, y una sola cosa de más: pan, postre o vino.',
  control: 'Pésate cada lunes en ayunas. Si en 3 semanas no bajas, la mitad de hidratos en la cena; si bajas más de 1 kg por semana o vas flojo en la bici, algo más de hidratos.',
};

// Recetas: [categoría, nombre, minutos, ingredientes, [pasos]]
const RECETAS = [
  ['Pollo y pavo', 'Pollo al limón al air fryer con patatas', 30, '1 pechuga entera en trozos, 2 patatas medianas en dados, zumo de 1 limón, 1 diente de ajo picado, 1 cucharada de aceite, orégano, sal y pimienta.', ['Mezcla el pollo con el limón, el ajo, el orégano, la sal y media cucharada de aceite. Déjalo 10 minutos.', 'Patatas con el resto del aceite y sal: 12 min a 200 °C en el air fryer.', 'Añade el pollo y otros 12 min, removiendo a mitad. Con ensalada de lechuga y tomate.']],
  ['Pollo y pavo', 'Fajitas de pollo con pimientos', 20, '1 pechuga en tiras, 1 pimiento rojo y 1 verde en tiras, 1 cebolla, 4 tortitas de trigo, 1 cucharada de aceite, pimentón, comino y sal.', ['Saltea la cebolla y los pimientos 5 min en sartén grande con el aceite.', 'Añade el pollo con las especias y 6-8 min más, hasta que esté dorado.', 'Dos tortitas por persona. Para el tupper, lleva el relleno y las tortitas aparte.']],
  ['Pollo y pavo', 'Pollo al curry suave con arroz (Mambo)', 30, '1 pechuga en dados, 1 cebolla, 1 calabacín en dados, 200 ml de leche evaporada ligera o leche, 1 cucharadita de curry, 1 cucharada de aceite, 2/3 de vaso de arroz.', ['Sofríe la cebolla con el aceite 5 min en la Mambo (120 °C, giro inverso).', 'Añade el pollo, el calabacín y el curry: 8 min a 100 °C.', 'Añade la leche: 6 min a 90 °C. Mientras, cuece el arroz 15 min en agua con sal.']],
  ['Pollo y pavo', 'Albóndigas de pavo en salsa de tomate', 35, '2 filetes grandes de pavo picados (o 300 g de carne picada de pavo), 1 huevo, 1 diente de ajo, perejil, 1 bote de tomate triturado, 1 cebolla, 1 cucharada de aceite.', ['Mezcla el pavo, el huevo, el ajo picado, el perejil y la sal. Forma unas 12 albóndigas.', 'Dóralas 8 min a 190 °C en el air fryer.', 'Sofríe la cebolla con el aceite, añade el tomate y las albóndigas y cuece 15 min tapado. Con arroz o patata.']],
  ['Pollo y pavo', 'Brochetas de pavo y verduras a la plancha', 20, '2 filetes grandes de pavo en dados, 1 pimiento, 1 cebolla, 8 champiñones, 1 cucharada de aceite, sal y hierbas provenzales.', ['Ensarta en palillos el pavo, el pimiento, la cebolla y los champiñones, alternando.', 'Píntalas con aceite y hierbas, y 10-12 min en el grill dándoles la vuelta. Con 1 patata cocida o pan.']],
  ['Pollo y pavo', 'Pollo al ajillo con champiñones', 25, '1 pechuga en dados, 1 bandeja de champiñones laminados, 4 dientes de ajo laminados, medio vaso de caldo de pollo, perejil, 1 cucharada de aceite.', ['Dora el ajo en el aceite sin que se queme, añade el pollo y 6 min a fuego fuerte.', 'Añade los champiñones y el caldo: 8 min más. Perejil por encima. Con arroz blanco o patata.']],
  ['Pollo saludable', 'Pechuga a la plancha con pimientos asados', 35, '2 filetes grandes de pechuga, 2 pimientos rojos, 1 diente de ajo, 1 cucharada de aceite, sal.', ['Pimientos enteros 25 min a 190 °C en el air fryer. Déjalos templar, pélalos y córtalos en tiras con el ajo picado y un hilo de aceite.', 'Pechugas 4 min por lado en el grill. Con los pimientos y 1 patata cocida o pan.']],
  ['Pollo saludable', 'Contramuslos al air fryer con especias y patata', 30, '4 contramuslos deshuesados sin piel, 2 patatas medianas en gajos, pimentón dulce, ajo en polvo, tomillo, 1 cucharada de aceite, sal.', ['Unta los contramuslos y las patatas con el aceite y las especias.', 'Patatas 10 min a 200 °C, añade el pollo y 15 min más, dando la vuelta a mitad. Con ensalada.']],
  ['Pollo saludable', 'Pollo en salsa de tomate casera', 30, '1 pechuga en dados, 1 bote de tomate triturado, 1 cebolla, 1 pimiento verde, 1 diente de ajo, 1 cucharada de aceite, orégano, sal.', ['Sofríe la cebolla, el pimiento y el ajo con el aceite 8 min.', 'Añade el tomate y el orégano: 10 min.', 'Añade el pollo y 10 min más, tapado. Con arroz blanco.']],
  ['Pollo saludable', 'Pollo al horno con calabacín y cebolla', 35, '1 pechuga en filetes gruesos, 1 calabacín en rodajas, 1 cebolla en aros, 1 tomate en rodajas, 1 cucharada de aceite, hierbas provenzales, sal.', ['Verdura en la bandeja del horno con la mitad del aceite y sal: 15 min a 200 °C.', 'Pon encima el pollo con el resto del aceite y las hierbas: 15 min más. Con 1 rebanada de pan.']],
  ['Pollo saludable', 'Ensalada templada de pollo con champiñones', 20, '1 pechuga en tiras, 1 bandeja de champiñones laminados, 1 bolsa de lechugas variadas, 1 tomate, 1 cucharada de aceite, 1 cucharadita de vinagre de Módena.', ['Saltea el pollo 6 min, añade los champiñones y 5 min más.', 'Sobre la lechuga y el tomate, aliña con el aceite y el vinagre. Para el tupper, el pollo y la lechuga por separado.']],
  ['Pollo saludable', 'Wrap de pollo con lechuga y tomate', 15, '1 pechuga en tiras, 4 tortitas de trigo integrales, lechuga, 2 tomates, 2 yogures griegos naturales con un poco de ajo y sal como salsa.', ['Pollo a la plancha con sal y pimentón, 8 min.', 'Rellena cada tortita con lechuga, tomate, pollo y una cucharada de salsa de yogur. Dos por persona.']],
  ['Arroz con pollo', 'Arroz blanco con pollo a la plancha y tomate', 20, 'Arroz base (2/3 de vaso, cocido 15-17 min y escurrido), 2 filetes grandes de pechuga, 1 bote pequeño de tomate triturado, 1 cucharada de aceite.', ['Pechugas 4 min por lado en el grill, con sal.', 'Arroz con el tomate caliente por encima y el pollo en tiras. Ensalada al lado.']],
  ['Arroz con pollo', 'Arroz con pollo y verduras salteadas', 25, 'Arroz base, 1 pechuga en dados, 1 calabacín, 1 pimiento rojo, 1 zanahoria, 1 cucharada de aceite, 1 chorrito de salsa de soja.', ['Saltea el pollo 5 min y sácalo.', 'Saltea la verdura en dados 6 min a fuego fuerte.', 'Vuelve a poner el pollo, añade el arroz y la soja y 2 min más, removiendo.']],
  ['Arroz con pollo', 'Arroz con pollo al curry suave', 25, 'Arroz base, 1 pechuga en dados, 1 cebolla, 1 cucharadita de curry, 1 yogur natural, 1 cucharada de aceite.', ['Sofríe la cebolla 5 min, añade el pollo y el curry y 6 min más.', 'Fuera del fuego, añade el yogur y mezcla. Sobre el arroz.']],
  ['Arroz con pollo', 'Arroz con pollo y champiñones', 25, 'Arroz base, 1 pechuga en dados, 1 bandeja de champiñones, 2 dientes de ajo, perejil, 1 cucharada de aceite.', ['Dora el ajo, añade el pollo y 5 min. Añade los champiñones laminados y 6 min más.', 'Mezcla con el arroz y perejil por encima.']],
  ['Arroz con pollo', 'Arroz con pavo y pimientos', 25, 'Arroz base, 2 filetes grandes de pavo en tiras, 1 pimiento rojo y 1 verde, 1 cebolla, pimentón dulce, 1 cucharada de aceite.', ['Pocha la cebolla y los pimientos 8 min.', 'Añade el pavo y el pimentón, 6 min. Mezcla con el arroz.']],
  ['Arroz con pollo', 'Arroz con huevo a la plancha y tomate (la rápida)', 15, 'Por ración: la mitad del arroz base, 2 huevos, tomate triturado caliente, unas gotas de aceite.', ['Huevos a la plancha con muy poco aceite.', 'Sobre el arroz con el tomate. Para el tupper, mejor huevo cocido.']],
  ['Carne', 'Ternera salteada con pimientos y cebolla', 20, '2 filetes medianos de ternera en tiras, 1 pimiento rojo y 1 verde, 1 cebolla, 1 cucharada de aceite, 1 chorrito de salsa de soja.', ['Saltea la verdura en tiras 6 min a fuego fuerte y apártala.', 'Ternera 2-3 min a fuego muy fuerte, vuelve a poner la verdura y la soja. Con arroz o patata cocida.']],
  ['Carne', 'Hamburguesa casera de ternera con ensalada', 20, '300 g de carne picada de ternera magra, 1 huevo, 1 diente de ajo, perejil, ensalada de lechuga, tomate y cebolla, 2 panes de hamburguesa o 2 rebanadas de pan.', ['Mezcla la carne con el huevo, el ajo y el perejil picados y sal. Forma 2 hamburguesas.', '4-5 min por lado en el grill. En la cena, con ensalada y sin pan; en el tupper, con pan.']],
  ['Carne', 'Solomillo de cerdo al air fryer con patata', 35, '1 solomillo de cerdo, 2 patatas medianas en gajos, ajo en polvo, romero, 1 cucharada de aceite, sal.', ['Patatas con media cucharada de aceite y sal: 10 min a 200 °C.', 'Solomillo untado con el resto del aceite, el ajo y el romero: 18-20 min con las patatas, dándole la vuelta a mitad.', 'Déjalo reposar 5 min antes de cortarlo en medallones.']],
  ['Carne', 'Guiso de ternera con patatas (Mambo)', 60, '300 g de ternera para guisar en dados, 2 patatas, 1 zanahoria, 1 cebolla, 1 pimiento verde, medio vaso de tomate triturado, 1 vaso de caldo, 1 cucharada de aceite, laurel.', ['Sofrito de cebolla, pimiento y zanahoria con el aceite: 8 min a 120 °C, giro inverso.', 'Añade la carne y el tomate: 10 min a 100 °C.', 'Añade el caldo, el laurel y las patatas en trozos: 40 min a 100 °C, giro inverso.']],
  ['Pescado', 'Salmón al air fryer con calabacín', 20, '2 lomos de salmón sin espinas, 1 calabacín en medias lunas, zumo de medio limón, eneldo o perejil, sal. Sin aceite: el salmón ya tiene su grasa.', ['Calabacín con sal: 6 min a 190 °C.', 'Añade el salmón con el limón y las hierbas: 10 min. Con 1 rebanada de pan.']],
  ['Pescado', 'Merluza en salsa verde con patata', 25, '2 lomos de merluza, 2 patatas medianas en rodajas, 2 dientes de ajo, perejil, medio vaso de caldo de pescado, 1 cucharada de harina, 1 cucharada de aceite.', ['Cuece las patatas 12 min en agua con sal.', 'Dora el ajo picado, añade la harina, y luego el caldo removiendo hasta que espese.', 'Añade la merluza y el perejil: 5-6 min tapado, moviendo la cazuela. Con las patatas.']],
  ['Pescado', 'Bacalao al horno con pimientos', 30, '2 lomos de bacalao desalado, 1 pimiento rojo y 1 verde en tiras, 1 cebolla, 1 cucharada de aceite.', ['Verdura con el aceite 15 min a 200 °C en el horno o el air fryer.', 'Bacalao encima: 10-12 min más. Con patata cocida o pan.']],
  ['Pescado', 'Langostinos al ajillo con arroz', 20, '2 puñados grandes de langostinos pelados (unos 20), 4 dientes de ajo laminados, 1 guindilla opcional, perejil, 1 cucharada de aceite, arroz base (2/3 de vaso).', ['Cuece el arroz.', 'Dora el ajo, añade los langostinos y 3 min hasta que cambien de color. Perejil y sobre el arroz.']],
  ['Pescado', 'Lubina o dorada a la plancha con ensalada templada', 20, '2 lomos de lubina o dorada sin espinas, 2 patatas pequeñas cocidas, ensalada de lechuga, tomate y pimiento, 1 cucharada de aceite, limón.', ['Lomos con la piel hacia abajo 4 min en el grill, vuelta y 2 min más.', 'Patata cocida templada en rodajas, la ensalada y el pescado encima con un chorro de limón.']],
  ['Legumbre', 'Lentejas con verduras y pollo', 30, '1 bote de lentejas cocidas, 1 pechuga en dados pequeños, 1 zanahoria, 1 puerro, 1 pimiento verde, 1 cucharadita de pimentón, 1 vaso de caldo, 1 cucharada de aceite.', ['Sofríe la verdura picada con el aceite 8 min y añade el pollo 5 min.', 'Pimentón, lentejas y caldo: 10 min a fuego suave.']],
  ['Legumbre', 'Garbanzos con espinacas y langostinos', 20, '1 bote de garbanzos cocidos, 1 bolsa de espinacas frescas, 1 puñado grande de langostinos pelados, 2 dientes de ajo, comino, pimentón, 1 cucharada de aceite.', ['Dora el ajo, añade las espinacas y deja que se reduzcan 3 min.', 'Garbanzos con el comino y el pimentón: 5 min. Los langostinos al final, 3 min.']],
  ['Legumbre', 'Alubias blancas con verduras', 25, '1 bote de alubias blancas cocidas, 1 calabacín, 1 pimiento rojo, 1 cebolla, 1 tomate rallado, 1 vaso de caldo, 1 cucharada de aceite. Proteína: 2 huevos cocidos o 1 lata de atún por ración.', ['Sofríe la cebolla y el pimiento 6 min, añade el calabacín y el tomate 5 min.', 'Alubias y caldo: 10 min. Sirve con el huevo o el atún.']],
  ['Legumbre', 'Ensalada de garbanzos, atún y huevo', 10, '1 bote de garbanzos cocidos, 2 latas de atún al natural, 2 huevos cocidos, 1 tomate, medio pimiento rojo, media cebolla, 1 cucharada de aceite, vinagre.', ['Pica la verdura y mezcla con los garbanzos, el atún y el huevo.', 'Aliña justo antes de comer. Ideal para el tupper de verano.']],
  ['Purés y cremas', 'Puré de verduras de la huerta con pollo a la plancha', 35, '2 calabacines, 1 puerro, 2 zanahorias, 1 patata, 600 ml de agua o caldo, 1 cucharada de aceite, sal. Proteína: 2 filetes de pechuga a la plancha.', ['Rehoga el puerro con el aceite 5 min a 120 °C en la Mambo.', 'Resto de verdura y caldo: 25 min a 100 °C. Tritura 1 min subiendo a velocidad 10. Pollo a la plancha al lado.']],
  ['Purés y cremas', 'Crema de calabaza con huevo cocido', 35, 'Media calabaza pequeña pelada en dados, 1 cebolla, 1 zanahoria, 500 ml de caldo, 1 cucharada de aceite, nuez moscada. Proteína: 2 huevos cocidos picados por ración.', ['Rehoga la cebolla 5 min, añade la calabaza, la zanahoria y el caldo: 25 min. Tritura.', 'El huevo picado por encima al servir.']],
  ['Purés y cremas', 'Crema de champiñones con pavo', 30, '2 bandejas de champiñones, 1 cebolla, 1 patata pequeña, 500 ml de caldo, 100 ml de leche, 1 cucharada de aceite. Proteína: 2 filetes de pavo a la plancha.', ['Rehoga la cebolla y los champiñones 8 min.', 'Patata y caldo: 20 min. Añade la leche y tritura. Pavo al lado.']],
  ['Purés y cremas', 'Puré de calabacín y puerro con langostinos', 30, '3 calabacines, 2 puerros, 1 quesito, 500 ml de agua o caldo, 1 cucharada de aceite. Proteína: 1 puñado grande de langostinos salteados con ajo por ración.', ['Rehoga los puerros 5 min, añade el calabacín y el caldo: 20 min. Tritura con el quesito.', 'Los langostinos salteados encima.']],
  ['Purés y cremas', 'Crema de pimiento rojo asado con jamón', 40, '3 pimientos rojos, 1 cebolla, 1 patata, 500 ml de caldo, 1 cucharada de aceite. Proteína: 3 lonchas de jamón picado y 1 huevo cocido por ración.', ['Asa los pimientos 25 min a 190 °C en el air fryer y pélalos.', 'Cebolla rehogada, pimientos, patata y caldo: 15 min. Tritura y pon el jamón y el huevo por encima.']],
  ['Purés y cremas', 'Crema de calabacín con pavo a la plancha', 30, '3 calabacines, 1 cebolla, 1 quesito, 400 ml de agua, 1 cucharada de aceite. Proteína: 2 filetes grandes de pavo a la plancha.', ['Rehoga la cebolla 5 min, añade el calabacín y el agua: 20 min. Tritura con el quesito.', 'Pavo a la plancha al lado, con 1 rebanada de pan.']],
  ['Ensaladas', 'Ensalada campera', 30, '2 patatas cocidas, 3 huevos cocidos, 2 latas de atún al natural, 1 tomate, medio pimiento verde y medio rojo, media cebolla, 1 cucharada de aceite, vinagre, sal.', ['Cuece las patatas con piel 20-25 min en agua con sal. Pela y trocea en templado.', 'Trocea el huevo y la verdura, mezcla con el atún y aliña.']],
  ['Ensaladas', 'Patata cocida con pollo, tomate y pimiento', 30, '2 patatas cocidas, 1 pechuga a la plancha en dados, 2 tomates, 1 pimiento rojo asado o crudo, 1 cucharada de aceite, orégano, sal.', ['Pollo a la plancha 8 min y en dados.', 'Mezcla todo con el aceite y el orégano.']],
  ['Ensaladas', 'Patata con langostinos y salsa de yogur', 30, '2 patatas cocidas, 2 puñados grandes de langostinos cocidos y pelados, lechuga, 1 yogur griego natural, zumo de medio limón, cebollino o perejil, sal.', ['Mezcla el yogur con el limón, la sal y el cebollino: es la salsa.', 'Patata en rodajas sobre la lechuga, los langostinos encima y la salsa.']],
  ['Ensaladas', 'Patata cocida con salmón y huevo', 30, '2 patatas cocidas, 2 lomos de salmón al air fryer (10 min a 190 °C) o 100 g de salmón ahumado, 2 huevos cocidos, lechuga, eneldo, limón.', ['Desmenuza el salmón.', 'Monta la patata, el huevo y el salmón sobre la lechuga con limón y eneldo. Sin aceite: el salmón ya lleva grasa.']],
  ['Ensaladas', 'Ensalada completa de atún y huevo', 10, '1 bolsa de lechugas, 2 tomates, 2 latas de atún al natural, 4 huevos cocidos, 1 lata pequeña de maíz, 1 cucharada de aceite, vinagre. Con 1 rebanada de pan por ración.', ['Monta todo en el bol o el tupper y aliña al comer.']],
  ['Huevos', 'Tortilla de patata y calabacín al horno', 40, '6 huevos, 2 patatas medianas en láminas finas, 1 calabacín en láminas, media cebolla, 1 cucharada de aceite, sal.', ['Patata, calabacín y cebolla con el aceite y sal: 18 min a 190 °C en el air fryer, removiendo a mitad.', 'Mezcla con los huevos batidos, pon en un molde y 12-15 min a 180 °C, hasta que cuaje. Con ensalada.']],
  ['Huevos', 'Revuelto de champiñones y gambas', 15, '5 huevos, 1 bandeja de champiñones laminados, 1 puñado grande de gambas peladas, 2 dientes de ajo, perejil, 1 cucharada de aceite. Con 1 rebanada de pan por ración.', ['Dora el ajo, añade los champiñones 5 min y las gambas 2 min.', 'A fuego bajo, los huevos batidos removiendo hasta que cuajen jugosos. Para el tupper, mejor la tortilla.']],
  ['Víspera de salida', 'Pasta con atún y tomate', 20, '1 vaso de pasta en crudo (más que otros días: es la carga para la salida), 2 latas grandes de atún al natural, 1 bote de tomate triturado, 1 cebolla, 1 cucharada de aceite, orégano.', ['Cuece la pasta según el paquete.', 'Sofríe la cebolla 5 min, añade el tomate y el orégano 10 min y el atún al final. Mezcla con la pasta.']],
  ['Víspera de salida', 'Pasta boloñesa de ternera', 30, '1 vaso de pasta en crudo, 300 g de carne picada magra, 1 bote de tomate triturado, 1 cebolla, 1 zanahoria, 1 cucharada de aceite, orégano.', ['Sofríe la cebolla y la zanahoria picadas 6 min, añade la carne y 5 min más.', 'Tomate y orégano: 15 min a fuego suave. Con la pasta cocida.']],
];
