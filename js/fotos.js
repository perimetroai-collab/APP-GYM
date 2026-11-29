// Fotos de progreso: se guardan solo en este dispositivo (IndexedDB). Nunca se envían a ningún sitio.
const DB = 'entrena-fotos';
const STORE = 'fotos';

function abrir() {
  return new Promise((res, rej) => {
    let r;
    try { r = indexedDB.open(DB, 1); } catch (e) { rej(e); return; }
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(modo, fn) {
  const db = await abrir();
  return new Promise((res, rej) => {
    const t = db.transaction(STORE, modo);
    const st = t.objectStore(STORE);
    const out = fn(st);
    t.oncomplete = () => { db.close(); res(out?.result ?? out); };
    t.onerror = () => { db.close(); rej(t.error); };
  });
}

// Reduce la foto (máx. 1280 px) para no llenar el móvil.
export async function comprimir(archivo, max = 1280) {
  let img;
  try {
    img = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  } catch {
    img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = URL.createObjectURL(archivo);
    });
  }
  const w0 = img.width || img.naturalWidth;
  const h0 = img.height || img.naturalHeight;
  const k = Math.min(1, max / Math.max(w0, h0));
  const c = document.createElement('canvas');
  c.width = Math.round(w0 * k);
  c.height = Math.round(h0 * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob((b) => res(b || archivo), 'image/jpeg', 0.82));
}

export const fotos = {
  async listar() {
    try {
      const todas = await tx('readonly', (st) => st.getAll());
      return (todas || []).sort((a, b) => a.fecha.localeCompare(b.fecha));
    } catch { return []; }
  },
  async guardar(blob, meta = {}) {
    const f = { id: `f${Date.now().toString(36)}`, fecha: new Date().toISOString(), blob, ...meta };
    await tx('readwrite', (st) => st.put(f));
    return f;
  },
  borrar: (id) => tx('readwrite', (st) => st.delete(id)).catch(() => {}),
  borrarTodas: () => tx('readwrite', (st) => st.clear()).catch(() => {}),
  // Para la copia de seguridad: las fotos van como texto (base64) dentro del archivo.
  async exportar() {
    const lista = await this.listar();
    return Promise.all(lista.map(async (f) => ({ ...f, blob: undefined, datos: await aTexto(f.blob) })));
  },
  async importar(arr = []) {
    const ya = new Set((await this.listar()).map((f) => f.id));
    let n = 0;
    for (const f of arr) {
      if (!f?.id || !f.datos || ya.has(f.id)) continue;
      const blob = await (await fetch(f.datos)).blob();
      const { datos, ...meta } = f;
      await tx('readwrite', (st) => st.put({ ...meta, blob }));
      n++;
    }
    return n;
  },
};

function aTexto(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}

// ¿Toca la foto de la semana? Solo si ya hay foto de inicio del programa,
// han pasado 7 días desde la última y has entrenado desde entonces.
export function tocaFotoSemanal(lista, programa, historial) {
  if (!programa) return false;
  const delProg = lista.filter((f) => f.programa === programa.id && f.inicioPrograma === programa.inicio);
  if (!delProg.length) return false;
  const ultima = delProg[delProg.length - 1];
  const dias = (Date.now() - new Date(ultima.fecha)) / 86400000;
  const entrenoDesde = historial.some((s) => s.fecha > ultima.fecha);
  return dias >= 7 && entrenoDesde;
}
