// Interfaz de la app: preferencias, vista previa, sesión guiada, resumen, historial y ajustes.
import { EJERCICIOS, POR_ID, PARAR_GENERAL } from './ejercicios.js';
import { FUENTES } from './fuentes.js';
import {
  MODALIDADES, OBJETIVOS, NIVELES, MATERIALES, PREPARACION,
  crearSesion, alternativas, sustituir, avisos, duracionSesion, publicado, trucosDe,
} from './motor.js';
import { almacen } from './almacen.js';
import { crearEntrenador } from './entrenador.js';
import { montarDemo } from './reproductor.js';
import { CREDITO_ANIMACION, VIDEOS } from './demos.js';
import { OBJETOS } from './malabares.js';
import { ZONAS_CORE } from './core.js';
import { aireCorto } from './respiracion.js';
import { PROGRAMAS, PROGRAMA_POR_ID, diaActual, prefsDelDia, entrenadoHoy } from './programas.js';
import { fotos, comprimir, tocaFotoSemanal } from './fotos.js';

const app = document.getElementById('app');
const hoja = document.getElementById('hoja');
const toast = document.getElementById('aviso-entrenador');

const estado = {
  vista: 'inicio',
  prefs: almacen.prefs(),
  ajustes: almacen.ajustes(),
  sesion: null,
  run: null,
  mesCal: null,
};
let demosActivas = [];

// ───────────── utilidades ─────────────
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mmss = (s) => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const minTxt = (s) => { const m = Math.floor(s / 60); const r = Math.round(s % 60); return r ? `${m} min ${r} s` : `${m} min`; };
const sereno = () => MODALIDADES[estado.prefs.modalidad]?.sereno;

function limpiarDemos() {
  demosActivas.forEach((d) => d.destruir());
  demosActivas = [];
}

function mostrarToast(txt) {
  toast.textContent = txt;
  toast.classList.add('ver');
  clearTimeout(mostrarToast.t);
  mostrarToast.t = setTimeout(() => toast.classList.remove('ver'), 2600);
}

function vibrar(ms = 120) {
  try { navigator.vibrate?.(ms); } catch { /* nada */ }
}

let audioCtx = null;
function pitido(f = 880, d = 0.12) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = f;
    g.gain.value = 0.08;
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + d);
  } catch { /* sin sonido */ }
}

// Mantener la pantalla encendida durante la sesión.
let wakeLock = null;
async function pedirPantalla() {
  try { if ('wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen'); wakeLock?.addEventListener?.('release', () => { wakeLock = null; }); } catch { wakeLock = null; }
}
function soltarPantalla() {
  try { wakeLock?.release(); } catch { /* nada */ }
  wakeLock = null;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && estado.vista === 'sesion') pedirPantalla();
});

function prescripcion(it) {
  const ej = POR_ID[it.id];
  const lado = it.lados ? ' por lado' : '';
  const trabajo = it.modo === 'tiempo' ? `${it.seg} s${lado}` : `${it.reps} rep.${lado}`;
  const series = it.series > 1 ? `${it.series} × ${trabajo}` : trabajo;
  const desc = it.descanso >= 15 ? ` · descanso ${it.descanso} s` : '';
  if (it.truco) return `${it.series > 1 ? `${it.series} rondas` : '1 ronda'} de ${it.seg} s de práctica${desc}`;
  return `${series}${desc}${ej.modo === 'reps' && it.modo === 'tiempo' ? ' · a ritmo cómodo' : ''}`;
}

function ir(vista) {
  if (estado.vista === 'sesion' && vista !== 'sesion' && estado.run && !estado.run.terminado) {
    if (!confirmarSalida()) return;
  }
  estado.vista = vista;
  render();
  window.scrollTo(0, 0);
}
function confirmarSalida() {
  // sin diálogos del navegador: se muestra una hoja propia
  abrirHoja(`<div class="cab"><h2>¿Salir de la sesión?</h2></div>
    <p>Puedes guardar lo que llevas hecho o seguir entrenando.</p>
    <div class="fila"><button class="boton" data-accion="seguir">Seguir</button>
    <button class="boton principal" data-accion="terminar-ya">Terminar y guardar</button></div>`, {
    seguir: cerrarHoja,
    'terminar-ya': () => { cerrarHoja(); terminarSesion(); },
  });
  return false;
}

document.querySelectorAll('[data-ir]').forEach((b) => b.addEventListener('click', () => ir(b.dataset.ir)));

