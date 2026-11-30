// Demostraciones animadas propias (figura generada por código).
// Cada demo: x (posición del ancla), props (pared, silla, toalla, botellas, esterilla)
// y fotogramas clave { p: pose, m: segundos de movimiento, q: segundos quieto, txt }.
import { resolver } from './figura.js';
import { ANIM_MALABARES } from './malabares.js';

const P = (...o) => resolver(Object.assign({}, ...o));

// ── Poses base ──
const PIE = { t: -90, a1u: 96, a1f: 94, a2u: 86, a2f: 88, l1t: 90, l1s: 90, l2t: 90, l2s: 90, ancla: 'pie1' };
const FRENTE = { vista: 'frente', t: -90, a1u: 102, a1f: 98, a2u: 78, a2f: 82, l1t: 93, l1s: 91, l2t: 87, l2s: 89, ancla: 'cadera' };
const BOCA_ARRIBA = { t: 180, a1u: 5, a1f: 5, a2u: 0, a2f: 0, l1t: 0, l1s: 0, l2t: 0, l2s: 0, p1: -90, p2: -90, ancla: 'cadera' };
const BOCA_ABAJO = { t: 0, a1u: 175, a1f: 175, a2u: 178, a2f: 178, l1t: 180, l1s: 180, l2t: 180, l2s: 180, p1: 0, p2: 0, ancla: 'cadera' };
const CUATRO = { t: -12, a1u: 90, a1f: 90, a2u: 90, a2f: 90, l1t: 90, l1s: 180, l2t: 88, l2s: 180, p1: 0, p2: 0, ancla: 'mano1' };

// Plancha con manos en el suelo: beta = inclinación del cuerpo
function plancha(beta, extra = {}) {
  return P({ t: -beta, l1t: 180 - beta, l1s: 180 - beta, l2t: 180 - beta, l2s: 180 - beta, p1: beta - 100, p2: beta - 100, ancla: 'pie1' }, extra);
}
const PLANCHA_ALTA = plancha(24, { mano1: [0, 57.9], mano2: [0, 57.9] });
const FLEXION_ABAJO = plancha(9, { mano1: [-10.7, 22], mano2: [-10.7, 22] });
const SENTADILLA = P(PIE, { t: -52, a1u: -2, a1f: -2, a2u: 2, a2f: 2, pierna1: [30, 50], pierna2: [30, 50] });

const k = (p, m = 0.8, q = 0.4, txt = '') => ({ p, m, q, txt });

