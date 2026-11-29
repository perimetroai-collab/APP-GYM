// Animación de los trucos de malabares: figura de frente + objetos generados por código.
import { colocar, resolver, SUELO } from './figura.js';

const NS = 'http://www.w3.org/2000/svg';
function el(tag, attrs = {}, padre) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (padre) padre.appendChild(e);
  return e;
}

const FRENTE = { vista: 'frente', t: -90, a1u: 102, a1f: 98, a2u: 78, a2f: 82, l1t: 96, l1s: 92, l2t: 84, l2s: 88, ancla: 'cadera' };
const CX = 160;
const COLORES = ['#e4572e', '#2e86ab', '#f3a712', '#7bb661', '#a05195'];

function figuraCon(manos, extra = {}) {
  const pose = resolver({ ...FRENTE, ...extra, mano1: manos[0] ? [...manos[0], 1] : undefined, mano2: manos[1] ? [...manos[1], -1] : undefined });
  return colocar(pose, CX);
}

const BASE = colocar(resolver(FRENTE), CX);
const CINTURA = BASE.cadera.y - 18;
const PECHO = BASE.hombro.y + 22;

function dibujarCuerpo(g, q) {
  const c = 'var(--figura)';
  const linea = (a, b, w = 7) => el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
  const poli = (pts, w = 7) => el('polyline', { points: pts.map((p) => `${p.x},${p.y}`).join(' '), fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  poli([q.cad2, q.rod2, q.tob2, q.pun2]);
  poli([q.cad1, q.rod1, q.tob1, q.pun1]);
  linea(q.cad1, q.cad2, 8);
  linea(q.hom1, q.hom2, 8);
  linea({ x: (q.cad1.x + q.cad2.x) / 2, y: q.cad1.y }, { x: (q.hom1.x + q.hom2.x) / 2, y: q.hom1.y }, 9);
  linea(q.hombro, q.cuello, 6);
  el('circle', { cx: q.cabeza.x, cy: q.cabeza.y, r: 12, fill: c }, g);
  poli([q.hom1, q.cod1, q.man1], 6);
  poli([q.hom2, q.cod2, q.man2], 6);
}

// ── Patrones con lanzamientos (siteswap asíncrono) ──
function escenaSiteswap(anim, t) {
  const B = anim.lento ? 0.85 : 0.42;
  const s = anim.siteswap;
  const p = s.length;
  const tb = t / B;
  const D = 0.45;
  const inv = anim.inversa ? -1 : 1;
  const baseX = [CX - 26, CX + 26];
  const dirDentro = [1, -1];
  const y0 = anim.lento ? PECHO - 6 : CINTURA;
  const puntoLanz = (i) => baseX[i] + dirDentro[i] * 10 * inv;
  const puntoAtr = (i) => baseX[i] - dirDentro[i] * 8 * inv;
  const mano = (i) => {
    const fase = (((tb - i) % 2) + 2) % 2 / 2;
    const x = baseX[i] + dirDentro[i] * inv * 9 * Math.cos(2 * Math.PI * fase);
    const y = y0 + 5 * Math.sin(2 * Math.PI * fase);
    return { x, y };
  };
  const manos = [mano(0), mano(1)];
  const objetos = [];
  const maxH = Math.max(...s);
  for (let b = Math.floor(tb) - maxH; b <= Math.floor(tb); b++) {
    const h = s[((b % p) + p) % p];
    if (!h || tb < b || tb >= b + h) continue;
    const u = tb - b;
    const de = ((b % 2) + 2) % 2;
    const a = (de + h) % 2;
    if (h === 2) { objetos.push({ ...manos[de], k: b }); continue; }
    const vuelo = h - D;
    if (u >= vuelo) { objetos.push({ ...manos[a], k: b }); continue; }
    const k = u / vuelo;
    // en «tenis» una de cada tres pelotas sale por fuera, por encima de las otras
    const porFuera = anim.tenis && ((b % 3) + 3) % 3 === 0;
    const x0 = porFuera ? puntoAtr(de) : puntoLanz(de);
    const x1 = h === 1 ? puntoLanz(a) : porFuera ? puntoLanz(a) : puntoAtr(a);
    const H = h === 1 ? 4 : (anim.lento ? 14 : 10) * vuelo * vuelo * (porFuera ? 1.15 : 1);
    objetos.push({ x: x0 + (x1 - x0) * k, y: y0 - 6 - 4 * H * k * (1 - k), k: b, rot: u * 140 });
  }
  return { manos, objetos };
}

// ── Contact ──
function escenaContact(anim, t) {
  if (anim.contacto === 'palmas') {
    const f = Math.sin((2 * Math.PI * t) / 2.6);
    const m1 = { x: CX - 24, y: PECHO + 4 + 4 * f };
    const m2 = { x: CX + 24, y: PECHO + 4 - 4 * f };
    return { manos: [m1, m2], objetos: [{ x: CX + 22 * f, y: PECHO - 4, k: 0 }] };
  }
  if (anim.contacto === 'aislamiento') {
    const bola = { x: CX + 16, y: PECHO - 8, k: 0 };
    const th = (2 * Math.PI * t) / 2.4;
    const m2 = { x: bola.x + 11 * Math.sin(th), y: bola.y + 9 + 7 * Math.cos(th) };
    return { manos: [{ x: CX - 22, y: CINTURA }, m2], objetos: [bola], marca: bola };
  }
  if (anim.contacto === 'mariposa') {
    const m2 = { x: CX + 20, y: PECHO };
    const f = Math.cos((2 * Math.PI * t) / 2.8);
    return { manos: [{ x: CX - 22, y: CINTURA }, m2], objetos: [{ x: m2.x + 6 * Math.sin((2 * Math.PI * t) / 2.8), y: m2.y - 8 * f, k: 0 }], dorso: f < 0 };
  }
  // brazos
  const extra = { a1u: 182, a1f: 180, a2u: -2, a2f: 0 };
  const q = colocar(resolver({ ...FRENTE, ...extra }), CX);
  const camino = [q.man1, q.cod1, q.hom1, q.hom2, q.cod2, q.man2];
  const f = (Math.sin((2 * Math.PI * t) / 5) + 1) / 2;
  const tot = camino.length - 1;
  const pos = f * tot;
  const i = Math.min(tot - 1, Math.floor(pos));
  const k = pos - i;
  const a = camino[i];
  const b = camino[i + 1];
  return { figura: q, objetos: [{ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k - 8, k: 0 }] };
}

// ── Flower stick ──
function escenaPalo(anim, t) {
  let ang = 0;
  let c = { x: CX, y: PECHO - 6 };
  let pivote = null;
  const tic = Math.sin((2 * Math.PI * t) / 1.3);
  if (anim.palo === 'tictac') {
    ang = 22 * tic;
    if (anim.suelo) c = { x: CX + 30 * Math.sin((ang * Math.PI) / 180), y: SUELO - 30 * Math.cos((ang * Math.PI) / 180) };
  } else if (anim.palo === 'flip') {
    const ciclo = t % 4;
    if (ciclo < 2.6) ang = 22 * Math.sin((2 * Math.PI * ciclo) / 1.3);
    else { const k = (ciclo - 2.6) / 1.4; ang = 180 * k; c = { x: CX, y: PECHO - 6 - 40 * Math.sin(Math.PI * k) }; }
  } else if (anim.palo === 'vuelta' || anim.palo === 'lanzamiento') {
    const alto = anim.palo === 'lanzamiento';
    const dur = alto ? 2 : 1.4;
    const ciclo = t % (2.6 + dur);
    if (ciclo < 2.6) ang = 22 * Math.sin((2 * Math.PI * ciclo) / 1.3);
    else { const k = (ciclo - 2.6) / dur; ang = (alto ? 540 : 360) * k; c = { x: CX, y: PECHO - 6 - (alto ? 95 : 55) * Math.sin(Math.PI * k) }; }
  } else if (anim.palo === 'helicoptero') {
    // en horizontal sobre el palillo izquierdo: de frente se ve cómo se acorta y alarga al girar
    const giro = anim.medio ? 80 * Math.sin((2 * Math.PI * t) / 2.4) : (t * 220) % 360;
    const rad0 = (giro * Math.PI) / 180;
    c = { x: CX - 6, y: PECHO - 14 };
    const Lh = 34 * Math.cos(rad0);
    const prof = Math.sin(rad0);
    return {
      manos: [{ x: CX - 10, y: PECHO + 2 }, { x: CX + 28 + 6 * Math.sin((2 * Math.PI * t) / 0.8), y: CINTURA - 8 }],
      palo: [{ x: c.x - Lh, y: c.y - 3 * prof }, { x: c.x + Lh, y: c.y + 3 * prof }],
      palillos: true, pivote: { x: c.x, y: c.y + 4 },
    };
  } else {
    // hélice: el palo gira alrededor de la punta del palillo derecho
    pivote = { x: CX + 6, y: PECHO - 20 };
    const giro = anim.palo === 'helice' ? (anim.inversa ? -1 : 1) * ((t * 300) % 360) : 90 + 100 * Math.sin((2 * Math.PI * t) / 2.2);
    ang = giro;
    const r = 18;
    c = { x: pivote.x + r * Math.sin((giro * Math.PI) / 180), y: pivote.y - r * Math.cos((giro * Math.PI) / 180) };
  }
  const rad = (ang * Math.PI) / 180;
  const L = 34;
  const p1 = { x: c.x - L * Math.sin(rad), y: c.y + L * Math.cos(rad) };
  const p2 = { x: c.x + L * Math.sin(rad), y: c.y - L * Math.cos(rad) };
  // las manos acompañan al palo
  const lado = ['tictac', 'flip', 'vuelta', 'lanzamiento'].includes(anim.palo) ? tic : 0;
  if (anim.unaMano) {
    // un solo palillo golpea por los dos lados; la otra mano descansa
    return { manos: [{ x: CX - 34, y: CINTURA + 14 }, { x: CX + 24 * Math.sign(lado || 1) * Math.min(1, Math.abs(lado) * 1.6), y: CINTURA - 6 }], palo: [{ x: c.x - 34 * Math.sin((ang * Math.PI) / 180), y: c.y + 34 * Math.cos((ang * Math.PI) / 180) }, { x: c.x + 34 * Math.sin((ang * Math.PI) / 180), y: c.y - 34 * Math.cos((ang * Math.PI) / 180) }], palillos: true, pivote: null, unPalillo: true };
  }
  const m1 = { x: CX - 30 + Math.max(0, -lado) * 6, y: CINTURA - 4 };
  const m2 = pivote ? { x: CX + 24, y: PECHO + 4 } : { x: CX + 30 - Math.max(0, lado) * 6, y: CINTURA - 4 };
  return { manos: [m1, m2], palo: [p1, p2], palillos: true, pivote };
}

export function pintarMalabar(svg, anim, t) {
  svg.replaceChildren();
  el('rect', { x: 20, y: SUELO, width: 280, height: 40, fill: 'var(--suelo)', opacity: 0.35 }, svg);
  let esc;
  if (anim.siteswap) esc = escenaSiteswap(anim, t);
  else if (anim.contacto) esc = escenaContact(anim, t);
  else esc = escenaPalo(anim, t);
  const q = esc.figura || figuraCon(esc.manos.map((m, i) => [m.x - BASE[i ? 'hom2' : 'hom1'].x, m.y - BASE[i ? 'hom2' : 'hom1'].y]));
  const g = el('g', {}, svg);
  dibujarCuerpo(g, q);
  if (esc.marca) el('line', { x1: esc.marca.x - 14, y1: esc.marca.y - 14, x2: esc.marca.x - 6, y2: esc.marca.y - 14, stroke: 'var(--suave)', 'stroke-width': 2 }, svg);
  if (esc.palillos) {
    const [a, b] = [q.man1, q.man2];
    if (!esc.unPalillo) el('line', { x1: a.x, y1: a.y, x2: a.x + 18, y2: a.y - 26, stroke: 'var(--prop)', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    el('line', { x1: b.x, y1: b.y, x2: esc.pivote ? esc.pivote.x : b.x - 18, y2: esc.pivote ? esc.pivote.y : b.y - 26, stroke: 'var(--prop)', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    const [p1, p2] = esc.palo;
    el('line', { x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y, stroke: '#e4572e', 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
    for (const p of [p1, p2]) el('circle', { cx: p.x, cy: p.y, r: 5, fill: '#2e86ab' }, svg);
  }
  for (const o of esc.objetos || []) {
    const col = COLORES[((o.k % COLORES.length) + COLORES.length) % COLORES.length];
    if (anim.objeto === 'panuelo') {
      el('rect', { x: o.x - 9, y: o.y - 9, width: 18, height: 18, rx: 3, fill: col, opacity: 0.85, transform: `rotate(${(o.rot || 0) % 360} ${o.x} ${o.y})` }, svg);
    } else {
      el('circle', { cx: o.x, cy: o.y, r: 6.5, fill: col, opacity: esc.dorso ? 0.75 : 1 }, svg);
    }
  }
}

export function montarMalabar(cont, anim, { mini = false, controles = true } = {}) {
  const svg = el('svg', { viewBox: '20 -40 280 210', role: 'img', 'aria-label': 'Demostración animada del truco' });
  cont.appendChild(svg);
  let cap = null;
  if (!mini) {
    cap = document.createElement('div');
    cap.className = 'fase-demo';
    cap.textContent = anim.txt;
    cont.appendChild(cap);
  }
  let t0 = performance.now();
  let pausado = false;
  let tPausa = 0;
  let raf = 0;
  const bucle = (now) => {
    if (!pausado) pintarMalabar(svg, anim, (now - t0) / 1000);
    raf = requestAnimationFrame(bucle);
  };
  pintarMalabar(svg, anim, mini ? 0.9 : 0);
  if (!mini) raf = requestAnimationFrame(bucle);
  const api = {
    reiniciar() { t0 = performance.now(); pausado = false; cont._marcar?.(); },
    pausar() { if (!pausado) { pausado = true; tPausa = performance.now(); } cont._marcar?.(); },
    reanudar() { if (pausado) { t0 += performance.now() - tPausa; pausado = false; } cont._marcar?.(); },
    destruir() { cancelAnimationFrame(raf); raf = 0; cont.replaceChildren(); },
  };
  if (controles && !mini) {
    const ctl = document.createElement('div');
    ctl.className = 'ctl';
    const rep = document.createElement('button');
    rep.type = 'button';
    rep.textContent = '↺';
    rep.setAttribute('aria-label', 'Repetir la demostración desde el principio');
    const pa = document.createElement('button');
    pa.type = 'button';
    const marcar = () => { pa.textContent = pausado ? '▶' : '❚❚'; pa.setAttribute('aria-label', pausado ? 'Reproducir' : 'Pausar'); };
    marcar();
    rep.onclick = () => api.reiniciar();
    pa.onclick = () => { pausado ? api.reanudar() : api.pausar(); marcar(); };
    ctl.append(rep, pa);
    cont.appendChild(ctl);
    cont._marcar = marcar;
  }
  return api;
}
