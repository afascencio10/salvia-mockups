# Salvia — Resumen del Prototipo

## Descripción general

Salvia es un prototipo de aplicación web para el seguimiento de mujeres en riesgo de femicidio. Permite a agentes registrar y gestionar seguimientos de casos, identificar barreras institucionales, coordinar derivaciones y documentar el estado de riesgo de cada caso a lo largo del tiempo.

## Stack tecnológico

| Elemento | Tecnología |
|---|---|
| Framework | React 19 + Vite 5 |
| Estilos | Tailwind CSS v3 |
| Navegación | State-based (sin React Router) |
| Datos | Archivos `.js` estáticos (mock data) |
| Despliegue | Local (dev server en puerto 5173) |

---

## Pantallas

### 1. Casos Reportados (`casos`)

Lista principal de casos activos en el sistema.

- **Tabla de casos** con columnas: nombre, nivel de riesgo, estado, agente asignado, último seguimiento, próximo seguimiento, acciones.
- **Contadores superiores**: total de casos, nivel crítico, nivel alto, casos activos.
- **Filtros rápidos**: Todos / Crítico / Alto / Medio / Bajo (por nivel de riesgo).
- **Badges de riesgo** con codificación de color: Crítico (rojo), Alto (naranja), Medio (amarillo), Bajo (verde).
- Al hacer clic en una fila → navega a **Detalle de Caso**.

---

### 2. Detalle de Caso

Vista completa de un caso individual. Accedida desde la tabla de casos.

Organizada en **5 pestañas**:

#### 2.1 Información General
Datos de identificación de la mujer: nombre, RUT, fecha de nacimiento, teléfono, dirección, composición familiar, nivel de riesgo actual.

#### 2.2 Seguimientos
Historial de seguimientos del caso en formato de tabla. Permite iniciar un nuevo seguimiento mediante modal. Al hacer clic en un seguimiento → navega a **Detalle de Seguimiento**.

#### 2.3 Derivaciones
Registro de derivaciones a equipos externos (salud, justicia, protección). Muestra estado de cada derivación.

#### 2.4 Barreras
Barreras institucionales identificadas durante los seguimientos, agrupadas por sector (Salud, Justicia, Protección). Permite articular una barrera mediante modal.

#### 2.5 Timeline
Línea de tiempo cronológica de todos los eventos relevantes del caso.

---

### 3. Detalle de Seguimiento

Vista de un seguimiento específico. Accedida desde la pestaña Seguimientos del caso.

Organizada en **2 pestañas**:

#### 3.1 Resumen
Lectura estructurada de las respuestas del formulario de seguimiento, organizada por secciones:
- **Inicio del seguimiento**: equipo, profesional, efectividad de llamada, número de seguimiento.
- **Valoración del riesgo**: respondiente, nuevos hechos de violencia.
- **Seguimiento del caso**: información psicosocial, gestión realizada, variación de riesgo.
- **Derivaciones**: equipos derivados, medidas de emergencia solicitadas.
- **Barreras**: listado de barreras por sector con codificación de color.
- **Empalme**: si hubo empalme, a qué equipo y profesional, con fecha/hora de la acción.

#### 3.2 Formulario de Seguimiento
Formulario editable navegable por secciones (stepper lateral). Permite registrar o editar todas las respuestas del seguimiento. Ver sección **Form Engine** más abajo.

---

### 4. Seguimientos Área (`seguimientos-area`)

Vista de supervisión para coordinadores. Muestra los seguimientos de todos los agentes del área.

- **Tabla de seguimientos** con columnas: caso, agente, fecha, hora, estado, tipo.
- **Filtros rápidos**: Hoy / Esta semana / Este mes / Por fecha.
- **Filtro "Por fecha"**: activa un date picker y muestra chips horizontales con la carga de seguimientos por agente ese día, con codificación de color según volumen (verde / naranja / rojo). Permite hacer clic en un chip para filtrar la tabla por agente, facilitando el equilibrio de cargas.
- **Modal de reasignación**: permite reasignar un seguimiento a otro agente.

---

### 5. Mis Seguimientos (`mis-seguimientos`)

Vista personal del agente. Muestra únicamente sus seguimientos asignados.

- Tabla con los seguimientos propios filtrados.
- Acceso rápido al formulario de cada seguimiento.

---

## Form Engine

