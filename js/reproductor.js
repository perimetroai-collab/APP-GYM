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
  const pts = colocados.flatMap((q) => [q.cabeza, q.pun1, q.pun2, q.man1, q.man2, q.rod1, q.rod2, q.cadera, q.hombro, q.cod1, q.cod2]);
  let x1 = Math.min(...pts.map((p) => p.x)) - 22;
  let x2 = Math.max(...pts.map((p) => p.x)) + 22;
  let y1 = Math.min(...pts.map((p) => p.y)) - 26;
  let y2 = demo.frames[0].p.vista === 'cenital' || demo.frames[0].p.arriba ? Math.max(...pts.map((p) => p.y)) + 22 : SUELO + 12;
  const tienePared = (demo.props || []).some((p) => p.tipo === 'pared' || p.tipo === 'silla');
  if (tienePared) { x1 -= 26; x2 += 26; y1 = Math.min(y1, 60); }
  let w = x2 - x1;
  let h = y2 - y1;
  if (w / h < 4 / 3) { const nw = (h * 4) / 3; x1 -= (nw - w) / 2; w = nw; } else { const nh = (w * 3) / 4; y1 -= nh - h; h = nh; }
  if (h < 120) { const f = 120 / h; x1 -= (w * f - w) / 2; y1 -= h * f - h; w *= f; h *= f; }
  svg.setAttribute('viewBox', `${x1.toFixed(1)} ${y1.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  return { x1, w };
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

function dibujarFigura(g, q) {
  g.replaceChildren();
  const cerca = 'var(--figura)';
  const lejos = q.frente ? 'var(--figura)' : 'var(--figura-lejos)';
  const linea = (a, b, color, w = 7) => el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
  const poli = (pts, color, w = 7) => el('polyline', { points: pts.map((p) => `${p.x},${p.y}`).join(' '), fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  // lado lejano
  poli([q.cad2, q.rod2, q.tob2, q.pun2], lejos);
  poli([q.hom2, q.cod2, q.man2], lejos, 6);
  // tronco (con curvatura opcional)
  const c = q.curva || 0;
  if (q.frente) {
    linea(q.cad1, q.cad2, cerca, 8);
    linea(q.hom1, q.hom2, cerca, 8);
    const mc = { x: (q.cad1.x + q.cad2.x) / 2, y: (q.cad1.y + q.cad2.y) / 2 };
    const mh = { x: (q.hom1.x + q.hom2.x) / 2, y: (q.hom1.y + q.hom2.y) / 2 };
    linea(mc, mh, cerca, 9);
  } else {
    const mx = (q.cadera.x + q.hombro.x) / 2;
    const my = (q.cadera.y + q.hombro.y) / 2;
    const ang = Math.atan2(q.hombro.y - q.cadera.y, q.hombro.x - q.cadera.x) - Math.PI / 2;
    const cx = mx + Math.cos(ang) * c * 1.6;
    const cy = my + Math.sin(ang) * c * 1.6;
    el('path', { d: `M${q.cadera.x},${q.cadera.y} Q${cx},${cy} ${q.hombro.x},${q.hombro.y}`, fill: 'none', stroke: cerca, 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
  }
  linea(q.hombro, q.cuello, cerca, 6);
  el('circle', { cx: q.cabeza.x, cy: q.cabeza.y, r: L.cabeza, fill: cerca }, g);
  if (!q.frente) {
    // marca de la cara: hacia dónde mira
    const dx = q.cabeza.x - q.cuello.x;
    const dy = q.cabeza.y - q.cuello.y;
    const n = Math.hypot(dx, dy) || 1;
    const fx = q.cabeza.x + (-dy / n) * 7;
    const fy = q.cabeza.y + (dx / n) * 7;
    el('circle', { cx: fx, cy: fy, r: 2.6, fill: 'var(--superficie)' }, g);
  }
  // lado cercano
  poli([q.cad1, q.rod1, q.tob1, q.pun1], cerca);
  poli([q.hom1, q.cod1, q.man1], cerca, 6);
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
  if (vista !== 'cenital' && !demo.frames[0].p.arriba) el('rect', { x: enc.x1, y: SUELO, width: enc.w, height: 60, fill: 'var(--suelo)', opacity: 0.35 }, gSuelo);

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
    dibujarFigura(gFig, q);
    dibujarProps(gFijo, gMovil, demo, colocados, q);
    if (cap && txt && txt !== ultimoTxt) { cap.textContent = txt; ultimoTxt = txt; }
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
    dibujarFigura(gFig, q);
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
  if (demo.frames[0].p.vista !== 'cenital' && !demo.frames[0].p.arriba) el('rect', { x: enc.x1, y: SUELO, width: enc.w, height: 60, fill: 'var(--suelo)', opacity: 0.35 }, gSuelo);
  const q = colocados[idx];
  q.curva = demo.frames[idx].p.c;
  dibujarFigura(gFig, q);
  dibujarProps(gFijo, gMovil, demo, colocados, q);
}
