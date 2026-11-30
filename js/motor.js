// Motor de sesiones: elige ejercicios, series, repeticiones y descansos
// según modalidad, objetivo, nivel, tiempo, material y la opción sin saltos.
import { EJERCICIOS, POR_ID } from './ejercicios.js';
import { tieneDemo } from './demos.js';
import { OBJETOS } from './malabares.js';

export const MODALIDADES = {
  pilates: { nombre: 'Pilates', sereno: false },
  funcional: { nombre: 'Funcional', sereno: false },
  calistenia: { nombre: 'Calistenia', sereno: false },
  yoga: { nombre: 'Yoga', sereno: true },
  gimnasia: { nombre: 'Gimnasia general', sereno: false },
  stretching: { nombre: 'Stretching', sereno: true },
  acrobacia: { nombre: 'Gimnasia deportiva', sereno: false },
  core: { nombre: 'Core (abdominales)', sereno: false },
  malabares: { nombre: 'Malabares', sereno: false, habilidad: true },
};

export const OBJETIVOS = {
  masa: 'Ganar masa muscular',
  fuerza: 'Ganar fuerza',
  definicion: 'Mejorar la definición muscular',
  resistencia: 'Mejorar la resistencia',
  movilidad: 'Ganar movilidad',
  activo: 'Mantenerme activo',
};

export const NIVELES = { 1: 'Principiante', 2: 'Intermedio', 3: 'Avanzado' };

export const MATERIALES = {
  pared: 'Pared',
  silla: 'Silla firme sin ruedas',
  toalla: 'Toalla',
  botellas: 'Botellas de agua',
};

export const PREPARACION = 5; // cuenta atrás antes de cada ejercicio por tiempo (s)
const MONTAJE_REPS = 4; // segundos para colocarse en un ejercicio por repeticiones

// Orden de patrones del bloque principal según la modalidad.
const ESTRUCTURA = {
  calistenia: ['piernas', 'empuje', 'core', 'gluteo', 'tiron', 'espalda', 'piernas', 'empuje', 'core', 'gemelos'],
  funcional: ['piernas', 'cardio', 'empuje', 'gluteo', 'cardio', 'tiron', 'core', 'piernas', 'cardio'],
  pilates: ['core', 'gluteo', 'espalda', 'core', 'cadera', 'gluteo', 'empuje', 'core', 'columna'],
  gimnasia: ['piernas', 'cardio', 'empuje', 'tiron', 'core', 'gluteo', 'equilibrio', 'cardio', 'gemelos', 'espalda'],
  yoga: ['yoga-de-pie', 'yoga-de-pie', 'equilibrio', 'yoga-suelo', 'yoga-de-pie', 'yoga-suelo', 'estira-pierna-delante', 'estira-gluteo', 'columna', 'estira-ingle'],
  acrobacia: ['core', 'invertida', 'rodar', 'equilibrio', 'espalda', 'flex', 'impulso', 'empuje', 'estira-pierna-delante', 'invertida', 'estira-pierna-atras', 'core'],
  core: ['core-estable', 'core-frontal', 'core-oblicuos', 'core-inferior', 'core-lumbar', 'core-estable', 'core-oblicuos', 'core-frontal', 'core-inferior', 'core-lumbar'],
  stretching: ['estira-pierna-atras', 'estira-pierna-delante', 'estira-gluteo', 'estira-pecho', 'estira-gemelo', 'columna', 'estira-ingle', 'estira-cuello', 'yoga-suelo'],
};

// Con el objetivo «movilidad» en modalidades de fuerza, se priorizan
// movimientos amplios y controlados.
const ESTRUCTURA_MOVILIDAD = ['columna', 'piernas', 'estira-pierna-delante', 'cadera', 'gluteo', 'estira-pierna-atras', 'yoga-suelo', 'estira-pecho', 'espalda', 'estira-gluteo'];

const BLOQUE_EXTRA = {
  fuerza: ['piernas', 'empuje', 'gluteo', 'tiron', 'core'],
  cardio: ['cardio', 'piernas', 'cardio', 'core'],
};

// Parámetros por objetivo.
const OBJ = {
  masa: { series: 3, reps: 'alto', descanso: 60, formato: 'series' },
  fuerza: { series: 3, reps: 'bajo', descanso: 90, formato: 'series', variantes: 'dificil' },
  definicion: { series: 3, reps: 'medio', descanso: 45, formato: 'series' },
  resistencia: { series: 3, trabajo: [30, 40, 45], descanso: 20, formato: 'circuito' },
  movilidad: { series: 1, reps: 'medio', descanso: 10, formato: 'flujo', holdExtra: 1.3 },
  activo: { series: 2, trabajo: [30, 35, 40], descanso: 20, formato: 'circuito' },
};

