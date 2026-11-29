// Guardado local en el dispositivo (localStorage), siempre con try/catch.
const K = { prefs: 'eec.prefs', hist: 'eec.historial', ajustes: 'eec.ajustes', curso: 'eec.enCurso', prog: 'eec.programa' };

function leer(k, def) {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : def;
  } catch {
    return def;
  }
}
function escribir(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch {
    return false;
  }
}

export const PREFS_DEF = {
  modalidad: 'funcional', objetivo: 'activo', nivel: 1, minutos: 10,
  material: [], sinSaltos: false, bloqueExtra: null, objeto: 'pelotas', estilo: 'toss',
};
export const AJUSTES_DEF = { entrenador: 'energia', voz: true };

export const almacen = {
  prefs: () => ({ ...PREFS_DEF, ...leer(K.prefs, {}) }),
  // true cuando ya elegiste tus preferencias alguna vez (el inicio deja de ser un formulario)
  configurado: () => !!leer(K.prefs, null),
  programa: () => leer(K.prog, null),
  guardarPrograma: (p) => (p ? escribir(K.prog, p) : (() => { try { localStorage.removeItem(K.prog); } catch { /* nada */ } return true; })()),
  guardarPrefs: (p) => escribir(K.prefs, p),
  ajustes: () => ({ ...AJUSTES_DEF, ...leer(K.ajustes, {}) }),
  guardarAjustes: (a) => escribir(K.ajustes, a),
  historial: () => leer(K.hist, []),
  guardarSesion(s) {
    const h = leer(K.hist, []).filter((x) => x.id !== s.id);
    h.push(s);
    h.sort((a, b) => a.fecha.localeCompare(b.fecha));
    return escribir(K.hist, h);
  },
  borrarSesion(id) {
    escribir(K.hist, leer(K.hist, []).filter((x) => x.id !== id));
  },
  exportar(fotos = null) {
    const d = { app: 'entrena-en-casa', version: 2, exportado: new Date().toISOString(), prefs: leer(K.prefs, {}), ajustes: leer(K.ajustes, {}), historial: leer(K.hist, []), programa: leer(K.prog, null) };
    if (fotos) d.fotos = fotos;
    return JSON.stringify(d);
  },
  // Fusiona sin duplicar sesiones (por id). Devuelve cuántas se añadieron.
  importar(texto) {
    const d = JSON.parse(texto);
    if (d.app !== 'entrena-en-casa' || !Array.isArray(d.historial)) throw new Error('El archivo no es una copia de seguridad de esta app.');
    const h = leer(K.hist, []);
    const ids = new Set(h.map((x) => x.id));
    const nuevas = d.historial.filter((x) => x && x.id && x.fecha && !ids.has(x.id));
    const todo = [...h, ...nuevas].sort((a, b) => a.fecha.localeCompare(b.fecha));
    escribir(K.hist, todo);
    if (d.prefs && !localStorage.getItem(K.prefs)) escribir(K.prefs, d.prefs);
    if (d.programa && !localStorage.getItem(K.prog)) escribir(K.prog, d.programa);
    return nuevas.length;
  },
  borrarTodo() {
    try { Object.values(K).forEach((k) => localStorage.removeItem(k)); } catch { /* nada */ }
  },
};
