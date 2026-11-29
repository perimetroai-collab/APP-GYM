// Reproductor de demostraciones: anima la figura en SVG (o muestra un vídeo con licencia).
import { colocar, mezclar, SUELO, ANCHO, ALTO, L } from './figura.js';
import { DEMOS, VIDEOS } from './demos.js';
import { montarMalabar, pintarMalabar } from './malabares-anim.js';

const NS = 'http://www.w3.org/2000/svg';
const suave = (x) => x * x * (3 - 2 * x);

function el(tag, attrs = {}, padre) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (padre) padre.appendChild(e);
  return e;
}

// Ajusta el encuadre para que la figura ocupe el espacio (relación 4:3).
function encuadrar(svg, colocados, demo) {
  // «enfoque»: encuadra solo una zona (p. ej. los pies en la elevación de talones)
  const claves = demo.enfoque || ['cabeza', 'pun1', 'pun2', 'man1', 'man2', 'rod1', 'rod2', 'cadera', 'hombro', 'cod1', 'cod2'];
  const pts = colocados.flatMap((q) => claves.map((k) => q[k]));
  let x1 = Math.min(...pts.map((p) => p.x)) - 22;
  let x2 = Math.max(...pts.map((p) => p.x)) + 22;
  let y1 = Math.min(...pts.map((p) => p.y)) - (demo.enfoque ? 10 : 26);
  let y2 = demo.frames[0].p.vista === 'cenital' || demo.frames[0].p.arriba ? Math.max(...pts.map((p) => p.y)) + 22 : SUELO + 12;
  const tienePared = (demo.props || []).some((p) => p.tipo === 'pared' || p.tipo === 'silla');
  if (tienePared) { x1 -= 26; x2 += 26; y1 = Math.min(y1, 60); }
  let w = x2 - x1;
  let h = y2 - y1;
  if (w / h < 4 / 3) { const nw = (h * 4) / 3; x1 -= (nw - w) / 2; w = nw; } else { const nh = (w * 3) / 4; y1 -= nh - h; h = nh; }
  const minH = demo.enfoque ? 70 : 120;
  if (h < minH) { const f = minH / h; x1 -= (w * f - w) / 2; y1 -= h * f - h; w *= f; h *= f; }
  svg.setAttribute('viewBox', `${x1.toFixed(1)} ${y1.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  return { x1, w, y1 };
}

export function poseEn(demo, t) {
  const fr = demo.frames;
  const total = fr.reduce((s, f) => s + f.m + f.q, 0);
  let x = t % total;
  for (let i = 0; i < fr.length; i++) {
    const f = fr[i];
    const prev = fr[(i - 1 + fr.length) % fr.length];
    if (x < f.m) return { pose: mezclar(prev.p, f.p, suave(x / f.m)), txt: f.txt || '', idx: i };
    x -= f.m;
    if (x < f.q) return { pose: f.p, txt: f.txt || '', idx: i };
    x -= f.q;
  }
  return { pose: fr[0].p, txt: fr[0].txt, idx: 0 };
}

export function duracionCiclo(demo) {
  return demo.frames.reduce((s, f) => s + f.m + f.q, 0);
}

function dibujarFigura(g, q, act = {}) {
  g.replaceChildren();
  const cerca = 'var(--figura)';
  const lejosCol = 'var(--figura-lejos)';
  const giro = q.giro || 0;
  // en vista frontal con giro, el brazo que se va hacia atrás se dibuja más claro
  const brazo1Lejos = q.frente && giro < -12;
  const brazo2Lejos = !q.frente || giro > 12;
  const lejos = q.frente ? cerca : lejosCol;
  const seg = (a, b, color, w) => el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
  // grosores con volumen: muslo y brazo más anchos que pierna y antebrazo
  const pierna = (c, r, t, pu, color) => { seg(c, r, color, 11); seg(r, t, color, 8.5); seg(t, pu, color, 6); };
  const brazo = (h, co, m, color) => { seg(h, co, color, 8); seg(co, m, color, 6.5); el('circle', { cx: m.x, cy: m.y, r: 4.2, fill: color }, g); };
  // la parte del cuerpo que trabaja se pinta en color de acento
  const col = (parte, base) => (act[parte] ? (base === cerca ? 'var(--activo)' : 'var(--activo-lejos)') : base);
  // lado lejano
  pierna(q.cad2, q.rod2, q.tob2, q.pun2, col('pierna2', lejos));
  if (brazo2Lejos) brazo(q.hom2, q.cod2, q.man2, col('brazo2', q.frente ? lejosCol : lejos));
  if (brazo1Lejos) brazo(q.hom1, q.cod1, q.man1, col('brazo1', lejosCol));
  // tronco (con curvatura opcional)
  const c = q.curva || 0;
  if (q.frente) {
    el('polygon', { points: [q.hom1, q.hom2, q.cad2, q.cad1].map((p) => `${p.x},${p.y}`).join(' '), fill: col('tronco', cerca), stroke: col('tronco', cerca), 'stroke-width': 9, 'stroke-linejoin': 'round' }, g);
  } else {
    const mx = (q.cadera.x + q.hombro.x) / 2;
    const my = (q.cadera.y + q.hombro.y) / 2;
    const ang = Math.atan2(q.hombro.y - q.cadera.y, q.hombro.x - q.cadera.x) - Math.PI / 2;
    const cx = mx + Math.cos(ang) * c * 1.6;
    const cy = my + Math.sin(ang) * c * 1.6;
    el('path', { d: `M${q.cadera.x},${q.cadera.y} Q${cx},${cy} ${q.hombro.x},${q.hombro.y}`, fill: 'none', stroke: col('tronco', cerca), 'stroke-width': 14, 'stroke-linecap': 'round' }, g);
  }
  seg(q.hombro, q.cuello, cerca, 7);
  el('circle', { cx: q.cabeza.x, cy: q.cabeza.y, r: L.cabeza, fill: col('cabeza', cerca) }, g);
  if (!q.frente) {
    // marca de la cara: hacia dónde mira
    const dx = q.cabeza.x - q.cuello.x;
    const dy = q.cabeza.y - q.cuello.y;
    const n = Math.hypot(dx, dy) || 1;
    el('circle', { cx: q.cabeza.x + (-dy / n) * 7, cy: q.cabeza.y + (dx / n) * 7, r: 2.6, fill: 'var(--superficie)' }, g);
  } else if (Math.abs(giro) > 4) {
    // de frente: la nariz se desplaza hacia donde gira la cabeza
    el('circle', { cx: q.cabeza.x + Math.sin((giro * Math.PI) / 180) * 7, cy: q.cabeza.y + 2, r: 2.6, fill: 'var(--superficie)' }, g);
  }
  // lado cercano
  pierna(q.cad1, q.rod1, q.tob1, q.pun1, col('pierna1', cerca));
  if (!brazo1Lejos) brazo(q.hom1, q.cod1, q.man1, col('brazo1', cerca));
  if (q.frente && !brazo2Lejos) brazo(q.hom2, q.cod2, q.man2, col('brazo2', cerca));
}

// Qué partes del cuerpo se mueven de verdad (por la variación de sus ángulos a lo largo del ciclo).
const rango = (vals) => {
  // rango angular teniendo en cuenta el salto de 360°
  const r = vals.map((v) => ((v % 360) + 360) % 360);
  const a = Math.max(...r) - Math.min(...r);
  const b = Math.max(...r.map((v) => (v + 180) % 360)) - Math.min(...r.map((v) => (v + 180) % 360));
  return Math.min(a, b);
};
export function partesActivas(demo) {
  if (demo.destaca) return Object.fromEntries(demo.destaca.map((k) => [k, true]));
  // ángulos relativos de cada articulación: así un cuerpo que se inclina entero no cuenta como movimiento
  const ps = demo.frames.map((f) => ({ t: -90, giro: 0, c: 0, p1: -90, p2: -90, a1u: 90, a1f: 90, a2u: 90, a2f: 90, l1t: 90, l1s: 90, l2t: 90, l2s: 90, ...f.p }));
  const r = (fn) => rango(ps.map(fn));
  const brazo = (u, f) => Math.max(r((p) => p[u] - p.t), r((p) => p[f] - p[u]));
  const cad1 = r((p) => p.l1t - p.t);
  const cad2 = r((p) => p.l2t - p.t);
  const rod1 = r((p) => p.l1s - p.l1t);
  const rod2 = r((p) => p.l2s - p.l2t);
  const rangos = {
    brazo1: brazo('a1u', 'a1f'),
    brazo2: brazo('a2u', 'a2f'),
    pierna1: Math.max(cad1, rod1, r((p) => p.p1) * 1.5),
    pierna2: Math.max(cad2, rod2, r((p) => p.p2) * 1.5),
    // el tronco trabaja si se curva, gira o se dobla por la cadera sin doblar las rodillas (peso muerto, abdominales)
    tronco: Math.max(rango(ps.map((p) => p.c)) * 2.5, Math.max(...ps.map((p) => Math.abs(p.giro))) * 1.5,
      Math.min(cad1, cad2) > 25 && Math.max(rod1, rod2) < Math.min(cad1, cad2) * 0.5 ? Math.min(cad1, cad2) : 0),
  };
  const max = Math.max(...Object.values(rangos));
  const cabeza = rango(ps.map((p) => p.n ?? 0)) > 20;
  if (max < 12) return cabeza ? { cabeza } : {};
  let act = Object.fromEntries(Object.entries(rangos).map(([k, v]) => [k, v >= Math.max(18, max * 0.45)]));
  if (Object.values(act).every(Boolean)) act = Object.fromEntries(Object.entries(rangos).map(([k, v]) => [k, v >= max * 0.75]));
  act.cabeza = cabeza && !act.tronco;
  return act;
}

// Recorrido del punto que más se mueve (mano, pie, cabeza…): se dibuja como una
// estela discontinua con flecha para que se entienda el movimiento sin sonido.
const PUNTOS_ESTELA = ['man1', 'man2', 'pun1', 'pun2', 'rod1', 'rod2', 'cabeza', 'cadera'];
function calcularEstela(demo, x0) {
  if (demo.estela === false) return null;
  const total = duracionCiclo(demo);
  const N = 72;
  const muestras = [];
  for (let i = 0; i <= N; i++) {
    const { pose } = poseEn(demo, (i / N) * total);
    muestras.push(colocar(pose, x0));
  }
  let mejor = null;
  const act = partesActivas(demo);
  const cand = [];
  if (act.brazo1) cand.push('man1');
  if (act.brazo2) cand.push('man2');
  if (act.pierna1) cand.push('pun1', 'rod1');
  if (act.pierna2) cand.push('pun2', 'rod2');
  if (act.tronco && !cand.length) cand.push('cabeza', 'cadera');
  for (const k of demo.estela ? [demo.estela] : cand.length ? cand : PUNTOS_ESTELA) {
    let len = 0;
    for (let i = 1; i < muestras.length; i++) len += Math.hypot(muestras[i][k].x - muestras[i - 1][k].x, muestras[i][k].y - muestras[i - 1][k].y);
    // se prefieren manos y pies a cabeza o cadera, que se mueven «arrastrados»
    const peso = ['cabeza', 'cadera'].includes(k) ? 0.7 : 1;
    if (!mejor || len * peso > mejor.len) mejor = { k, len: len * peso };
  }
  if (!mejor || mejor.len < 30) return null;
  // solo si el recorrido es sencillo (ida y vuelta o un arco); en movimientos de todo el cuerpo confunde
  const ptsM = muestras.map((m) => m[mejor.k]);
  const desp = Math.max(...ptsM.map((q) => Math.hypot(q.x - ptsM[0].x, q.y - ptsM[0].y)));
  const lenReal = ptsM.reduce((t, q, i) => (i ? t + Math.hypot(q.x - ptsM[i - 1].x, q.y - ptsM[i - 1].y) : 0), 0);
  if (desp < 12 || lenReal / (2 * desp) > 1.9) return null;
  // si todo el cuerpo cambia de orientación (burpee, saltos), la estela confunde más que ayuda
  if (rango(demo.frames.map((f) => f.p.t ?? -90)) > 60) return null;
  const f = demo.frames;
  const llegada = f.length > 1 ? f[0].m + f[0].q + f[1].m : total / 2;
  const flecha = Math.min(N, Math.max(3, Math.round((llegada / total) * N)));
  return { clave: mejor.k, pts: muestras.map((m) => m[mejor.k]), flecha };
}
function dibujarEstela(g, estela) {
  const pts = estela.pts;
  el('polyline', { points: pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '), fill: 'none', stroke: 'var(--acento)', 'stroke-width': 2.5, 'stroke-dasharray': '4 5', 'stroke-linecap': 'round', opacity: 0.55 }, g);
  // una sola flecha: hacia dónde va el primer movimiento
  const i = estela.flecha;
  if (i == null) return;
  const p = pts[i];
  const q0 = pts[Math.max(0, i - 3)];
  const ang = Math.atan2(p.y - q0.y, p.x - q0.x);
  const s = 8;
  const ax = (d) => p.x - Math.cos(ang + d) * s;
  const ay = (d) => p.y - Math.sin(ang + d) * s;
  el('path', { d: `M${ax(0.55)},${ay(0.55)} L${p.x},${p.y} L${ax(-0.55)},${ay(-0.55)}`, fill: 'none', stroke: 'var(--acento)', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
}

// Recuadro «visto desde arriba» para los giros de tronco, que de frente casi no se ven.
function dibujarGiroArriba(g, enc, giro) {
  const r = 26;
  const cx = enc.x1 + enc.w - r - 12;
  const cy = enc.y1 + r + 14;
  g.replaceChildren();
  el('circle', { cx, cy, r: r + 8, fill: 'var(--superficie)', stroke: 'var(--borde)', 'stroke-width': 1.5 }, g);
  el('line', { x1: cx - r * 0.7, y1: cy + 2, x2: cx + r * 0.7, y2: cy + 2, stroke: 'var(--figura-lejos)', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  const a = (giro * Math.PI) / 180;
  el('line', { x1: cx - Math.cos(a) * r, y1: cy - Math.sin(a) * r, x2: cx + Math.cos(a) * r, y2: cy + Math.sin(a) * r, stroke: 'var(--figura)', 'stroke-width': 7, 'stroke-linecap': 'round' }, g);
  el('circle', { cx, cy, r: 7, fill: 'var(--figura)' }, g);
  el('circle', { cx: cx - Math.sin(a) * 7, cy: cy + Math.cos(a) * 7, r: 2.4, fill: 'var(--acento)' }, g);
  const t = el('text', { x: cx, y: cy + r + 22, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--suave)' }, g);
  t.textContent = 'desde arriba';
}

function dibujarProps(gFijo, gMovil, demo, colocados, actual) {
  gMovil.replaceChildren();
  for (const pr of demo.props || []) {
    const tipo = typeof pr === 'string' ? pr : pr.tipo;
    if (tipo === 'botellas') {
      for (const m of [actual.man2, actual.man1]) {
        el('rect', { x: m.x - 5, y: m.y - 9, width: 10, height: 18, rx: 4, fill: 'var(--prop)' }, gMovil);
      }
    }
    if (tipo === 'toalla') {
      const a = actual[pr.de];
      const b = actual[pr.a];
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2 + 4;
      el('path', { d: `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`, fill: 'none', stroke: 'var(--prop)', 'stroke-width': 5, 'stroke-linecap': 'round' }, gMovil);
    }
  }
  if (gFijo.dataset.listo) return;
  gFijo.dataset.listo = '1';
  for (const pr of demo.props || []) {
    const tipo = typeof pr === 'string' ? pr : pr.tipo;
    if (tipo === 'esterilla') {
      const xs = colocados.flatMap((q) => [q.cabeza.x, q.pun1.x, q.pun2.x, q.man1.x, q.man2.x, q.rod1.x]);
      const x1 = Math.max(4, Math.min(...xs) - 16);
      const x2 = Math.min(ANCHO - 4, Math.max(...xs) + 16);
      el('rect', { x: x1, y: SUELO - 3, width: x2 - x1, height: 5, rx: 2, fill: 'var(--acento-suave)' }, gFijo);
    }
    if (tipo === 'pared') {
      const q = colocados[pr.frame ?? 0];
      const x = q[pr.en].x + (pr.dx || 0);
      el('rect', { x: pr.dx < 0 ? x - 10 : x, y: -200, width: 10, height: SUELO + 200, fill: 'var(--suelo)' }, gFijo);
    }
    if (tipo === 'silla') {
      const q = colocados[pr.frame ?? 0];
      const p = q[pr.en];
      const asiento = p.y + (pr.en === 'cadera' ? 7 : pr.en === 'tob2' ? 5 : 3);
      const cx = p.x + (pr.dx || 0);
      const w = 44;
      const x1 = cx - w / 2;
      const x2 = cx + w / 2;
      const col = 'var(--prop)';
      el('rect', { x: x1, y: asiento, width: w, height: 6, rx: 2, fill: col }, gFijo);
      el('line', { x1: x1 + 3, y1: asiento, x2: x1 + 3, y2: SUELO, stroke: col, 'stroke-width': 4 }, gFijo);
      el('line', { x1: x2 - 3, y1: asiento, x2: x2 - 3, y2: SUELO, stroke: col, 'stroke-width': 4 }, gFijo);
      const xr = pr.lado === 'delante' ? x2 - 3 : x1 + 3;
      el('line', { x1: xr, y1: asiento, x2: xr, y2: asiento - 42, stroke: col, 'stroke-width': 4, 'stroke-linecap': 'round' }, gFijo);
    }
  }
}

// Suelo bien marcado: franja, línea de apoyo y sombra bajo el cuerpo.
function pintarSuelo(g, enc, demo) {
  if (demo.frames[0].p.vista === 'cenital' || demo.frames[0].p.arriba) return;
  el('rect', { x: enc.x1, y: SUELO, width: enc.w, height: 60, fill: 'var(--suelo)', opacity: 0.35 }, g);
  el('line', { x1: enc.x1, y1: SUELO, x2: enc.x1 + enc.w, y2: SUELO, stroke: 'var(--suelo)', 'stroke-width': 3 }, g);
}

// Monta una demostración en un contenedor. Devuelve controles.
export function montarDemo(cont, id, { mini = false, controles = true } = {}) {
  cont.replaceChildren();
  cont.classList.add('demo');
  const video = VIDEOS[id];
  if (video?.verificadoMovil) {
    const v = document.createElement('video');
    Object.assign(v, { src: video.src, muted: true, loop: true, autoplay: true, playsInline: true });
    v.setAttribute('playsinline', '');
    v.setAttribute('aria-label', 'Vídeo de demostración, sin sonido');
    cont.appendChild(v);
    return { reiniciar: () => { v.currentTime = 0; v.play(); }, pausar: () => v.pause(), reanudar: () => v.play(), destruir: () => v.remove() };
  }
  const demo = DEMOS[id];
  if (demo?.malabar) return montarMalabar(cont, demo.malabar, { mini, controles });
  if (!demo) {
    cont.classList.add('pendiente');
    cont.textContent = 'Demostración pendiente de publicación';
    return { reiniciar() {}, pausar() {}, reanudar() {}, destruir() {} };
  }
  const svg = el('svg', { viewBox: `0 0 ${ANCHO} ${ALTO}`, role: 'img', 'aria-label': 'Demostración animada del ejercicio' });
  cont.appendChild(svg);
  const vista = demo.frames[0].p.vista;
  const gSuelo = el('g', {}, svg);
  const gFijo = el('g', {}, svg);
  const gFig = el('g', {}, svg);
  const gMovil = el('g', {}, svg);
  let cap = null;
  if (!mini) {
    cap = document.createElement('div');
    cap.className = 'fase-demo';
    cont.appendChild(cap);
  }

  // centrar la figura según la extensión de todos los fotogramas
  const prueba = demo.frames.map((f) => colocar(f.p, 0));
  const xs = prueba.flatMap((q) => [q.cabeza.x - 12, q.cabeza.x + 12, q.pun1.x, q.pun2.x, q.man1.x, q.man2.x, q.rod1.x, q.rod2.x, q.cadera.x]);
  const x0 = ANCHO / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
  const colocados = demo.frames.map((f) => colocar(f.p, x0));
  const enc = encuadrar(svg, colocados, demo);
  pintarSuelo(gSuelo, enc, demo);
  const act = partesActivas(demo);
  const pasos = demo.frames.filter((f) => f.txt).map((f) => f.txt);
  const estela = mini ? null : calcularEstela(demo, x0);
  const gEstela = el('g', {}, svg);
  svg.insertBefore(gEstela, gFig);
  const gPunto = el('g', {}, svg);
  if (estela) dibujarEstela(gEstela, estela);
  const conGiro = demo.frames.some((f) => f.p.giro);
  const gGiro = el('g', {}, svg);

  let t0 = performance.now();
  let pausado = false;
  let tPausa = 0;
  let raf = 0;
  let ultimoTxt = '';
  const reducir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function pintar(t) {
    const { pose, txt } = poseEn(demo, t);
    const q = colocar(pose, x0);
    q.curva = pose.c;
    dibujarFigura(gFig, q, act);
    dibujarProps(gFijo, gMovil, demo, colocados, q);
    if (conGiro && !mini) dibujarGiroArriba(gGiro, enc, pose.giro || 0);
    if (estela) {
      gPunto.replaceChildren();
      const pt = q[estela.clave];
      el('circle', { cx: pt.x, cy: pt.y, r: 6.5, fill: 'none', stroke: 'var(--acento)', 'stroke-width': 3 }, gPunto);
    }
    if (cap && txt && txt !== ultimoTxt) {
      const n = pasos.indexOf(txt) + 1;
      cap.innerHTML = '';
      if (pasos.length > 1 && n > 0) { const b = document.createElement('b'); b.textContent = `${n}/${pasos.length}`; cap.append(b, ' '); }
      cap.append(txt);
      ultimoTxt = txt;
    }
  }
  function bucle(now) {
    if (!pausado) pintar((now - t0) / 1000);
    raf = requestAnimationFrame(bucle);
  }
  if (mini) {
    // miniatura: pose principal (segundo fotograma) estática
    const f = demo.frames[Math.min(1, demo.frames.length - 1)];
    const q = colocar(f.p, x0);
    q.curva = f.p.c;
    dibujarFigura(gFig, q, act);
    dibujarProps(gFijo, gMovil, demo, colocados, q);
  } else {
    pintar(0);
    if (!reducir) raf = requestAnimationFrame(bucle);
    else { pausado = true; tPausa = performance.now(); }
  }

  let botonPausa = null;
  if (controles && !mini) {
    const ctl = document.createElement('div');
    ctl.className = 'ctl';
    const rep = document.createElement('button');
    rep.type = 'button';
    rep.textContent = '↺';
    rep.setAttribute('aria-label', 'Repetir la demostración desde el principio');
    botonPausa = document.createElement('button');
    botonPausa.type = 'button';
    const marcar = () => { botonPausa.textContent = pausado ? '▶' : '❚❚'; botonPausa.setAttribute('aria-label', pausado ? 'Reproducir la demostración' : 'Pausar la demostración'); };
    marcar();
    rep.onclick = () => { api.reiniciar(); };
    botonPausa.onclick = () => { pausado ? api.reanudar() : api.pausar(); marcar(); };
    ctl.append(rep, botonPausa);
    cont.appendChild(ctl);
    cont._marcar = marcar;
  }

  const api = {
    reiniciar() {
      t0 = performance.now();
      ultimoTxt = '';
      if (pausado) { pausado = false; if (!raf) raf = requestAnimationFrame(bucle); }
      cont._marcar?.();
    },
    pausar() { if (!pausado) { pausado = true; tPausa = performance.now(); } cont._marcar?.(); },
    reanudar() {
      if (pausado) { t0 += performance.now() - tPausa; pausado = false; if (!raf) raf = requestAnimationFrame(bucle); }
      cont._marcar?.();
    },
    destruir() { cancelAnimationFrame(raf); raf = 0; cont.replaceChildren(); },
  };
  return api;
}

// Dibuja un fotograma clave fijo (para revisar las poses).
export function pintarFotograma(cont, id, idx) {
  const demo = DEMOS[id];
  cont.replaceChildren();
  if (demo.malabar) {
    const svg = el('svg', { viewBox: '20 -40 280 210' });
    cont.appendChild(svg);
    pintarMalabar(svg, demo.malabar, idx * 0.37);
    return;
  }
  const svg = el('svg', { viewBox: `0 0 ${ANCHO} ${ALTO}` });
  cont.appendChild(svg);
  const gSuelo = el('g', {}, svg);
  const gFijo = el('g', {}, svg);
  const gFig = el('g', {}, svg);
  const gMovil = el('g', {}, svg);
  const prueba = demo.frames.map((f) => colocar(f.p, 0));
  const xs = prueba.flatMap((q) => [q.cabeza.x - 12, q.cabeza.x + 12, q.pun1.x, q.pun2.x, q.man1.x, q.man2.x, q.cadera.x]);
  const x0 = ANCHO / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
  const colocados = demo.frames.map((f) => colocar(f.p, x0));
  const enc = encuadrar(svg, colocados, demo);
  pintarSuelo(gSuelo, enc, demo);
  const act = partesActivas(demo);
  const est = calcularEstela(demo, x0);
  if (est) dibujarEstela(gSuelo, est);
  if (demo.frames.some((f) => f.p.giro)) dibujarGiroArriba(el('g', {}, svg), enc, demo.frames[idx].p.giro || 0);
  const q = colocados[idx];
  q.curva = demo.frames[idx].p.c;
  dibujarFigura(gFig, q, act);
  dibujarProps(gFijo, gMovil, demo, colocados, q);
}