export function materialOk(ej, material) {
  return ej.material.every((m) => material.includes(m));
}

// Un ejercicio sin demostración autorizada queda pendiente de publicación.
export function publicado(ej) {
  return tieneDemo(ej.id);
}

export function compatible(ej, prefs) {
  return publicado(ej) && materialOk(ej, prefs.material) && !(prefs.sinSaltos && ej.saltos);
}

function candidatos(patron, prefs, modalidad, usados) {
  return EJERCICIOS.filter(
    (e) => (e.patron === patron || e.zona === patron) && (!modalidad || e.mods.includes(modalidad)) && compatible(e, prefs) && !usados.has(e.id),
  );
}

// Elige el ejercicio más adecuado al nivel (y al objetivo fuerza, el más exigente posible).
function elegir(lista, prefs, preferirDificil) {
  if (!lista.length) return null;
  const aptos = lista.filter((e) => e.nivel <= prefs.nivel);
  const base = aptos.length ? aptos : lista.slice().sort((a, b) => a.nivel - b.nivel).slice(0, 1);
  const orden = base.slice().sort((a, b) => (preferirDificil ? b.nivel - a.nivel : Math.abs(a.nivel - prefs.nivel) - Math.abs(b.nivel - prefs.nivel)));
  // variedad: entre los igual de buenos, uno al azar
  const mejor = orden[0].nivel;
  const empatados = orden.filter((e) => e.nivel === mejor);
  return empatados[Math.floor(prefs.azar() * empatados.length)];
}

function ajusteNivel(n) {
  return n === 1 ? -2 : n === 3 ? 2 : 0;
}

// Crea la prescripción (series, reps o segundos, descanso) de un ejercicio.
function prescribir(ej, prefs, ctx) {
  const o = OBJ[prefs.objetivo];
  const sereno = MODALIDADES[ctx.modalidad]?.sereno;
  const item = { id: ej.id, modo: ej.modo, series: ctx.series ?? o.series, descanso: o.descanso, lados: !!ej.lados };

  if (ctx.bloque !== 'principal') {
    item.series = 1;
    item.descanso = 8;
  }
  if (sereno && ctx.bloque === 'principal' && !ctx.extra) {
    item.series = prefs.objetivo === 'movilidad' || prefs.objetivo === 'activo' ? 1 : Math.min(item.series, 2);
    item.descanso = 8;
  }
  if (ctx.modalidad === 'pilates' && ctx.bloque === 'principal' && !['masa', 'fuerza'].includes(prefs.objetivo)) {
    item.descanso = Math.min(item.descanso, 15);
    item.series = Math.min(item.series, 2);
  }
  if (prefs.nivel === 1 && item.descanso > 15) item.descanso += 15;

  const circuito = o.formato === 'circuito' && ctx.bloque === 'principal' && !sereno;
  if (circuito && ej.tipo !== 'estiramiento') {
    item.modo = 'tiempo';
    item.seg = o.trabajo[prefs.nivel - 1];
    if (ej.lados) item.seg = Math.round(item.seg / 2 / 5) * 5;
  } else if (ej.modo === 'tiempo') {
    let seg = ej.seg;
    if (ej.tipo === 'estiramiento' || ej.tipo === 'movilidad') seg *= o.holdExtra || 1;
    if (ej.tipo === 'fuerza' || ej.tipo === 'cardio') seg += ajusteNivel(prefs.nivel) * 5;
    item.seg = Math.max(15, Math.round(seg / 5) * 5);
    if (ctx.bloque !== 'principal') {
      const tope = prefs.minutos <= 10 ? (ej.lados ? 15 : 25) : ej.lados ? 25 : 40;
      item.seg = Math.max(15, Math.min(item.seg, tope));
    }
  } else {
    const [a, b] = ej.reps;
    const r = { alto: b, bajo: a, medio: Math.round((a + b) / 2) }[o.reps || 'medio'];
    item.reps = Math.max(4, r + ajusteNivel(prefs.nivel));
  }
  return item;
}

