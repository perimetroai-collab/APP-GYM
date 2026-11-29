// Programas de varias semanas: una cuadrícula de días que se van marcando.
// Cada día define la sesión (modalidad, objetivo, minutos y nivel); el motor
// ajusta además series y repeticiones según tus registros y valoraciones.

function plan(semanas, diasSemana, dia) {
  const dias = [];
  for (let s = 0; s < semanas; s++) for (let d = 0; d < diasSemana; d++) dias.push({ semana: s + 1, ...dia(s, d, dias.length) });
  return dias;
}

export const PROGRAMAS = [
  {
    id: 'empieza', nombre: 'Empieza a moverte', semanas: 2, diasSemana: 3,
    desc: 'Para volver a entrenar sin agobios: sesiones cortas que crecen poco a poco.',
    dias: plan(2, 3, (s) => ({ modalidad: 'gimnasia', objetivo: 'activo', minutos: s === 0 ? 10 : 20, subeNivel: 0 })),
  },
  {
    id: 'fuerza', nombre: 'Fuerza en casa', semanas: 4, diasSemana: 3,
    desc: 'Calistenia con tu peso. Cada semana un poco más de tiempo o de nivel.',
    dias: plan(4, 3, (s) => ({ modalidad: 'calistenia', objetivo: 'fuerza', minutos: s < 2 ? 20 : 30, subeNivel: s >= 2 ? 1 : 0 })),
  },
  {
    id: 'core', nombre: 'Core y postura con pilates', semanas: 3, diasSemana: 3,
    desc: 'Abdomen profundo, espalda y control del cuerpo.',
    dias: plan(3, 3, (s) => ({ modalidad: 'pilates', objetivo: 'fuerza', minutos: s === 0 ? 10 : 20, subeNivel: s === 2 ? 1 : 0 })),
  },
  {
    id: 'definicion', nombre: 'Fuerza y cardio', semanas: 3, diasSemana: 3,
    desc: 'Entrenamiento funcional que combina fuerza y resistencia.',
    dias: plan(3, 3, (s, d) => ({ modalidad: 'funcional', objetivo: d === 1 ? 'resistencia' : 'definicion', minutos: s === 0 ? 20 : s === 1 ? 20 : 30, subeNivel: s === 2 ? 1 : 0 })),
  },
  {
    id: 'movilidad', nombre: 'Movilidad diaria', semanas: 3, diasSemana: 5,
    desc: 'Diez minutos casi cada día para moverte mejor y con menos rigidez.',
    dias: plan(3, 5, (s, d) => ({ modalidad: d % 2 ? 'stretching' : 'yoga', objetivo: 'movilidad', minutos: s === 2 && d === 4 ? 20 : 10, subeNivel: 0 })),
  },
  {
    id: 'acrobacia', nombre: 'Primeros pasos de acrobacia', semanas: 3, diasSemana: 3,
    desc: 'Muñecas, rodadas suaves, puente y vertical contra la pared, con seguridad.',
    dias: plan(3, 3, (s) => ({ modalidad: 'acrobacia', objetivo: 'fuerza', minutos: s === 0 ? 10 : 20, subeNivel: 0 })),
  },
  {
    id: 'malabares', nombre: 'Aprende a hacer malabares', semanas: 3, diasSemana: 4,
    desc: 'De una pelota a la cascada de tres. Avanzas de truco cuando el anterior te sale fácil.',
    dias: plan(3, 4, (s) => ({ modalidad: 'malabares', objeto: 'pelotas', estilo: 'toss', minutos: s === 0 ? 10 : 20, subeNivel: 0 })),
  },
];
export const PROGRAMA_POR_ID = Object.fromEntries(PROGRAMAS.map((p) => [p.id, p]));

// Estado: { id, inicio, nivelBase, hechos: [{ dia, fecha, sesion }] }
export function diaActual(estado) {
  const prog = PROGRAMA_POR_ID[estado?.id];
  if (!prog) return null;
  const i = estado.hechos.length;
  if (i >= prog.dias.length) return { prog, terminado: true, indice: i };
  return { prog, indice: i, dia: prog.dias[i], terminado: false };
}

// Preferencias de la sesión de un día del programa: material y «sin saltos» son siempre los tuyos.
export function prefsDelDia(estado, prefsUsuario) {
  const d = diaActual(estado);
  if (!d || d.terminado) return null;
  const { modalidad, objetivo, minutos, objeto, estilo, subeNivel } = d.dia;
  const nivel = Math.min(3, (estado.nivelBase || prefsUsuario.nivel || 1) + (subeNivel || 0));
  return {
    ...prefsUsuario, modalidad, minutos, nivel, bloqueExtra: null,
    objetivo: objetivo || prefsUsuario.objetivo, objeto: objeto || prefsUsuario.objeto, estilo: estilo || prefsUsuario.estilo,
  };
}

export function entrenadoHoy(estado) {
  const hoy = new Date().toDateString();
  return (estado?.hechos || []).some((h) => new Date(h.fecha).toDateString() === hoy);
}