export const DEMOS = {
  marcha: { frames: [
    k(P(PIE, { ancla: 'cadera' }), 0.5, 0.5, 'Posición inicial'),
    k(P(PIE, { ancla: 'cadera', l1t: 20, l1s: 95, a1u: 125, a1f: 110, a2u: 55, a2f: 15 }), 0.5, 0.1, 'Sube una rodilla'),
    k(P(PIE, { ancla: 'cadera' }), 0.5, 0, ''),
    k(P(PIE, { ancla: 'cadera', l2t: 20, l2s: 95, a2u: 125, a2f: 110, a1u: 55, a1f: 15 }), 0.5, 0.1, 'Y la otra'),
  ] },
  'circulos-brazos': { frames: [
    k(P(FRENTE), 0.5, 0.5, 'Posición inicial'),
    k(P(FRENTE, { a1u: 180, a1f: 180, a2u: 0, a2f: 0 }), 0.8, 0.3, 'Brazos en cruz'),
    k(P(FRENTE, { a1u: 172, a1f: 170, a2u: 8, a2f: 10 }), 0.35, 0, 'Círculos pequeños'),
    k(P(FRENTE, { a1u: 188, a1f: 190, a2u: -8, a2f: -10 }), 0.35, 0, ''),
    k(P(FRENTE, { a1u: 172, a1f: 170, a2u: 8, a2f: 10 }), 0.35, 0, ''),
    k(P(FRENTE, { a1u: 188, a1f: 190, a2u: -8, a2f: -10 }), 0.35, 0, ''),
  ] },
  'gato-vaca': { props: ['esterilla'], frames: [
    k(P(CUATRO), 0.5, 0.6, 'A cuatro patas'),
    k(P(CUATRO, { c: 16, n: 40 }), 1.4, 0.5, 'Gato: redondea'),
    k(P(CUATRO, { c: -10, n: -25 }), 1.6, 0.5, 'Vaca: abre el pecho'),
  ] },
  'rotacion-toracica': { cenital: true, frames: [
    k(P({ vista: 'cenital', t: 180, l1t: 90, l1s: 0, l2t: 90, l2s: 0, a1u: 90, a1f: 90, a2u: 90, a2f: 90, ancla: 'cadera' }), 0.5, 0.6, 'Tumbado de lado (vista desde arriba)'),
    k(P({ vista: 'cenital', t: 180, l1t: 90, l1s: 0, l2t: 90, l2s: 0, a1u: 0, a1f: 0, a2u: 90, a2f: 90, ancla: 'cadera' }), 1.2, 0, 'Abre el brazo'),
    k(P({ vista: 'cenital', t: 180, l1t: 90, l1s: 0, l2t: 90, l2s: 0, a1u: -90, a1f: -90, a2u: 90, a2f: 90, ancla: 'cadera' }), 1.2, 0.8, 'Pecho hacia el techo'),
    k(P({ vista: 'cenital', t: 180, l1t: 90, l1s: 0, l2t: 90, l2s: 0, a1u: 0, a1f: 0, a2u: 90, a2f: 90, ancla: 'cadera' }), 1.2, 0, 'Vuelve despacio'),
  ] },
  'rotacion-tronco-pie': { frames: [
    k(P(FRENTE, { l1t: 100, l2t: 80, mano1: [26, 12, -1], mano2: [-26, 12, 1] }), 0.5, 0.5, 'Brazos cruzados en el pecho'),
    k(P(FRENTE, { l1t: 100, l2t: 80, giro: 60, mano1: [16, 24, 1], mano2: [-10, 24, -1] }), 1, 0.4, 'Gira el pecho a un lado'),
    k(P(FRENTE, { l1t: 100, l2t: 80, mano1: [26, 12, -1], mano2: [-26, 12, 1] }), 1, 0.2, 'Al centro'),
    k(P(FRENTE, { l1t: 100, l2t: 80, giro: -60, mano1: [10, 24, 1], mano2: [-16, 24, -1] }), 1, 0.4, 'Al otro lado; la cadera no gira'),
    k(P(FRENTE, { l1t: 100, l2t: 80, mano1: [26, 12, -1], mano2: [-26, 12, 1] }), 1, 0.2, ''),
  ] },
  'levantarse-silla': { props: [{ tipo: 'silla', en: 'cadera', lado: 'atras' }], frames: [
    k(P(PIE, { t: -84, pierna1: [44, 42], pierna2: [44, 42], a1u: 80, a1f: 20, a2u: 85, a2f: 25 }), 0.5, 0.7, 'Sentado, pies apoyados'),
    k(P(PIE, { t: -45, pierna1: [36, 54], pierna2: [36, 54], a1u: 60, a1f: 20, a2u: 65, a2f: 25 }), 0.8, 0.1, 'Inclina el pecho'),
    k(P(PIE, { t: -88, pierna1: [2, 86], pierna2: [2, 86] }), 0.9, 0.5, 'De pie'),
    k(P(PIE, { t: -48, pierna1: [36, 54], pierna2: [36, 54], a1u: 60, a1f: 20, a2u: 65, a2f: 25 }), 1.2, 0, 'Baja despacio'),
  ] },
  sentadilla: { frames: [
    k(P(PIE, { a1u: 70, a1f: 70, a2u: 75, a2f: 75 }), 0.5, 0.6, 'Posición inicial'),
    k(SENTADILLA, 1.3, 0.3, 'Cadera atrás y abajo'),
    k(P(PIE, { a1u: 0, a1f: 0, a2u: 4, a2f: 4 }), 1, 0.3, 'Empuja el suelo'),
  ] },
  'zancada-atras': { frames: [
    k(P(PIE, { a1u: 100, a1f: 100 }), 0.5, 0.6, 'Posición inicial'),
    k(P(PIE, { t: -88, pierna1: [26, 54], pierna2: [-52, 52], p2: -150 }), 1.2, 0.3, 'Paso atrás y baja'),
    k(P(PIE, { a1u: 100, a1f: 100 }), 1, 0.4, 'Vuelve con la pierna de delante'),
  ] },
  bulgara: { props: [{ tipo: 'silla', en: 'tob2', lado: 'atras', frame: 1 }], frames: [
    k(P(PIE, { t: -86, pierna1: [24, 80], pierna2: [-64, 40], p2: -170 }), 0.5, 0.6, 'Pie de atrás en la silla'),
    k(P(PIE, { t: -80, pierna1: [36, 54], pierna2: [-60, 16], p2: -170 }), 1.3, 0.3, 'Baja recto'),
    k(P(PIE, { t: -86, pierna1: [24, 80], pierna2: [-64, 40], p2: -170 }), 1, 0.3, 'Sube con la pierna de delante'),
  ] },
  'sentadilla-pared': { props: [{ tipo: 'pared', en: 'cadera', dx: -10 }], frames: [
    k(P(PIE, { ancla: 'cadera', pierna1: [34, 79], pierna2: [34, 79] }), 0.5, 0.6, 'Espalda en la pared'),
    k(P(PIE, { ancla: 'cadera', ox: 0, pierna1: [44, 42], pierna2: [44, 42], a1u: 60, a1f: 60 }), 1.6, 2.5, 'Desliza y aguanta'),
  ] },
  'elevacion-talones': { enfoque: ['rod1', 'tob1', 'pun1', 'rod2', 'pun2'], frames: [
    k(P(PIE), 0.4, 0.5, 'Posición inicial'),
    k(P(PIE, { p1: -40, p2: -40, ancla: 'cadera' }), 0.8, 0.8, 'Sube los talones'),
    k(P(PIE, { ancla: 'cadera' }), 1, 0.3, 'Baja despacio'),
  ] },
  puente: { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { ancla: 'pie1', pierna1: [40, 0], pierna2: [40, 0], p1: -60, p2: -60 }), 0.5, 0.6, 'Rodillas dobladas'),
    k(P(BOCA_ARRIBA, { ancla: 'pie1', t: 155, a1u: 25, a1f: 0, a2u: 25, a2f: 0, pierna1: [40, 23.5], pierna2: [40, 23.5], p1: -90, p2: -90 }), 1.2, 0.6, 'Sube la cadera'),
    k(P(BOCA_ARRIBA, { ancla: 'pie1', pierna1: [40, 0], pierna2: [40, 0], p1: -60, p2: -60 }), 1.4, 0.2, 'Baja despacio'),
  ] },
  'peso-muerto-botellas': { props: ['botellas'], frames: [
    k(P(PIE, { pierna1: [2, 85], pierna2: [2, 85] }), 0.5, 0.6, 'Botellas delante de los muslos'),
    k(P(PIE, { t: -22, n: 10, pierna1: [24, 82], pierna2: [24, 82], a1u: 90, a1f: 90, a2u: 92, a2f: 92 }), 1.4, 0.3, 'Cadera atrás, espalda recta'),
    k(P(PIE, { pierna1: [2, 85], pierna2: [2, 85] }), 1, 0.3, 'Empuja la cadera adelante'),
  ] },
  'flexiones-pared': { props: [{ tipo: 'pared', en: 'man1', dx: 3 }], frames: [
    k(P(PIE, { t: -70, l1t: 110, l1s: 110, l2t: 110, l2s: 110, p1: -110, p2: -110, mano1: [57, -2], mano2: [57, -2] }), 0.5, 0.6, 'Manos en la pared'),
    k(P(PIE, { t: -58, l1t: 122, l1s: 122, l2t: 122, l2s: 122, p1: -122, p2: -122, mano1: [31, -14], mano2: [31, -14] }), 1.1, 0.3, 'Acerca el pecho'),
    k(P(PIE, { t: -70, l1t: 110, l1s: 110, l2t: 110, l2s: 110, p1: -110, p2: -110, mano1: [57, -2], mano2: [57, -2] }), 1, 0.3, 'Empuja'),
  ] },
  'flexiones-inclinadas': { props: [{ tipo: 'silla', en: 'man1', lado: 'delante', dx: 20 }], frames: [
    k(plancha(46, { mano1: [0, 57.9], mano2: [0, 57.9], p1: -40, p2: -40 }), 0.5, 0.6, 'Manos en la silla'),
    k(plancha(30, { mano1: [-26, 24], mano2: [-26, 24], p1: -60, p2: -60 }), 1.1, 0.3, 'Baja el pecho'),
    k(plancha(46, { mano1: [0, 57.9], mano2: [0, 57.9], p1: -40, p2: -40 }), 1, 0.3, 'Empuja'),
  ] },
  'flexiones-rodillas': { props: ['esterilla'], frames: [
    k(P({ ancla: 'rodilla1', t: -35, l1t: 145, l1s: 200, l2t: 145, l2s: 200, p1: -40, p2: -40, mano1: [0, 57.9], mano2: [0, 57.9] }), 0.5, 0.6, 'Rodillas apoyadas'),
    k(P({ ancla: 'rodilla1', t: -13, l1t: 167, l1s: 200, l2t: 167, l2s: 200, p1: -40, p2: -40, mano1: [-16, 22], mano2: [-16, 22] }), 1.1, 0.3, 'Baja en bloque'),
    k(P({ ancla: 'rodilla1', t: -35, l1t: 145, l1s: 200, l2t: 145, l2s: 200, p1: -40, p2: -40, mano1: [0, 57.9], mano2: [0, 57.9] }), 1, 0.3, 'Empuja'),
  ] },
  flexiones: { props: ['esterilla'], frames: [
    k(PLANCHA_ALTA, 0.5, 0.6, 'Plancha alta'),
    k(FLEXION_ABAJO, 1.1, 0.3, 'Baja recto'),
    k(PLANCHA_ALTA, 1, 0.3, 'Empuja'),
  ] },
  'flexiones-pike': { props: ['esterilla'], frames: [
    k(P({ ancla: 'mano1', t: 45, n: 0, a1u: 45, a1f: 45, a2u: 45, a2f: 45, l1t: 118, l1s: 118, l2t: 118, l2s: 118, p1: -100, p2: -100 }), 0.5, 0.6, 'V invertida'),
    k(P({ ancla: 'mano1', t: 62, n: 0, mano1: [-14, 26], mano2: [-14, 26], l1t: 112, l1s: 112, l2t: 112, l2s: 112, p1: -100, p2: -100 }), 1.1, 0.3, 'Cabeza hacia el suelo'),
    k(P({ ancla: 'mano1', t: 45, n: 0, a1u: 45, a1f: 45, a2u: 45, a2f: 45, l1t: 118, l1s: 118, l2t: 118, l2s: 118, p1: -100, p2: -100 }), 1, 0.3, 'Empuja'),
  ] },
  'fondos-silla': { props: [{ tipo: 'silla', en: 'man1', lado: 'atras', dx: -20 }], frames: [
    k(P(PIE, { ancla: 'mano1', t: -88, pierna1: [44, 42], pierna2: [44, 42], mano1: [-24, 52], mano2: [-24, 52] }), 0.5, 0.6, 'Manos en el borde'),
    k(P(PIE, { ancla: 'mano1', t: -86, pierna1: [50, 22], pierna2: [50, 22], mano1: [-26, 30], mano2: [-26, 30] }), 1.1, 0.3, 'Baja la cadera'),
    k(P(PIE, { ancla: 'mano1', t: -88, pierna1: [44, 42], pierna2: [44, 42], mano1: [-24, 52], mano2: [-24, 52] }), 1, 0.3, 'Empuja'),
  ] },
  'remo-botellas': { props: ['botellas'], frames: [
    k(P(PIE, { t: -38, n: 8, pierna1: [16, 82], pierna2: [16, 82], a1u: 90, a1f: 90, a2u: 92, a2f: 92 }), 0.5, 0.6, 'Tronco inclinado'),
    k(P(PIE, { t: -38, n: 8, pierna1: [16, 82], pierna2: [16, 82], mano1: [-12, 38, 1], mano2: [-12, 38, 1] }), 0.9, 0.4, 'Codos atrás'),
    k(P(PIE, { t: -38, n: 8, pierna1: [16, 82], pierna2: [16, 82], a1u: 90, a1f: 90, a2u: 92, a2f: 92 }), 1.1, 0.2, 'Baja despacio'),
  ] },
  'remo-toalla': { props: [{ tipo: 'toalla', de: 'man1', a: 'man2' }], frames: [
    k(P(FRENTE, { mano1: [8, 30, -1], mano2: [-8, 30, 1] }), 0.5, 0.6, 'Toalla delante'),
    k(P(FRENTE, { mano1: [-4, 30, -1], mano2: [4, 30, 1], sx: 2 }), 0.8, 2, 'Tira hacia fuera'),
  ] },
  superman: { props: ['esterilla'], frames: [
    k(P(BOCA_ABAJO, { a1u: 0, a1f: 0, a2u: 2, a2f: 2 }), 0.5, 0.6, 'Boca abajo'),
    k(P(BOCA_ABAJO, { t: -9, a1u: -10, a1f: -10, a2u: -8, a2f: -8, l1t: 189, l1s: 189, l2t: 188, l2s: 188 }), 1, 1, 'Sube un poco'),
    k(P(BOCA_ABAJO, { a1u: 0, a1f: 0, a2u: 2, a2f: 2 }), 1, 0.3, 'Baja'),
  ] },
  natacion: { props: ['esterilla'], frames: [
    k(P(BOCA_ABAJO, { t: -6, a1u: -6, a1f: -6, a2u: -6, a2f: -6, l1t: 186, l1s: 186, l2t: 186, l2s: 186 }), 0.5, 0.5, 'Brazos y piernas elevados'),
    k(P(BOCA_ABAJO, { t: -6, a1u: -16, a1f: -16, a2u: 2, a2f: 2, l1t: 180, l1s: 180, l2t: 194, l2s: 194 }), 0.3, 0, 'Aletea'),
    k(P(BOCA_ABAJO, { t: -6, a1u: 2, a1f: 2, a2u: -16, a2f: -16, l1t: 194, l1s: 194, l2t: 180, l2s: 180 }), 0.3, 0, ''),
    k(P(BOCA_ABAJO, { t: -6, a1u: -16, a1f: -16, a2u: 2, a2f: 2, l1t: 180, l1s: 180, l2t: 194, l2s: 194 }), 0.3, 0, ''),
    k(P(BOCA_ABAJO, { t: -6, a1u: 2, a1f: 2, a2u: -16, a2f: -16, l1t: 194, l1s: 194, l2t: 180, l2s: 180 }), 0.3, 0, ''),
  ] },
  plancha: { props: ['esterilla'], frames: [
    k(P(BOCA_ABAJO, { t: -10, a1u: 90, a1f: 0, a2u: 90, a2f: 0, ancla: 'pie1', l1t: 180, l1s: 180, l2t: 180, l2s: 180, p1: -80, p2: -80 }), 0.5, 0.6, 'Antebrazos en el suelo'),
    k(plancha(12, { a1u: 90, a1f: 0, a2u: 90, a2f: 0 }), 1, 3, 'Sube y aguanta en línea'),
  ] },
  'plancha-lateral': { props: ['esterilla'], frames: [
    k(P({ ancla: 'pie1', t: -4, l1t: 180, l1s: 180, l2t: 178, l2s: 178, p1: -90, p2: -90, a1u: 90, a1f: 20, a2u: 150, a2f: 40 }), 0.5, 0.6, 'De lado, codo bajo el hombro'),
    k(P({ ancla: 'pie1', t: -16, l1t: 164, l1s: 164, l2t: 164, l2s: 164, p1: -76, p2: -76, a1u: 90, a1f: 20, a2u: 150, a2f: 40 }), 1, 3, 'Sube la cadera'),
  ] },
  'bicho-muerto': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { a1u: -90, a1f: -90, a2u: -90, a2f: -90, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.5, 0.6, 'Brazos arriba, piernas en mesa'),
    k(P(BOCA_ARRIBA, { a1u: -168, a1f: -170, a2u: -90, a2f: -90, l1t: -90, l1s: 0, l2t: -14, l2s: -12 }), 1.3, 0.3, 'Estira brazo y pierna contrarios'),
    k(P(BOCA_ARRIBA, { a1u: -90, a1f: -90, a2u: -90, a2f: -90, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 1.1, 0.2, 'Vuelve'),
    k(P(BOCA_ARRIBA, { a2u: -168, a2f: -170, a1u: -90, a1f: -90, l2t: -90, l2s: 0, l1t: -14, l1s: -12 }), 1.3, 0.3, 'Cambia de lado'),
    k(P(BOCA_ARRIBA, { a1u: -90, a1f: -90, a2u: -90, a2f: -90, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 1.1, 0.2, ''),
  ] },
  hollow: { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { a1u: 180, a1f: 180, a2u: 182, a2f: 182 }), 0.5, 0.6, 'Tumbado, brazos atrás'),
    k(P(BOCA_ARRIBA, { t: 194, n: 10, a1u: 196, a1f: 196, a2u: 197, a2f: 197, l1t: -14, l1s: -14, l2t: -13, l2s: -13 }), 1.1, 3, 'Despega hombros y piernas'),
  ] },
  cien: { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.5, 0.6, 'Piernas en mesa'),
    k(P(BOCA_ARRIBA, { t: 196, n: 28, a1u: 8, a1f: 8, a2u: 8, a2f: 8, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 1, 0.2, 'Sube cabeza y hombros'),
    k(P(BOCA_ARRIBA, { t: 196, n: 28, a1u: -2, a1f: -2, a2u: -2, a2f: -2, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.2, 0, 'Bombea los brazos'),
    k(P(BOCA_ARRIBA, { t: 196, n: 28, a1u: 12, a1f: 12, a2u: 12, a2f: 12, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.2, 0, ''),
    k(P(BOCA_ARRIBA, { t: 196, n: 28, a1u: -2, a1f: -2, a2u: -2, a2f: -2, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.2, 0, ''),
    k(P(BOCA_ARRIBA, { t: 196, n: 28, a1u: 12, a1f: 12, a2u: 12, a2f: 12, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.2, 0, ''),
    k(P(BOCA_ARRIBA, { t: 196, n: 28, a1u: -2, a1f: -2, a2u: -2, a2f: -2, l1t: -90, l1s: 0, l2t: -90, l2s: 0 }), 0.2, 0, ''),
  ] },
  'roll-down-toalla': { props: ['esterilla', { tipo: 'toalla', de: 'man1', a: 'rod1' }], frames: [
    k(P({ ancla: 'pie1', t: -82, pierna1: [52, 0], pierna2: [52, 0], p1: -60, p2: -60, mano1: [36, 20, -1], mano2: [36, 20, -1] }), 0.5, 0.6, 'Sentado, toalla tras los muslos'),
    k(P({ ancla: 'pie1', t: -140, n: 32, c: 12, pierna1: [52, 0], pierna2: [52, 0], p1: -60, p2: -60, mano1: [56, 6, -1], mano2: [56, 6, -1] }), 2, 0.4, 'Baja redondeando'),
    k(P({ ancla: 'pie1', t: -82, pierna1: [52, 0], pierna2: [52, 0], p1: -60, p2: -60, mano1: [36, 20, -1], mano2: [36, 20, -1] }), 1.8, 0.3, 'Vuelve enrollando'),
  ] },
  'pierna-lateral': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { a1u: 70, a1f: 10, a2u: 180, a2f: 180, l1t: 3, l1s: 3, l2t: 4, l2s: 4 }), 0.5, 0.6, 'De lado'),
    k(P(BOCA_ARRIBA, { a1u: 70, a1f: 10, a2u: 180, a2f: 180, l1t: -24, l1s: -24, l2t: 4, l2s: 4 }), 0.9, 0.3, 'Sube la pierna de arriba'),
    k(P(BOCA_ARRIBA, { a1u: 70, a1f: 10, a2u: 180, a2f: 180, l1t: 2, l1s: 2, l2t: 4, l2s: 4 }), 1, 0.1, 'Baja sin apoyar'),
  ] },
  'circulos-pierna': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { l1t: -90, l1s: -90 }), 0.5, 0.5, 'Pierna hacia el techo'),
    k(P(BOCA_ARRIBA, { l1t: -76, l1s: -76 }), 0.5, 0, 'Círculos pequeños'),
    k(P(BOCA_ARRIBA, { l1t: -90, l1s: -90, hx: 0 }), 0.5, 0, ''),
    k(P(BOCA_ARRIBA, { l1t: -104, l1s: -104 }), 0.5, 0, ''),
    k(P(BOCA_ARRIBA, { l1t: -90, l1s: -90 }), 0.5, 0, ''),
  ] },
  'paso-lateral': { frames: [
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.4, 0.4, 'Pies juntos'),
    k(P(FRENTE, { l1t: 112, l1s: 108, a1u: -125, a1f: -120, a2u: -55, a2f: -60 }), 0.6, 0.1, 'Paso y brazos arriba'),
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.6, 0.1, 'Junta'),
    k(P(FRENTE, { l2t: 68, l2s: 72, a1u: -125, a1f: -120, a2u: -55, a2f: -60 }), 0.6, 0.1, 'Al otro lado'),
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.6, 0.1, ''),
  ] },
  'rodillas-alternas': { frames: [
    k(P(PIE, { ancla: 'cadera', a1u: -95, a1f: -95, a2u: -92, a2f: -92 }), 0.4, 0.4, 'Brazos arriba'),
    k(P(PIE, { ancla: 'cadera', l1t: -5, l1s: 85, a1u: 30, a1f: -30, a2u: 34, a2f: -26 }), 0.5, 0.1, 'Rodilla arriba, brazos abajo'),
    k(P(PIE, { ancla: 'cadera', a1u: -95, a1f: -95, a2u: -92, a2f: -92 }), 0.5, 0, ''),
    k(P(PIE, { ancla: 'cadera', l2t: -5, l2s: 85, a1u: 30, a1f: -30, a2u: 34, a2f: -26 }), 0.5, 0.1, 'Otra rodilla'),
    k(P(PIE, { ancla: 'cadera', a1u: -95, a1f: -95, a2u: -92, a2f: -92 }), 0.5, 0, ''),
  ] },
  escalador: { props: ['esterilla'], frames: [
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 0.4, 0.5, 'Plancha alta'),
    k({ ...plancha(24, { mano1: [0, 57.9], mano2: [0, 57.9], pierna1: [30, 34, 1] }), ancla: 'mano1' }, 0.6, 0.1, 'Rodilla al pecho'),
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 0.6, 0.05, ''),
    k({ ...plancha(24, { mano1: [0, 57.9], mano2: [0, 57.9], pierna2: [30, 34, 1] }), ancla: 'mano1' }, 0.6, 0.1, 'Alterna'),
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 0.6, 0.05, ''),
  ] },
  'jumping-jacks': { frames: [
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.3, 0.4, 'Pies juntos'),
    k(P(FRENTE, { aire: 12, l1t: 100, l2t: 80, a1u: -170, a1f: -170, a2u: -10, a2f: -10 }), 0.25, 0, 'Salta'),
    k(P(FRENTE, { l1t: 110, l1s: 106, l2t: 70, l2s: 74, a1u: -120, a1f: -115, a2u: -60, a2f: -65 }), 0.25, 0.1, 'Abre'),
    k(P(FRENTE, { aire: 12, l1t: 100, l2t: 80, a1u: -170, a1f: -170, a2u: -10, a2f: -10 }), 0.25, 0, ''),
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.25, 0.1, 'Cierra'),
  ] },
  'sentadilla-salto': { estela: false, frames: [
    k(P(PIE, { a1u: 70, a1f: 70, a2u: 75, a2f: 75 }), 0.4, 0.4, 'Posición inicial'),
    k(P(SENTADILLA, { a1u: 120, a1f: 120, a2u: 120, a2f: 120 }), 0.8, 0.1, 'Baja'),
    k(P(PIE, { ancla: 'pie1', aire: 22, p1: -40, p2: -40, a1u: -100, a1f: -100, a2u: -96, a2f: -96 }), 0.35, 0.05, 'Salta'),
    k(P(PIE, { t: -70, pierna1: [14, 74], pierna2: [14, 74], a1u: 40, a1f: 20 }), 0.3, 0.2, 'Aterriza suave'),
  ] },
  burpee: { props: ['esterilla'], frames: [
    k(P(PIE, { ancla: 'cadera' }), 0.4, 0.4, 'De pie'),
    k(P(PIE, { ancla: 'cadera', t: -20, ox: 14, pierna1: [36, 34], pierna2: [36, 34], mano1: [12, 46], mano2: [12, 46] }), 0.7, 0.1, 'Manos al suelo'),
    k({ ...PLANCHA_ALTA, ancla: 'cadera', ox: -36 }, 0.5, 0.2, 'Pies atrás'),
    k(P(PIE, { ancla: 'cadera', t: -20, ox: 14, pierna1: [36, 34], pierna2: [36, 34], mano1: [12, 46], mano2: [12, 46] }), 0.5, 0.1, 'Pies a las manos'),
    k(P(PIE, { ancla: 'cadera', aire: 14, p1: -40, p2: -40, a1u: -100, a1f: -100, a2u: -96, a2f: -96 }), 0.6, 0.1, 'Sube y salta'),
  ] },
  'burpee-sin-salto': { props: ['esterilla'], frames: [
    k(P(PIE, { ancla: 'cadera' }), 0.4, 0.4, 'De pie'),
    k(P(PIE, { ancla: 'cadera', t: -20, ox: 14, pierna1: [36, 34], pierna2: [36, 34], mano1: [12, 46], mano2: [12, 46] }), 0.8, 0.1, 'Manos al suelo'),
    k(P(PIE, { ancla: 'cadera', t: -20, ox: -6, pierna1: [36, 34], pierna2: [-30, 70], p2: -150, mano1: [24, 48], mano2: [24, 48] }), 0.6, 0.1, 'Un pie atrás'),
    k({ ...PLANCHA_ALTA, ancla: 'cadera', ox: -36 }, 0.6, 0.3, 'El otro: plancha'),
    k(P(PIE, { ancla: 'cadera', t: -20, ox: 14, pierna1: [36, 34], pierna2: [36, 34], mano1: [12, 46], mano2: [12, 46] }), 1, 0.1, 'Vuelve paso a paso'),
    k(P(PIE, { ancla: 'cadera', a1u: -96, a1f: -96, a2u: -92, a2f: -92 }), 0.8, 0.3, 'De pie, brazos arriba'),
  ] },
  'sentadilla-press-botellas': { props: ['botellas'], frames: [
    k(P(PIE, { a1u: 80, a1f: -100, a2u: 84, a2f: -96 }), 0.4, 0.5, 'Botellas en los hombros'),
    k(P(SENTADILLA, { a1u: 100, a1f: -80, a2u: 104, a2f: -76 }), 1.1, 0.2, 'Baja'),
    k(P(PIE, { a1u: -90, a1f: -90, a2u: -88, a2f: -88 }), 0.9, 0.3, 'Sube y empuja arriba'),
    k(P(PIE, { a1u: 80, a1f: -100, a2u: 84, a2f: -96 }), 0.7, 0.1, 'A los hombros'),
  ] },
  montana: { frames: [
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.5, 1, 'Pies firmes, coronilla arriba'),
    k(P(FRENTE, { l1t: 91, l2t: 89, sx: 2, a1u: 104, a2u: 76 }), 2, 0.5, 'Toma aire'),
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 2.5, 0.5, 'Suelta el aire'),
  ] },
  'perro-abajo': { props: ['esterilla'], frames: [
    k(P(CUATRO, { ancla: 'mano1' }), 0.5, 0.6, 'A cuatro patas'),
    k(P({ ancla: 'mano1', t: 40, a1u: 40, a1f: 40, a2u: 40, a2f: 40, l1t: 122, l1s: 122, l2t: 122, l2s: 122, p1: -110, p2: -110 }), 1.6, 2.5, 'Cadera arriba y atrás'),
  ] },
  'guerrero-2': { frames: [
    k(P(FRENTE, { l1t: 125, l1s: 125, l2t: 55, l2s: 55 }), 0.5, 0.6, 'Piernas separadas'),
    k(P(FRENTE, { pierna1: [-56, 50, 1], l2t: 54, l2s: 54, a1u: 180, a1f: 180, a2u: 0, a2f: 0 }), 1.4, 2.5, 'Dobla y abre los brazos'),
  ] },
  'guerrero-1': { frames: [
    k(P(PIE, { pierna1: [30, 80], pierna2: [-40, 76] }), 0.5, 0.6, 'Paso largo atrás'),
    k(P(PIE, { pierna1: [44, 44], pierna2: [-56, 60], a1u: -92, a1f: -92, a2u: -88, a2f: -88 }), 1.4, 2.5, 'Dobla y sube los brazos'),
  ] },
  triangulo: { frames: [
    k(P(FRENTE, { l1t: 125, l1s: 125, l2t: 55, l2s: 55, a1u: 180, a1f: 180, a2u: 0, a2f: 0 }), 0.5, 0.6, 'Brazos en cruz'),
    k(P(FRENTE, { t: -150, l1t: 125, l1s: 125, l2t: 55, l2s: 55, a1u: 120, a1f: 120, a2u: -60, a2f: -60 }), 1.6, 2.5, 'Alarga y baja la mano'),
  ] },
  'guerrero-3-pared': { props: [{ tipo: 'pared', en: 'man1', dx: 3 }], frames: [
    k(P(PIE, { t: -60, mano1: [48, 26], mano2: [48, 26] }), 0.5, 0.6, 'Manos en la pared'),
    k(P(PIE, { ancla: 'pie1', t: -4, mano1: [52, 8], mano2: [52, 8], l2t: 176, l2s: 176, p2: 90 }), 1.6, 2.5, 'Forma una T'),
  ] },
  arbol: { frames: [
    k(P(FRENTE, { l1t: 91, l2t: 89 }), 0.5, 0.6, 'De pie'),
    k(P(FRENTE, { pierna1: [14, 58, 1], l2t: 89, mano1: [14, 26, -1], mano2: [-14, 26, 1] }), 1.4, 2.5, 'Pie en la pantorrilla, nunca en la rodilla'),
  ] },
  'silla-yoga': { frames: [
    k(P(PIE), 0.5, 0.6, 'De pie'),
    k(P(PIE, { t: -62, pierna1: [26, 64], pierna2: [26, 64], a1u: -72, a1f: -72, a2u: -70, a2f: -70 }), 1.4, 2.5, 'Siéntate en una silla invisible'),
  ] },
  cobra: { props: ['esterilla'], frames: [
    k(P(BOCA_ABAJO, { mano1: [-8, 2, 1], mano2: [-8, 2, 1] }), 0.5, 0.6, 'Manos bajo los hombros'),
    k(P(BOCA_ABAJO, { t: -24, mano1: [-3, 24, 1], mano2: [-3, 24, 1] }), 1.4, 1, 'Despega el pecho'),
    k(P(BOCA_ABAJO, { mano1: [-8, 2, 1], mano2: [-8, 2, 1] }), 1.4, 0.3, 'Baja despacio'),
  ] },
  esfinge: { props: ['esterilla'], frames: [
    k(P(BOCA_ABAJO, { a1u: 90, a1f: 0, a2u: 90, a2f: 0, t: -4 }), 0.5, 0.6, 'Antebrazos apoyados'),
    k(P(BOCA_ABAJO, { t: -32, a1u: 90, a1f: 0, a2u: 90, a2f: 0 }), 1.4, 2.5, 'Pecho adelante'),
  ] },
  nino: { props: ['esterilla'], frames: [
    k(P({ ancla: 'rodilla1', t: -88, l1t: 90, l1s: 180, l2t: 90, l2s: 180, p1: 0, p2: 0 }), 0.5, 0.6, 'De rodillas'),
    k(P({ ancla: 'rodilla1', t: 8, n: 30, l1t: 18, l1s: 180, l2t: 18, l2s: 180, p1: 0, p2: 0, a1u: 4, a1f: 0, a2u: 4, a2f: 0 }), 1.8, 2.5, 'Cadera a los talones'),
  ] },
  relajacion: { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { a1u: 12, a1f: 10, a2u: 10, a2f: 8, l1t: 3, l1s: 3 }), 0.5, 2, 'Deja que el cuerpo pese'),
    k(P(BOCA_ARRIBA, { a1u: 12, a1f: 10, a2u: 10, a2f: 8, l1t: 3, l1s: 3, c: -3 }), 2.5, 0.5, 'Respira'),
    k(P(BOCA_ARRIBA, { a1u: 12, a1f: 10, a2u: 10, a2f: 8, l1t: 3, l1s: 3 }), 3, 0.5, ''),
  ] },
  'isquios-toalla': { props: ['esterilla', { tipo: 'toalla', de: 'man1', a: 'pun1' }], frames: [
    k(P(BOCA_ARRIBA, { pierna2: [40, 0], p2: -60, l1t: -40, l1s: -40, mano1: [66, -24, -1], mano2: [66, -24, -1] }), 0.5, 0.6, 'Toalla en la planta'),
    k(P(BOCA_ARRIBA, { pierna2: [40, 0], p2: -60, l1t: -78, l1s: -78, mano1: [58, -40, -1], mano2: [58, -40, -1] }), 1.6, 2.5, 'Sube la pierna estirada'),
  ] },
  'isquios-sin': { frames: [
    k(P(PIE, { pierna1: [30, 80], p1: -130, pierna2: [-4, 84] }), 0.5, 0.6, 'Talón adelante'),
    k(P(PIE, { t: -42, pierna1: [42, 76], p1: -130, pierna2: [-2, 80], mano1: [10, 40], mano2: [10, 40] }), 1.5, 2.5, 'Cadera atrás, espalda recta'),
  ] },
  'isquios-sentado': { props: ['esterilla'], frames: [
    k(P({ ancla: 'cadera', t: -86, l1t: 0, l1s: 0, p1: -100, l2t: -25, l2s: 160, a1u: 80, a1f: 40, a2u: 80, a2f: 40 }), 0.5, 0.6, 'Una pierna estirada'),
    k(P({ ancla: 'cadera', t: -40, l1t: 0, l1s: 0, p1: -100, l2t: -25, l2s: 160, a1u: 10, a1f: 10, a2u: 14, a2f: 14 }), 1.6, 2.5, 'Inclínate desde la cadera'),
  ] },
  cuadriceps: { props: [{ tipo: 'pared', en: 'man2', dx: 3 }], frames: [
    k(P(PIE, { a2u: 0, a2f: -10 }), 0.5, 0.6, 'Mano en la pared'),
    k(P(PIE, { a2u: 0, a2f: -10, l1t: 95, l1s: -100, p1: -60, mano1: [-11, 58] }), 1.4, 2.5, 'Talón al glúteo'),
  ] },
  'flexor-cadera': { props: ['esterilla'], frames: [
    k(P({ ancla: 'rodilla1', t: -90, pierna2: [44, 42], l1t: 90, l1s: 180, p1: 0, mano1: [36, 30, 1], mano2: [36, 30, 1] }), 0.5, 0.6, 'Una rodilla en el suelo'),
    k(P({ ancla: 'rodilla1', t: -90, pierna2: [52, 34], l1t: 112, l1s: 180, p1: 0, mano1: [44, 30, 1], mano2: [44, 30, 1] }), 1.4, 2.5, 'Cadera un poco adelante'),
  ] },
  'estocada-baja': { props: ['esterilla'], frames: [
    k(P({ ancla: 'rodilla1', t: -90, pierna2: [44, 42], l1t: 100, l1s: 180, p1: 0, mano1: [36, 30, 1], mano2: [36, 30, 1] }), 0.5, 0.6, 'Rodilla de atrás apoyada'),
    k(P({ ancla: 'rodilla1', t: -92, pierna2: [56, 28], l1t: 128, l1s: 180, p1: 0, a1u: -92, a1f: -92, a2u: -88, a2f: -88 }), 1.6, 2.5, 'Baja la cadera, brazos arriba'),
  ] },
  'pectoral-pared': { props: [{ tipo: 'pared', en: 'man1', dx: -3 }], destaca: ['tronco', 'brazo1'], frames: [
    k(P(FRENTE, { a1u: 180, a1f: -90 }), 0.5, 0.6, 'Antebrazo en la pared, codo a la altura del hombro'),
    k(P(FRENTE, { a1u: 180, a1f: -90, giro: -45 }), 1.4, 2.5, 'Gira el pecho hacia el otro lado'),
  ] },
  'pectoral-toalla': { props: [{ tipo: 'toalla', de: 'man1', a: 'man2' }], frames: [
    k(P(PIE, { a1u: 112, a1f: 112, a2u: 108, a2f: 108 }), 0.5, 0.6, 'Toalla detrás'),
    k(P(PIE, { a1u: 132, a1f: 140, a2u: 128, a2f: 136 }), 1.3, 2.5, 'Aleja las manos de la espalda'),
  ] },
  'figura-4': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { pierna2: [40, 0], p2: -60, pierna1: [22, -38, 1], p1: -40 }), 0.5, 0.6, 'Tobillo sobre la rodilla'),
    k(P(BOCA_ARRIBA, { pierna2: [18, -36], p2: -40, pierna1: [4, -62, 1], p1: -40, mano1: [56, -40, -1], mano2: [56, -40, -1] }), 1.5, 2.5, 'Acerca el muslo al pecho'),
  ] },
  'gemelos-pared': { props: [{ tipo: 'pared', en: 'man1', dx: 3 }], frames: [
    k(P(PIE, { t: -72, mano1: [44, 6], mano2: [44, 6], pierna1: [16, 84], pierna2: [-24, 82], p2: -100 }), 0.5, 0.6, 'Manos en la pared'),
    k(P(PIE, { t: -68, mano1: [44, 6], mano2: [44, 6], pierna1: [24, 72], pierna2: [-40, 76], p2: -118 }), 1.4, 2.5, 'Talón de atrás al suelo'),
  ] },
  'gemelos-toalla': { props: ['esterilla', { tipo: 'toalla', de: 'man1', a: 'pun1' }], frames: [
    k(P({ ancla: 'cadera', t: -84, l1t: 0, l1s: 0, p1: -90, pierna2: [48, 0], p2: -60, mano1: [56, 26, -1], mano2: [56, 26, -1] }), 0.5, 0.6, 'Toalla en la planta'),
    k(P({ ancla: 'cadera', t: -80, l1t: 0, l1s: 0, p1: -112, pierna2: [48, 0], p2: -60, mano1: [48, 26, -1], mano2: [48, 26, -1] }), 1.3, 2.5, 'Dedos hacia ti'),
  ] },
  'cuello-lateral': { frames: [
    k(P(FRENTE), 0.5, 0.6, 'Espalda recta'),
    k(P(FRENTE, { n: -40 }), 1.4, 1.8, 'Oreja hacia el hombro'),
    k(P(FRENTE), 1.2, 0.3, 'Al centro'),
    k(P(FRENTE, { n: 40 }), 1.4, 1.8, 'Al otro lado'),
  ] },
  mariposa: { props: ['esterilla'], destaca: ['pierna1', 'pierna2'], frames: [
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, l1t: 232, l1s: 35, l2t: -52, l2s: 145, mano1: [8, 52, 1], mano2: [-8, 52, -1] }), 0.5, 0.6, 'Plantas juntas, rodillas arriba'),
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, sx: 1, n: 6, l1t: 205, l1s: 12, l2t: -25, l2s: 168, mano1: [8, 50, 1], mano2: [-8, 50, -1] }), 1.6, 2.5, 'Rodillas caen solas'),
  ] },
  'equilibrio-pierna': { frames: [
    k(P(PIE, { ancla: 'pie2' }), 0.5, 0.6, 'De pie'),
    k(P(PIE, { ancla: 'pie2', l1t: 15, l1s: 95, a1u: 120, a1f: 120, a2u: 70, a2f: 70 }), 1.2, 3, 'Sube una rodilla y aguanta'),
  ] },
  'torsion-sentado': { props: ['esterilla'], frames: [
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, l1t: 192, l1s: 8, l2t: -12, l2s: 172, mano1: [10, 54, 1], mano2: [-10, 54, -1] }), 0.5, 0.6, 'Sentado, espalda alta'),
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, sx: -11, l1t: 192, l1s: 8, l2t: -12, l2s: 172, mano1: [26, 52, -1], mano2: [24, 48, 1] }), 1.5, 2.5, 'Gira el pecho'),
  ] },
  'estira-triceps': { frames: [
    k(P(FRENTE), 0.5, 0.5, 'De pie'),
    k(P(FRENTE, { a1u: -100, a1f: 70, mano2: [-24, -26, -1] }), 1.4, 2.5, 'Mano tras la nuca, empuja el codo'),
  ] },
  respiracion: { props: ['esterilla'], frames: [
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, l1t: 192, l1s: 8, l2t: -12, l2s: 172, mano1: [10, 44, 1], mano2: [-10, 44, -1] }), 0.5, 1, 'Manos en el abdomen'),
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, sx: 2, l1t: 192, l1s: 8, l2t: -12, l2s: 172, mano1: [9, 44, 1], mano2: [-9, 44, -1] }), 4, 0, 'Toma aire: 4'),
    k(P({ vista: 'frente', ancla: 'cadera', t: -90, l1t: 192, l1s: 8, l2t: -12, l2s: 172, mano1: [10, 44, 1], mano2: [-10, 44, -1] }), 6, 0, 'Suelta el aire: 6'),
  ] },
  'rotacion-hombros': { frames: [
    k(P(FRENTE, { a1u: 150, a1f: 320, a2u: 30, a2f: -140 }), 0.5, 0.4, 'Dedos en los hombros'),
    k(P(FRENTE, { a1u: -170, a1f: 0, a2u: 350, a2f: 180 }), 0.6, 0, 'Codos hacia arriba'),
    k(P(FRENTE, { a1u: -125, a1f: 45, a2u: 305, a2f: 135 }), 0.6, 0, 'Arriba'),
    k(P(FRENTE, { a1u: -175, a1f: -5, a2u: 355, a2f: 185 }), 0.6, 0, 'Atrás y abajo'),
    k(P(FRENTE, { a1u: 150, a1f: 320, a2u: 30, a2f: -140 }), 0.6, 0, 'Círculos lentos'),
  ] },
  'balanceo-piernas': { props: [{ tipo: 'pared', en: 'man1', dx: 0, frente: true }], frames: [
    k(P(PIE, { ancla: 'pie2', a1u: 0, a1f: -20 }), 0.5, 0.5, 'Mano en la pared'),
    k(P(PIE, { ancla: 'pie2', a1u: 0, a1f: -20, l1t: 40, l1s: 50 }), 0.6, 0, 'Pierna adelante'),
    k(P(PIE, { ancla: 'pie2', a1u: 0, a1f: -20, l1t: 128, l1s: 120 }), 0.9, 0, 'Pierna atrás'),
    k(P(PIE, { ancla: 'pie2', a1u: 0, a1f: -20, l1t: 40, l1s: 50 }), 0.9, 0, ''),
  ] },
  'circulos-cadera': { destaca: ['tronco'], estela: 'cadera', frames: [
    k(P(FRENTE, { l1t: 98, l2t: 82, mano1: [9, 44, 1], mano2: [-9, 44, -1] }), 0.5, 0.5, 'Manos en la cintura'),
    k(P(FRENTE, { ox: -14, t: -82, l1t: 104, l2t: 88, mano1: [9, 44, 1], mano2: [-9, 44, -1] }), 0.5, 0, 'Círculos con la cadera'),
    k(P(FRENTE, { aire: -5, t: -90, l1t: 98, l2t: 82, mano1: [9, 44, 1], mano2: [-9, 44, -1] }), 0.5, 0, ''),
    k(P(FRENTE, { ox: 14, t: -98, l1t: 92, l2t: 76, mano1: [9, 44, 1], mano2: [-9, 44, -1] }), 0.5, 0, ''),
    k(P(FRENTE, { l1t: 98, l2t: 82, mano1: [9, 44, 1], mano2: [-9, 44, -1] }), 0.5, 0, ''),
  ] },
  gusano: { props: ['esterilla'], frames: [
    k(P(PIE, { ancla: 'pie1' }), 0.4, 0.4, 'De pie'),
    k(P(PIE, { ancla: 'pie1', t: 60, n: 0, pierna1: [-14, 84], pierna2: [-14, 84], mano1: [18, 50], mano2: [18, 50] }), 1.2, 0.2, 'Manos al suelo'),
    k(P({ ancla: 'pie1', t: 30, l1t: 120, l1s: 120, l2t: 120, l2s: 120, p1: -100, p2: -100, mano1: [12, 54], mano2: [12, 54] }), 1, 0.1, 'Camina con las manos'),
    k(PLANCHA_ALTA, 1, 0.5, 'Hasta la plancha'),
    k(P(PIE, { ancla: 'pie1', t: 60, n: 0, pierna1: [-14, 84], pierna2: [-14, 84], mano1: [18, 50], mano2: [18, 50] }), 1.8, 0.2, 'Vuelve hacia los pies'),
    k(P(PIE, { ancla: 'pie1' }), 1.2, 0.3, 'Sube despacio'),
  ] },
  'sentadilla-profunda': { frames: [
    k(P(PIE, { mano1: [14, 26, 1], mano2: [14, 26, 1] }), 0.5, 0.5, 'Pies abiertos'),
    k(P(PIE, { t: -70, pierna1: [36, 26], pierna2: [36, 26], mano1: [20, 20, 1], mano2: [20, 20, 1] }), 1.6, 2.5, 'Baja y quédate'),
  ] },
  'zancada-rotacion': { estela: false, frames: [
    k(P(PIE, { ancla: 'pie2' }), 0.4, 0.5, 'De pie'),
    k(P(PIE, { ancla: 'pie2', t: -88, pierna1: [52, 52], pierna2: [-26, 54], p2: -150 }), 1.1, 0.2, 'Zancada adelante'),
    k(P(PIE, { ancla: 'pie2', t: -88, sx: 0, pierna1: [52, 52], pierna2: [-26, 54], p2: -150, a1u: 0, a1f: 0, a2u: 180, a2f: 180 }), 1, 0.8, 'Gira con brazos abiertos'),
    k(P(PIE, { ancla: 'pie2', t: -88, pierna1: [52, 52], pierna2: [-26, 54], p2: -150 }), 0.9, 0.1, 'Al centro'),
    k(P(PIE, { ancla: 'pie2' }), 1, 0.3, 'Sube'),
  ] },

  // ── Gimnasia deportiva ──
  munecas: { props: ['esterilla'], frames: [
    k(P(CUATRO, { ancla: 'mano1' }), 0.5, 0.5, 'A cuatro patas'),
    k(P(CUATRO, { ancla: 'mano1', t: -8, l1t: 80, l2t: 78, mano1: [12, 56], mano2: [12, 56] }), 1.4, 0.6, 'Hombros por delante de las manos'),
    k(P(CUATRO, { ancla: 'mano1' }), 1.4, 0.3, 'Vuelve atrás'),
  ] },
  croqueta: { frames: [
    k(P({ vista: 'frente', arriba: true, t: 180, a1u: 180, a1f: 180, a2u: 180, a2f: 180, l1t: 0, l1s: 0, l2t: 0, l2s: 0, hx: -6, sx: -10 }), 0.5, 0.5, 'Tumbado, brazos arriba (vista desde arriba)'),
    k(P({ vista: 'frente', arriba: true, oy: -22, t: 180, a1u: 180, a1f: 180, a2u: 180, a2f: 180, l1t: 0, l1s: 0, l2t: 0, l2s: 0, hx: -9, sx: -15 }), 0.8, 0, 'Rueda en bloque'),
    k(P({ vista: 'frente', arriba: true, oy: -44, t: 180, a1u: 180, a1f: 180, a2u: 180, a2f: 180, l1t: 0, l1s: 0, l2t: 0, l2s: 0, hx: -6, sx: -10 }), 0.8, 0.4, 'Boca abajo'),
    k(P({ vista: 'frente', arriba: true, oy: -22, t: 180, a1u: 180, a1f: 180, a2u: 180, a2f: 180, l1t: 0, l1s: 0, l2t: 0, l2s: 0, hx: -9, sx: -15 }), 0.8, 0, 'Y vuelve'),
    k(P({ vista: 'frente', arriba: true, oy: 0, t: 180, a1u: 180, a1f: 180, a2u: 180, a2f: 180, l1t: 0, l1s: 0, l2t: 0, l2s: 0, hx: -6, sx: -10 }), 0.8, 0.3, ''),
  ] },
  'balanceo-atras': { props: ['esterilla'], frames: [
    k(P({ ancla: 'cadera', t: -70, n: 25, c: 10, pierna1: [26, -4], pierna2: [26, -4], p1: -70, p2: -70, mano1: [22, 26, -1], mano2: [22, 26, -1] }), 0.5, 0.5, 'Agrupado, barbilla al pecho'),
    k(P({ ancla: 'cadera', ox: -16, t: -170, n: 35, c: 12, pierna1: [-12, -46], pierna2: [-12, -46], p1: -70, p2: -70, mano1: [4, -2, -1], mano2: [4, -2, -1] }), 0.9, 0.2, 'Rueda atrás, espalda redonda'),
    k(P({ ancla: 'cadera', t: -70, n: 25, c: 10, pierna1: [26, -4], pierna2: [26, -4], p1: -70, p2: -70, mano1: [22, 26, -1], mano2: [22, 26, -1] }), 0.9, 0.3, 'Vuelve a sentarte'),
  ] },
  'plancha-pies-pared': { destaca: ['pierna1', 'pierna2'], props: ['esterilla', { tipo: 'pared', en: 'pun1', dx: -2, frame: 2 }], frames: [
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 0.5, 0.5, 'Plancha con pies junto a la pared'),
    k(P({ ancla: 'mano1', t: 40, a1u: 75, a1f: 75, a2u: 75, a2f: 75, l1t: 200, l1s: 200, l2t: 150, l2s: 150, p1: -90, p2: -90 }), 1.2, 0.3, 'Sube un pie'),
    k(P({ ancla: 'mano1', t: 82, a1u: 88, a1f: 88, a2u: 88, a2f: 88, l1t: 180, l1s: 180, l2t: 180, l2s: 180, p1: -90, p2: -90 }), 1.2, 2.5, 'Piernas horizontales, cadera arriba'),
  ] },
  'vertical-pared': { props: ['esterilla', { tipo: 'pared', en: 'pun1', dx: -2, frame: 0 }], frames: [
    k(P({ ancla: 'pie1', t: 82, a1u: 88, a1f: 88, a2u: 88, a2f: 88, l1t: 180, l1s: 180, l2t: 180, l2s: 180, p1: -90, p2: -90 }), 0.5, 0.5, 'Desde la L'),
    k(P({ ancla: 'pie1', aire: 0, t: 86, a1u: 88, a1f: 88, a2u: 88, a2f: 88, l1t: -130, l1s: -130, l2t: -130, l2s: -130, p1: -90, p2: -90 }), 1.4, 0.3, 'Pies arriba, manos hacia la pared'),
    k(P({ ancla: 'pie1', t: 88, a1u: 90, a1f: 90, a2u: 90, a2f: 90, l1t: -97, l1s: -97, l2t: -97, l2s: -97, p1: -90, p2: -90 }), 1.4, 2.5, 'Casi vertical, pecho a la pared'),
  ] },
  'patadas-burro': { props: ['esterilla'], frames: [
    k(P(PIE, { ancla: 'mano1', t: -20, pierna1: [36, 34], pierna2: [36, 34], mano1: [14, 46], mano2: [14, 46] }), 0.4, 0.4, 'Manos en el suelo'),
    k(P({ ancla: 'mano1', t: 84, a1u: 88, a1f: 88, a2u: 88, a2f: 88, l1t: -150, l1s: 60, l2t: -150, l2s: 60, p1: -90, p2: -90 }), 0.45, 0.2, 'Cadera sobre los hombros'),
    k(P(PIE, { ancla: 'mano1', t: -20, pierna1: [36, 34], pierna2: [36, 34], mano1: [14, 46], mano2: [14, 46] }), 0.45, 0.4, 'Aterriza suave'),
  ] },
  'salto-extension': { estela: false, frames: [
    k(P(PIE), 0.4, 0.3, 'De pie'),
    k(P(PIE, { t: -66, pierna1: [18, 72], pierna2: [18, 72], a1u: 130, a1f: 130, a2u: 128, a2f: 128 }), 0.6, 0.1, 'Brazos atrás'),
    k(P(PIE, { aire: 24, p1: -40, p2: -40, a1u: -92, a1f: -92, a2u: -90, a2f: -90 }), 0.35, 0.1, 'Salta recto'),
    k(P(PIE, { t: -62, pierna1: [20, 68], pierna2: [20, 68], a1u: 10, a1f: 10, a2u: 12, a2f: 12 }), 0.3, 0.8, 'Aterriza y aguanta'),
  ] },
  avion: { frames: [
    k(P(PIE, { ancla: 'pie2' }), 0.5, 0.5, 'De pie'),
    k(P(PIE, { ancla: 'pie2', t: -6, n: 6, l1t: 176, l1s: 176, p1: 90, a1u: 120, a1f: 120, a2u: 60, a2f: 60 }), 1.6, 2.5, 'Forma una T'),
  ] },
  'puente-completo': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { ancla: 'pie1', pierna1: [36, 0], pierna2: [36, 0], p1: -60, p2: -60, a1u: -100, a1f: 80, a2u: -100, a2f: 80 }), 0.5, 0.6, 'Manos junto a las orejas'),
    k(P({ ancla: 'pie1', t: 140, n: 30, c: -12, pierna1: [30, 78], pierna2: [30, 78], p1: -90, p2: -90, mano1: [-6, 44], mano2: [-6, 44] }), 1.8, 1.6, 'Empuja y sube'),
    k(P(BOCA_ARRIBA, { ancla: 'pie1', pierna1: [36, 0], pierna2: [36, 0], p1: -60, p2: -60, a1u: -100, a1f: 80, a2u: -100, a2f: 80 }), 1.8, 0.3, 'Baja despacio, nuca primero'),
  ] },
  'elevaciones-sentado': { destaca: ['pierna1', 'pierna2'], props: ['esterilla'], frames: [
    k(P({ ancla: 'cadera', t: -86, l1t: 0, l1s: 0, l2t: 0, l2s: 0, p1: -90, p2: -90, mano1: [20, 54], mano2: [20, 54] }), 0.5, 0.5, 'Sentado alto'),
    k(P({ ancla: 'cadera', t: -86, l1t: -14, l1s: -14, l2t: -14, l2s: -14, p1: -90, p2: -90, mano1: [20, 54], mano2: [20, 54] }), 0.8, 1, 'Sube las piernas'),
    k(P({ ancla: 'cadera', t: -86, l1t: 0, l1s: 0, l2t: 0, l2s: 0, p1: -90, p2: -90, mano1: [20, 54], mano2: [20, 54] }), 1, 0.3, 'Baja despacio'),
  ] },
};
// ── Core (abdominales) ──
const RODILLAS = { pierna1: [40, 0], pierna2: [40, 0], p1: -60, p2: -60 };
const MESA = { l1t: -90, l1s: 0, l2t: -88, l2s: 2 };
const SENTADO = { ancla: 'cadera', t: -110, pierna1: [48, 6], pierna2: [48, 6], p1: -60, p2: -60 };
Object.assign(DEMOS, {
  'activacion-transverso': { props: ['esterilla'], destaca: ['tronco'], frames: [
    k(P(BOCA_ARRIBA, RODILLAS, { mano1: [44, -10, -1], mano2: [44, -10, -1] }), 0.5, 0.8, 'Manos en la tripa baja'),
    k(P(BOCA_ARRIBA, RODILLAS, { c: 5, mano1: [44, -7, -1], mano2: [44, -7, -1] }), 1.4, 2.2, 'Ombligo hacia la columna'),
    k(P(BOCA_ARRIBA, RODILLAS, { mano1: [44, -10, -1], mano2: [44, -10, -1] }), 1, 0.6, 'Suelta y respira'),
  ] },
  'plancha-pared': { destaca: ['tronco'], props: [{ tipo: 'pared', en: 'man1', dx: 3, frame: 1 }], frames: [
    k(P(PIE, { t: -88, a1u: 20, a1f: -80, a2u: 20, a2f: -80 }), 0.5, 0.6, 'Frente a la pared'),
    k(P(PIE, { t: -62, l1t: 118, l1s: 118, l2t: 118, l2s: 118, p1: -118, p2: -118, a1u: 28, a1f: -90, a2u: 28, a2f: -90 }), 1.2, 3, 'Antebrazos en la pared: cuerpo recto'),
  ] },
  'plancha-alta': { destaca: ['tronco'], props: ['esterilla'], frames: [
    k({ ...P(CUATRO), ancla: 'mano1' }, 0.5, 0.6, 'Manos bajo los hombros'),
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 1, 3, 'Estira las piernas y aguanta'),
  ] },
  'plancha-toques-hombro': { destaca: ['tronco', 'brazo2'], props: ['esterilla'], frames: [
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 0.5, 0.5, 'Plancha alta'),
    k({ ...plancha(24, { mano1: [0, 57.9], mano2: [14, 30, -1] }), ancla: 'mano1' }, 0.7, 0.4, 'Mano al hombro contrario'),
    k({ ...PLANCHA_ALTA, ancla: 'mano1' }, 0.6, 0.3, 'Apoya; la cadera no se mueve'),
  ] },
  'pajaro-perro': { props: ['esterilla'], frames: [
    k({ ...P(CUATRO), ancla: 'rodilla1' }, 0.5, 0.6, 'A cuatro patas, espalda plana'),
    k({ ...P(CUATRO, { a1u: -10, a1f: -10, l2t: 186, l2s: 186, p2: 96 }), ancla: 'rodilla1' }, 1.3, 1.2, 'Brazo delante y pierna contraria atrás'),
    k({ ...P(CUATRO), ancla: 'rodilla1' }, 1, 0.3, 'Vuelve despacio'),
  ] },
  crunch: { props: ['esterilla'], destaca: ['tronco'], frames: [
    k(P(BOCA_ARRIBA, RODILLAS, { a1u: -16, a1f: -16, a2u: -14, a2f: -14 }), 0.5, 0.6, 'Brazos hacia las rodillas'),
    k(P(BOCA_ARRIBA, RODILLAS, { t: 197, n: 22, c: 3, a1u: 2, a1f: 2, a2u: 4, a2f: 4 }), 1, 0.5, 'Despega los omóplatos'),
    k(P(BOCA_ARRIBA, RODILLAS, { a1u: -16, a1f: -16, a2u: -14, a2f: -14 }), 1.2, 0.2, 'Baja despacio'),
  ] },
  'crunch-silla': { destaca: ['tronco'], props: [{ tipo: 'silla', en: 'tob1', lado: 'delante', dx: 10 }], frames: [
    k(P(BOCA_ARRIBA, MESA, { mano1: [18, -6, -1], mano2: [18, -6, -1] }), 0.5, 0.6, 'Piernas sobre la silla'),
    k(P(BOCA_ARRIBA, MESA, { t: 197, n: 22, c: 3, mano1: [18, -2, -1], mano2: [18, -2, -1] }), 1, 0.5, 'Costillas hacia las rodillas'),
    k(P(BOCA_ARRIBA, MESA, { mano1: [18, -6, -1], mano2: [18, -6, -1] }), 1.2, 0.2, 'Baja despacio'),
  ] },
  'crunch-botella': { destaca: ['tronco'], props: ['esterilla', 'botellas'], frames: [
    k(P(BOCA_ARRIBA, RODILLAS, { mano1: [16, -8, -1], mano2: [16, -8, -1] }), 0.5, 0.6, 'Botella contra el pecho'),
    k(P(BOCA_ARRIBA, RODILLAS, { t: 197, n: 22, c: 3, mano1: [16, -4, -1], mano2: [16, -4, -1] }), 1.1, 0.5, 'Sube sin soltarla del pecho'),
    k(P(BOCA_ARRIBA, RODILLAS, { mano1: [16, -8, -1], mano2: [16, -8, -1] }), 1.3, 0.2, 'Baja despacio'),
  ] },
  'abdominal-completo': { destaca: ['tronco'], props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, RODILLAS, { a1u: -20, a1f: -20, a2u: -20, a2f: -20 }), 0.5, 0.6, 'Brazos hacia las rodillas'),
    k(P(BOCA_ARRIBA, RODILLAS, { t: 222, n: 20, c: 12, a1u: -2, a1f: -2, a2u: -2, a2f: -2 }), 0.9, 0, 'Enrolla: cabeza, hombros…'),
    k(P(BOCA_ARRIBA, RODILLAS, { t: 290, n: 10, c: 10, a1u: 10, a1f: 10, a2u: 10, a2f: 10 }), 0.9, 0.4, '…hasta sentarte'),
    k(P(BOCA_ARRIBA, RODILLAS, { t: 222, n: 20, c: 12, a1u: -2, a1f: -2, a2u: -2, a2f: -2 }), 1.2, 0, 'Baja desenrollando'),
    k(P(BOCA_ARRIBA, RODILLAS, { a1u: -20, a1f: -20, a2u: -20, a2f: -20 }), 0.9, 0.2, ''),
  ] },
  'roll-up': { destaca: ['tronco', 'brazo1', 'brazo2'], props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { a1u: 180, a1f: 180, a2u: 182, a2f: 182, p1: -100, p2: -100 }), 0.5, 0.6, 'Brazos atrás, piernas estiradas'),
    k(P(BOCA_ARRIBA, { a1u: -90, a1f: -90, a2u: -88, a2f: -88, p1: -100, p2: -100 }), 0.9, 0, 'Brazos al techo'),
    k(P(BOCA_ARRIBA, { t: 230, n: 22, c: 14, a1u: -30, a1f: -30, a2u: -28, a2f: -28, p1: -100, p2: -100 }), 1.4, 0, 'Enrolla despacio'),
    k(P(BOCA_ARRIBA, { t: 318, n: 18, c: 14, a1u: 8, a1f: 8, a2u: 10, a2f: 10, p1: -100, p2: -100 }), 1.4, 0.5, 'Hacia los pies'),
    k(P(BOCA_ARRIBA, { t: 230, n: 22, c: 14, a1u: -30, a1f: -30, a2u: -28, a2f: -28, p1: -100, p2: -100 }), 1.6, 0, 'Desenrolla vértebra a vértebra'),
    k(P(BOCA_ARRIBA, { a1u: 180, a1f: 180, a2u: 182, a2f: 182, p1: -100, p2: -100 }), 1.2, 0.2, ''),
  ] },
  barca: { props: ['esterilla'], destaca: ['tronco', 'pierna1', 'pierna2'], frames: [
    k(P(SENTADO, { a1u: -10, a1f: -10, a2u: -8, a2f: -8 }), 0.5, 0.6, 'Sentado, espalda recta'),
    k(P({ ancla: 'cadera', t: -118, l1t: -42, l1s: 4, l2t: -40, l2s: 6, p1: -80, p2: -80, a1u: -8, a1f: -8, a2u: -6, a2f: -6 }), 1.1, 2.6, 'Despega los pies y aguanta'),
    k(P(SENTADO, { a1u: -10, a1f: -10, a2u: -8, a2f: -8 }), 1, 0.3, 'Apoya'),
  ] },
  navaja: { destaca: ['tronco', 'pierna1', 'pierna2'], props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { a1u: 180, a1f: 180, a2u: 182, a2f: 182 }), 0.5, 0.6, 'Tumbado y estirado'),
    k(P(BOCA_ARRIBA, { t: 232, n: 10, c: 6, a1u: -40, a1f: -40, a2u: -38, a2f: -38, l1t: -52, l1s: -52, l2t: -50, l2s: -50 }), 0.9, 0.3, 'Sube tronco y piernas a la vez'),
    k(P(BOCA_ARRIBA, { a1u: 180, a1f: 180, a2u: 182, a2f: 182 }), 1.4, 0.2, 'Baja despacio'),
  ] },
  'toques-pies': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, MESA), 0.5, 0.6, 'Piernas en mesa'),
    k(P(BOCA_ARRIBA, MESA, { l1t: -42, l1s: 48 }), 1, 0.2, 'Baja un talón al suelo'),
    k(P(BOCA_ARRIBA, MESA), 0.9, 0.1, 'Vuelve'),
    k(P(BOCA_ARRIBA, MESA, { l2t: -40, l2s: 50 }), 1, 0.2, 'Ahora la otra'),
    k(P(BOCA_ARRIBA, MESA), 0.9, 0.1, ''),
  ] },
  'crunch-inverso': { destaca: ['tronco', 'pierna1', 'pierna2'], props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, MESA), 0.5, 0.6, 'Piernas en mesa'),
    k(P(BOCA_ARRIBA, { t: 166, l1t: -128, l1s: -38, l2t: -126, l2s: -36 }), 0.9, 0.3, 'Rodillas al pecho, enrolla la pelvis'),
    k(P(BOCA_ARRIBA, MESA), 1.3, 0.3, 'Baja despacio'),
  ] },
  'elevacion-piernas': { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { l1t: -6, l1s: -6, l2t: -5, l2s: -5 }), 0.5, 0.5, 'Piernas estiradas'),
    k(P(BOCA_ARRIBA, { l1t: -88, l1s: -88, l2t: -86, l2s: -86 }), 1, 0.3, 'Súbelas hacia el techo'),
    k(P(BOCA_ARRIBA, { l1t: -6, l1s: -6, l2t: -5, l2s: -5 }), 1.8, 0.3, 'Baja en 3 segundos'),
  ] },
  tijeras: { props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { l1t: -20, l1s: -20, l2t: -20, l2s: -20 }), 0.5, 0.5, 'Pies despegados'),
    k(P(BOCA_ARRIBA, { l1t: -30, l1s: -30, l2t: -12, l2s: -12 }), 0.35, 0, 'Arriba y abajo alternando'),
    k(P(BOCA_ARRIBA, { l1t: -12, l1s: -12, l2t: -30, l2s: -30 }), 0.35, 0, ''),
    k(P(BOCA_ARRIBA, { l1t: -30, l1s: -30, l2t: -12, l2s: -12 }), 0.35, 0, ''),
    k(P(BOCA_ARRIBA, { l1t: -12, l1s: -12, l2t: -30, l2s: -30 }), 0.35, 0, ''),
  ] },
  'toques-talon': { cenital: true, destaca: ['tronco', 'brazo1', 'brazo2'], frames: [
    k(P({ vista: 'cenital', t: 180, l1t: 8, l1s: 8, l2t: -8, l2s: -8, a1u: 8, a1f: 8, a2u: -8, a2f: -8, ancla: 'cadera' }), 0.5, 0.6, 'Visto desde arriba: hombros despegados'),
    k(P({ vista: 'cenital', t: 196, l1t: 8, l1s: 8, l2t: -8, l2s: -8, a1u: 24, a1f: 30, a2u: -2, a2f: 4, ancla: 'cadera' }), 0.6, 0.2, 'Mano al talón de un lado'),
    k(P({ vista: 'cenital', t: 164, l1t: 8, l1s: 8, l2t: -8, l2s: -8, a1u: 2, a1f: -4, a2u: -24, a2f: -30, ancla: 'cadera' }), 0.9, 0.2, 'Y al otro'),
    k(P({ vista: 'cenital', t: 180, l1t: 8, l1s: 8, l2t: -8, l2s: -8, a1u: 8, a1f: 8, a2u: -8, a2f: -8, ancla: 'cadera' }), 0.6, 0.1, ''),
  ] },
  'crunch-cruzado': { props: ['esterilla'], destaca: ['tronco'], frames: [
    k(P(BOCA_ARRIBA, RODILLAS, { pierna2: [40, 0], pierna1: [30, -30], p1: -10, a1u: -150, a1f: 20, a2u: 10, a2f: 10 }), 0.5, 0.6, 'Tobillo sobre la rodilla'),
    k(P(BOCA_ARRIBA, RODILLAS, { t: 212, n: 16, c: 8, pierna2: [40, 0], pierna1: [30, -30], p1: -10, a1u: -150, a1f: 20, a2u: 10, a2f: 10 }), 1, 0.5, 'Hombro hacia la rodilla contraria'),
    k(P(BOCA_ARRIBA, RODILLAS, { pierna2: [40, 0], pierna1: [30, -30], p1: -10, a1u: -150, a1f: 20, a2u: 10, a2f: 10 }), 1.2, 0.2, 'Baja despacio'),
  ] },
  bicicleta: { destaca: ['tronco', 'pierna1', 'pierna2'], props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, MESA, { t: 200, n: 12, a1u: -150, a1f: 20, a2u: -150, a2f: 20 }), 0.5, 0.5, 'Hombros despegados, piernas en mesa'),
    k(P(BOCA_ARRIBA, { t: 206, n: 14, c: 6, a1u: -150, a1f: 20, a2u: -150, a2f: 20, l1t: -110, l1s: -10, l2t: -14, l2s: -14 }), 0.9, 0.3, 'Rodilla al hombro contrario, la otra estirada'),
    k(P(BOCA_ARRIBA, { t: 206, n: 14, c: 6, a1u: -150, a1f: 20, a2u: -150, a2f: 20, l2t: -110, l2s: -10, l1t: -14, l1s: -14 }), 1.1, 0.3, 'Cambia de lado, despacio'),
  ] },
  'giro-ruso': { props: ['esterilla'], destaca: ['tronco', 'brazo1', 'brazo2'], frames: [
    k(P(SENTADO, { mano1: [26, 12, 1], mano2: [26, 12, 1] }), 0.5, 0.6, 'Inclinado atrás, espalda recta'),
    k(P(SENTADO, { giro: 60, mano1: [8, 42, 1], mano2: [14, 40, 1] }), 0.8, 0.2, 'Gira el pecho: manos junto a la cadera'),
    k(P(SENTADO, { mano1: [26, 12, 1], mano2: [26, 12, 1] }), 0.7, 0, ''),
    k(P(SENTADO, { giro: -60, mano1: [14, 40, 1], mano2: [8, 42, 1] }), 0.8, 0.2, 'Y al otro lado; las rodillas no se mueven'),
    k(P(SENTADO, { mano1: [26, 12, 1], mano2: [26, 12, 1] }), 0.7, 0, ''),
  ] },
  'crunch-de-pie': { frames: [
    k(P(PIE, { ancla: 'cadera', a1u: -120, a1f: 60, a2u: -120, a2f: 60 }), 0.5, 0.5, 'Manos tras las orejas'),
    k(P(PIE, { ancla: 'cadera', t: -66, c: 8, a1u: 50, a1f: -130, a2u: -100, a2f: 60, l1t: -4, l1s: 86 }), 0.7, 0.3, 'Rodilla arriba, codo hacia ella'),
    k(P(PIE, { ancla: 'cadera', a1u: -120, a1f: 60, a2u: -120, a2f: 60 }), 0.6, 0.1, 'Vuelve'),
    k(P(PIE, { ancla: 'cadera', t: -66, c: 8, a2u: 50, a2f: -130, a1u: -100, a1f: 60, l2t: -4, l2s: 86 }), 0.7, 0.3, 'Al otro lado'),
    k(P(PIE, { ancla: 'cadera', a1u: -120, a1f: 60, a2u: -120, a2f: 60 }), 0.6, 0.1, ''),
  ] },
  'lenador-botella': { props: ['botellas'], destaca: ['tronco', 'brazo1', 'brazo2'], frames: [
    k(P(FRENTE, { l1t: 100, l2t: 80, giro: 40, t: -86, mano1: [44, 44, 1], mano2: [18, 46, -1] }), 0.5, 0.6, 'Botella junto a la cadera'),
    k(P(FRENTE, { l1t: 100, l2t: 80, giro: -40, t: -94, mano1: [-14, -50, 1], mano2: [-40, -44, 1] }), 1.1, 0.3, 'Súbela en diagonal girando el pecho'),
    k(P(FRENTE, { l1t: 100, l2t: 80, giro: 40, t: -86, mano1: [44, 44, 1], mano2: [18, 46, -1] }), 1.3, 0.3, 'Baja despacio'),
  ] },
  'inclinacion-lateral': { props: ['botellas'], destaca: ['tronco'], frames: [
    k(P(FRENTE, { mano1: [6, 20, -1], a2u: 86, a2f: 88 }), 0.5, 0.6, 'Botella a un lado, mano en la cintura'),
    k(P(FRENTE, { t: -70, mano1: [6, 20, -1], a2u: 92, a2f: 92 }), 1.2, 0.3, 'Inclínate de lado'),
    k(P(FRENTE, { mano1: [6, 20, -1], a2u: 86, a2f: 88 }), 1.2, 0.3, 'Endereza con el otro costado'),
  ] },
  'plancha-lateral-rodillas': { props: ['esterilla'], destaca: ['tronco'], frames: [
    k(P({ ancla: 'rodilla1', t: -4, l1t: 178, l1s: 26, l2t: 176, l2s: 24, p1: -60, p2: -60, a1u: 90, a1f: 20, a2u: 150, a2f: 40 }), 0.5, 0.6, 'De lado, rodillas dobladas'),
    k(P({ ancla: 'rodilla1', t: -22, l1t: 158, l1s: 6, l2t: 156, l2s: 4, p1: -80, p2: -80, a1u: 90, a1f: 20, a2u: 150, a2f: 40 }), 1, 3, 'Sube la cadera y aguanta'),
  ] },
  'puente-marcha': { destaca: ['tronco', 'pierna1'], props: ['esterilla'], frames: [
    k(P(BOCA_ARRIBA, { ancla: 'pie2', t: 155, a1u: 25, a1f: 0, a2u: 25, a2f: 0, pierna1: [40, 23.5], pierna2: [40, 23.5], p1: -90, p2: -90 }), 0.5, 0.6, 'Cadera arriba'),
    k(P(BOCA_ARRIBA, { ancla: 'pie2', t: 155, a1u: 25, a1f: 0, a2u: 25, a2f: 0, pierna1: [34, 6], pierna2: [40, 23.5], p1: -80, p2: -90 }), 0.8, 0.3, 'Levanta un pie; la cadera no cae'),
    k(P(BOCA_ARRIBA, { ancla: 'pie2', t: 155, a1u: 25, a1f: 0, a2u: 25, a2f: 0, pierna1: [40, 23.5], pierna2: [40, 23.5], p1: -90, p2: -90 }), 0.7, 0.2, 'Apoya'),
  ] },
});
for (const [id, anim] of Object.entries(ANIM_MALABARES)) DEMOS[id] = { malabar: anim };

// Vídeos reales con licencia (opcionales). Cuando se añada uno, sustituye a la animación.
// Formato: id: { src, fuente, licencia, atribucion, verificadoMovil: true|false }
export const VIDEOS = {};

export const CREDITO_ANIMACION = {
  fuente: 'Animación propia generada por código en esta app',
  licencia: 'Propia (mismo autor que la app)',
  atribucion: 'Entrena en casa',
};

export function tieneDemo(id) {
  return !!(VIDEOS[id]?.verificadoMovil || DEMOS[id]);
}
