# Cambios al Prototipo — Módulo Psicosocial

**Fuente:** Reunión "Impromptu Google Meet — June 23" (40 min)  
**Participantes:** Felipe Ascencio, Psicosocial Salvia (Aleja), Apoyo Coordinación Psicosocial (Nata), Manuel Garcia  
**Última revisión de código:** 23 de junio de 2026

---

## Estado general

| Estado | Ítem |
|--------|------|
| ✅ Ya implementado | 8 cambios |
| ⚠️ Implementado parcialmente | 4 cambios |
| ❌ Pendiente | 7 cambios |

---

## ✅ Ya implementado — no tocar

### 1. Reasignación en duplas o profesional individual
`RemisionesPsicosocial.jsx` líneas 46–146 — `ModalReasignar`

El modal ya tiene el toggle "Asignar en dupla" (con `<div>` que simula un switch), y al activarlo cambia el `<select>` a lista de duplas. Al confirmar, asigna `psicologaAsignada` y `trabajadoraSocialAsignada` a partir de la dupla. También existe el filtro por dupla en el panel de filtros (línea 300–304, `<select value={filtroDupla}`).

---

### 2. Filtro por dupla en lista de remisiones
`RemisionesPsicosocial.jsx` líneas 171–174

La lógica en `remisionesFiltradas` (useMemo) ya filtra por `r.dupla?.id !== filtroDupla`. El `<select>` de duplas está en la grilla de filtros con opción "Sin dupla".

---

### 3. Validación hecha por la psicóloga asignada (no supervisor)
`TabTareas.jsx` línea 134

`TareaValidacion` ya recibe prop `esPsicologo`. El botón "Revisar" solo renderiza cuando `esPsicologo && estado === "Pendiente"`. La etiqueta bajo el título dice "Psicóloga asignada". El `ModalValidacion` tiene los dos botones "✓ Es válida" y "✕ No cumple criterios" con textarea de motivo si se elige devolver.

---

### 4. Administrar duplas — CRUD básico
`AdministrarDuplas.jsx` — completo

Funciona: `ModalDupla` para crear/editar (con validación de psicólogas disponibles, `psicologasDisponibles = PSICOLOGAS.filter(...)`), y `ModalConfirmarEliminar` para eliminar. La grilla de disponibilidad muestra quién está libre.

---

### 5. Supervisora puede agendar atención a psicóloga específica
`CalendarioPsicosocial.jsx` líneas 283–400 — `ModalNuevaAtencion`

El rol Supervisor tiene botón "+ Nueva atención" (línea 854). El modal selecciona psicóloga primero, luego autocomplete de paciente filtrado por esa psicóloga, fecha y hora. Al guardar, crea sesión con el `psicologaId` correcto.

---

### 6. Terminología "Contactos" (no "sesiones") en TabSesiones
`TabSesiones.jsx`

El componente ya usa "Contactos" en el encabezado (línea 457 `Contactos`), el botón dice "+ Registrar contacto" (línea 461), el modal se llama `ModalRegistrarContacto` y `ContactoCard`. Los tres tipos (solo contacto / agendé sesión / realicé sesión) ya existen en el modal con sus tres botones.

---

### 7. Consentimiento informado solo en primera atención
`formSesionPsicosocialSchema.js`

El sistema de schemas por tipo (`SCHEMAS_POR_TIPO`) ya separa correctamente:
- `"Primer contacto"` → `SCHEMA_PRIMER_CONTACTO` — sin sección de consentimiento
- `"Primera atención"` → `SCHEMA_PRIMERA_ATENCION` — tiene sección `consentimiento` (líneas 219–251)
- `"Seguimiento"` → `SCHEMA_SEGUIMIENTO` — sin sección de consentimiento
- `"Cierre"` → `SCHEMA_CIERRE` — sin sección de consentimiento

`FormSesionPsicosocial.jsx` línea 26 selecciona el schema según `sesion.tipo`.

