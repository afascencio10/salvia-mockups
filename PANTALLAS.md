# Pantallas del prototipo Salvia

## Psicosocial

| Pantalla | Ruta | Archivo |
|----------|------|---------|
| Remisiones Psicosocial (Supervisor) | `/remisiones-psicosocial` | `RemisionesPsicosocial.jsx` |
| Mis Remisiones Psicosocial (Psicóloga) | `/mis-remisiones-psicosocial` | `MisRemisionesPsicosocial.jsx` |
| Detalle Remisión Psicosocial | `/remisiones-psicosocial/:remisionId` | `DetalleRemisionPsicosocial.jsx` |
| Calendario Psicosocial | `/calendario-psicosocial` | `CalendarioPsicosocial.jsx` |

El Detalle tiene 4 tabs: **Info Remisión · Tareas · Sesiones · Timeline**

---

## Medidas de Emergencia

| Pantalla | Ruta | Archivo |
|----------|------|---------|
| Remisiones Medidas (Supervisor + Cruz Roja) | `/remisiones-medidas` | `RemisionesMedidas.jsx` |
| Mis Remisiones Medidas (Agente Medidas) | `/mis-remisiones-medidas` | `MisRemisionesMedidas.jsx` |
| Gestión Territorial (Enlace Territorial) | `/medidas-enlace-territorial` | `MedidasEmergenciaEnlace.jsx` |
| Detalle Medida de Emergencia | `/medidas-emergencia/:medidaId` | `DetalleMedidaEmergencia.jsx` |

El Detalle tiene 3 tabs: **Info Medida · Tareas · Timeline**

---

## Descargas

| Pantalla | Ruta | Archivo |
|----------|------|---------|
| Descargas — Nueva descarga (Supervisor + Administrador) | `/descargas` | `descargas/Descargas.jsx` (dentro de `DescargasLayout.jsx`) |
| Descargas — Mis descargas (arranca con un historial de ejemplo) | `/descargas/mis-descargas` | `descargas/MisDescargas.jsx` |
| Descargas — Seguimiento de una descarga (con polling) | `/descargas/:trabajoId` | `descargas/DescargaProgreso.jsx` (+ `PasosDescarga.jsx`, `PanelDemoSeguimiento.jsx`) |

Flujo de «Nueva descarga»: **elegir descargable → aplicar filtros → pop-up de confirmación → URL propia de la descarga**. Un usuario puede tener hasta **3 descargas en progreso** (en cola o en ejecución) a la vez.

- Los 11 descargables y sus 69 filtros (12 obligatorios y 57 recomendados) salen de la especificación de descargas y viven en `src/data/descargasData.js` (archivo generado, sin datos personales). Las cifras son de la medición del 16-dic-2026 y los «registros esperados» son una estimación de demostración.
- Las descargas simuladas se guardan en `localStorage` (`salvia-descargas-mockup-v2`). La primera vez que se abre el mockup, «Mis descargas» arranca con un **historial de ejemplo** (`src/data/descargasHistorialDemo.js`). El panel **Opciones de demostración** permite fijar cuántas hay en progreso (0 a 3), activar el **modo revisión** (muestra ID, regla y columna de cada filtro), **restaurar el historial de ejemplo** o **vaciar «Mis descargas»**.
- «Hoy» está fijado en 18/12/2026 (independiente del reloj del navegador) para que las cifras y los rangos de fechas sean reproducibles.
- Pruebas: `playwright/descargas-filtros.spec.js` (cada filtro con todas sus opciones, en los 11 descargables), `playwright/descargas-flujo.spec.js` (pop-up, redirección, límite de 3, «Mis descargas» y acceso por rol), `playwright/descargas-seguimiento.spec.js` (página de una descarga: polling, estados y casos especiales) y `playwright/descargas-historial.spec.js` (historial de ejemplo, «Descargar» y que no exista «Ejecutar de nuevo»). Se ejecutan con `npm run test:e2e`.

### Seguimiento de una descarga (`/descargas/:trabajoId`)

La página **no lee los trabajos directamente**: los consulta con **polling** a una API simulada (`descargasApi.js`, con 350 ms de latencia), igual que lo haría contra `GET /api/v1/descargas/:id`. Cubre tres casos y dos estados más:

| Caso | Qué se ve | Polling |
|------|-----------|---------|
| **No existe** (o es de otra persona) | «No encontramos esta descarga», con salidas a «Nueva descarga» y «Mis descargas». Misma respuesta (404) en ambos casos. | Una sola consulta; se detiene. |
| **En progreso** (en cola / en ejecución) | Encabezado y estado, barra de avance (indeterminada en cola; % y «N de M registros (estimado)» en ejecución), pasos *Solicitada → En cola → Generando archivo → Lista* y el aviso **«Te avisaremos por correo cuando el archivo esté completo»** con el correo al que llegará la notificación (`lopez@salvia.gov`, el usuario simulado del menú lateral). | Cada 3 s, sin encimar consultas. |
| **Terminada · lista** | «Tu archivo está listo», nombre, registros y tamaño, vigencia de 5 días, «Descargar archivo» (simulado) y el mensaje **«Te enviamos el aviso … a lopez@salvia.gov el DD/MM/AAAA a las HH:MM»**. | Se detiene. |
| Terminada · fallida | «No se pudo generar el archivo» (sin detalle técnico) y «Nueva descarga»: no se puede relanzar, se hace una solicitud nueva. | Se detiene. |
| Terminada · expirada | «El archivo ya no está disponible» y «Nueva descarga»: no se puede relanzar, se hace una solicitud nueva. | Se detiene. |

Reglas del polling (`sondeoDescarga.js`): una consulta a la vez; intervalo fijo de 3 s mientras está en cola o en ejecución; se detiene al terminar o ante un 404; con la pestaña en segundo plano no consulta y al volver consulta de inmediato; si falla la conexión conserva lo último que mostró, avisa («No pudimos actualizar el estado») y reintenta a los 3, 6, 12, 24 y 30 s (tope); «Actualizar ahora» / «Reintentar ahora» consultan al instante; al salir de la página se cancela la consulta en curso. No existe «Ejecutar de nuevo» (DEC-18): una descarga fallida o expirada no se relanza; la persona hace una solicitud nueva desde «Descargas», que cuenta para el límite de 3 como cualquier otra.

Para revisar el mockup: el panel **Demostración** (a la derecha de la página) muestra el registro de consultas con la última respuesta, cambia el estado de la descarga, simula una falla de conexión y abre una dirección inexistente. En **Opciones de demostración → Avance de las descargas nuevas**, «Automático» hace pasar la descarga sola de «En cola» a «Listo» (unos 20 s para 300 registros; hasta 50 s para las más grandes) y «Manual» la deja quieta hasta que se cambie su estado. Las pruebas usan el modo manual y el reloj detenido del navegador (`page.clock`).

- Capturas de revisión (1440×900): `docs/capturas/descargas/nueva-descarga/` y `docs/capturas/descargas/seguimiento/`.
- Supuestos del mockup que la especificación aún no define: el aviso por correo al terminar (la especificación no lo menciona), el intervalo de 3 s y los reintentos con espera creciente (DEF-28 solo dice «cada pocos segundos»).

### Mis descargas (`/descargas/mis-descargas`)

Lista de las solicitudes de la persona, la más reciente primero, con las columnas de la especificación: **Fecha de solicitud · Descargable · Filtros · Estado · Registros y tamaño · Disponible hasta · Acciones**.

- **Con datos desde el primer momento (solo para la demostración).** Si el navegador no tiene nada guardado, arranca con 8 solicitudes de ejemplo de días anteriores a «hoy» (18/12/2026): 5 listas (una de ellas vence el 19/12), 1 fallida y 2 expiradas; ninguna en progreso, así que el contador empieza en «0 de 3». Las descargas que se piden desde «Nueva descarga» se suman arriba. Con **Opciones de demostración → Datos de la demostración** se puede *vaciar* la lista (se respeta al recargar) o *restaurar* el historial de ejemplo (descarta lo pedido durante la prueba).
- **Acciones.** «Ver progreso» (todas las filas) y «Descargar» (solo las listas). «Descargar» está activo pero **simulado**: muestra un aviso con el archivo que el navegador guardaría («N filas · tamaño») y no genera ningún archivo. **No hay «Ejecutar de nuevo»**: en las fallidas y expiradas solo está «Ver progreso», y desde allí «Nueva descarga».
- Pendiente (la especificación pide «con paginación»): paginar la lista cuando haya muchas solicitudes; el mockup aún las muestra todas.

