# Salvia — Módulo de Barreras

## Descripción general

Una barrera es un obstáculo institucional que se presenta cuando una víctima busca ayuda o trata de ejercer sus derechos ante una entidad (hospital, juzgado, comisaría, etc.). Las barreras son identificadas por el agente de seguimiento durante las llamadas periódicas a la víctima, y gestionadas a través de un flujo de escalación con múltiples roles.

---

## Flujo de vida de una barrera

### Estados posibles

| Estado | Descripción |
|---|---|
| Identificada | Registrada en el seguimiento, sin gestión aún |
| En gestión | Tiene al menos una acción activa |
| Resuelta | La barrera fue superada |
| Cerrada por agotamiento | Se agotaron todas las acciones sin resolverla |

### Niveles de escalación

```
Barrera identificada durante seguimiento
    │
    └── Nivel 1 — Articulación directa (opciones excluyentes)
            ├── Guiar a la víctima para que gestione la barrera
            ├── Llamada a entidad que presentó la barrera
            └── Oficio a entidad que presentó la barrera
                    │
                    ▼ (si no se resuelve)
            Alerta por Barrera
                    │
                    └── Nivel 2 (pueden usarse simultáneamente)
                            ├── Activar Enlace Territorial
                            └── Oficio a Mecanismo Articulador
                                    │
                                    ▼ (si no se resuelve)
                            Cerrada por agotamiento
```

> En cada llamada de seguimiento se pregunta a la víctima por la evolución de cada barrera activa previamente identificada.

---

## Flujo del Oficio

Cuando la gestión de una barrera requiere un documento formal, se inicia el proceso de oficio. Este proceso involucra tres roles y pasa por los siguientes estados:

```
Por proyectar
    │ Agente de seguimiento redacta el oficio en el Koffan
    ▼
Para revisar
    │ Agente de notificaciones revisa el oficio
    ▼
En aprobación jurídica
    │ Abogado del área jurídica aprueba el oficio
    ▼
Para radicar
    │ Agente de notificaciones radica el oficio
    ▼
Radicado
    │ Agente de notificaciones monitorea respuesta por correo
    ▼
Respondido

── Flujos de corrección ──────────────────────────────────
Para corregir (Notificaciones)
    │ El abogado devuelve el oficio al agente de notificaciones
    │ con observaciones
    ▼
En aprobación jurídica  (vuelve a revisión jurídica)

En corrección (proyección)
    │ El agente de notificaciones devuelve el oficio
    │ al agente de seguimiento con observaciones
    ▼
Para revisar  (vuelve al flujo normal)
```

### Estados del oficio por rol

| Rol | Estados que gestiona |
|---|---|
| Agente de seguimiento | Por proyectar, En corrección (proyección) |
| Agente de notificaciones | Para revisar, Para corregir (Notificaciones), Para radicar, Radicado |
| Abogado | En aprobación jurídica |

---

## Pantallas del módulo de barreras

### 1. Tab Barreras — Detalle del Caso

Pestaña dentro de **Detalle del Caso** que muestra todas las barreras identificadas en el caso.

**Contadores superiores:** Articulando / Activo / Resuelto

**Cada ítem de barrera muestra:**
- Chip de **sector** (Salud / Justicia / Protección) con color
- Nombre de la **entidad** que presentó la barrera
- **Badge rojo "Alerta"** si la barrera tiene alerta activa
- **Descripción** de la barrera
- Fecha de identificación
- Estado actual (badge)
- Botón **"Ver detalle →"** → navega a Detalle Barrera

**Lista de tareas** por barrera (en sección expandida):
- Tipo de tarea: Llamada / Oficio a entidad / Oficio a mecanismo articulador
- Estado: Pendiente / En proceso / Completada
- Descripción y agente asignado
- Botón **"Articular"** → abre `ModalArticularTarea`

---

### 2. Formulario de Seguimiento — Sección de Barreras

El formulario tiene dos secciones relacionadas con barreras:

#### Sección 4 — Seguimiento a Barreras Activas

Permite registrar la evolución de barreras identificadas en seguimientos anteriores. Es un **repeater** donde cada ítem contiene:

