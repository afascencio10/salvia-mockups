---
name: medidas-emergencia-module
description: Estructura completa del módulo Medidas de Emergencia de Salvia — roles, pantallas, flujos y acciones
metadata:
  type: project
---

# Módulo Medidas de Emergencia — Salvia

## Roles
- **Agente de Seguimiento** — crea la remisión desde el form de seguimiento
- **Agente de Medidas** — gestiona las medidas asignadas
- **Enlace Territorial** — gestiona medidas en campo/territorio
- **Supervisor Medidas** — aprueba medidas, reasigna agentes, envía a Cruz Roja
- **Operador Cruz Roja** — ve medidas aprobadas, las marca como otorgadas

## Estados de una remisión de Medidas
Pendiente asignación → Asignada → Por Aprobar → Aprobada → Otorgada | Rechazada

## Tipos de medidas de emergencia
Alojamiento temporal, Transporte de emergencia, Kit de alimentación, Kit de vestuario, Atención en salud, Medida de protección urgente

## Pantallas a construir
1. `RemisionesMedidas.jsx` — supervisor + Cruz Roja (lista de todas las remisiones)
2. `MisRemisionesMedidas.jsx` — Agente de Medidas (sus remisiones asignadas)
3. `MedidasEmergenciaEnlace.jsx` — Enlace Territorial (casos que requieren gestión en territorio)
4. `DetalleMedidaEmergencia.jsx` — detalle con 3 tabs: Info Medida, Tareas, Timeline
5. Modificar `DetalleCaso.jsx` Tareas tab — agregar tareas de medidas para Agente Seguimiento y Supervisor

## Acciones por rol (cada una es CaseTask)
- **Agente de Medidas**: Contactar víctima por Medidas
- **Enlace Territorial**: Gestionar medida en territorio
- **Supervisor Medidas**: Reasignar remisión a agente, Aprobar medidas (envía correo Cruz Roja), Revisar remisión rechazada
- **Agente Seguimiento** (en Tareas del Caso): Justificar remisión rechazada O descartarla definitivamente; Pedir extensión si está aprobada
- **Operador Cruz Roja**: Marcar medidas como otorgadas + comentarios

## Archivos de datos
- `src/data/remisionesMedidasData.js` — mock remisiones, AGENTES_MEDIDAS, ESTADOS_MEDIDA
- `src/data/detalleMedidaData.js` — detalle por remision (tareas, timeline)

## Tabs de DetalleMedidaEmergencia
- Info Medida: medidas solicitadas, motivo urgencia, caso, estado, asignación
- Tareas: ciclo de gestión (contactar víctima, gestionar territorio, aprobar, otorgar)
- Timeline: eventos cronológicos

## Patrones de código establecidos
- Mismo patrón visual que DetalleCaso / DetalleRemisionPsicosocial
- Tabs con border-b-2 violet, card blanca
- Selector de rol (prototipo) en el header
- Tareas fijas en TabTareas con modal popup por rol
- Datos mock en archivos .js separados, keyed por id

**Why:** Construir el módulo completo de Medidas de Emergencia para el prototipo Salvia
**How to apply:** Seguir exactamente los patrones establecidos. Cada acción = tarea con botón → modal.
