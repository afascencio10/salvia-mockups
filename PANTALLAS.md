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

## Pantallas modificadas

| Pantalla | Cambio |
|----------|--------|
| `DetalleCaso.jsx` | Se agregó la tab **Tareas** con tareas de Medidas (justificar rechazo, aprobar) y Psicosocial (justificar rechazo) |
| `TabDerivaciones.jsx` | Se agregó el botón **Extender** en medidas activas desde la tab Derivaciones |