export function duracionItem(it) {
  const ej = POR_ID[it.id];
  const lados = it.lados ? 2 : 1;
  const trabajo = it.modo === 'tiempo' ? PREPARACION + it.seg * lados : MONTAJE_REPS + it.reps * ej.segRep * lados;
  return trabajo * it.series + it.descanso * it.series;
}

export function duracionSesion(s) {
  const total = s.bloques.flatMap((b) => b.items).reduce((t, it) => t + duracionItem(it), 0);
  // el último descanso no cuenta
  const ultimo = s.bloques.at(-1)?.items.at(-1);
  return total - (ultimo ? ultimo.descanso : 0);
}

// Avisos cuando la combinación tiene límites (una frase cada uno).
export function avisos(prefs) {
  const a = [];
  const m = prefs.modalidad;
  if (m === 'malabares') {
    const o = OBJETOS[prefs.objeto] || OBJETOS.pelotas;
    a.push({ texto: `Necesitas: ${o.material}` });
    if (prefs.minutos <= 5) a.push({ texto: 'En 5 minutos da tiempo a practicar un truco; para aprender uno nuevo funcionan mejor 10 o 20 minutos.' });
    return a;
  }
  const sereno = m === 'yoga' || m === 'stretching';
  if (sereno && (prefs.objetivo === 'masa' || prefs.objetivo === 'fuerza'))
    a.push({ texto: `El ${MODALIDADES[m].nombre.toLowerCase()} por sí solo no da estímulo suficiente para ${prefs.objetivo === 'masa' ? 'ganar músculo' : 'ganar fuerza'}; puedes añadir un bloque de fuerza.`, ofrece: 'fuerza' });
  if (m === 'pilates' && prefs.objetivo === 'masa')
    a.push({ texto: 'El pilates fortalece, pero para ganar masa muscular conviene sumar un bloque de fuerza con más carga.', ofrece: 'fuerza' });
  if (m === 'stretching' && prefs.objetivo === 'resistencia')
    a.push({ texto: 'El stretching no mejora la resistencia cardiovascular; puedes añadir un bloque de cardio suave.', ofrece: 'cardio' });
  if (m === 'core')
    a.push({ texto: 'Los abdominales fortalecen el tronco y protegen la espalda, pero no queman la grasa de la tripa por sí solos: eso depende de la alimentación y la actividad general.' });
  if (m === 'core' && prefs.objetivo === 'movilidad')
    a.push({ texto: 'Core se centra en fuerza y control del tronco; para ganar movilidad funcionan mejor yoga o stretching.' });
  if (m === 'acrobacia')
    a.push({ texto: 'Las volteretas, la rueda lateral y los mortales necesitan colchoneta y alguien que te ayude al principio; aquí trabajamos las bases seguras para llegar a ellos.' });
  if (m === 'acrobacia' && !prefs.material.includes('pared'))
    a.push({ texto: 'Con una pared libre podrás practicar las posiciones invertidas, la base de la vertical.' });
  if (prefs.objetivo === 'definicion')
    a.push({ texto: 'La definición depende sobre todo de la alimentación y el descanso; aquí entrenamos fuerza para conservar músculo, no prometemos resultados por hacer muchas repeticiones.' });
  if ((prefs.objetivo === 'masa' || prefs.objetivo === 'fuerza') && prefs.minutos <= 5)
    a.push({ texto: 'Con 5 minutos el estímulo es pequeño; para ganar músculo o fuerza funcionan mejor sesiones de 20 o 30 minutos.' });
  if (prefs.objetivo === 'masa' && !prefs.material.includes('botellas') && !sereno)
    a.push({ texto: 'Sin carga extra progresaremos con más repeticiones y variantes más exigentes; unas botellas de agua te darían más margen.' });
  if (prefs.objetivo === 'resistencia' && prefs.sinSaltos && (m === 'funcional' || m === 'gimnasia'))
    a.push({ texto: 'Sin saltos, el cardio será de bajo impacto: subirá menos el pulso, pero sigue mejorando la resistencia.' });
  return a;
}

// Ajustes a partir del historial: repeticiones reales y sensaciones por serie,
// y valoración global de la última sesión de la misma modalidad.
export function ajustesDesdeHistorial(prefs, historial = []) {
  const porEj = {};
  for (const ses of historial) {
    for (const it of ses.items || []) {
      if (!it.registro?.length) continue;
      if (!porEj[it.id] || porEj[it.id].fecha < ses.fecha) porEj[it.id] = { fecha: ses.fecha, item: it };
    }
  }
  const ultima = historial.filter((s) => s.prefs?.modalidad === prefs.modalidad).sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  return { porEj, valoracion: ultima?.valoracion || null };
}

