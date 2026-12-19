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
| Descargas — Mis descargas (vista preliminar) | `/descargas/mis-descargas` | `descargas/MisDescargas.jsx` |
| Descargas — Seguimiento de una descarga (pendiente de mockup) | `/descargas/:trabajoId` | `descargas/DescargaProgreso.jsx` |

Flujo de «Nueva descarga»: **elegir descargable → aplicar filtros → pop-up de confirmación → URL propia de la descarga**. Un usuario puede tener hasta **3 descargas en progreso** (en cola o en ejecución) a la vez.

- Los 11 descargables y sus 69 filtros (12 obligatorios y 57 recomendados) salen de la especificación de descargas y viven en `src/data/descargasData.js` (archivo generado, sin datos personales). Las cifras son de la medición del 16-dic-2026 y los «registros esperados» son una estimación de demostración.
- Las descargas simuladas se guardan en `localStorage` (`salvia-descargas-mockup-v1`). El panel **Opciones de demostración** permite fijar cuántas hay en progreso (0 a 3), activar el **modo revisión** (muestra ID, regla y columna de cada filtro) y reiniciar los datos.
- «Hoy» está fijado en 18/12/2026 (independiente del reloj del navegador) para que las cifras y los rangos de fechas sean reproducibles.
- Pruebas: `playwright/descargas-filtros.spec.js` (cada filtro con todas sus opciones, en los 11 descargables) y `playwright/descargas-flujo.spec.js` (pop-up, redirección, límite de 3, «Mis descargas» y acceso por rol). Se ejecutan con `npm run test:e2e`.

---

## Pantallas modificadas

| Pantalla | Cambio |
|----------|--------|
| `DetalleCaso.jsx` | Se agregó la tab **Tareas** con tareas de Medidas (justificar rechazo, aprobar) y Psicosocial (justificar rechazo) |
| `TabDerivaciones.jsx` | Se agregó el botón **Extender** en medidas activas desde la tab Derivaciones |
