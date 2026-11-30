# Entrena en casa

App web gratuita en español para entrenar en casa. Funciona en el navegador del móvil y se puede instalar como app (PWA). Sin registro, sin anuncios, sin suscripciones ni servicios de pago. Las preferencias y el historial se guardan solo en el dispositivo.

## Qué incluye

- Inicio con tu sesión de hoy (las preferencias se eligen una vez), 7 programas de 2 a 4 semanas con cuadrícula de días y fotos de progreso que se quedan solo en el móvil.
- Modalidades: pilates, funcional, calistenia, yoga, gimnasia general, stretching, gimnasia deportiva (bases seguras en casa), malabares (pelotas, flower stick y pañuelos, con trucos y estilos de juego que avanzan según cómo te salen) y core (33 ejercicios de abdominales en cinco zonas: abdomen frontal, parte baja, oblicuos, estabilidad profunda y espalda baja; cada uno explica dónde trabaja). Cada modalidad usa solo sus propios ejercicios.
- Objetivo, nivel, tiempo (5, 10, 20 o 30 min), material (sin accesorios, pared, silla firme sin ruedas, toalla, botellas de agua) y opción sin saltos.
- Sesiones que respetan el tiempo elegido, descansos incluidos, con calentamiento y vuelta a la calma.
- Cada ejercicio: demostración animada en bucle (sin sonido), cómo colocarte, moverte y respirar, «Fíjate en esto», «Error frecuente», cuánto hacer, variante fácil, esfuerzo esperado y señales para parar.
- Respiración paso a paso: cada ejercicio dice cuándo tomar aire y cuándo soltarlo según la fase del movimiento (suelta el aire en el esfuerzo, tómalo al volver; en posturas y estiramientos, toma aire para crecer y suéltalo para relajar). La indicación queda a la vista junto al cronómetro. Datos en `js/respiracion.js`.
- Cronómetro por tiempo (preparación, trabajo, descanso, qué viene después) y por repeticiones («Terminé la serie», registro de repeticiones y sensación).
- Progresión: usa lo que hiciste para sugerir el siguiente paso.
- Entrenador opcional con voz del dispositivo: «Con energía», «Tranquilo» o «En silencio».
- Historial con calendario y resumen semanal, exportar e importar copia de seguridad.
- Pantalla encendida durante la sesión y uso sin conexión.

## Demostraciones

Las demostraciones son animaciones propias generadas por código (`js/figura.js`, `js/demos.js`). Para revisar las poses, abre `herramientas/revisar-poses.html` desde un servidor local.

Si en el futuro se añade un vídeo real, se registra en `VIDEOS` (`js/demos.js`) con su fuente, licencia, atribución y si se ha verificado en el móvil. Un ejercicio sin demostración autorizada queda pendiente de publicación y no aparece en las sesiones.

## Ejecutar en local

```
python3 -m http.server 8000
```

y abre http://localhost:8000.

## Aviso

Esta app no sustituye el consejo de un profesional sanitario.