---

### 8. Preguntas de seguridad en sesiones de seguimiento
`formSesionPsicosocialSchema.js` — `SCHEMA_SEGUIMIENTO` líneas 353–396

La sección `"llamada_seguridad"` ya incluye `lugar_seguro` (boolean, condicional a llamada efectiva) y `riesgo_inminente` (boolean, condicional a `lugar_seguro === false`) con campo de texto para acciones.

---

## ⚠️ Implementado parcialmente — requiere ajuste

### 9. Cards de estadísticas actualizables por filtro
`RemisionesPsicosocial.jsx` línea 191

**Problema:** `const stats = calcStats(remisiones)` usa la lista completa, no la filtrada. Al seleccionar una psicóloga o dupla en el filtro, los números de los cards NO cambian.

**Cambio:** Reemplazar en línea 191:
```js
// antes
const stats = calcStats(remisiones);

// después
const stats = calcStats(remisionesFiltradas);
```

Además, los labels actuales del array `STATS` (líneas 12–17) no coinciden con los estados acordados:

```js
// antes
{ label: "En proceso",   key: "en_proceso", ... }
{ label: "Cerradas",     key: "cerradas",   ... }

// después — actualizar labels y keys para coincidir con los estados nuevos
{ label: "Abiertos",               key: "abierto",    color: "text-blue-700",  bg: "bg-blue-50" },
{ label: "En gestión",             key: "en_gestion", color: "text-indigo-700",bg: "bg-indigo-50" },
{ label: "En devolución",          key: "devuelta",   color: "text-orange-700",bg: "bg-orange-50" },
{ label: "Conclusión del ciclo",   key: "conclusion", color: "text-green-700", bg: "bg-green-50" },
```

Y actualizar `calcStats()` para contar por los estados nuevos.

---

### 10. Bloqueo de agenda del supervisor
`CalendarioPsicosocial.jsx`

**Lo que existe:** El botón "👥 Reunión grupal" (línea 860) abre `ModalReunionGrupal` que permite seleccionar participantes y crear un evento tipo reunión. Esos eventos tienen `esReunion: true`.

**Problema 1:** Las reuniones solo son visibles para el supervisor en la vista del calendario (línea 700: `s.esReunion ? esSupervisor : s.psicologaId === psiId`). La psicóloga no ve el bloqueo en su propia agenda.

**Problema 2:** No existe una opción de "bloqueo" dedicado para una sola psicóloga (distinto de una reunión grupal).

**Cambios pendientes:**

a) **Agregar botón "🔒 Bloquear agenda"** en el bloque de acciones del supervisor (junto a "+ Nueva atención" y "👥 Reunión grupal", líneas 851–865).

b) **Crear `ModalBloqueoAgenda`** con estos campos:
```jsx
// Campos del modal
<select> // psicóloga afectada (solo una)
<input type="date"> // fecha
<input type="time"> // hora inicio
<input type="time"> // hora fin
<input placeholder="Motivo (ej: revisión de mockups, reunión coordinación...)">
```
Al guardar, crear evento con `esBloqueo: true, psicologaId: id_seleccionada`.

c) **Actualizar el filtro de visibilidad** (línea 700) para que los bloqueos también sean visibles a la psicóloga cuyo `psicologaId` coincide:
```js
// antes
s.esReunion ? esSupervisor : s.psicologaId === psiId

// después
s.esBloqueo ? s.psicologaId === psiId
: s.esReunion ? esSupervisor
: s.psicologaId === psiId
```

d) **Renderizar diferente en el calendario:** En `VistaMes` y `VistaSemana`, los bloqueos deben verse en gris rayado o con un ícono 🔒, diferenciándose de sesiones (violeta) y reuniones (índigo).

---

### 11. Restricción al eliminar dupla con casos activos
`AdministrarDuplas.jsx` línea 162–164 — `handleEliminar`