| Campo | Tipo | Descripción |
|---|---|---|
| Novedades de la barrera | Texto libre | Qué reporta la víctima sobre la evolución |
| ¿Se genera Alerta por Barrera? | Boolean | Sí / No |
| Gestión que se hace a la barrera | Single select | Guiar víctima / Llamada / Oficio |
| Acciones adicionales por alerta | Multiple select | Enlace Territorial / Oficio a Mecanismo Articulador *(solo si hay alerta)* |
| ¿Se cierra la barrera? | Boolean | Sí / No |

#### Sección 5 — Identificación de Barreras

Permite registrar nuevas barreras identificadas durante el seguimiento. Es un **repeater** donde cada ítem contiene:

| Campo | Tipo | Descripción |
|---|---|---|
| Sector de la barrera | Dropdown | Salud / Justicia / Protección |
| Entidad que presentó la barrera | Dropdown dinámico | Opciones según sector seleccionado |
| Barreras identificadas en este sector | Multiple select dinámico | Opciones según sector seleccionado |
| Gestión que se hace a la barrera | Single select | Guiar víctima / Llamada / Oficio |

---

### 3. Notificaciones Salvia

**Ruta:** ítem "🔔 Notificaciones Salvia" en el sidebar

Pantalla central de gestión de oficios. Visible para los tres roles (Agente seguimiento, Agente notificaciones, Abogado). Cada rol ve únicamente los oficios en los estados que le corresponden gestionar.

#### Filtros rápidos
- **Todos mis oficios** — muestra todos los oficios del usuario
- **Oficios por gestionar** — muestra solo los oficios que requieren acción según el rol (con contador)

#### Filtros específicos
| Filtro | Tipo |
|---|---|
| Estado del oficio | Dropdown |
| Número de identidad | Texto |
| Entidad | Texto |
| Número radicado | Texto |

#### Tabla de oficios

Cada fila contiene tres bloques:

| Columna | Contenido |
|---|---|
| Caso | Nombre, ID, N° identidad, nivel de riesgo, botón "Ver caso →" |
| Barrera | Sector (chip), entidad, descripción, botón "Ver barrera →" |
| Información del oficio | Estado (badge), botón "Gestionar" *(si le corresponde al rol)*, asunto, N° radicado, fecha, prioridad, correo entidad |

#### Selector de rol (prototipo)
Desplegable en la esquina superior derecha para simular el cambio entre roles y ver qué botones "Gestionar" aparecen.

---

### 4. Mis Barreras

**Ruta:** ítem "🚧 Mis Barreras" en el sidebar

Pantalla exclusiva del **Enlace Territorial**. Muestra las barreras asignadas para gestión en territorio.

#### Pestañas
- **Por Articular** — barreras que aún no han sido gestionadas (con contador)
- **Articuladas** — barreras con gestión registrada (con contador)

#### Filtros
| Filtro | Tipo |
|---|---|
| Número de identidad | Texto |
| Entidad | Texto |

#### Tabla de barreras

| Columna | Contenido |
|---|---|
| Caso | Nombre, ID, N° identidad, nivel de riesgo, botón "Ver caso →" |
| Barrera | Sector (chip), entidad, descripción, botón "Ver barrera →" |
| Acción *(Por Articular)* | Botón "Gestionar" → abre `ModalGestionarBarrera` |
| Gestión realizada *(Articuladas)* | Texto de la gestión registrada |

Al guardar la gestión, la barrera pasa automáticamente de "Por Articular" a "Articuladas".

---

### 5. Detalle Barrera

Vista completa de una barrera individual. Accedida desde:
- Botón "Ver detalle →" en la pestaña Barreras del Detalle del Caso
- Botón "Ver barrera →" en la tabla de Mis Barreras

#### Card superior
Muestra los datos del caso asociado: nombre, nivel de riesgo, edad, municipio y departamento.

#### Pestaña 1 — Información General

- **Datos de la barrera**: sector (chip), entidad, descripción, estado (badge), badge de alerta (si aplica), fecha de identificación
- **Tareas pendientes**: lista de tareas no completadas con ícono por tipo, estado, descripción y agente asignado
- **Tareas completadas**: lista de tareas finalizadas

Íconos por tipo de tarea: 📞 Llamada · 📄 Oficio a entidad · 📋 Oficio a mecanismo articulador

#### Pestaña 2 — Timeline

Línea de tiempo cronológica de todos los eventos de la barrera. Tipos de eventos soportados:

| Tipo | Color | Ícono |
|---|---|---|
| Barrera identificada | Naranja | ⚠️ |
| Llamada a entidad | Azul | 📞 |
| Alerta generada | Rojo | 🚨 |
| Oficio proyectado | Violeta | 📄 |
| Oficio en revisión | Amarillo | 🔍 |
| Oficio aprobado | Verde | ✅ |
| Oficio radicado | Teal | 📬 |
| Oficio a mecanismo articulador | Morado | 📋 |
| Enlace territorial activado | Cyan | 🗺️ |
| Barrera resuelta | Verde oscuro | ✓ |
| Barrera cerrada | Gris | 🔒 |

---

## Modales del módulo de barreras

### ModalArticularTarea

Abre desde el botón "Articular" de cada tarea en la pestaña Barreras del Detalle del Caso. Adapta su contenido según el tipo de tarea:

| Tipo | Campos |
|---|---|
| Llamada | Descripción de lo que pasó en la llamada |
| Oficio a entidad | Aviso informativo + ruta al oficio en el Koffan |
| Oficio a mecanismo articulador | Aviso + nivel (Municipal/Departamental/Nacional) + entidad + ruta al Koffan |

### ModalGestionarOficio

Abre desde el botón "Gestionar" en la pantalla Notificaciones Salvia. Adapta su contenido según el estado del oficio:

| Estado | Campos | Botón acción |
|---|---|---|
| Por proyectar | Nivel + entidad + ruta Koffan | Registrar |
| En corrección (proyección) | Aviso + ruta Koffan | Marcar oficio como corregido |
| Para revisar | Aviso + ruta Koffan | Marcar oficio como revisado |
| En aprobación jurídica | Aviso + asunto + ruta Koffan | Marcar oficio como aprobado |
| Para corregir (Notificaciones) | Aviso + ruta Koffan | Marcar oficio como corregido |
| Para radicar | Asunto + correo entidad + N° radicado + ruta Koffan | Marcar oficio como radicado |
| Radicado | Fecha respuesta + correo remitente + asunto respuesta + revisada por | Registrar respuesta |

### ModalGestionarBarrera

Abre desde el botón "Gestionar" en la pantalla Mis Barreras.

| Campo | Descripción |
|---|---|
| Gestión realizada | Texto libre — describe las acciones realizadas en territorio |

Al guardar, la barrera pasa a estado "Articulada".

---

## Notificaciones en Detalle del Caso

Aparecen entre el card del caso y las pestañas. Son **dismissibles** (botón ✕).

| Notificación | Color | Condición |
|---|---|---|
| "Tienes un seguimiento de este caso asignado hoy" | Violeta | Hay un seguimiento sin ejecutar con fecha = hoy |
| "Debes gestionar una barrera de este caso (Llamada / Oficio)" | Naranja | Hay barreras activas con tareas no completadas |

---

## Estructura de archivos — Módulo de Barreras

```
src/
├── components/
│   ├── DetalleCaso.jsx                  # Modificado: notificaciones + onVerDetalleBarrera
│   ├── DetalleBarrera.jsx               # NUEVO: vista detalle de una barrera
│   ├── MisBarreras.jsx                  # NUEVO: pantalla enlace territorial
│   ├── NotificacionesSalvia.jsx         # NUEVO: pantalla gestión de oficios
│   ├── ModalArticularTarea.jsx          # NUEVO: modal articular tarea de barrera
│   ├── ModalGestionarOficio.jsx         # NUEVO: modal gestionar oficio (todos los estados)
│   ├── ModalGestionarBarrera.jsx        # NUEVO: modal gestión enlace territorial
│   ├── barrera/
│   │   ├── TabInfoBarrera.jsx           # NUEVO: tab info general + tareas
│   │   └── TabTimelineBarrera.jsx       # NUEVO: tab timeline de la barrera
│   ├── detalle/
│   │   └── TabBarreras.jsx              # Modificado: sector, alerta, tareas, Ver detalle
│   └── form/
│       └── FieldRenderer.jsx            # Modificado: dropdown soporta opcionesDinamicas
└── data/
    ├── formSeguimientoSchema.js         # Modificado: secciones 4 y 5 de barreras
    ├── detalleCaso.js                   # Modificado: barreras con sector, alerta, tareas
    ├── oficiosData.js                   # NUEVO: mock de oficios + estados + roles
    ├── misBarrerasData.js               # NUEVO: mock de barreras del enlace territorial
    └── detalleBarreraData.js            # NUEVO: mock de detalle por barrera (tareas + timeline)
```