export function sugerenciaProgreso(it, previo, prefs) {
  // solo se compara con un registro del mismo tipo (repeticiones con repeticiones, tiempo con tiempo)
  if (!previo || previo.item.modo !== it.modo) return null;
  const valido = previo.item.registro.every((r) => (it.modo === 'reps' ? Number.isFinite(r.reps) : Number.isFinite(r.seg)));
  if (!valido) return null;
  const ej = POR_ID[it.id];
  const reg = previo.item.registro;
  const sens = reg.map((r) => r.sensacion);
  const meta = previo.item.reps ?? previo.item.seg;
  const hechas = reg.map((r) => r.reps ?? r.seg ?? 0);
  const llego = hechas.every((h) => h >= meta);
  const unidad = it.modo === 'tiempo' ? 's' : ' rep.';
  const paso = it.modo === 'tiempo' ? 5 : prefs.objetivo === 'fuerza' ? 1 : 2;

  if (sens.includes('dificil')) {
    const facil = ej.masFacil && POR_ID[ej.masFacil];
    const nuevaMeta = Math.max(it.modo === 'tiempo' ? 15 : 4, Math.round(Math.min(...hechas, meta)));
    return {
      texto: facil && compatible(facil, prefs)
        ? `La última vez te costó demasiado: bajamos a ${nuevaMeta}${unidad} o puedes pasar a «${facil.nombre}».`
        : `La última vez te costó demasiado: bajamos a ${nuevaMeta}${unidad}.`,
      meta: nuevaMeta, cambiarA: facil && compatible(facil, prefs) ? facil.id : null,
    };
  }
  if (sens.every((s) => s === 'facil') && llego) {
    const dificil = ej.masDificil && POR_ID[ej.masDificil];
    if (dificil && compatible(dificil, prefs) && (prefs.objetivo === 'masa' || prefs.objetivo === 'fuerza'))
      return { texto: `Te resultó fácil: prueba la variante más exigente, «${dificil.nombre}».`, meta: meta + paso, cambiarA: dificil.id };
    if (ej.carga && prefs.material.includes('botellas') && (prefs.objetivo === 'masa' || prefs.objetivo === 'fuerza'))
      return { texto: 'Te resultó fácil: añade algo de carga (botellas más llenas o más grandes).', meta };
    return { texto: `Te resultó fácil: sube a ${meta + paso}${unidad}.`, meta: meta + paso };
  }
  if (sens.every((s) => s !== 'dificil') && llego) {
    const nueva = it.modo === 'tiempo' ? meta + 5 : meta + 1;
    return { texto: `Vas bien: prueba ${nueva}${unidad} si te salen con buena postura.`, meta: nueva };
  }
  // no llegó a la meta pero sin «demasiado difícil»: mantener la meta
  return { texto: `La última vez hiciste ${hechas.join(', ')}${unidad}: mantenemos la meta de ${meta}${unidad}.`, meta };
}