**Problema:** La función `handleEliminar` simplemente filtra la dupla sin verificar si tiene remisiones activas asignadas. El modal `ModalConfirmarEliminar` tampoco advierte esto.

**Cambio:** En el botón "Eliminar" de cada dupla (línea 313–317), deshabilitar o mostrar advertencia si la dupla tiene remisiones activas. Dado que `remisionesPsicosocialData.js` no tiene campo `duplaId` en todas las remisiones, se puede hacer con un mock visual:

```jsx
// En AdministrarDuplas.jsx, al mapear duplas:
const tieneRemisionesActivas = /* mock: true si d.id es "dupla-1" o "dupla-2" */ false;

<button
  onClick={() => tieneRemisionesActivas ? null : setDuplaAEliminar(d)}
  disabled={tieneRemisionesActivas}
  title={tieneRemisionesActivas ? "Esta dupla tiene casos activos asignados" : ""}
  className={`... ${tieneRemisionesActivas ? "opacity-40 cursor-not-allowed" : "hover:bg-red-50"}`}
>
  Eliminar
</button>
```

Y actualizar `ModalConfirmarEliminar` para mencionar que la acción solo es posible si no hay casos activos.

---

### 12. Terminología de estados de remisión
`remisionesPsicosocialData.js` + `RemisionesPsicosocial.jsx`

**Problema:** El estado `"En proceso"` agrupa dos estados distintos ("Abierto" y "En gestión"). La terminología "Cerrada" debe cambiarse.

**Cambio en `remisionesPsicosocialData.js`:**
```js
// antes
export const ESTADOS_REMISION = {
  "Pendiente asignación": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "En proceso":           "bg-blue-100 text-blue-700 border-blue-200",
  "Cerrada":              "bg-green-100 text-green-700 border-green-200",
  "Cerrada sin contacto": "bg-gray-100 text-gray-600 border-gray-200",
  "Descartada":           "bg-red-100 text-red-700 border-red-200",
};

// después
export const ESTADOS_REMISION = {
  "Pendiente asignación":              "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Abierto":                           "bg-blue-100 text-blue-700 border-blue-200",
  "En gestión":                        "bg-indigo-100 text-indigo-700 border-indigo-200",
  "En devolución":                     "bg-orange-100 text-orange-700 border-orange-200",
  "Conclusión del ciclo":              "bg-green-100 text-green-700 border-green-200",
  "Conclusión sin contacto (3×3)":    "bg-gray-100 text-gray-600 border-gray-200",
  "Descartada":                        "bg-red-100 text-red-700 border-red-200",
};
```

Actualizar los estados de los mocks en las 8 remisiones del array: cambiar `"En proceso"` por `"Abierto"` o `"En gestión"` según corresponda (las que tienen sesiones completadas > 0 = En gestión), y `"Cerrada"` por `"Conclusión del ciclo"`.

---

## ❌ Pendiente — no existe en el código

### 13. Criterios de remisión visibles en validación (read-only)
**Archivos:** `remisionesPsicosocialData.js`, `TabInfoRemision.jsx`, `TabTareas.jsx`

**Contexto:** Cuando el agente de seguimiento hace la remisión, marca criterios específicos (conducta suicida + subtipo, naturalización de VBG, ubicación territorial, etc.). La psicóloga necesita ver esos criterios antes y durante la validación.

**Paso 1 — Agregar campo `criterios` al data model** en `remisionesPsicosocialData.js`, por ejemplo en REM-001:
```js
criterios: [
  { tipo: "Conducta suicida", subtipo: "Ideación" },
  { tipo: "Ubicación territorial de riesgo" },
],
```

**Paso 2 — Mostrar en `TabInfoRemision.jsx`** dentro de la sección "Datos de la remisión" (después de la fila de "Motivo", aproximadamente línea 58), agregar un bloque de criterios:
```jsx
<div className="col-span-2">
  <p className="text-xs text-gray-400 mb-1">Criterios de remisión</p>
  <div className="flex flex-wrap gap-1.5">
    {remision.criterios?.map((c, i) => (
      <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
        {c.tipo}{c.subtipo ? ` — ${c.subtipo}` : ""}
      </span>
    ))}
  </div>
</div>
```