// ───────────── hoja inferior ─────────────
function abrirHoja(html, acciones = {}) {
  hoja.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${html}</div>`;
  hoja.hidden = false;
  hoja.onclick = (e) => {
    if (e.target === hoja) return cerrarHoja();
    const b = e.target.closest('[data-accion]');
    if (b && acciones[b.dataset.accion]) acciones[b.dataset.accion](b);
  };
  hoja.querySelector('button, [tabindex]')?.focus();
}
function cerrarHoja() {
  hoja.querySelectorAll('.demo').forEach(() => {});
  hoja.hidden = true;
  hoja.innerHTML = '';
  if (hoja._demo) { hoja._demo.destruir(); hoja._demo = null; }
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !hoja.hidden) cerrarHoja(); });

// ───────────── ficha de ejercicio ─────────────
function htmlFicha(ej, it) {
  const vid = VIDEOS[ej.id];
  const cred = vid?.verificadoMovil ? vid : CREDITO_ANIMACION;
  return `<div class="ficha">
    ${ej.trabaja ? `<section class="trabaja"><h3>Dónde trabaja</h3><p>${ej.zona ? `<span class="etiqueta">${esc(ZONAS_CORE[ej.zona])}</span> ` : ''}${esc(ej.trabaja)}</p></section>` : ''}
    <section><h3>Cómo colocarte</h3><p>${esc(ej.coloca)}</p></section>
    <section><h3>Cómo moverte</h3><p>${esc(ej.mueve)}</p></section>
    <section class="respirar"><h3>Cómo respirar</h3>${ej.aire ? `<ul class="aire">
      <li><b>Toma aire</b> ${esc(ej.aire.toma)}.</li>
      <li><b>Suelta el aire</b> ${esc(ej.aire.suelta)}.</li></ul>${ej.aire.nota ? `<p>${esc(ej.aire.nota)}</p>` : ''}` : `<p>${esc(ej.respira)}</p>`}</section>
    <section class="fijate"><h3>Fíjate en esto</h3><ul>${ej.fijate.slice(0, 3).map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section>
    <section class="error-frec"><h3>Error frecuente</h3>
      <p><b>Qué se ve:</b> ${esc(ej.error.fallo)}</p>
      <p><b>Qué zona puede sobrecargarse:</b> ${esc(ej.error.zona)}</p>
      <p><b>Cómo corregirlo:</b> ${esc(ej.error.corrige)}</p></section>
    <section><h3>Cuánto</h3><p>${it ? esc(prescripcion(it)) : ej.modo === 'reps' ? `${ej.reps[0]}–${ej.reps[1]} repeticiones${ej.lados ? ' por lado' : ''}` : `${ej.seg} s${ej.lados ? ' por lado' : ''}`}</p>
      <p><b>Más fácil:</b> ${esc(ej.facil)}</p>
      <p><b>Más difícil:</b> ${esc(ej.dificil)}</p></section>
    <section class="dos">
      <div class="esfuerzo"><b>Esfuerzo esperado</b><br>${esc(ej.esfuerzo)}</div>
      <div class="parar"><b>Para si…</b><br>${esc(ej.parar)} ${esc(PARAR_GENERAL)}</div>
    </section>
    <p class="creditos">Demostración: ${esc(cred.fuente)} · Licencia: ${esc(cred.licencia)} · Atribución: ${esc(cred.atribucion)}.
      Fuentes técnicas: ${ej.fuentes.map((f) => `<a href="${FUENTES[f].url}" target="_blank" rel="noopener">${esc(FUENTES[f].nombre)}</a>`).join('; ')}.</p>
  </div>`;
}

function verFicha(id, it) {
  const ej = POR_ID[id];
  abrirHoja(`<div class="cab"><h2>${esc(ej.nombre)}</h2><button class="boton peq" data-accion="cerrar">Cerrar</button></div>
    <div id="demo-hoja"></div>${htmlFicha(ej, it)}`, { cerrar: cerrarHoja });
  hoja._demo = montarDemo(document.getElementById('demo-hoja'), id);
}

// ───────────── INICIO: preferencias ─────────────
function chips(nombre, opciones, valor, multi = false) {
  return `<div class="chips" role="group">${Object.entries(opciones).map(([k, v]) => {
    const on = multi ? valor.includes(k) : String(valor) === String(k);
    return `<button type="button" class="chip" data-campo="${nombre}" data-valor="${k}" aria-pressed="${on}">${esc(v)}</button>`;
  }).join('')}</div>`;
}

function renderPreferencias() {
  const p = estado.prefs;
  const configurado = almacen.configurado();
  const av = avisos(p);
  const mal = p.modalidad === 'malabares';
  const obj = OBJETOS[p.objeto] ? p.objeto : 'pelotas';
  const est = OBJETOS[obj].estilos[p.estilo] ? p.estilo : Object.keys(OBJETOS[obj].estilos)[0];
  app.innerHTML = `
    ${configurado ? '<button class="boton peq" id="volver-hoy">‹ Volver</button>' : ''}
    <h1>${configurado ? 'Sesión a tu medida' : '¿Qué entrenamos hoy?'}</h1>
    ${configurado ? '' : '<p style="color:var(--suave)">Elige una vez lo que te apetece. La próxima vez la app abrirá con tu sesión lista.</p>'}
    <div class="grupo"><h2>Modalidad</h2>${chips('modalidad', Object.fromEntries(Object.entries(MODALIDADES).map(([k, v]) => [k, v.nombre])), p.modalidad)}</div>
    ${mal ? `<div class="grupo"><h2>¿Con qué?</h2>${chips('objeto', Object.fromEntries(Object.entries(OBJETOS).map(([k, v]) => [k, v.nombre])), obj)}</div>
    <div class="grupo"><h2>Estilo de juego</h2>${chips('estilo', OBJETOS[obj].estilos, est)}
      <p style="color:var(--suave);font-size:.95rem;margin:8px 0 0">Progresión: ${trucosDe(obj, est).map((t) => esc(t.nombre)).join(' → ')}</p></div>`
    : `<div class="grupo"><h2>Objetivo</h2>${chips('objetivo', OBJETIVOS, p.objetivo)}</div>`}
    <div class="grupo"><h2>Nivel</h2>${chips('nivel', NIVELES, p.nivel)}</div>
    <div class="grupo"><h2>Tiempo disponible</h2>${chips('minutos', { 5: '5 min', 10: '10 min', 20: '20 min', 30: '30 min' }, p.minutos)}</div>
    ${mal ? '' : `<div class="grupo"><h2>Material</h2>
      <div class="chips"><button type="button" class="chip" data-campo="sin-material" aria-pressed="${p.material.length === 0}">Sin accesorios</button></div>
      <div style="height:8px"></div>${chips('material', MATERIALES, p.material, true)}</div>
    <div class="grupo">
      <button type="button" class="interruptor" role="switch" data-campo="sinSaltos" aria-checked="${p.sinSaltos}">
        <span>Bajo impacto, sin saltos<small>Nunca te propondremos ejercicios con saltos.</small></span><span class="pista"></span></button>
    </div>`}
    <div id="avisos">${av.map((a) => `<div class="mensaje">${esc(a.texto)}${a.ofrece ? `<br><button class="boton peq" data-extra="${a.ofrece}">${p.bloqueExtra === a.ofrece ? '✓ Bloque de ' + a.ofrece + ' añadido (quitar)' : 'Añadir bloque de ' + a.ofrece}</button>` : ''}</div>`).join('')}</div>
    <button class="boton principal grande" id="preparar">Preparar sesión</button>
  `;
  app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'preparar') return prepararSesion();
    if (b.id === 'volver-hoy') return ir('inicio');
    if (b.dataset.extra) {
      p.bloqueExtra = p.bloqueExtra === b.dataset.extra ? null : b.dataset.extra;
    } else if (b.dataset.campo === 'sin-material') {
      p.material = [];
    } else if (b.dataset.campo === 'material') {
      const v = b.dataset.valor;
      p.material = p.material.includes(v) ? p.material.filter((m) => m !== v) : [...p.material, v];
    } else if (b.dataset.campo === 'sinSaltos') {
      p.sinSaltos = !p.sinSaltos;
    } else if (b.dataset.campo) {
      const v = b.dataset.valor;
      p[b.dataset.campo] = ['nivel', 'minutos'].includes(b.dataset.campo) ? Number(v) : v;
      if (b.dataset.campo === 'modalidad' || b.dataset.campo === 'objetivo') p.bloqueExtra = null;
      if (b.dataset.campo === 'objeto') p.estilo = Object.keys(OBJETOS[v].estilos)[0];
    } else return;
    almacen.guardarPrefs(p);
    const y = window.scrollY;
    renderPreferencias();
    window.scrollTo(0, y);
  };
}

// ───────────── INICIO: tu sesión de hoy ─────────────
const resumenPrefs = (q) => [
  MODALIDADES[q.modalidad]?.nombre,
  q.modalidad === 'malabares' ? `${OBJETOS[q.objeto]?.nombre || ''} · ${OBJETOS[q.objeto]?.estilos[q.estilo] || ''}` : OBJETIVOS[q.objetivo],
  `${q.minutos} min`,
  NIVELES[q.nivel],
].filter(Boolean).join(' · ');

function cuadricula(prog, estadoProg) {
  const hechos = estadoProg.hechos.length;
  let html = '<div class="cuadricula" role="list">';
  for (let s = 0; s < prog.semanas; s++) {
    html += `<div class="semana-fila" role="listitem"><span class="sem">S${s + 1}</span>`;
    for (let d = 0; d < prog.diasSemana; d++) {
      const i = s * prog.diasSemana + d;
      const cls = i < hechos ? 'hecho' : i === hechos ? 'actual' : '';
      html += `<span class="dia-prog ${cls}" aria-label="Día ${i + 1}${i < hechos ? ', hecho' : i === hechos ? ', el siguiente' : ''}">${i < hechos ? '✓' : i + 1}</span>`;
    }
    html += '</div>';
  }
  return `${html}</div>`;
}

function renderInicio() {
  if (!almacen.configurado()) return renderPreferencias();
  const p = estado.prefs;
  const h = almacen.historial();
  const prog = almacen.programa();
  const d = diaActual(prog);
  const ultima = h[h.length - 1];
  let tarjetaPrograma = '';
  if (d && !d.terminado) {
    const pd = prefsDelDia(prog, p);
    const hecho = entrenadoHoy(prog);
    tarjetaPrograma = `<section class="tarjeta destacada">
      <p class="sobre">Tu programa · semana ${d.dia.semana} de ${d.prog.semanas}</p>
      <h2>${esc(d.prog.nombre)}</h2>
      <p><b>Día ${d.indice + 1} de ${d.prog.dias.length}:</b> ${esc(resumenPrefs(pd))}</p>
      ${hecho ? '<p class="mensaje info">Hoy ya entrenaste. Descansar también es parte del programa; si te apetece, puedes hacer el siguiente día.</p>' : ''}
      ${cuadricula(d.prog, prog)}
      <button class="boton principal grande" id="hoy-programa">${hecho ? `Hacer el día ${d.indice + 1}` : `▶ Empezar el día ${d.indice + 1}`}</button>
      <button class="boton peq" id="dejar-programa" style="margin-top:8px">Dejar el programa</button>
    </section>`;
  } else if (d?.terminado) {
    tarjetaPrograma = `<section class="tarjeta destacada">
      <p class="sobre">Programa completado</p><h2>${esc(d.prog.nombre)}</h2>
      ${cuadricula(d.prog, prog)}
      <p>Has hecho los ${d.prog.dias.length} días. Compara tus fotos en Progreso o elige otro programa.</p>
      <button class="boton" id="dejar-programa">Cerrar este programa</button>
    </section>`;
  }
  app.innerHTML = `
    <h1>Hoy</h1>
    <div id="aviso-foto"></div>
    ${tarjetaPrograma}
    <section class="tarjeta ${tarjetaPrograma ? '' : 'destacada'}">
      <p class="sobre">${tarjetaPrograma ? 'O una sesión suelta' : 'Tu sesión de hoy'}</p>
      <h2>${esc(MODALIDADES[p.modalidad]?.nombre || '')}</h2>
      <p>${esc(resumenPrefs(p))}${p.modalidad !== 'malabares' ? ` · ${p.material.length ? esc(p.material.map((m) => MATERIALES[m]).join(', ')) : 'sin accesorios'}${p.sinSaltos ? ' · sin saltos' : ''}` : ''}</p>
      <button class="boton ${tarjetaPrograma ? '' : 'principal grande'}" id="hoy-rapida">${tarjetaPrograma ? 'Preparar esta sesión' : '▶ Preparar sesión'}</button>
      <div class="fila" style="margin-top:10px">
        ${ultima ? '<button class="boton peq" id="repetir-ultima">↺ Repetir la última</button>' : ''}
        <button class="boton peq" id="cambiar-prefs">Cambiar preferencias</button>
      </div>
      ${ultima ? `<p style="color:var(--suave);font-size:.9rem;margin:8px 0 0">Última: ${esc(resumenPrefs(ultima.prefs))}, ${new Date(ultima.fecha).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}.</p>` : ''}
    </section>
    <h2 style="margin-top:22px">Programas de varias semanas</h2>
    <p style="color:var(--suave)">Un plan con días que vas marcando. Cada día sube un poco y tus valoraciones ajustan el siguiente.</p>
    ${PROGRAMAS.map((pr) => `<div class="tarjeta programa">
      <h3>${esc(pr.nombre)}</h3>
      <p class="meta-prog">${pr.semanas} semanas · ${pr.diasSemana} días por semana · ${esc([...new Set(pr.dias.map((x) => MODALIDADES[x.modalidad].nombre))].join(' y '))}</p>
      <p>${esc(pr.desc)}</p>
      ${prog?.id === pr.id && !d?.terminado ? '<span class="etiqueta">En curso</span>' : `<button class="boton peq" data-prog="${pr.id}">Empezar programa</button>`}
    </div>`).join('')}
  `;
  pintarAvisoFoto(prog, h);
  app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'hoy-rapida') return prepararSesion();
    if (b.id === 'cambiar-prefs') return ir('preferencias');
    if (b.id === 'repetir-ultima') { estado.sesion = crearSesion(ultima.prefs, h); return ir('previa'); }
    if (b.id === 'hoy-programa') {
      estado.sesion = crearSesion(prefsDelDia(prog, p), h);
      estado.sesion.programa = { id: prog.id, dia: d.indice, inicio: prog.inicio };
      return ir('previa');
    }
    if (b.id === 'dejar-programa') {
      if (d?.terminado) { almacen.guardarPrograma(null); return renderInicio(); }
      return abrirHoja(`<div class="cab"><h2>¿Dejar el programa?</h2></div><p>Tus sesiones y fotos se conservan. Podrás empezar este u otro programa cuando quieras.</p>
        <div class="fila"><button class="boton" data-accion="no">Seguir con él</button><button class="boton principal" data-accion="si">Dejarlo</button></div>`, {
        no: cerrarHoja, si: () => { almacen.guardarPrograma(null); cerrarHoja(); renderInicio(); },
      });
    }
    if (b.dataset.prog) return empezarPrograma(b.dataset.prog);
  };
}

function empezarPrograma(id) {
  const pr = PROGRAMA_POR_ID[id];
  const actual = almacen.programa();
  const reemplaza = actual && diaActual(actual) && !diaActual(actual).terminado;
  abrirHoja(`<div class="cab"><h2>${esc(pr.nombre)}</h2><button class="boton peq" data-accion="cerrar" aria-label="Cerrar">✕</button></div>
    <p>${esc(pr.desc)}</p>
    <p><b>${pr.dias.length} días</b> en ${pr.semanas} semanas (${pr.diasSemana} por semana). Empieza en nivel ${esc(NIVELES[estado.prefs.nivel].toLowerCase())}; se usa tu material${estado.prefs.sinSaltos ? ' y siempre sin saltos' : ''}.</p>
    ${reemplaza ? `<div class="mensaje">Ahora sigues «${esc(PROGRAMA_POR_ID[actual.id].nombre)}». Si empiezas este, dejarás aquel (tus sesiones se conservan).</div>` : ''}
    <button class="boton principal grande" data-accion="empezar">Empezar programa</button>`, {
    cerrar: cerrarHoja,
    empezar: () => {
      const nuevo = { id, inicio: new Date().toISOString(), nivelBase: estado.prefs.nivel, hechos: [] };
      almacen.guardarPrograma(nuevo);
      ofrecerFoto(nuevo, 'inicio');
    },
  });
}

// Hoja para hacer o elegir una foto de progreso. Se guarda solo en este móvil.
function ofrecerFoto(prog, tipo) {
  const inicio = tipo === 'inicio';
  abrirHoja(`<div class="cab"><h2>${inicio ? '¿Una foto de inicio?' : 'Foto de la semana'}</h2></div>
    <p>${inicio ? 'Si quieres ver tu progreso, hazte una foto hoy. Cada semana que entrenes te propondremos otra para compararlas.' : 'Ha pasado una semana y has entrenado: hazte otra foto para comparar con la anterior.'}</p>
    <p style="color:var(--suave);font-size:.95rem">🔒 La foto se queda solo en este móvil. No se sube a ningún sitio y puedes borrarla cuando quieras.</p>
    <p style="color:var(--suave);font-size:.95rem">Para comparar mejor: mismo sitio, misma luz y misma postura.</p>
    <label class="boton principal grande" for="foto-input" tabindex="0">📷 Hacer o elegir foto</label>
    <input type="file" id="foto-input" accept="image/*" class="oculto-sr">
    <button class="boton grande" data-accion="no" style="margin-top:10px">${inicio ? 'Ahora no' : 'Esta semana no'}</button>`, {
    no: () => {
      cerrarHoja();
      if (!inicio) { prog.fotoPospuesta = new Date().toISOString(); almacen.guardarPrograma(prog); }
      ir('inicio');
    },
  });
  hoja.querySelector('#foto-input').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const blob = await comprimir(f);
      const semana = Math.floor((Date.now() - new Date(prog.inicio)) / (7 * 86400000));
      await fotos.guardar(blob, { programa: prog.id, inicioPrograma: prog.inicio, semana, tipo });
      mostrarToast('Foto guardada en este móvil');
    } catch {
      mostrarToast('No se pudo guardar la foto');
    }
    cerrarHoja();
    ir('inicio');
  };
}

async function pintarAvisoFoto(prog, h) {
  const cont = document.getElementById('aviso-foto');
  if (!cont || !prog) return;
  const lista = await fotos.listar();
  const pospuesta = prog.fotoPospuesta && Date.now() - new Date(prog.fotoPospuesta) < 3 * 86400000;
  if (!tocaFotoSemanal(lista, prog, h) || pospuesta) return;
  if (!document.body.contains(cont)) return;
  cont.innerHTML = `<div class="mensaje info"><b>Foto de la semana.</b> Ha pasado una semana desde tu última foto y has entrenado. ¿Te haces otra para comparar?<br><button class="boton peq" id="foto-semana">📷 Hacer foto</button></div>`;
  cont.querySelector('#foto-semana').onclick = () => ofrecerFoto(prog, 'semanal');
}

function prepararSesion() {
  almacen.guardarPrefs(estado.prefs);
  estado.sesion = crearSesion(estado.prefs, almacen.historial());
  ir('previa');
}

// ───────────── VISTA PREVIA ─────────────
function renderPrevia() {
  const s = estado.sesion;
  if (!s) return ir('inicio');
  const p = s.prefs;
  s.duracion = duracionSesion(s);
  const mal = p.modalidad === 'malabares';
  const mat = s.objeto ? s.objeto : s.material.length ? s.material.map((m) => MATERIALES[m]).join(', ') : 'Nada: solo tu cuerpo';
  app.innerHTML = `
    ${s.programa ? `<p class="sobre">${esc(PROGRAMA_POR_ID[s.programa.id]?.nombre || '')} · día ${s.programa.dia + 1}</p>` : ''}
    <h1>Tu sesión</h1>
    <p>${esc(MODALIDADES[p.modalidad].nombre)} · ${mal ? `${esc(OBJETOS[p.objeto].nombre)} · ${esc(OBJETOS[p.objeto].estilos[p.estilo])}` : esc(OBJETIVOS[p.objetivo])} · ${esc(NIVELES[p.nivel])}${p.sinSaltos && !mal ? ' · sin saltos' : ''}</p>
    <div class="resumen">
      <div class="dato"><b>${minTxt(s.duracion)}</b><span>duración total, con descansos</span></div>
      <div class="dato"><b>${s.bloques.reduce((n, b) => n + b.items.length, 0)}</b><span>${mal ? 'trucos y ejercicios' : 'ejercicios'}</span></div>
    </div>
    <div class="mensaje info"><b>Prepara:</b> ${esc(mat.replace(/\.$/, ''))}.${s.material.includes('silla') ? ' La silla, firme, sin ruedas y apoyada contra la pared.' : ''}</div>
    ${s.avisos.map((a) => `<div class="mensaje">${esc(a.texto)}</div>`).join('')}
    ${s.ajustes.map((a) => `<div class="mensaje info">${esc(a)}</div>`).join('')}
    <p style="color:var(--suave);font-size:.95rem">El cronómetro solo corre cuando pulsas «Empezar»; el tiempo que pasas mirando la demostración no cuenta.</p>
    ${s.bloques.map((b, bi) => `
      <h2 class="bloque-titulo">${esc(b.nombre)}</h2>
      ${b.items.map((it, ii) => {
        const ej = POR_ID[it.id];
        return `<div class="ej">
          <div class="mini" data-mini="${it.id}"></div>
          <div><h3>${esc(ej.nombre)}</h3>
            <div class="pres">${esc(prescripcion(it))}</div>
            ${it.sugerencia ? `<div class="sug">${esc(it.sugerencia.texto)}${it.sugerencia.cambiarA ? ` <button class="boton peq" data-usar="${bi}:${ii}:${it.sugerencia.cambiarA}">Cambiar</button>` : ''}</div>` : ''}
            <div class="acciones">
              <button class="boton peq" data-ver="${bi}:${ii}">Ver cómo se hace</button>
              <button class="boton peq" data-cambiar="${bi}:${ii}">Cambiar ejercicio</button>
            </div></div></div>`;
      }).join('')}`).join('')}
    <div class="fila" style="margin-top:12px">
      <button class="boton" id="otra">Otra sesión</button>
      <button class="boton principal" id="empezar">Empezar sesión</button>
    </div>`;
  app.querySelectorAll('[data-mini]').forEach((d) => montarDemo(d, d.dataset.mini, { mini: true }));
  app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.id === 'otra') { const prog = s.programa; estado.sesion = crearSesion(s.prefs, almacen.historial(), Date.now() + 1); estado.sesion.programa = prog; return renderPrevia(); }
    if (b.id === 'empezar') return iniciarSesion();
    if (b.dataset.ver) { const [bi, ii] = b.dataset.ver.split(':').map(Number); const it = s.bloques[bi].items[ii]; return verFicha(it.id, it); }
    if (b.dataset.cambiar) { const [bi, ii] = b.dataset.cambiar.split(':').map(Number); return elegirAlternativa(bi, ii, renderPrevia); }
    if (b.dataset.usar) { const [bi, ii, id] = b.dataset.usar.split(':'); sustituir(s, Number(bi), Number(ii), id, s.prefs); return renderPrevia(); }
  };
}

function elegirAlternativa(bi, ii, despues) {
  const s = estado.sesion;
  const it = s.bloques[bi].items[ii];
  const alts = alternativas(it, s.prefs, s);
  const ej = POR_ID[it.id];
  abrirHoja(`<div class="cab"><h2>Cambiar «${esc(ej.nombre)}»</h2><button class="boton peq" data-accion="cerrar">Cerrar</button></div>
    <p style="color:var(--suave)">Solo ejercicios de ${esc(MODALIDADES[s.prefs.modalidad].nombre.toLowerCase())}${it.extra ? ' o del bloque extra' : ''} que encajan con tu material${s.prefs.sinSaltos ? ' y sin saltos' : ''}.</p>
    ${alts.length ? alts.map((a) => `<div class="alt"><div><b>${esc(a.nombre)}</b><br><small>${esc(NIVELES[a.nivel])}${a.material.length ? ' · ' + a.material.map((m) => MATERIALES[m]).join(', ') : ' · sin accesorios'}</small></div>
      <button class="boton peq principal" data-accion="usar" data-id="${a.id}">Usar</button></div>`).join('')
      : '<p>No hay más ejercicios compatibles con tu material y tus preferencias en esta modalidad.</p>'}`, {
    cerrar: cerrarHoja,
    usar: (b) => { sustituir(s, bi, ii, b.dataset.id, s.prefs); cerrarHoja(); despues(); },
  });
}

// ───────────── SESIÓN GUIADA ─────────────
// Pasos: para cada ejercicio, cada serie (y cada lado si es por tiempo).
function construirPasos(s) {
  const pasos = [];
  s.bloques.forEach((b, bi) => b.items.forEach((it, ii) => {
    for (let serie = 1; serie <= it.series; serie++) {
      const lados = it.modo === 'tiempo' && it.lados ? 2 : 1;
      for (let lado = 1; lado <= lados; lado++) pasos.push({ bi, ii, serie, lado, lados });
    }
  }));
  return pasos;
}

function iniciarSesion() {
  const s = estado.sesion;
  estado.run = {
    pasos: construirPasos(s),
    i: 0,
    fase: 'mirar', // mirar | prep | trabajo | reps | descanso
    fin: 0,
    restante: 0,
    pausado: false,
    activoMs: 0,
    ultimoTick: 0,
    registros: {}, // clave bi:ii → [{reps|seg, sensacion}]
    inicio: new Date().toISOString(),
    terminado: false,
    pendienteRegistro: null,
    avisado5: false,
  };
  estado.entrenador = crearEntrenador({ tono: estado.ajustes.entrenador, voz: estado.ajustes.voz, sereno: sereno(), alMostrar: mostrarToast });
  pedirPantalla();
  ir('sesion');
}

function pasoActual() {
  const r = estado.run;
  const p = r.pasos[r.i];
  if (!p) return null;
  const it = estado.sesion.bloques[p.bi].items[p.ii];
  return { ...p, it, ej: POR_ID[it.id] };
}

function siguientePasoInfo() {
  const r = estado.run;
  const p = r.pasos[r.i + 1];
  if (!p) return null;
  const it = estado.sesion.bloques[p.bi].items[p.ii];
  return { ...p, it, ej: POR_ID[it.id] };
}

function arrancarFase(fase, segundos) {
  const r = estado.run;
  r.fase = fase;
  r.avisado5 = false;
  r.restante = segundos;
  r.fin = performance.now() + segundos * 1000;
  r.pausado = false;
}

function empezarPaso() {
  const r = estado.run;
  const p = pasoActual();
  if (!p) return terminarSesion();
  r.ultimoTick = performance.now();
  if (p.it.modo === 'tiempo') arrancarFase('prep', PREPARACION);
  else { r.fase = 'reps'; r.pausado = false; }
  if (p.serie === 1 && p.lado === 1) estado.entrenador.decir('inicio');
  renderSesionDinamica();
}

function finTrabajo(registro) {
  const r = estado.run;
  const p = pasoActual();
  const clave = `${p.bi}:${p.ii}`;
  const ultimoLado = p.lado === p.lados;
  const sig = siguientePasoInfo();
  if (registro && p.it.truco && sig && p.it.descanso > 0) {
    // en malabares la valoración de cada ronda se pide durante el descanso
    r.pendienteRegistro = { clave, reg: { ...registro, sensacion: null } };
  } else if (registro) (r.registros[clave] = r.registros[clave] || []).push(registro);
  if (!ultimoLado) {
    // cambio de lado: breve preparación
    r.i++;
    arrancarFase('prep', PREPARACION);
    mostrarToast('Cambia de lado');
    return renderSesionDinamica();
  }
  if (!sig) return terminarSesion();
  const descanso = p.it.descanso;
  if (descanso > 0) {
    estado.entrenador.decir('descanso');
    arrancarFase('descanso', descanso);
  } else avanzar();
  renderSesionDinamica();
}

function avanzar() {
  const r = estado.run;
  const actual = pasoActual();
  r.i++;
  const p = pasoActual();
  if (!p) return terminarSesion();
  const nuevoEjercicio = !actual || actual.bi !== p.bi || actual.ii !== p.ii;
  if (nuevoEjercicio) {
    r.fase = 'mirar';
    r.pausado = false;
    render();
  } else {
    if (p.it.modo === 'tiempo') arrancarFase('prep', PREPARACION);
    else { r.fase = 'reps'; }
    renderSesionDinamica();
  }
}

function tick() {
  const r = estado.run;
  if (!r || estado.vista !== 'sesion' || r.terminado) return;
  const ahora = performance.now();
  const corre = !r.pausado && r.fase !== 'mirar';
  if (corre && r.ultimoTick) r.activoMs += ahora - r.ultimoTick;
  r.ultimoTick = ahora;
  if (corre && ['prep', 'trabajo', 'descanso'].includes(r.fase)) {
    r.restante = (r.fin - ahora) / 1000;
    const ent = Math.ceil(r.restante);
    if (r.fase === 'trabajo' && !r.avisado5 && r.restante <= 5 && pasoActual().it.seg >= 15) {
      r.avisado5 = true;
      estado.entrenador.decir('ultimos5');
    }
    if (ent <= 3 && ent >= 1 && ent !== r.ultimoPitido) { r.ultimoPitido = ent; pitido(660); }
    if (r.restante <= 0) {
      r.ultimoPitido = null;
      vibrar(200);
      pitido(990, 0.25);
      if (r.fase === 'prep') { arrancarFase('trabajo', pasoActual().it.seg); renderSesionDinamica(); return; }
      else if (r.fase === 'trabajo') { finTrabajo({ seg: pasoActual().it.seg }); return; }
      else if (r.fase === 'descanso') { guardarRegistroPendiente(); avanzar(); return; }
    }
  }
  pintarCrono();
}
setInterval(tick, 200);

function guardarRegistroPendiente() {
  const r = estado.run;
  if (r.pendienteRegistro) {
    const { clave, reg } = r.pendienteRegistro;
    (r.registros[clave] = r.registros[clave] || []).push(reg);
    r.pendienteRegistro = null;
  }
}

function renderSesion() {
  const r = estado.run;
  const p = pasoActual();
  if (!p) return terminarSesion();
  const { ej, it } = p;
  const total = r.pasos.length;
  const progreso = Math.round((r.i / total) * 100);
  app.innerHTML = `
    <div class="sesion-cab"><h1>${esc(ej.nombre)}</h1><span class="prog">${r.i + 1}/${total}</span></div>
    <div class="barra-prog"><i style="width:${progreso}%"></i></div>
    <div id="demo-sesion"></div>
    <div class="postura-clave"><span aria-hidden="true">👁</span><span>${esc(ej.fijate[0])}</span></div>
    <div class="aire-clave"><span aria-hidden="true">🌬</span><span>${esc(aireCorto(ej))}</span></div>
    <div id="dinamica"></div>
    <details class="instr" ${r.fase === 'mirar' ? 'open' : ''}><summary>Cómo hacerlo bien</summary>${htmlFicha(ej, it)}</details>
    <button class="boton peq" id="terminar" style="margin-top:6px">Terminar sesión</button>
  `;
  limpiarDemos();
  demosActivas.push(montarDemo(document.getElementById('demo-sesion'), ej.id));
  app.onclick = manejarSesion;
  renderSesionDinamica();
}

function textoSerie(p) {
  const lado = p.lados > 1 ? ` · lado ${p.lado}` : p.it.lados ? ' · por lado' : '';
  return `Serie ${p.serie} de ${p.it.series}${lado}`;
}

function renderSesionDinamica() {
  const r = estado.run;
  const cont = document.getElementById('dinamica');
  if (!cont) return render();
  const p = pasoActual();
  if (!p) return;
  const { it, ej } = p;
  const sig = siguientePasoInfo();
  const masa = ['masa', 'fuerza'].includes(estado.sesion.prefs.objetivo);
  let html = '';
  if (r.fase === 'mirar') {
    html = `<div class="crono"><div class="fase">Mira la demostración</div>
      <div class="meta">${esc(prescripcion(it))}</div>
      <div class="despues">El cronómetro empieza cuando pulses «Empezar».</div></div>
      <div class="controles">
        <button class="boton principal grande ancho" data-c="empezar">▶ Empezar</button>
        <button class="boton" data-c="repetir-demo">↺ Repetir demo</button>
        <button class="boton" data-c="cambiar">⇄ Cambiar ejercicio</button>
        <button class="boton ancho" data-c="saltar">Saltar este ejercicio ⏭</button>
      </div>`;
  } else if (r.fase === 'reps') {
    html = `<div class="crono"><div class="fase trabajo">${textoSerie(p)}</div>
      <div class="numero">${it.reps}</div><div class="meta">repeticiones${it.lados ? ' por lado' : ''}, a tu ritmo</div></div>
      <div class="controles">
        <button class="boton principal grande ancho" data-c="termine">✓ Terminé la serie</button>
        <button class="boton" data-c="repetir">↺ Repetir serie</button>
        <button class="boton" data-c="cambiar">⇄ Cambiar ejercicio</button>
        <button class="boton ancho" data-c="continuar">Continuar ⏭</button>
      </div>`;
  } else {
    const etiqueta = { prep: 'Prepárate', trabajo: textoSerie(p), descanso: 'Descanso' }[r.fase];
    const despues = r.fase === 'descanso'
      ? (sig ? `Después: ${esc(sig.ej.nombre)} · ${esc(sig.it.modo === 'tiempo' ? sig.it.seg + ' s' : sig.it.reps + ' rep.')}` : 'Después: fin de la sesión')
      : r.fase === 'prep' ? `Ahora: ${esc(ej.nombre)} · ${it.seg} s` : (sig ? `Después: ${sig.bi === p.bi && sig.ii === p.ii ? 'descanso y otra serie' : esc(sig.ej.nombre)}` : 'Última');
    html = `<div class="crono"><div class="fase ${r.fase}">${etiqueta}</div>
      <div class="numero" id="numero">${mmss(r.restante)}</div><div class="despues">${despues}</div></div>`;
    if (r.fase === 'descanso' && r.pendienteRegistro) {
      const reg = r.pendienteRegistro.reg;
      const truco = 'seg' in reg;
      html += `<div class="registro">${truco ? '' : `<b>¿Cuántas repeticiones hiciste?</b>
        <div class="stepper"><button data-c="menos" aria-label="Una menos">−</button><output id="reps-hechas">${reg.reps}</output><button data-c="mas" aria-label="Una más">+</button></div>`}
        ${masa || truco ? `<b>${truco ? '¿Cómo te salió esta ronda?' : '¿Cómo te fue?'}</b><div class="sensaciones">
          ${['facil', 'justa', 'dificil'].map((k) => `<button class="boton" data-c="sens" data-v="${k}" aria-pressed="${reg.sensacion === k}">${{ facil: 'Fácil', justa: 'Justa', dificil: 'Demasiado difícil' }[k]}</button>`).join('')}</div>` : ''}
      </div>`;
    }
    html += `<div class="controles">
      <button class="boton principal" data-c="pausa">${r.pausado ? '▶ Reanudar' : '❚❚ Pausar'}</button>
      ${r.fase === 'descanso' ? '<button class="boton" data-c="mas15">+15 s</button>' : '<button class="boton" data-c="repetir">↺ Repetir</button>'}
      <button class="boton" data-c="cambiar">⇄ Cambiar</button>
      <button class="boton" data-c="continuar">Continuar ⏭</button>
    </div>`;
  }
  cont.innerHTML = html;
  const det = app.querySelector('details.instr');
  if (det && r.fase !== 'mirar' && det.dataset.auto !== '1') { det.open = false; det.dataset.auto = '1'; }
}

function pintarCrono() {
  const n = document.getElementById('numero');
  if (n) n.textContent = mmss(estado.run.restante);
}

function manejarSesion(e) {
  const b = e.target.closest('button');
  if (!b) return;
  const r = estado.run;
  if (b.id === 'terminar') return confirmarSalida();
  const c = b.dataset.c;
  if (!c) return;
  const p = pasoActual();
  switch (c) {
    case 'empezar': empezarPaso(); break;
    case 'repetir-demo': demosActivas[0]?.reiniciar(); break;
    case 'saltar': {
      // salta todas las series de este ejercicio
      const { bi, ii } = p;
      while (r.pasos[r.i + 1] && r.pasos[r.i + 1].bi === bi && r.pasos[r.i + 1].ii === ii) r.i++;
      avanzar();
      break;
    }
    case 'termine': {
      const clave = `${p.bi}:${p.ii}`;
      const reg = { reps: p.it.reps, sensacion: null };
      r.pendienteRegistro = { clave, reg };
      const sig = siguientePasoInfo();
      if (!sig) { guardarRegistroPendiente(); return terminarSesion(); }
      estado.entrenador.decir('descanso');
      arrancarFase('descanso', p.it.descanso || 10);
      renderSesionDinamica();
      break;
    }
    case 'menos': case 'mas': {
      const reg = r.pendienteRegistro?.reg;
      if (!reg) break;
      reg.reps = Math.max(0, reg.reps + (c === 'mas' ? 1 : -1));
      document.getElementById('reps-hechas').textContent = reg.reps;
      break;
    }
    case 'sens': {
      const reg = r.pendienteRegistro?.reg;
      if (!reg) break;
      reg.sensacion = b.dataset.v;
      renderSesionDinamica();
      break;
    }
    case 'pausa':
      if (r.pausado) { r.fin = performance.now() + r.restante * 1000; r.pausado = false; }
      else { r.pausado = true; }
      renderSesionDinamica();
      break;
    case 'mas15':
      r.fin += 15000;
      r.restante += 15;
      pintarCrono();
      break;
    case 'repetir':
      if (r.fase === 'reps') break;
      if (p.it.modo === 'tiempo') arrancarFase(r.fase === 'trabajo' ? 'trabajo' : 'prep', r.fase === 'trabajo' ? p.it.seg : PREPARACION);
      renderSesionDinamica();
      break;
    case 'continuar':
      if (r.fase === 'descanso') { guardarRegistroPendiente(); avanzar(); }
      else if (r.fase === 'prep') { arrancarFase('trabajo', p.it.seg); renderSesionDinamica(); }
      else if (r.fase === 'trabajo') { const hechos = Math.round(p.it.seg - Math.max(0, r.restante)); finTrabajo({ seg: hechos }); }
      else if (r.fase === 'reps') { finTrabajo({ reps: p.it.reps, sensacion: null }); }
      break;
    case 'cambiar': {
      const { bi, ii } = p;
      r.pausado = true;
      elegirAlternativa(bi, ii, () => {
        // reconstruir los pasos manteniendo la posición en el ejercicio cambiado
        const primero = construirPasos(estado.sesion).findIndex((q) => q.bi === bi && q.ii === ii);
        r.pasos = construirPasos(estado.sesion);
        r.i = primero;
        r.fase = 'mirar';
        render();
      });
      break;
    }
    default:
  }
}

function terminarSesion() {
  const r = estado.run;
  if (!r) return ir('inicio');
  guardarRegistroPendiente();
  r.terminado = true;
  soltarPantalla();
  estado.entrenador?.decir('fin');
  estado.vista = 'final';
  render();
}

// ───────────── FINAL ─────────────
function renderFinal() {
  const r = estado.run;
  const s = estado.sesion;
  const hechos = Object.keys(r.registros).length;
  app.innerHTML = `
    <h1>${sereno() ? 'Práctica terminada' : '¡Sesión terminada!'}</h1>
    <div class="resumen">
      <div class="dato"><b>${mmss(r.activoMs / 1000)}</b><span>tiempo entrenando (sin contar las demostraciones)</span></div>
      <div class="dato"><b>${hechos}</b><span>ejercicios hechos</span></div>
    </div>
    <h2>¿Cómo te resultó la sesión?</h2>
    <p style="color:var(--suave)">Lo usaremos para ajustar la próxima.</p>
    <div class="sensaciones" style="margin-bottom:16px">
      ${['facil', 'justa', 'dura'].map((k) => `<button class="boton" data-val="${k}" aria-pressed="${r.valoracion === k}">${{ facil: 'Fácil', justa: 'Justa', dura: 'Dura' }[k]}</button>`).join('')}
    </div>
    <button class="boton principal grande" id="guardar">Guardar sesión</button>
    <button class="boton grande" id="descartar" style="margin-top:10px">No guardar</button>
  `;
  app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.val) { r.valoracion = b.dataset.val; return renderFinal(); }
    if (b.id === 'guardar') {
      const items = s.bloques.flatMap((bl, bi) => bl.items.map((it, ii) => ({ ...it, bloque: bl.tipo, registro: r.registros[`${bi}:${ii}`] || [] })));
      const idSesion = `s${Date.now().toString(36)}`;
      const ok = almacen.guardarSesion({
        id: idSesion,
        programa: s.programa ? { id: s.programa.id, dia: s.programa.dia } : undefined,
        fecha: r.inicio,
        prefs: s.prefs,
        minutos: Math.round(r.activoMs / 60000),
        segundos: Math.round(r.activoMs / 1000),
        valoracion: r.valoracion || null,
        items,
      });
      estado.run = null;
      if (ok && s.programa) {
        const prog = almacen.programa();
        if (prog && prog.id === s.programa.id && prog.inicio === s.programa.inicio && prog.hechos.length === s.programa.dia) {
          prog.hechos.push({ dia: s.programa.dia, fecha: new Date().toISOString(), sesion: idSesion });
          almacen.guardarPrograma(prog);
          const P = PROGRAMA_POR_ID[prog.id];
          mostrarToast(prog.hechos.length >= P.dias.length ? `¡Programa completado! ${P.dias.length} de ${P.dias.length} días` : `Día ${prog.hechos.length} de ${P.dias.length} completado`);
          return ir('inicio');
        }
      }
      mostrarToast(ok ? 'Sesión guardada en este dispositivo' : 'No se pudo guardar (almacenamiento no disponible)');
      return ir('historial');
    }
    if (b.id === 'descartar') { estado.run = null; return ir('inicio'); }
  };
}

// ───────────── fotos de progreso ─────────────
let urlsFotos = [];
const soltarUrls = () => { urlsFotos.forEach((u) => URL.revokeObjectURL(u)); urlsFotos = []; };
const urlDe = (f) => { const u = URL.createObjectURL(f.blob); urlsFotos.push(u); return u; };
const fechaCorta = (iso) => new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });

async function pintarFotos() {
  const cont = document.getElementById('fotos');
  if (!cont) return;
  soltarUrls();
  const lista = await fotos.listar();
  if (!document.body.contains(cont)) return;
  const h = almacen.historial();
  const sel = estado.comparar || {};
  let a = lista.find((f) => f.id === sel.a) || lista[0];
  let b = lista.find((f) => f.id === sel.b) || lista[lista.length - 1];
  if (a && b && a.fecha > b.fecha) [a, b] = [b, a];
  const entre = a && b ? h.filter((s) => s.fecha > a.fecha && s.fecha <= b.fecha).length : 0;
  const semanas = a && b ? Math.round((new Date(b.fecha) - new Date(a.fecha)) / (7 * 86400000)) : 0;
  const opciones = (marcada) => lista.map((f) => `<option value="${f.id}" ${f.id === marcada?.id ? 'selected' : ''}>${esc(fechaCorta(f.fecha))}${f.tipo === 'inicio' ? ' (inicio)' : ''}</option>`).join('');
  cont.innerHTML = `
    <h2>Fotos de progreso</h2>
    <p style="color:var(--suave);font-size:.95rem">🔒 Se guardan solo en este móvil y no se suben a ningún sitio.</p>
    ${lista.length >= 2 ? `<div class="comparar">
      <figure><img src="${urlDe(a)}" alt="Foto del ${esc(fechaCorta(a.fecha))}"><figcaption><select id="cmp-a" aria-label="Foto de antes">${opciones(a)}</select></figcaption></figure>
      <figure><img src="${urlDe(b)}" alt="Foto del ${esc(fechaCorta(b.fecha))}"><figcaption><select id="cmp-b" aria-label="Foto de ahora">${opciones(b)}</select></figcaption></figure>
    </div>
    <p style="text-align:center"><b>${semanas === 1 ? '1 semana' : `${semanas} semanas`}</b> y <b>${entre} ${entre === 1 ? 'sesión' : 'sesiones'}</b> entre una foto y otra.</p>` : lista.length === 1 ? '<p>Tienes una foto. Cuando tengas otra podrás compararlas aquí, una al lado de la otra.</p>' : '<p>Aún no hay fotos. Al empezar un programa te propondremos una foto de inicio, y otra cada semana que entrenes.</p>'}
    ${lista.length ? `<div class="miniaturas">${lista.map((f) => `<button class="mini-foto" data-foto="${f.id}" aria-label="Ver foto del ${esc(fechaCorta(f.fecha))}"><img src="${urlDe(f)}" alt=""><span>${esc(fechaCorta(f.fecha))}</span></button>`).join('')}</div>` : ''}
    <label class="boton peq" for="foto-suelta" tabindex="0" style="margin-top:10px">📷 Añadir foto</label>
    <input type="file" id="foto-suelta" accept="image/*" class="oculto-sr">`;
  cont.querySelectorAll('select').forEach((s) => { s.onchange = () => { estado.comparar = { a: cont.querySelector('#cmp-a').value, b: cont.querySelector('#cmp-b').value }; pintarFotos(); }; });
  cont.querySelector('#foto-suelta').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const prog = almacen.programa();
    try {
      await fotos.guardar(await comprimir(f), prog ? { programa: prog.id, inicioPrograma: prog.inicio, tipo: 'suelta' } : { tipo: 'suelta' });
      estado.comparar = null;
      mostrarToast('Foto guardada en este móvil');
    } catch { mostrarToast('No se pudo guardar la foto'); }
    pintarFotos();
  };
  cont.onclick = (e) => {
    const bt = e.target.closest('[data-foto]');
    if (!bt) return;
    const f = lista.find((x) => x.id === bt.dataset.foto);
    abrirHoja(`<div class="cab"><h2>${esc(fechaCorta(f.fecha))}</h2><button class="boton peq" data-accion="cerrar" aria-label="Cerrar">✕</button></div>
      <img class="foto-grande" src="${urlDe(f)}" alt="Foto de progreso">
      <button class="boton grande" data-accion="borrar" style="margin-top:12px">Borrar esta foto</button>`, {
      cerrar: cerrarHoja,
      borrar: async () => { await fotos.borrar(f.id); estado.comparar = null; cerrarHoja(); mostrarToast('Foto borrada'); pintarFotos(); },
    });
  };
}

// ───────────── PROGRESO (historial) ─────────────
function inicioSemana(d) {
  const x = new Date(d);
  const dia = (x.getDay() + 6) % 7;
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - dia);
  return x;
}
const claveDia = (d) => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth()}-${x.getDate()}`; };

function renderHistorial() {
  const h = almacen.historial();
  const hoy = new Date();
  const ini = inicioSemana(hoy);
  const semana = h.filter((s) => new Date(s.fecha) >= ini);
  const dias = new Set(semana.map((s) => claveDia(s.fecha))).size;
  const minutos = semana.reduce((t, s) => t + (s.segundos ?? (s.minutos || 0) * 60), 0) / 60;
  const mods = {};
  semana.forEach((s) => { mods[s.prefs.modalidad] = (mods[s.prefs.modalidad] || 0) + 1; });
  const mes = estado.mesCal || new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  estado.mesCal = mes;
  const hechos = new Set(h.map((s) => claveDia(s.fecha)));
  const primerDia = (new Date(mes).getDay() + 6) % 7;
  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const celdas = [];
  for (let i = 0; i < primerDia; i++) celdas.push('<span></span>');
  for (let d = 1; d <= diasMes; d++) {
    const k = `${mes.getFullYear()}-${mes.getMonth()}-${d}`;
    const esHoy = k === claveDia(hoy);
    celdas.push(`<span class="dia${hechos.has(k) ? ' hecho' : ''}${esHoy ? ' hoy' : ''}" ${hechos.has(k) ? 'aria-label="Día con entrenamiento"' : ''}>${d}</span>`);
  }
  const nombreMes = mes.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  app.innerHTML = `
    <h1>Progreso</h1>
    <h2>Esta semana</h2>
    <div class="resumen">
      <div class="dato"><b>${dias}</b><span>${dias === 1 ? 'día activo' : 'días activos'}</span></div>
      <div class="dato"><b>${Math.round(minutos)}</b><span>minutos</span></div>
    </div>
    ${Object.keys(mods).length ? `<p>${Object.entries(mods).map(([m, n]) => `<span class="etiqueta">${esc(MODALIDADES[m]?.nombre || m)} · ${n}</span>`).join(' ')}</p>` : '<p style="color:var(--suave)">Aún no has entrenado esta semana. Cualquier rato cuenta.</p>'}
    <div class="tarjeta">
      <div class="mes-nav"><button class="boton peq" data-mes="-1" aria-label="Mes anterior">‹</button><b style="text-transform:capitalize">${esc(nombreMes)}</b><button class="boton peq" data-mes="1" aria-label="Mes siguiente">›</button></div>
      <div class="calendario">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => `<span class="dsem">${d}</span>`).join('')}${celdas.join('')}</div>
    </div>
    <section id="fotos" class="tarjeta"></section>
    <h2>Sesiones</h2>
    ${h.length ? `<ul class="lista-hist">${h.slice().reverse().slice(0, 60).map((s) => `<li><div><b>${esc(MODALIDADES[s.prefs.modalidad]?.nombre || s.prefs.modalidad)}</b> · ${esc(OBJETIVOS[s.prefs.objetivo] || '')}
      <small>${new Date(s.fecha).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })} · ${mmss(s.segundos ?? s.minutos * 60)}${s.valoracion ? ' · ' + { facil: 'fácil', justa: 'justa', dura: 'dura' }[s.valoracion] : ''}</small></div>
      <button class="boton peq" data-borrar="${s.id}" aria-label="Borrar sesión">Borrar</button></li>`).join('')}</ul>` : '<p style="color:var(--suave)">Todavía no hay sesiones guardadas.</p>'}
    <h2 style="margin-top:20px">Copia de seguridad</h2>
    <p style="color:var(--suave)">Tu historial solo está en este dispositivo. Descarga una copia para no perderlo o pasarlo a otro móvil.</p>
    <button type="button" class="interruptor" role="switch" id="con-fotos" aria-checked="${!!estado.copiaConFotos}">
      <span>Incluir mis fotos en la copia<small>El archivo será más grande. Guárdalo en un sitio privado.</small></span><span class="pista"></span></button>
    <div style="height:10px"></div>
    <div class="fila"><button class="boton" id="exportar">Exportar historial</button>
      <label class="boton" for="importar" tabindex="0">Importar copia</label></div>
    <input type="file" id="importar" accept="application/json,.json" class="oculto-sr">
  `;
  app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.mes) { estado.mesCal = new Date(mes.getFullYear(), mes.getMonth() + Number(b.dataset.mes), 1); return renderHistorial(); }
    if (b.dataset.borrar) {
      abrirHoja(`<div class="cab"><h2>¿Borrar esta sesión?</h2></div><p>No se puede deshacer.</p>
        <div class="fila"><button class="boton" data-accion="no">Cancelar</button><button class="boton principal" data-accion="si">Borrar</button></div>`, {
        no: cerrarHoja,
        si: () => { almacen.borrarSesion(b.dataset.borrar); cerrarHoja(); renderHistorial(); },
      });
      return;
    }
    if (b.id === 'con-fotos') { estado.copiaConFotos = !estado.copiaConFotos; b.setAttribute('aria-checked', String(estado.copiaConFotos)); return; }
    if (b.id === 'exportar') return (async () => {
      const blob = new Blob([almacen.exportar(estado.copiaConFotos ? await fotos.exportar() : null)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `entrena-en-casa-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    })();
  };
  pintarFotos();
  document.getElementById('importar').onchange = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const texto = await f.text();
      const n = almacen.importar(texto);
      const nf = await fotos.importar(JSON.parse(texto).fotos || []);
      mostrarToast(n || nf ? `Importadas ${n} sesiones${nf ? ` y ${nf} fotos` : ''}` : 'No había nada nuevo');
    } catch (err) {
      mostrarToast(err.message || 'No se pudo leer el archivo');
    }
    renderHistorial();
  };
}

// ───────────── AJUSTES ─────────────
function renderAjustes() {
  const a = estado.ajustes;
  const pendientes = EJERCICIOS.filter((e) => !publicado(e));
  app.innerHTML = `
    <h1>Ajustes</h1>
    <div class="grupo"><h2>Entrenador</h2>
      ${chips('entrenador', { energia: 'Con energía', tranquilo: 'Tranquilo', silencio: 'En silencio' }, a.entrenador)}
      <p style="color:var(--suave);font-size:.95rem;margin-top:8px">Frases breves en momentos clave. En yoga y stretching el tono es siempre sereno. Nunca te pedirá acelerar ni aguantar el dolor.</p>
    </div>
    <div class="grupo">
      <button type="button" class="interruptor" role="switch" data-campo="voz" aria-checked="${a.voz}">
        <span>Voz del dispositivo<small>Usa la voz del móvil si está disponible; no necesita internet ni servicios de pago.</small></span><span class="pista"></span></button>
      <button class="boton peq" id="probar" style="margin-top:8px">Probar voz</button>
    </div>
    <div class="grupo"><h2>Instalar la app</h2>
      <p>En Android (Chrome): menú ⋮ → «Instalar app» o «Añadir a pantalla de inicio». En iPhone (Safari): botón Compartir → «Añadir a pantalla de inicio».</p>
      <button class="boton peq" id="instalar" ${window.__instalar ? '' : 'hidden'}>Instalar ahora</button>
    </div>
    <div class="grupo"><h2>Demostraciones y fuentes</h2>
      <p>Todas las demostraciones son animaciones propias generadas por código en esta app. Licencia: propia. Atribución: Entrena en casa.</p>
      <p>${pendientes.length ? `Pendientes de publicación (sin demostración autorizada): ${pendientes.map((e) => esc(e.nombre)).join(', ')}.` : 'Todos los ejercicios tienen demostración publicada.'}</p>
      <p>Las indicaciones técnicas se basan en: ${Object.values(FUENTES).map((f) => `<a href="${f.url}" target="_blank" rel="noopener">${esc(f.nombre)}</a>`).join('; ')}.</p>
      <p style="color:var(--suave);font-size:.9rem">Esta app no sustituye el consejo de un profesional sanitario. Si tienes una lesión, embarazo o una condición médica, consulta antes de empezar.</p>
    </div>
    <div class="grupo"><h2>Datos</h2>
      <p>Tus preferencias, tu historial y tus fotos se guardan solo en este dispositivo. Sin registro, sin anuncios.</p>
      <button class="boton" id="borrar-todo">Borrar todos mis datos</button>
    </div>`;
  app.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.campo === 'entrenador') { a.entrenador = b.dataset.valor; }
    else if (b.dataset.campo === 'voz') { a.voz = !a.voz; }
    else if (b.id === 'probar') {
      crearEntrenador({ tono: a.entrenador === 'silencio' ? 'energia' : a.entrenador, voz: true, sereno: false, alMostrar: mostrarToast }).decir('inicio');
      return;
    } else if (b.id === 'instalar') { window.__instalar?.prompt(); return; }
    else if (b.id === 'borrar-todo') {
      abrirHoja(`<div class="cab"><h2>¿Borrar todos tus datos?</h2></div><p>Se borrarán tus preferencias, tu historial, tu programa y tus fotos de este dispositivo. No se puede deshacer.</p>
        <div class="fila"><button class="boton" data-accion="no">Cancelar</button><button class="boton principal" data-accion="si">Borrar todo</button></div>`, {
        no: cerrarHoja,
        si: () => { almacen.borrarTodo(); fotos.borrarTodas(); estado.prefs = almacen.prefs(); estado.ajustes = almacen.ajustes(); cerrarHoja(); mostrarToast('Datos borrados'); renderAjustes(); },
      });
      return;
    } else return;
    almacen.guardarAjustes(a);
    renderAjustes();
  };
}

// ───────────── render ─────────────
function render() {
  limpiarDemos();
  soltarUrls();
  document.body.classList.toggle('en-sesion', estado.vista === 'sesion');
  document.querySelectorAll('.nav [data-ir]').forEach((b) => {
    const activo = b.dataset.ir === estado.vista || (b.dataset.ir === 'inicio' && ['previa', 'final', 'preferencias'].includes(estado.vista));
    if (activo) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  ({ inicio: renderInicio, preferencias: renderPreferencias, previa: renderPrevia, sesion: renderSesion, final: renderFinal, historial: renderHistorial, ajustes: renderAjustes }[estado.vista] || renderInicio)();
}

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__instalar = e; });
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Las actualizaciones llegan solas: el navegador busca una versión nueva al abrir la app
  // y, cuando la instala, recarga la página (salvo en mitad de una sesión).
  const habiaControl = !!navigator.serviceWorker.controller;
  let recargado = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!habiaControl || recargado) return;
    if (estado.vista === 'sesion') { mostrarToast('Hay una versión nueva: se aplicará al terminar.'); return; }
    recargado = true;
    location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
    }).catch(() => {});
  });
}

render();