El formulario de seguimiento está definido en `src/data/formSeguimientoSchema.js` y renderizado por `FieldRenderer.jsx` y `RepeaterField.jsx`.

### Secciones del formulario

| # | Sección | Descripción |
|---|---|---|
| 1 | Inicio de Seguimiento | Datos básicos del registro: nivel de riesgo, equipo, profesional, efectividad, número de seguimiento |
| 2 | Valoración del Riesgo | Respondiente del seguimiento, nuevos hechos de violencia |
| 3 | Seguimiento de Caso | Info psicosocial, gestión realizada, variación de riesgo, derivaciones |
| 4 | Identificación de Barreras | Repeater de barreras por sector (Salud / Justicia / Protección) con opciones dinámicas |
| 5 | Empalme de Seguimiento | Registro de empalme, equipo receptor, profesional, fecha/hora |

### Tipos de campos soportados

| Tipo | Descripción |
|---|---|
| `single` | Selección única (radio buttons) |
| `multiple` | Selección múltiple (checkboxes) |
| `boolean` | Sí / No |
| `dropdown` | Lista desplegable |
| `text` | Texto libre |
| `date` | Selector de fecha (sin hora) — `YYYY-MM-DD` |
| `datetime` | Selector de fecha y hora — `YYYY-MM-DDTHH:mm` |
| `repeater` | Grupo repetible de preguntas (ej. múltiples barreras) |

### Capacidades del form engine

- **Visibilidad condicional**: un campo puede mostrarse u ocultarse según la respuesta de otro campo. Soporta operadores `equals` e `includes` (para campos `multiple`).
- **Opciones dinámicas** (`opcionesDinamicas`): el listado de opciones de un campo se determina en tiempo de render según la respuesta de otro campo (ej. barreras según sector seleccionado).
- **Repeaters**: grupos de preguntas que el usuario puede agregar/eliminar múltiples veces. Las preguntas dentro de un repeater pueden tener sus propias condiciones de visibilidad.

---

## Modales

| Modal | Propósito |
|---|---|
| `ModalNuevoSeguimiento` | Crear un nuevo seguimiento para un caso |
| `ModalReasignarSeguimiento` | Reasignar un seguimiento a otro agente |
| `ModalArticularBarrera` | Articular una barrera identificada con un equipo externo |

---

## Estructura de archivos

```
src/
├── App.jsx                          # Navegación principal (state-based)
├── components/
│   ├── BadgeEstado.jsx              # Badge de estado de seguimiento
│   ├── BadgeRiesgo.jsx              # Badge de nivel de riesgo con color
│   ├── DetalleCaso.jsx              # Vista detalle de caso (tabs)
│   ├── DetalleSeguimiento.jsx       # Vista detalle de seguimiento (tabs)
│   ├── FormSeguimiento.jsx          # Wrapper del formulario con stepper
│   ├── MisSeguimientos.jsx          # Pantalla mis seguimientos
│   ├── ModalArticularBarrera.jsx    # Modal articular barrera
│   ├── ModalNuevoSeguimiento.jsx    # Modal nuevo seguimiento
│   ├── ModalReasignarSeguimiento.jsx# Modal reasignar seguimiento
│   ├── SeguimientosArea.jsx         # Pantalla seguimientos área
│   ├── TablaCasos.jsx               # Tabla principal de casos
│   ├── detalle/
│   │   ├── TabBarreras.jsx          # Tab barreras del caso
│   │   ├── TabDerivaciones.jsx      # Tab derivaciones del caso
│   │   ├── TabInfoGeneral.jsx       # Tab info general del caso
│   │   ├── TabSeguimientos.jsx      # Tab historial seguimientos
│   │   └── TabTimeline.jsx          # Tab timeline del caso
│   ├── form/
│   │   ├── FieldRenderer.jsx        # Renderiza cualquier tipo de campo
│   │   └── RepeaterField.jsx        # Renderiza grupos repetibles
│   └── seguimiento/
│       ├── TabFormularioSeguimiento.jsx  # Tab formulario editable
│       └── TabResumenSeguimiento.jsx     # Tab resumen de respuestas
└── data/
    ├── casos.js                     # Mock: lista de casos
    ├── detalleCaso.js               # Mock: detalle de un caso
    ├── formSeguimientoSchema.js     # Definición del formulario (secciones + campos)
    ├── misSeguimientosData.js       # Mock: seguimientos del agente
    └── seguimientosAreaData.js      # Mock: seguimientos del área
```