**Paso 3 — Mostrar en `ModalValidacion`** (`TabTareas.jsx`, línea 24–90) antes de los botones de decisión, agregar sección informativa con los criterios:
```jsx
{/* Dentro de ModalValidacion, antes del div de botones (línea 32) */}
<div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 mb-5">
  <p className="text-xs font-semibold text-gray-500 mb-2">Criterios reportados por el agente</p>
  <div className="flex flex-wrap gap-1.5">
    {criterios?.map((c, i) => (
      <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
        {c.tipo}{c.subtipo ? ` — ${c.subtipo}` : ""}
      </span>
    ))}
  </div>
</div>
```
Pasar `criterios={remision.criterios}` como prop al modal desde `TareaValidacion`.

---

### 14. Flujo post-devolución (vista del agente de seguimiento)
**Archivo:** `TabTareas.jsx`, posiblemente nuevo componente o modal

**Contexto:** Cuando la psicóloga marca "No cumple criterios" en el modal de validación, la remisión pasa a estado "En devolución". El agente de seguimiento que hizo la remisión debe poder verla y decidir qué hacer.

**Cambio:** Dentro de `TareaValidacion` (`TabTareas.jsx`), cuando `resultado.decision === "devuelta"` y el rol es diferente a psicóloga (supervisor o seguimiento), mostrar el motivo de devolución y dos acciones:

```jsx
{resultado?.decision === "devuelta" && !esPsicologo && (
  <div className="mt-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2.5">
    <p className="text-xs font-semibold text-orange-700 mb-1">Remisión devuelta</p>
    <p className="text-xs text-gray-600 mb-2">Motivo: {resultado.motivo}</p>
    <div className="flex gap-2">
      <button className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700">
        Justificar y reenviar
      </button>
      <button className="text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-medium">
        Descartar definitivamente
      </button>
    </div>
  </div>
)}
```

El modal de "Justificar y reenviar" debe pedir un texto de justificación antes de reenviar.

---

### 15. Preguntas de seguridad en SCHEMA_CIERRE
**Archivo:** `formSesionPsicosocialSchema.js` líneas 475–538

**Problema:** `SCHEMA_CIERRE` no tiene `lugar_seguro` ni `riesgo_inminente`. La psicóloga siempre debe preguntar esto, incluso en la sesión de cierre.

**Cambio:** En `SCHEMA_CIERRE`, modificar la sección `datos_cierre` (línea 477) para agregar los campos de seguridad condicionales a llamada efectiva, ANTES del `motivo_cierre`:

```js
// Agregar en SCHEMA_CIERRE, sección "datos_cierre", después del campo "llamada_efectiva":
{
  id: "lugar_seguro",
  tipo: "boolean",
  label: "¿Se encuentra en un lugar seguro?",
  requerido: true,
  condicional: { campo: "llamada_efectiva", valor: true },
},
{
  id: "riesgo_inminente",
  tipo: "boolean",
  label: "¿Se encuentra en riesgo inminente?",
  requerido: true,
  condicional: { campo: "lugar_seguro", valor: false },
},
{
  id: "acciones_riesgo_inminente",
  tipo: "text",
  label: "Describa las acciones realizadas ante la situación de riesgo inminente",
  multiline: true,
  requerido: true,
  condicional: { campo: "riesgo_inminente", valor: true },
},
```

---

### 16. Opción de cerrar desde sesión 3 en formulario de seguimiento
**Archivo:** `formSesionPsicosocialSchema.js`, `FormSesionPsicosocial.jsx`, `TabSesiones.jsx`