function rng(semilla) {
  let s = semilla >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Construye la sesión completa.
export function crearSesion(prefsIn, historial = [], semilla = Date.now()) {
  if (prefsIn.modalidad === 'malabares') return crearSesionMalabares(prefsIn, historial);
  const prefs = { ...prefsIn, azar: rng(semilla) };
  const m = prefs.modalidad;
  const T = prefs.minutos * 60;
  const sereno = MODALIDADES[m].sereno;
  const usados = new Set();
  const { porEj, valoracion } = ajustesDesdeHistorial(prefs, historial);
  const preferirDificil = OBJ[prefs.objetivo].variantes === 'dificil';

  // Series con las que se construye el bloque; luego ajustarTiempo las sube o baja.
  const seriesIniciales = Math.max(1, Math.min(OBJ[prefs.objetivo].series, prefs.minutos <= 5 ? 1 : prefs.minutos <= 10 ? 2 : 2));

  // Calentamiento y vuelta a la calma
  const tCal = prefs.minutos <= 5 ? 35 : Math.round(T * 0.12);
  const tCalma = prefs.minutos <= 5 ? 35 : Math.round(T * 0.1);

  const bloque = (nombre, tipo, patrones, tiempo, opts = {}) => {
    const items = [];
    const b = { nombre, tipo, items };
    let i = 0;
    let vueltas = 0;
    const s = { bloques: [b] };
    while (vueltas < 3) {
      const patron = patrones[i % patrones.length];
      const mod = 'modalidad' in opts ? opts.modalidad : m;
      const ej = elegir(candidatos(patron, prefs, mod, usados), prefs, preferirDificil && tipo === 'principal')
        || null;
      i++;
      if (i % patrones.length === 0) vueltas++;
      if (!ej) continue;
      const it = prescribir(ej, prefs, { bloque: tipo, modalidad: m, extra: opts.extra, series: tipo === 'principal' ? seriesIniciales : undefined });
      if (opts.extra) it.extra = true;
      items.push(it);
      const d = duracionSesion(s);
      if (d > tiempo * 1.05 && items.length > 1) {
        items.pop();
        break;
      }
      usados.add(ej.id);
      if (d >= tiempo * 0.95) break;
    }
    b.patrones = patrones;
    b.opts = opts;
    return b;
  };

  // Añade un ejercicio más a un bloque si cabe en el tiempo total.
  const anadir = (b, sesion) => {
    for (const patron of b.patrones) {
      const mod = 'modalidad' in b.opts ? b.opts.modalidad : m;
      const ej = elegir(candidatos(patron, prefs, mod, usados), prefs, preferirDificil);
      if (!ej) continue;
      const it = prescribir(ej, prefs, { bloque: 'principal', modalidad: m, extra: b.opts.extra, series: 1 });
      if (b.opts.extra) it.extra = true;
      b.items.push(it);
      if (duracionSesion(sesion) <= T * 1.03) { usados.add(ej.id); return true; }
      b.items.pop();
    }
    return false;
  };

  const calPatrones = sereno ? (m === 'yoga' ? ['yoga-de-pie', 'columna'] : ['columna', 'estira-cuello'])
    : m === 'pilates' ? ['columna', 'columna'] : ['calentar', 'calentar', 'columna'];
  const calmaPatrones = m === 'core' ? ['yoga-suelo', 'relajar'] : sereno || m === 'pilates' ? ['relajar'] : ['estira-pierna-atras', 'estira-pecho', 'estira-pierna-delante', 'relajar'];

  const bloques = [];
  bloques.push(bloque('Calentamiento', 'calentamiento', calPatrones, tCal));
  const calma = bloque('Vuelta a la calma', 'calma', calmaPatrones, tCalma);

  let tPrincipal = T - tCal - tCalma;
  const extra = prefs.bloqueExtra && avisos(prefs).some((a) => a.ofrece === prefs.bloqueExtra) ? prefs.bloqueExtra : null;
  let bloqueExtra = null;
  if (extra) {
    const tExtra = Math.round(tPrincipal * 0.45);
    tPrincipal -= tExtra;
    const objetivoExtra = extra === 'fuerza' ? prefs.objetivo : 'resistencia';
    const p2 = { ...prefs, objetivo: objetivoExtra };
    const prev = prefs.objetivo;
    prefs.objetivo = objetivoExtra;
    bloqueExtra = bloque(extra === 'fuerza' ? 'Bloque de fuerza' : 'Bloque de cardio', 'principal', BLOQUE_EXTRA[extra], tExtra, { modalidad: null, extra: true });
    prefs.objetivo = prev;
    void p2;
  }

  const principal = bloque(sereno ? 'Secuencia' : m === 'funcional' && OBJ[prefs.objetivo].formato === 'circuito' ? 'Circuito' : 'Bloque principal', 'principal', prefs.objetivo === 'movilidad' && !sereno && !['pilates', 'acrobacia', 'core'].includes(m) ? ESTRUCTURA_MOVILIDAD : ESTRUCTURA[m], tPrincipal);
  bloques.push(principal);
  if (bloqueExtra) bloques.push(bloqueExtra);
  bloques.push(calma);

  const sesion = { creada: new Date().toISOString(), prefs: { ...prefsIn }, bloques, ajustes: [] };

  // Progresión por ejercicio (historial) y por valoración global
  for (const b of bloques) {
    for (const it of b.items) {
      const sug = b.tipo === 'principal' ? sugerenciaProgreso(it, porEj[it.id], prefs) : null;
      if (sug) {
        if (it.modo === 'reps') it.reps = sug.meta;
        else if (it.modo === 'tiempo' && porEj[it.id].item.modo === 'tiempo') it.seg = sug.meta;
        it.sugerencia = sug;
      }
    }
  }
  if (valoracion === 'facil') sesion.ajustes.push('Tu última sesión de esta modalidad te pareció fácil: hoy hay un poco más de trabajo.');
  if (valoracion === 'dura') sesion.ajustes.push('Tu última sesión te pareció dura: hoy el trabajo es algo más suave.');
  if (valoracion) {
    const f = valoracion === 'facil' ? 1.1 : valoracion === 'dura' ? 0.9 : 1;
    if (f !== 1) for (const it of principal.items.filter((i) => !i.sugerencia)) {
      if (it.modo === 'reps') it.reps = Math.max(4, Math.round(it.reps * f));
      else it.seg = Math.max(15, Math.round((it.seg * f) / 5) * 5);
    }
  }

  ajustarTiempo(sesion, T, OBJ[prefs.objetivo].series + (prefs.nivel === 3 ? 1 : 0), () => anadir(principal, sesion));
  for (const b of bloques) { delete b.patrones; delete b.opts; }
  sesion.duracion = duracionSesion(sesion);
  sesion.material = [...new Set(bloques.flatMap((b) => b.items).flatMap((it) => {
    const ej = POR_ID[it.id];
    return [...ej.material, ...(ej.carga && prefs.material.includes('botellas') && ['masa', 'fuerza', 'definicion'].includes(prefs.objetivo) ? ['botellas'] : [])];
  }))];
  sesion.avisos = avisos(prefsIn);
  return sesion;
}

// Ajuste fino: acerca la duración al tiempo elegido modificando series,
// descansos o segundos de mantenimiento.
export function ajustarTiempo(sesion, T, maxSeries = 4, anadir = null) {
  const lista = () => sesion.bloques.filter((b) => b.tipo === 'principal').flatMap((b) => b.items);
  if (!lista().length) return;
  // 1) añadir series si falta tiempo (o ejercicios cuando las series están al máximo)
  let guard = 0;
  while (duracionSesion(sesion) < T * 0.95 && guard++ < 60) {
    const principal = lista();
    const it = principal.slice().sort((a, b) => a.series - b.series)[0];
    let ok = false;
    if (it.series < maxSeries) {
      it.series++;
      if (duracionSesion(sesion) <= T * 1.03) ok = true; else it.series--;
    }
    if (!ok && anadir) ok = anadir();
    if (!ok) break;
  }
  const principal = lista();
  // 2) quitar series si sobra
  guard = 0;
  while (duracionSesion(sesion) > T * 1.05 && guard++ < 40) {
    const it = principal.slice().sort((a, b) => b.series - a.series)[0];
    if (it.series <= 1) break;
    it.series--;
  }
  // 3) ajuste fino con segundos de mantenimiento y descansos
  guard = 0;
  while (Math.abs(duracionSesion(sesion) - T) > 15 && guard++ < 200) {
    const sobra = duracionSesion(sesion) > T;
    const tiempos = principal.filter((it) => it.modo === 'tiempo');
    const objetivo = tiempos.length ? tiempos : principal;
    let cambiado = false;
    for (const it of objetivo) {
      if (Math.abs(duracionSesion(sesion) - T) <= 15) break;
      if (it.modo === 'tiempo') {
        const nuevo = it.seg + (sobra ? -5 : 5);
        if (nuevo >= 15 && nuevo <= 90) { it.seg = nuevo; cambiado = true; }
      } else {
        const nuevo = it.descanso + (sobra ? -5 : 5);
        if (nuevo >= 10 && nuevo <= 150) { it.descanso = nuevo; cambiado = true; }
      }
    }
    if (!cambiado) {
      // último recurso: tocar descansos de todos
      for (const it of principal) {
        const nuevo = it.descanso + (sobra ? -5 : 5);
        if (nuevo >= 5 && nuevo <= 150) { it.descanso = nuevo; cambiado = true; }
      }
    }
    if (!cambiado) break;
  }
}

// Ejercicios por los que se puede cambiar uno, respetando material y saltos.
export function alternativas(item, prefs, sesion) {
  const ej = POR_ID[item.id];
  const enSesion = new Set(sesion ? sesion.bloques.flatMap((b) => b.items.map((i) => i.id)) : []);
  // Cada modalidad solo con sus ejercicios; el bloque extra aceptado puede usar cualquiera.
  const deLaModalidad = (e) => item.extra || e.mods.includes(prefs.modalidad);
  if (ej.objeto) {
    return EJERCICIOS.filter((e) => e.objeto === ej.objeto && e.id !== ej.id && !enSesion.has(e.id) && publicado(e)).sort((a, b) => (a.estilo === ej.estilo ? 0 : 1) - (b.estilo === ej.estilo ? 0 : 1) || a.orden - b.orden);
  }
  const base = EJERCICIOS.filter((e) => e.id !== ej.id && compatible(e, prefs) && !enSesion.has(e.id) && deLaModalidad(e) && e.nivel <= prefs.nivel + 1);
  const ordenar = (l) => l.sort((a, b) => Math.abs(a.nivel - prefs.nivel) - Math.abs(b.nivel - prefs.nivel));
  // En Core se cambia por otro ejercicio de la misma zona del abdomen; si hay pocos, por otro de core.
  const grupo = (e) => (prefs.modalidad === 'core' && !item.extra && e.zona ? e.zona : e.patron);
  let lista = ordenar(base.filter((e) => grupo(e) === grupo(ej)));
  if (lista.length < 3) lista = [...lista, ...ordenar(base.filter((e) => grupo(e) !== grupo(ej) && (prefs.modalidad === 'core' && !item.extra && ej.zona ? !!e.zona : e.tipo === ej.tipo) && e.patron !== 'relajar'))];
  return lista.slice(0, 6);
}

// Sustituye un ejercicio manteniendo la prescripción de series/descanso.
export function sustituir(sesion, bloqueIdx, itemIdx, nuevoId, prefs) {
  const viejo = sesion.bloques[bloqueIdx].items[itemIdx];
  const ej = POR_ID[nuevoId];
  if (ej.objeto) {
    sesion.bloques[bloqueIdx].items[itemIdx] = { ...viejo, id: ej.id, truco: true, lados: false, modo: 'tiempo' };
    sesion.duracion = duracionSesion(sesion);
    return sesion.bloques[bloqueIdx].items[itemIdx];
  }
  if (!compatible(ej, prefs)) throw new Error('Ejercicio no compatible con tu material o con «sin saltos».');
  const bloque = sesion.bloques[bloqueIdx];
  const nuevo = prescribir(ej, { ...prefs, azar: Math.random }, { bloque: bloque.tipo, modalidad: prefs.modalidad, series: viejo.series });
  nuevo.series = viejo.series;
  nuevo.descanso = viejo.descanso;
  // mantener una duración similar
  const objetivo = duracionItem(viejo);
  if (nuevo.modo === 'tiempo') {
    const lados = nuevo.lados ? 2 : 1;
    nuevo.seg = Math.max(15, Math.min(90, Math.round(((objetivo / nuevo.series - nuevo.descanso - PREPARACION) / lados) / 5) * 5));
  }
  bloque.items[itemIdx] = nuevo;
  sesion.duracion = duracionSesion(sesion);
  sesion.material = [...new Set(sesion.bloques.flatMap((b) => b.items).flatMap((it) => POR_ID[it.id].material))];
  return nuevo;
}

// ───────────── Malabares: práctica de trucos por tiempo ─────────────
export function trucosDe(objeto, estilo) {
  return EJERCICIOS.filter((e) => e.objeto === objeto && e.estilo === estilo && publicado(e)).sort((a, b) => a.orden - b.orden);
}

// Un truco se considera dominado cuando en su última práctica todas las rondas fueron «fácil».
export function dominados(historial) {
  const ult = {};
  for (const s of historial) for (const it of s.items || []) {
    if (!POR_ID[it.id]?.objeto || !it.registro?.length) continue;
    if (!ult[it.id] || ult[it.id].fecha < s.fecha) ult[it.id] = { fecha: s.fecha, reg: it.registro };
  }
  const d = new Set();
  for (const [id, { reg }] of Object.entries(ult)) {
    const sens = reg.map((r) => r.sensacion).filter(Boolean);
    if (sens.length && sens.every((x) => x === 'facil')) d.add(id);
  }
  return d;
}

export function crearSesionMalabares(prefsIn, historial = []) {
  const prefs = { ...prefsIn };
  prefs.objeto = OBJETOS[prefs.objeto] ? prefs.objeto : 'pelotas';
  if (!OBJETOS[prefs.objeto].estilos[prefs.estilo]) prefs.estilo = Object.keys(OBJETOS[prefs.objeto].estilos)[0];
  const T = prefs.minutos * 60;
  const lista = trucosDe(prefs.objeto, prefs.estilo);
  const dom = dominados(historial);
  const aptos = lista.filter((e) => e.nivel <= prefs.nivel);
  const base = aptos.length ? aptos : lista.slice(0, 1);
  let idx = base.findIndex((e) => !dom.has(e.id));
  const todosDominados = idx === -1;
  if (todosDominados) idx = base.length - 1;
  const actual = base[idx];
  const anterior = idx > 0 ? base[idx - 1] : null;
  const siguiente = lista[lista.indexOf(actual) + 1] || null;
  const ajustes = [];
  if (anterior && dom.has(anterior.id) && !todosDominados) ajustes.push(`Ya dominas «${anterior.nombre}»: hoy toca «${actual.nombre}».`);
  if (todosDominados) ajustes.push(siguiente ? `Dominas los trucos de tu nivel. Cuando quieras, sube de nivel para practicar «${siguiente.nombre}».` : 'Dominas todos los trucos de este estilo: prueba otro estilo u otro objeto.');

  const sesion = { creada: new Date().toISOString(), prefs, bloques: [], ajustes };
  const blo = (nombre, tipo) => { const b = { nombre, tipo, items: [] }; sesion.bloques.push(b); return b; };
  const cal = blo('Calentamiento', 'calentamiento');
  const usados = new Set();
  const tCal = prefs.minutos <= 5 ? 40 : Math.round(T * 0.1);
  for (const id of ['munecas', 'rotacion-hombros', 'circulos-brazos']) {
    if (duracionSesion(sesion) >= tCal) break;
    const ej = POR_ID[id];
    cal.items.push({ id, modo: 'tiempo', series: 1, descanso: 8, lados: false, seg: prefs.minutos <= 10 ? 25 : 35 });
    usados.add(id);
    void ej;
  }
  const prac = blo('Práctica', 'principal');
  const calma = blo('Para terminar', 'calma');
  calma.items.push({ id: 'estira-triceps', modo: 'tiempo', series: 1, descanso: 8, lados: true, seg: 15 });
  if (prefs.minutos >= 20) calma.items.push({ id: 'cuello-lateral', modo: 'tiempo', series: 1, descanso: 8, lados: true, seg: 15 });

  // Rondas de práctica: repaso del anterior, el truco del día y, si sobra tiempo, un intento del siguiente.
  const ronda = prefs.minutos <= 5 ? 45 : prefs.minutos <= 10 ? 60 : 90;
  const descanso = 20;
  const add = (ej, series) => prac.items.push({ id: ej.id, modo: 'tiempo', series, descanso, lados: false, seg: ronda, truco: true });
  // repaso de los trucos anteriores del estilo (1 a 10 min, hasta 3 a 30 min)
  const nRepaso = prefs.minutos >= 30 ? 3 : prefs.minutos >= 20 ? 2 : prefs.minutos >= 10 ? 1 : 0;
  for (const ej of base.slice(Math.max(0, idx - nRepaso), idx)) add(ej, 1);
  add(actual, 1);
  // un adelanto de lo que viene: 1 truco a 10 min, 2 a 20 min o más
  const nAdelanto = prefs.minutos >= 20 ? 2 : prefs.minutos >= 10 ? 1 : 0;
  const despues = lista.slice(lista.indexOf(actual) + 1, lista.indexOf(actual) + 1 + nAdelanto).filter((e) => e.nivel <= prefs.nivel + 1);
  for (const ej of despues) add(ej, prefs.minutos >= 30 ? 2 : 1);
  const principal = prac.items.find((i) => i.id === actual.id);
  let guard = 0;
  while (duracionSesion(sesion) + ronda + descanso <= T * 1.03 && guard++ < 30) principal.series++;
  // ajuste fino con la duración de cada ronda
  guard = 0;
  while (Math.abs(duracionSesion(sesion) - T) > 15 && guard++ < 100) {
    const sobra = duracionSesion(sesion) > T;
    const nuevo = principal.seg + (sobra ? -5 : 5);
    if (nuevo < 30 || nuevo > 150) break;
    principal.seg = nuevo;
  }
  sesion.duracion = duracionSesion(sesion);
  sesion.material = [];
  sesion.objeto = OBJETOS[prefs.objeto].material;
  sesion.avisos = avisos(prefs).filter((a) => !a.texto.startsWith('Necesitas'));
  return sesion;
}
