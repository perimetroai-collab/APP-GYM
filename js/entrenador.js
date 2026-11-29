// Entrenador motivacional opcional: texto en pantalla y voz del dispositivo.
// Frases breves en momentos concretos; nunca anima a acelerar ni a ignorar el dolor.
const FRASES = {
  energia: {
    inicio: ['¡Dale, a tu ritmo!', '¡Vamos allá, sin prisa!', '¡A por ello, cuidando la postura!'],
    ultimos5: ['Últimos cinco segundos', 'Cinco segundos más, mantén la forma'],
    descanso: ['¡Serie hecha! Toma aire', '¡Bien hecho! Recupera', 'Serie completa, respira', '¡Eso es! Descansa un momento'],
    siguiente: ['Prepárate para el siguiente', 'Mira la demostración cuando quieras'],
    fin: ['¡Sesión terminada! Buen trabajo', '¡Lo has conseguido! Gran sesión'],
  },
  tranquilo: {
    inicio: ['Empieza a tu ritmo', 'Con calma, cuando quieras', 'Vamos, poco a poco'],
    ultimos5: ['Últimos cinco segundos', 'Ya casi está'],
    descanso: ['Serie hecha. Toma aire', 'Bien. Descansa', 'Respira y recupera'],
    siguiente: ['Prepárate para el siguiente'],
    fin: ['Sesión terminada. Bien hecho'],
  },
  sereno: {
    inicio: ['Empieza despacio, respirando', 'Llega a la postura con suavidad', 'Escucha tu cuerpo'],
    ultimos5: ['Cinco respiraciones más', 'Últimos segundos, suelta la tensión'],
    descanso: ['Suelta la postura con calma', 'Respira y relaja', 'Deja ir la tensión'],
    siguiente: ['Prepárate para la siguiente postura'],
    fin: ['Práctica terminada. Gracias por dedicarte este tiempo'],
  },
};

export function crearEntrenador({ tono, voz, sereno, alMostrar }) {
  const ultima = {};
  const usos = {};
  let vozElegida = null;

  function elegirVoz() {
    if (!('speechSynthesis' in window)) return null;
    const voces = speechSynthesis.getVoices();
    return voces.find((v) => v.lang === 'es-ES') || voces.find((v) => v.lang?.startsWith('es')) || null;
  }
  if ('speechSynthesis' in window) {
    vozElegida = elegirVoz();
    try { speechSynthesis.addEventListener('voiceschanged', () => { vozElegida = elegirVoz(); }); } catch { /* nada */ }
  }

  function frase(evento) {
    const set = sereno && tono !== 'silencio' ? FRASES.sereno : FRASES[tono] || FRASES.energia;
    const lista = set[evento] || [];
    if (!lista.length) return null;
    // rota sin repetir la anterior
    usos[evento] = ((usos[evento] ?? -1) + 1) % lista.length;
    let f = lista[usos[evento]];
    if (f === ultima[evento] && lista.length > 1) f = lista[(usos[evento] + 1) % lista.length];
    ultima[evento] = f;
    return f;
  }

  let contadorDescansos = 0;

  return {
    decir(evento) {
      if (tono === 'silencio') return;
      // en los descansos no habla en todas las series: una de cada dos
      if (evento === 'descanso' && contadorDescansos++ % 2 === 1) return;
      const f = frase(evento);
      if (!f) return;
      alMostrar?.(f);
      if (voz && 'speechSynthesis' in window) {
        try {
          speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(f);
          u.lang = vozElegida?.lang || 'es-ES';
          if (vozElegida) u.voice = vozElegida;
          u.rate = sereno || tono === 'tranquilo' ? 0.9 : 1.02;
          u.pitch = sereno || tono === 'tranquilo' ? 0.95 : 1.08;
          speechSynthesis.speak(u);
        } catch { /* sin voz */ }
      }
    },
    callar() {
      try { speechSynthesis.cancel(); } catch { /* nada */ }
    },
  };
}