**Contexto:** A partir de la tercera sesión/atención, al final del formulario de seguimiento se debe preguntar si la psicóloga desea cerrar el caso. El "plan de orientación" siempre aparece. El cierre no es una sesión separada de tipo "Cierre", sino una pregunta al final del seguimiento normal.

**Paso 1 — En `SCHEMA_SEGUIMIENTO`** (`formSesionPsicosocialSchema.js`), agregar una sección al final:
```js
// Agregar como último elemento de SCHEMA_SEGUIMIENTO
{
  id: "cierre_opcional",
  titulo: "¿Deseas cerrar el caso?",
  campos: [
    {
      id: "cerrar_remision",
      tipo: "boolean",
      label: "¿Deseas concluir el ciclo de acompañamiento psicosocial con esta sesión?",
      requerido: false,
    },
    {
      id: "motivo_cierre",
      tipo: "single",
      label: "Motivo de conclusión",
      opciones: [
        "Cumplimiento de objetivos",
        "Cumplimiento esquema",
        "No consentimiento",
        "Imposibilidad del contacto (3×3)",
        "Desistimiento del proceso",
      ],
      requerido: true,
      condicional: { campo: "cerrar_remision", valor: true },
    },
  ],
},
```

**Paso 2 — En `FormSesionPsicosocial.jsx`** (línea 25), pasar el número de sesión como prop y condicionar la aparición de la sección de cierre:

```jsx
// Prop nueva: sesionNumero (número de la sesión actual, contando desde 1)
// En la línea 26, al construir las secciones:
const secciones = (() => {
  const base = (sesion?.tipo && SCHEMAS_POR_TIPO[sesion.tipo]) ?? SECCIONES_SESION;
  // Si es Seguimiento y es sesión 3 o más, incluir la sección de cierre opcional
  if (sesion?.tipo === "Seguimiento" && sesionNumero >= 3) return base; // ya tiene la sección
  if (sesion?.tipo === "Seguimiento") return base.filter(s => s.id !== "cierre_opcional");
  return base;
})();
```

**Paso 3 — En `TabSesiones.jsx`**, al llamar `onRegistrarSesion` (función que abre el form), pasar el número de sesión calculado como `proximaSesion - 1` (la que se está registrando) a `FormSesionPsicosocial`.

**Paso 4 — En la pantalla de confirmación de `FormSesionPsicosocial.jsx`** (línea 54–73), el mensaje de éxito ya maneja el caso de cierre con `valores.cerrar_remision === true`. Esto está OK.

---

### 17. Acceso al caso completo desde el detalle de la remisión
**Archivo:** `DetalleRemisionPsicosocial.jsx`, `TabInfoRemision.jsx`

**Contexto:** Antes de validar, la psicóloga quiere leer el caso completo (seguimientos, timeline, historia). Actualmente el "Ver caso →" solo existe en la tabla de `RemisionesPsicosocial.jsx` (línea 387–390), no dentro de la pantalla de detalle de la remisión.

**Cambio en `DetalleRemisionPsicosocial.jsx`:** En el breadcrumb o en el card de información del caso, agregar un botón o link que navegue a `/casos/${remision.caso.id}`:

```jsx
{/* En el card de encabezado de la remisión, junto al nombre del caso */}
<button
  onClick={() => navigate(`/casos/${remision.caso.id}`)}
  className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
>
  Ver expediente completo →
</button>
```

También agregar en `TabInfoRemision.jsx` dentro de "Datos de la remisión", como último elemento, un enlace al caso:
```jsx
<div className="col-span-2 pt-1">
  <button
    onClick={() => navigate(`/casos/${remision.caso.id}`)}
    className="text-xs text-violet-600 hover:text-violet-800 font-medium"
  >
    Ver expediente completo del caso →
  </button>
</div>
```

---

### 18. Transición de estado Abierto → En gestión al registrar primer contacto exitoso
**Archivo:** `TabSesiones.jsx`, `DetalleRemisionPsicosocial.jsx`

