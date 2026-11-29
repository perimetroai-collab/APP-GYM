// Figura articulada en 2D para las demostraciones animadas (código propio).
// Ángulos absolutos en grados: 0 = derecha, 90 = abajo, -90 = arriba, 180 = izquierda.
export const L = { torso: 56, cuello: 9, cabeza: 12, brazo: 30, antebrazo: 28, muslo: 44, pierna: 42, pie: 14 };
export const SUELO = 212;
export const ANCHO = 320;
export const ALTO = 240;

const rad = (g) => (g * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const p = (x, y) => ({ x, y });
const mas = (a, ang, len) => p(a.x + Math.cos(rad(ang)) * len, a.y + Math.sin(rad(ang)) * len);

// Cinemática inversa de dos segmentos: desde el origen hasta (dx, dy).
// curva = 1 o -1 elige hacia qué lado se dobla la articulación.
export function ik(dx, dy, l1, l2, curva = 1) {
  let d = Math.hypot(dx, dy);
  d = Math.min(Math.max(d, Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01);
  const th = Math.atan2(dy, dx);
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const sup = th + curva * a;
  const codo = p(Math.cos(sup) * l1, Math.sin(sup) * l1);
  const inf = Math.atan2(dy - codo.y, dx - codo.x);
  return [deg(sup), deg(inf)];
}

// Resuelve los campos de IK de una pose y devuelve solo ángulos.
// Campos IK: pierna1/pierna2: [dx, dy, curva] desde la cadera hasta el tobillo.
//            mano1/mano2: [dx, dy, curva] desde el hombro hasta la mano.
export function resolver(pose) {
  const r = { ...pose };
  if (pose.pierna1) [r.l1t, r.l1s] = ik(pose.pierna1[0], pose.pierna1[1], L.muslo, L.pierna, pose.pierna1[2] ?? -1);
  if (pose.pierna2) [r.l2t, r.l2s] = ik(pose.pierna2[0], pose.pierna2[1], L.muslo, L.pierna, pose.pierna2[2] ?? -1);
  if (pose.mano1) [r.a1u, r.a1f] = ik(pose.mano1[0], pose.mano1[1], L.brazo, L.antebrazo, pose.mano1[2] ?? 1);
  if (pose.mano2) [r.a2u, r.a2f] = ik(pose.mano2[0], pose.mano2[1], L.brazo, L.antebrazo, pose.mano2[2] ?? 1);
  delete r.pierna1; delete r.pierna2; delete r.mano1; delete r.mano2;
  return r;
}

const CAMPOS = ['t', 'n', 'c', 'a1u', 'a1f', 'a2u', 'a2f', 'l1t', 'l1s', 'l2t', 'l2s', 'p1', 'p2', 'aire', 'ox', 'oy', 'hx', 'sx', 'giro'];
const DEF = { giro: 0, t: -90, n: 0, c: 0, a1u: 90, a1f: 90, a2u: 90, a2f: 90, l1t: 90, l1s: 90, l2t: 90, l2s: 90, p1: -90, p2: -90, aire: 0, ox: 0, oy: 0, hx: 0, sx: 0 };

function lerpAng(a, b, k) {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * k;
}

export function mezclar(a, b, k) {
  const r = { vista: k < 0.5 ? a.vista : b.vista, ancla: k < 0.5 ? a.ancla : b.ancla, arriba: a.arriba || b.arriba };
  for (const c of CAMPOS) {
    const va = a[c] ?? DEF[c];
    const vb = b[c] ?? DEF[c];
    r[c] = ['aire', 'ox', 'oy', 'hx', 'sx', 'giro'].includes(c) ? va + (vb - va) * k : lerpAng(va, vb, k);
  }
  return r;
}

// Calcula los puntos del cuerpo. Vista lateral por defecto; vista 'frente' separa
// caderas y hombros para ver las dos piernas y los dos brazos.
export function puntos(poseIn) {
  const q = { ...DEF, ...poseIn };
  const frente = q.vista === 'frente';
  const cadera = p(0, 0);
  const hombro = mas(cadera, q.t, L.torso);
  const cuello = mas(hombro, q.t + q.n, L.cuello);
  const cabeza = mas(cuello, q.t + q.n, L.cabeza);
  const hx = frente ? 9 + q.hx : 0;
  // giro del tronco en vista frontal: los hombros se estrechan y se desplazan hacia el lado que gira
  const g = frente ? rad(q.giro) : 0;
  const sx = frente ? (15 + q.sx) * Math.cos(g) : 0;
  // en vista frontal el lado 1 queda a la izquierda de la pantalla
  const perp = q.t - 90;
  const cad1 = mas(cadera, perp, hx);
  const cad2 = mas(cadera, perp, -hx);
  const hombroG = frente ? mas(hombro, perp, -Math.sin(g) * 5) : hombro;
  const hom1 = mas(hombroG, perp, sx);
  const hom2 = mas(hombroG, perp, -sx);
  const rod1 = mas(cad1, q.l1t, L.muslo);
  const tob1 = mas(rod1, q.l1s, L.pierna);
  const pun1 = mas(tob1, frente ? 90 : q.l1s + q.p1, frente ? 4 : L.pie);
  const rod2 = mas(cad2, q.l2t, L.muslo);
  const tob2 = mas(rod2, q.l2s, L.pierna);
  const pun2 = mas(tob2, frente ? 90 : q.l2s + q.p2, frente ? 4 : L.pie);
  const cod1 = mas(hom1, q.a1u, L.brazo);
  const man1 = mas(cod1, q.a1f, L.antebrazo);
  const cod2 = mas(hom2, q.a2u, L.brazo);
  const man2 = mas(cod2, q.a2f, L.antebrazo);
  return { cadera, hombro, cuello, cabeza, cad1, cad2, hom1, hom2, rod1, tob1, pun1, rod2, tob2, pun2, cod1, man1, cod2, man2, frente, giro: frente ? q.giro : 0 };
}

// Coloca la figura en la escena: el punto de anclaje queda fijo en x
// y el punto más bajo del cuerpo toca el suelo (salvo «aire»).
export function colocar(pose, x0) {
  const pt = puntos(pose);
  const ancla = { pie1: pt.tob1, pie2: pt.tob2, mano1: pt.man1, cadera: pt.cadera, cabeza: pt.cabeza, rodilla1: pt.rod1 }[pose.ancla || 'cadera'];
  const todos = [pt.cabeza, pt.hombro, pt.cadera, pt.rod1, pt.tob1, pt.pun1, pt.rod2, pt.tob2, pt.pun2, pt.cod1, pt.man1, pt.cod2, pt.man2];
  const maxY = Math.max(...todos.map((q) => q.y), pt.cabeza.y + L.cabeza - 2);
  const dx = x0 + (pose.ox || 0) - ancla.x;
  const dy = pose.vista === 'cenital' || pose.arriba ? 118 - pt.cadera.y + (pose.oy || 0) : SUELO - 3 - maxY - (pose.aire || 0);
  const r = {};
  for (const [k, v] of Object.entries(pt)) r[k] = typeof v === 'object' ? p(v.x + dx, v.y + dy) : v;
  return r;
}
