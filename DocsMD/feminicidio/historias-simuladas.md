# Historias simuladas del módulo «Familiares de víctimas de feminicidio»

Seis historias, 55 capturas, hechas con el prototipo de este repositorio (rama `main`, commit `e61ec22`) para mostrar en
Miro las variaciones del ciclo de un caso **con el registro del caso y el seguimiento avanzando en paralelo** (nota N-08 de
[`notas-del-producto.md`](notas-del-producto.md)).

> **Versión del prototipo.** Las capturas salen del prototipo tal como quedó en `main` en el commit `e61ec22`, el mismo que
> se publicó en Vercel el 23 de diciembre de 2026.
>
> **Dónde está el material.** Este documento solo describe las historias. Las capturas, los guiones, el manifiesto
> (`historias.json`) y el plan de los frames de Miro están en el repositorio `ContadoresTech`, rama
> `claude/kind-turing-vuu6xm`, carpeta `prototipo/historias/` (ver [Archivos](#archivos)).

## Las seis historias (cada una es un frame en Miro)

Tablero de Miro del proyecto: un frame por historia, con un título que empieza como indica la última columna.

| Historia | Tomas | Qué cuenta | Frame en Miro |
|---|---|---|---|
| **S1** Del reporte a la primera llamada | 12 | Reporte, descarte con motivo, apertura, validar, devolver, corregir y reenviar, asignar, primera llamada efectiva | «Historia 1 · Del reporte a la primera llamada» |
| **S2** Contacto difícil y consentimiento | 11 | Intentos sin éxito, alerta de tres intentos, reasignar, consentimiento «No», cierre, reapertura | «Historia 2 · Contacto difícil y consentimiento» |
| **S3** Dos caminos a la vez | 10 | Seguimiento antes del consentimiento, registro por partes, misma llamada, reasignación en marcha, registro 13/13 sin cambio de estado | «Historia 3 · Dos caminos a la vez» |
| **S4** Se cumple el plan | 7 | Barreras, medidas de emergencia y acción simbólica con ciclo propio; conclusión por cumplimiento del plan | «Historia 4 · Se cumple el plan» |
| **S5** Se pierde el contacto | 7 | Seguimiento vencido, conclusión por pérdida de contacto con el registro incompleto, reapertura | «Historia 5 · Se pierde el contacto» |
| **S6** La familia regresa y el panorama del equipo | 8 | Reapertura de un ciclo concluido, motivo «Otro», vistas de la supervisión (siete estados) y del agente | «Historia 6 · La familia regresa y el panorama del equipo» |

Cada frame se lee de arriba abajo: un encabezado, dos carriles verticales (**Registro del caso** y **Seguimiento**) con el
avance de cada uno en cada llamada, la captura de cada toma y, al final, los estados que recorre el caso y las variaciones
que cubre.

## Qué cubren

- **Los 7 estados** del caso: pendiente de validación, devuelto, validado, asignado, en atención, cerrado sin consentimiento y
  ciclo concluido (S6 los muestra juntos en la tabla de la supervisión).
- **Los 5 resultados de llamada**: contacto establecido, no contesta, ocupado, número errado y pidió llamar después.
- **Transiciones**: validar, devolver y reenviar, asignar, reasignar (asignado y en atención), primera llamada efectiva,
  consentimiento «No» con cierre, concluir el ciclo y reabrir (desde cerrado sin consentimiento, y desde ciclo concluido con el
  registro incompleto y con el registro completo).
- **El modelo en paralelo (N-08)**: seguimiento antes del consentimiento, orden libre de las secciones, sección preguardada,
  secciones bloqueadas por 0.2, registro y seguimiento en la misma llamada, registro 13/13 sin cambio de estado.
- **Gestiones con ciclo propio**: barrera en gestión y superada, medida de emergencia implementada y finalizada, acción
  simbólica.
- **Alertas**: seguimiento vencido y próximo, sin contacto, registro pendiente, barreras abiertas, huérfanas/os, riesgo
  inmediato y prioridad alta.

Cada toma declara lo que muestra (`cubre` en `historias.json`; en total 95 elementos distintos). Los estados y los
resultados de llamada se comprobaron además en el estado real de cada caso y en las capturas; el resto de elementos son los
que el guion de la toma dice mostrar.

**No simulado:** de los cinco motivos para concluir el ciclo se recorren tres (cumplimiento del plan, pérdida de contacto y
«Otro»); «Solicitud expresa de la ciudadana…» y «No permite clasificar como VBG/VPP» usan el mismo flujo. Quedan fuera dos
caminos que el prototipo todavía no permite: reabrir hasta «asignado» y la rama «Sin teléfono registrado».

## Cómo se hicieron

1. Cada historia parte de un estado propio y lo construye **solo con acciones reales del prototipo**: los guiones llaman al
   reductor de `src/data/feminicidio/store.js` (`aplicar`) y validan los seguimientos cerrados con las reglas del formulario.
   Así ningún estado es inventado a mano.
2. Para cada toma se guarda ese estado en el navegador (clave `salvia-feminicidio-mockup-v1`, versión 2 del almacén), se fija
   el reloj, y se captura la **pantalla real** con Playwright (Chromium, 1280×800, UTC, menú lateral plegado). Las tomas
   altas se recortan hasta un alto máximo.
3. `miro/plan.py` arma el diseño de cada frame a partir de `historias.json` y deja `miro/plan.json`, con la posición y el
   tamaño de cada pieza; de ahí se creó todo en Miro por API.

## Archivos

Estos archivos **no están en este repositorio**: viven en `ContadoresTech`, rama `claude/kind-turing-vuu6xm`, carpeta
`prototipo/historias/` (las rutas de la tabla son relativas a esa carpeta).

| Ruta | Contenido |
|---|---|
| `capturas/S1 … S6/NN.jpg` | Las 55 capturas (JPEG, calidad 82) |
| `historias.json` | Manifiesto: por toma, título, texto, quién actúa, fecha, ruta, resumen del caso (estado, registro n/13, seguimientos), lo que cubre y su captura |
| `guiones/` | `core.mjs` (núcleo: pliega acciones reales del prototipo sobre un estado propio y deja las tomas), `ui.mjs` (interacciones de pantalla con Playwright), `datos.mjs` (constantes y constructores ficticios compartidos), `sim.mjs` (simulador que ejecuta las mismas acciones del prototipo y mide qué variaciones muestra cada caso; el núcleo lo usa también para completar formularios), `s1.mjs … s6.mjs` (los guiones), `build.mjs` (pliega las historias y escribe `beats.json`), `capturar.mjs` (capturas) |
| `miro/plan.py`, `miro/plan.json` | Diseño de los seis frames para Miro |

## Para repetirlo

Los guiones importan el prototipo desde `/home/user/salvia-mockups` y `capturar.mjs` espera una copia compilada servida con
un servidor estático (con respaldo a `index.html`) en el puerto 4180; esas rutas son las de la sesión donde se hicieron y
hay que ajustarlas en otro equipo. El build exacto que se usó para las capturas no se guardó: basta compilar el
prototipo (`npm run build`) y servirlo.

```bash
cd prototipo/historias/guiones
node build.mjs s1 s2 s3 s4 s5 s6        # pliega las historias con el reductor real → beats.json
node capturar.mjs s1 s2 s3 s4 s5 s6     # capturas en shots/Sn/NN.png  (FILTRO=3,5 repite solo esas tomas)
```