**Contexto:** Cuando se registra el primer contacto exitoso (resultado `contacto_simple` con voluntariedad, o `sesion_agendada` o `sesion_realizada`), el estado de la remisión debe cambiar automáticamente de "Abierto" a "En gestión".

**Cambio en `TabSesiones.jsx`** — en `handleGuardarContacto` (líneas 428–431):
```jsx
const handleGuardarContacto = (contacto) => {
  onNuevoContacto?.(contacto);
  // Si es el primer contacto no-intento, notificar cambio de estado
  const esExitoso = contacto.resultado !== "intento"; // contacto_simple, sesion_agendada, sesion_realizada
  if (esExitoso && contactos.length === 0) {
    onCambiarEstado?.("En gestión"); // prop nueva a pasar desde DetalleRemisionPsicosocial
  }
  setModalContacto(false);
};
```

En `DetalleRemisionPsicosocial.jsx`, capturar `onCambiarEstado` y actualizar el estado local de la remisión para que el badge de estado en el encabezado refleje el cambio.

---

### 19. Renombrar "sesión" residual en CalendarioPsicosocial y FormSesionPsicosocial
**Archivos:** `CalendarioPsicosocial.jsx`, `FormSesionPsicosocial.jsx`

Quedan textos con "sesión" que deberían decir "contacto" o "atención" según el contexto:

| Archivo | Línea aprox. | Texto actual | Texto propuesto |
|---------|-------------|--------------|-----------------|
| `CalendarioPsicosocial.jsx` | 87 | `"Programar sesión"` (título modal) | `"Registrar contacto"` |
| `CalendarioPsicosocial.jsx` | 484 | `"✏️ Registrar sesión"` (botón en ModalAccionSesion) | `"✏️ Registrar atención"` |
| `CalendarioPsicosocial.jsx` | 869 | `"+ Programar sesión"` (botón psicóloga) | `"+ Registrar contacto"` |
| `FormSesionPsicosocial.jsx` | 84 | `"Registrar sesión {sesion?.numero}"` (breadcrumb) | `"Registrar atención {sesion?.numero}"` |
| `FormSesionPsicosocial.jsx` | 59 | `"Sesión registrada"` (pantalla de éxito) | `"Atención registrada"` |
| `FormSesionPsicosocial.jsx` | 239 | `"Guardar sesión ✓"` (botón final) | `"Guardar atención ✓"` |

---

## Resumen de archivos y prioridad

| Prioridad | Archivo | Cambio |
|-----------|---------|--------|
| 🔴 Alta | `RemisionesPsicosocial.jsx` | Stats que filtren por selección (cambio 1 línea) |
| 🔴 Alta | `remisionesPsicosocialData.js` | Actualizar ESTADOS_REMISION + datos de mocks |
| 🔴 Alta | `formSesionPsicosocialSchema.js` | Agregar seguridad en SCHEMA_CIERRE |
| 🔴 Alta | `TabTareas.jsx` + `TabInfoRemision.jsx` | Mostrar criterios de remisión read-only |
| 🟡 Media | `CalendarioPsicosocial.jsx` | Bloqueo de agenda (nuevo modal + visibilidad) |
| 🟡 Media | `formSesionPsicosocialSchema.js` + `FormSesionPsicosocial.jsx` | Cierre opcional desde sesión 3 |
| 🟡 Media | `AdministrarDuplas.jsx` | Deshabilitar eliminar con casos activos |
| 🟡 Media | `TabTareas.jsx` | Flujo post-devolución para agente |
| 🟢 Baja | `DetalleRemisionPsicosocial.jsx` | Link al caso completo |
| 🟢 Baja | `TabSesiones.jsx` | Transición automática de estado al primer contacto |
| 🟢 Baja | `CalendarioPsicosocial.jsx` + `FormSesionPsicosocial.jsx` | Renombrar textos residuales de "sesión" |
