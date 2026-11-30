// Cuándo tomar aire y cuándo soltarlo en cada ejercicio, ligado a la fase del movimiento.
// Regla general (ACE, ACSM): suelta el aire en el esfuerzo (subir, empujar, tirar, girar),
// tómalo al volver o al bajar con control, y no aguantes nunca el aire.
// En posturas y estiramientos: toma aire para crecer o alargarte y suéltalo para relajar o profundizar sin forzar.
// Cada entrada: { toma: 'cuándo tomar aire', suelta: 'cuándo soltarlo', nota?: 'aviso extra' }.

// Posiciones de fuerza que se aguantan quietas (planchas, isométricos).
const AGUANTE = {
  toma: 'por la nariz, corto, sin aflojar la tripa',
  suelta: 'por la boca, despacio, como si soplaras una vela sin apagarla',
  nota: 'Sigue respirando todo el rato: no aguantes el aire mientras mantienes la posición.',
};

// Posturas de yoga y estiramientos sostenidos.
const ESTIRA = (toma, suelta) => ({ toma, suelta, nota: 'Respira por la nariz, lento, sin forzar ni rebotar.' });

export const AIRE = {
  // ───── Calentamiento y movilidad ─────
  marcha: { toma: 'por la nariz durante dos pasos', suelta: 'durante los dos pasos siguientes; si te cuesta, por la boca' },
  'circulos-brazos': { toma: 'mientras los brazos suben por delante', suelta: 'mientras bajan por detrás' },
  'gato-vaca': { toma: 'al abrir el pecho y mirar al frente (vaca)', suelta: 'al redondear la espalda hacia el techo (gato)' },
  'rotacion-toracica': { toma: 'con las manos juntas, antes de abrir', suelta: 'mientras abres el brazo hacia el otro lado' },
  'rotacion-tronco-pie': { toma: 'al pasar por el centro', suelta: 'al girar hacia cada lado' },
  'rotacion-hombros': { toma: 'al subir los hombros hacia las orejas', suelta: 'al llevarlos atrás y abajo' },
  'balanceo-piernas': { toma: 'cuando la pierna va hacia atrás', suelta: 'cuando va hacia delante' },
  'circulos-cadera': { toma: 'durante media vuelta', suelta: 'durante la otra media vuelta' },
  gusano: { toma: 'con normalidad mientras caminas con las manos', suelta: 'al doblarte para bajar las manos al suelo' },
  munecas: { toma: 'al volver el peso hacia atrás', suelta: 'al llevar el peso hacia delante sobre las manos' },

  // ───── Piernas ─────
  'levantarse-silla': { toma: 'al bajar hacia la silla', suelta: 'al levantarte' },
  sentadilla: { toma: 'al bajar', suelta: 'al subir' },
  'zancada-atras': { toma: 'al bajar la rodilla hacia el suelo', suelta: 'al empujar para volver' },
  bulgara: { toma: 'al bajar', suelta: 'al subir' },
  'sentadilla-pared': AGUANTE,
  'elevacion-talones': { toma: 'al bajar los talones', suelta: 'al subir de puntillas' },
  puente: { toma: 'al bajar la cadera', suelta: 'al subir la cadera' },
  'peso-muerto-botellas': { toma: 'al inclinarte hacia delante', suelta: 'al volver a ponerte de pie' },
  'zancada-rotacion': { toma: 'al bajar a la zancada', suelta: 'al girar el tronco' },

  // ───── Empuje y tirón ─────
  'flexiones-pared': { toma: 'al acercar el pecho a la pared', suelta: 'al empujar para alejarte' },
  'flexiones-inclinadas': { toma: 'al bajar el pecho hacia la silla', suelta: 'al empujar hacia arriba' },
  'flexiones-rodillas': { toma: 'al bajar el pecho', suelta: 'al empujar hacia arriba' },
  flexiones: { toma: 'al bajar el pecho', suelta: 'al empujar hacia arriba' },
  'flexiones-pike': { toma: 'al bajar la cabeza hacia el suelo', suelta: 'al empujar hacia arriba' },
  'fondos-silla': { toma: 'al bajar', suelta: 'al empujar para subir' },
  'remo-botellas': { toma: 'al bajar las botellas', suelta: 'al tirar de ellas hacia la cintura' },
  'remo-toalla': AGUANTE,
  superman: { toma: 'al bajar brazos y piernas', suelta: 'al levantarlos' },

  // ───── Core ─────
  plancha: AGUANTE,
  'plancha-lateral': AGUANTE,
  'bicho-muerto': { toma: 'al volver brazo y pierna al centro', suelta: 'mientras estiras brazo y pierna' },
  hollow: AGUANTE,
  'elevaciones-sentado': { toma: 'al bajar las piernas', suelta: 'al subirlas' },
  'activacion-transverso': { toma: 'con la tripa relajada, antes de empezar', suelta: 'mientras metes el ombligo', nota: 'Mientras aguantas los 5 segundos, sigue respirando suave.' },
  'plancha-pared': AGUANTE,
  'plancha-alta': AGUANTE,
  'plancha-toques-hombro': { toma: 'al volver a apoyar la mano', suelta: 'al tocar el hombro' },
  'pajaro-perro': { toma: 'al volver a cuatro apoyos', suelta: 'al estirar brazo y pierna' },
  crunch: { toma: 'al bajar', suelta: 'al despegar cabeza y hombros' },
  'crunch-silla': { toma: 'al bajar', suelta: 'al despegar cabeza y hombros' },
  'crunch-botella': { toma: 'al bajar', suelta: 'al despegar cabeza y hombros' },
  'abdominal-completo': { toma: 'arriba, ya sentado', suelta: 'al subir enrollando y otra vez al bajar' },
  'roll-up': { toma: 'al levantar los brazos hacia el techo', suelta: 'mientras enrollas la espalda y al bajar' },
  barca: AGUANTE,
  navaja: { toma: 'al bajar', suelta: 'al subir tronco y piernas' },
  'toques-pies': { toma: 'al subir la pierna', suelta: 'al bajar el pie hacia el suelo' },
  'crunch-inverso': { toma: 'al volver a la mesa', suelta: 'al llevar las rodillas al pecho' },
  'elevacion-piernas': { toma: 'al bajar las piernas', suelta: 'al subirlas' },
  tijeras: { toma: 'durante dos patadas', suelta: 'durante las dos siguientes' },
  'toques-talon': { toma: 'al pasar por el centro', suelta: 'en cada toque de talón' },
  'crunch-cruzado': { toma: 'al bajar', suelta: 'al subir girando hacia la rodilla' },
  bicicleta: { toma: 'al pasar por el centro', suelta: 'en cada giro hacia la rodilla' },
  'giro-ruso': { toma: 'al pasar por el centro', suelta: 'al girar hacia cada lado' },
  'crunch-de-pie': { toma: 'al volver', suelta: 'al acercar codo y rodilla' },
  'lenador-botella': { toma: 'al bajar la botella', suelta: 'al subirla en diagonal' },
  'inclinacion-lateral': { toma: 'al inclinarte', suelta: 'al volver a enderezarte' },
  'plancha-lateral-rodillas': AGUANTE,
  'puente-marcha': { toma: 'al apoyar el pie', suelta: 'al levantar cada pie' },

  // ───── Pilates ─────
  natacion: { toma: 'durante cuatro aleteos', suelta: 'durante los cuatro siguientes' },
  cien: { toma: 'durante cinco bombeos de brazos', suelta: 'durante los cinco siguientes' },
  'roll-down-toalla': { toma: 'arriba, antes de empezar', suelta: 'mientras bajas enrollando la espalda' },
  'pierna-lateral': { toma: 'al bajar la pierna', suelta: 'al subirla' },
  'circulos-pierna': { toma: 'durante la primera media vuelta', suelta: 'durante la otra media' },

  // ───── Funcional / cardio ─────
  'paso-lateral': { toma: 'en un paso hacia un lado', suelta: 'en el paso hacia el otro' },
  'rodillas-alternas': { toma: 'al bajar la pierna', suelta: 'al subir la rodilla' },
  escalador: { toma: 'al llevar la pierna atrás', suelta: 'al acercar cada rodilla al pecho' },
  'jumping-jacks': { toma: 'durante dos saltos', suelta: 'durante los dos siguientes', nota: 'Si te falta el aire, baja el ritmo hasta poder hablar.' },
  'sentadilla-salto': { toma: 'al bajar', suelta: 'al saltar' },
  burpee: { toma: 'al agacharte y al recoger los pies', suelta: 'al llevar los pies atrás y al saltar' },
  'burpee-sin-salto': { toma: 'al agacharte y al recoger los pies', suelta: 'al llegar a la plancha y al estirarte' },
  'sentadilla-press-botellas': { toma: 'al bajar', suelta: 'al subir y empujar las botellas hacia arriba' },

  // ───── Yoga ─────
  montana: ESTIRA('en unos 4 tiempos, creciendo desde la coronilla', 'en 4 a 6 tiempos, relajando los hombros'),
  'perro-abajo': ESTIRA('alargando la espalda de las manos a la cadera', 'llevando el pecho un poco hacia los muslos'),
  'guerrero-2': ESTIRA('alargando los brazos hacia los lados', 'asentando las piernas y bajando un poco la cadera'),
  'guerrero-1': ESTIRA('creciendo hacia arriba con los brazos', 'bajando un poco la cadera'),
  'guerrero-3-pared': ESTIRA('alargándote de las manos al talón', 'manteniendo la cadera a la misma altura'),
  arbol: ESTIRA('creciendo hacia arriba, mirada en un punto fijo', 'aflojando los hombros'),
  'silla-yoga': ESTIRA('alargando los brazos hacia arriba', 'sentándote un poco más atrás'),
  triangulo: ESTIRA('alargando el tronco', 'alargando los costados y abriendo el pecho'),
  cobra: { toma: 'al subir el pecho', suelta: 'al bajar' },
  esfinge: ESTIRA('abriendo el pecho hacia delante', 'sin apretar la zona lumbar'),
  nino: ESTIRA('notando cómo se abre la espalda', 'dejando que la cadera pese hacia los talones'),
  relajacion: { toma: 'de forma natural, sin controlarla', suelta: 'un poco más largo, notando cómo el cuerpo pesa' },
  respiracion: { toma: 'por la nariz en 4 tiempos, notando cómo se hincha la tripa', suelta: 'en 6 tiempos, despacio' },
  'equilibrio-pierna': ESTIRA('mirando un punto fijo delante de ti', 'aflojando los hombros'),
  'sentadilla-profunda': ESTIRA('alargando la espalda', 'relajando un poco la cadera hacia abajo'),
  'torsion-sentado': ESTIRA('creciendo hacia arriba', 'girando un poco más, sin forzar'),
  'estocada-baja': ESTIRA('alargando la espalda', 'dejando bajar un poco la cadera'),

  // ───── Estiramientos ─────
  'isquios-toalla': ESTIRA('manteniendo la pierna quieta', 'dejando que la pierna ceda un poco hacia ti'),
  'isquios-sin': ESTIRA('alargando la espalda', 'inclinándote un poco más'),
  'isquios-sentado': ESTIRA('alargando la espalda', 'inclinándote un poco más hacia las piernas'),
  cuadriceps: ESTIRA('manteniéndote alto', 'acercando un poco el talón al glúteo'),
  'flexor-cadera': ESTIRA('creciendo hacia arriba', 'llevando la cadera un poco hacia delante'),
  'pectoral-pared': ESTIRA('notando cómo se abre el pecho', 'girando un poco más el cuerpo hacia fuera'),
  'pectoral-toalla': ESTIRA('notando cómo se abre el pecho', 'alejando un poco más las manos de la espalda'),
  'figura-4': ESTIRA('manteniendo la espalda larga', 'aflojando el glúteo y acercando un poco la pierna'),
  'gemelos-pared': ESTIRA('con el talón de atrás en el suelo', 'llevando la cadera un poco hacia la pared'),
  'gemelos-toalla': ESTIRA('manteniendo la espalda alta', 'tirando suave de la toalla hacia ti'),
  'cuello-lateral': ESTIRA('creciendo desde la coronilla', 'dejando caer un poco más el hombro contrario'),
  mariposa: ESTIRA('alargando la espalda', 'dejando caer las rodillas sin empujarlas'),
  'estira-triceps': ESTIRA('manteniéndote alto', 'aflojando el hombro y el codo'),

  // ───── Gimnasia deportiva ─────
  croqueta: { toma: 'antes de empezar a rodar', suelta: 'mientras ruedas' },
  'balanceo-atras': { toma: 'al volver hacia delante', suelta: 'al rodar hacia atrás' },
  'plancha-pies-pared': AGUANTE,
  'vertical-pared': AGUANTE,
  'patadas-burro': { toma: 'al apoyar las manos', suelta: 'al impulsarte con las piernas' },
  'salto-extension': { toma: 'al agacharte para coger impulso', suelta: 'al saltar' },
  avion: ESTIRA('mirando un punto fijo en el suelo', 'manteniendo la línea de la cabeza al talón'),
  'puente-completo': { toma: 'tumbado, con las manos ya colocadas', suelta: 'al empujar para subir', nota: 'Arriba, sigue respirando: no aguantes el aire dentro del puente.' },

  // ───── Malabares: trucos con un momento claro de lanzamiento ─────
  'mb-flash': { toma: 'mientras haces la cascada', suelta: 'al lanzar las tres altas' },
  'mb-531': { toma: 'en los lanzamientos bajos', suelta: 'en el lanzamiento alto' },
  'fs-media-vuelta': { toma: 'mientras golpeas con calma', suelta: 'al lanzar el palo' },
  'fs-vuelta': { toma: 'mientras golpeas con calma', suelta: 'al lanzar el palo' },
  'fs-lanzamiento': { toma: 'mientras golpeas con calma', suelta: 'al lanzar el palo' },
};