---

## Feminicidio (Familiares de víctimas de feminicidio)

| Pantalla | Ruta | Archivo |
|----------|------|---------|
| Reportar un posible caso (Agente Integral) | `/feminicidio/reportar` | `feminicidio/ReportarFeminicidio.jsx` |
| Reportes de feminicidio (bandeja: por registrar · registrados · descartados) | `/feminicidio/reportes` | `feminicidio/ReportesFeminicidio.jsx` |
| Apertura del caso (registro de datos mínimos; también corrige una apertura devuelta) | `/feminicidio/apertura/:reporteId` · `/feminicidio/apertura` · `/feminicidio/apertura/corregir/:casoId` | `feminicidio/AperturaCaso.jsx` |
| Casos de feminicidio (Supervisión: validar, devolver, asignar, reasignar, reabrir) | `/feminicidio/casos` | `feminicidio/CasosFeminicidio.jsx` (+ `ModalesSupervision.jsx`) |
| Mis casos de feminicidio (Agente de familiares) | `/feminicidio/mis-casos` | `feminicidio/MisCasosFeminicidio.jsx` |
| Detalle del caso con timeline | `/feminicidio/casos/:casoId` | `feminicidio/DetalleCasoFeminicidio.jsx` (+ `detalle/*`) |
| Formulario de seguimiento (repetitivo) | `/feminicidio/casos/:casoId/seguimiento` · `…/seguimiento/:segId` | `feminicidio/FormSeguimientoFeminicidio.jsx` |

El Detalle del caso tiene 5 tabs: **Resumen · Registro del caso (13 secciones, modo edición dentro de una llamada) · Contactos (las llamadas en cards, de la más antigua a la más reciente, y los contactos programados a futuro) · Tareas (las gestiones —barreras, medidas de emergencia y acción simbólica— en Pendientes y Completadas, más la validación de la supervisión y las asignaciones) · Timeline (todo lo que pasó con el caso, en cards sobre una línea vertical)**.

Flujo: **reporte → apertura (Agente Integral) → validación → asignación (Supervisión) → llamadas con la familia (registro del caso + seguimiento repetitivo, en paralelo desde la primera llamada)**. Solo hay **un** agente de familiares por caso.

- Todo el detalle (pantallas, roles, estados, reglas, deducciones y preguntas abiertas) está en [`PROTOTIPO_FEMINICIDIO.md`](PROTOTIPO_FEMINICIDIO.md).
- Los esquemas de los formularios (`registroSchema.js`, `seguimientoSchema.js`) se generaron de las hojas de preguntas y los datos de ejemplo (11 casos y 15 reportes, todos ficticios) viven en `src/data/feminicidio/`. El estado se guarda en `localStorage` (`salvia-feminicidio-mockup-v1`); la barra «Prototipo» de cada pantalla cambia de rol o persona y trae **Restaurar datos de ejemplo**.
- Pruebas: `playwright/feminicidio-flujo.spec.js` (recorrido completo y caminos alternos). Se ejecutan con `npm run test:e2e`.

---

## Pantallas modificadas

| Pantalla | Cambio |
|----------|--------|
| `DetalleCaso.jsx` | Se agregó la tab **Tareas** con tareas de Medidas (justificar rechazo, aprobar) y Psicosocial (justificar rechazo) |
| `TabDerivaciones.jsx` | Se agregó el botón **Extender** en medidas activas desde la tab Derivaciones |
| `App.jsx` | Módulo de feminicidio: `FeminicidioProvider` envuelve las rutas, 11 rutas `/feminicidio/…`, 3 roles nuevos en el filtro del menú lateral (Agente Integral, Agente de Familiares, Supervisión de Familiares) y 4 ítems de menú. El `Outlet` también comparte el filtro de rol (`rolFiltro`/`setRolFiltro`) para que la barra «Prototipo» lo mantenga sincronizado. No cambia ninguna pantalla anterior. |