// Malabares por objeto: respiración tranquila al ritmo del truco.
const AIRE_MALABARES = {
  pelotas: { toma: 'por la nariz durante dos lanzamientos', suelta: 'durante los dos siguientes, con los hombros sueltos', nota: 'Si te das cuenta de que aguantas el aire, para, suelta los hombros y vuelve a empezar.' },
  flowerstick: { toma: 'por la nariz durante dos golpes', suelta: 'durante los dos siguientes, con los hombros sueltos', nota: 'Si te das cuenta de que aguantas el aire, para, suelta los hombros y vuelve a empezar.' },
  panuelos: { toma: 'mientras el pañuelo sube', suelta: 'mientras cae despacio', nota: 'Deja que el ritmo lento del pañuelo marque tu respiración.' },
};

// Asigna a cada ejercicio su indicación «aire» (si faltara, la ficha muestra el texto «respira»).
export function aplicarAire(ejercicios) {
  for (const e of ejercicios) {
    e.aire = AIRE[e.id] || (e.objeto && AIRE_MALABARES[e.objeto]) || null;
  }
}

// Frase corta para tenerla a la vista durante la sesión.
export function aireCorto(ej) {
  const a = ej.aire;
  if (!a) return ej.respira || '';
  return `Toma aire ${a.toma}; suéltalo ${a.suelta}.`;
}
