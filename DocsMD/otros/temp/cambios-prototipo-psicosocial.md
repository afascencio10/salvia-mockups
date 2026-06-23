# Cambios al Prototipo — Módulo Psicosocial

**Fuente:** Reunión "Impromptu Google Meet — June 23" (40 min)  
**Participantes:** Felipe Ascencio, Psicosocial Salvia (Aleja), Apoyo Coordinación Psicosocial (Nata), Manuel Garcia, Laura Daniela González Velasco  
**Fecha de reunión:** 23 de junio de 2026

---

## 1. Reasignación de remisiones — Soporte para duplas

**Pantalla afectada:** `RemisionesPsicosocial.jsx` → modal de reasignación  
**Componente actual:** `ModalReasignar`

### Cambio
Al reasignar una remisión, el supervisor debe poder elegir entre dos modos:
- **Profesional individual:** asignar a una sola persona (psicóloga o trabajadora social)
- **Dupla completa:** seleccionar una dupla preconfigurada, lo que asigna automáticamente tanto la psicóloga como la trabajadora social

### Filtros en la lista principal
Agregar opción de filtrar la tabla de remisiones **por dupla**, además del filtro por profesional individual que ya existe.

---

## 2. Validación de la remisión — Cambio de rol

**Pantalla afectada:** `TabTareas.jsx`, `TabInfoRemision.jsx`

### Cambio
La validación de la remisión ya **no la hace el supervisor**, sino el **profesional asignado** (psicóloga).

El profesional puede marcar:
- ✅ **Válida** → pasa al siguiente estado
- ❌ **No cumple criterios** → se devuelve al equipo de seguimiento que generó la remisión

### Flujo de devolución
Cuando se devuelve, el **agente de seguimiento** que creó la remisión recibe una notificación y puede:
- **Justificarla:** agregar justificación y reenviar
- **Descartarla definitivamente:** aceptar que la remisión no es válida y cerrarla

---

## 3. Criterios de remisión visibles en validación

**Pantalla afectada:** `TabInfoRemision.jsx`, modal de validación en `TabTareas.jsx`

### Cambio
En la **pestaña Info** y en el **modal de validación**, mostrar los criterios que seleccionó la persona que remitió el caso (arrastrar desde el seguimiento).

- Incluir los **subtipos** cuando aplique (ej: si el criterio es "conducta suicida", mostrar si fue ideación, amenaza, intento, etc.)
- El profesional **solo puede ver** los criterios, no modificarlos
- Esto permite que el psicólogo evalúe si el criterio reportado aplica realmente (ej: si la conducta suicida fue hace 15 años, no entraría a atención psicosocial)

---

## 4. Administrar duplas

**Pantalla afectada:** `AdministrarDuplas.jsx`

### Cambio
Habilitar completamente la gestión de duplas desde la interfaz:
- **Crear** nuevas duplas
- **Eliminar** duplas existentes

### Restricción importante
Si una dupla está **asignada a uno o más casos activos**, no se puede eliminar directamente. La lógica debe:
- Impedir la eliminación mientras haya casos activos con esa dupla
- O reasignar esos casos antes de permitir la eliminación

---

## 5. Bloqueo de agenda (Supervisor)

**Pantalla afectada:** `CalendarioPsicosocial.jsx`

### Cambio
El supervisor debe poder crear **bloques de tiempo bloqueado** en la agenda de una psicóloga específica. Casos de uso: reuniones de coordinación, feedback, revisión de mockups, etc.

**Campos del bloqueo:**
- Psicóloga(s) afectada(s)
- Fecha y hora
- Descripción del motivo (texto libre)

Adicionalmente, el supervisor puede **agendar sesiones directamente** a una psicóloga específica para un caso determinado.

---

## 6. Dashboard de estados actualizable por profesional / dupla

**Pantalla afectada:** `RemisionesPsicosocial.jsx` — cards de estadísticas superiores

### Cambio
Los cards de resumen en la parte superior de la pantalla (total de remisiones, etc.) deben **actualizarse dinámicamente** cuando se aplica el filtro por profesional o por dupla.

### Estados que deben mostrarse en los cards
| Card | Descripción |
|------|-------------|
| **Abiertos** | Asignada, se está intentando el primer contacto (no se ha logrado) |
| **En gestión** | Se logró el primer contacto exitoso |
| **En devolución** | No cumplió criterios, devuelta al equipo de seguimiento |
| **Conclusión del ciclo** | Se completaron los objetivos o se cerró por esquema 3×3 u otro motivo de cierre |

> ⚠️ **Nota de terminología:** No usar la palabra "Cerrado". El concepto correcto es **"Conclusión del ciclo de acompañamiento psicosocial"** (señalado por Manuel Garcia en la reunión).

---

## 7. Renombrar "Sesiones" → "Contactos"

**Pantallas afectadas:** `TabSesiones.jsx`, `CalendarioPsicosocial.jsx`, `FormSesionPsicosocial.jsx`, toda la UI

### Cambio
Lo que actualmente se llama "sesiones" en la interfaz pasa a llamarse **"contactos"**. Un contacto puede ser de varios tipos:

| Tipo de contacto | Descripción |
|-----------------|-------------|
| **Intento de contacto** | Se intentó llamar/contactar pero no se logró comunicación (esquema 3×3) |
| **Contacto exitoso** | Se logró hablar con la persona; se registra voluntariedad y puede o no derivar en sesión |
| **Sesión completa** | Contacto exitoso que incluye la atención psicosocial con el formulario completo |

El registro de un contacto exitoso (aunque no sea sesión completa) **cambia el estado de la remisión de "Abierto" a "En gestión"** automáticamente.

---

## 8. Estados de la remisión — Definición y transiciones

**Pantallas afectadas:** `RemisionesPsicosocial.jsx`, `MisRemisionesPsicosocial.jsx`, `DetalleRemisionPsicosocial.jsx`

### Estados y sus definiciones
| Estado | Cuándo ocurre |
|--------|--------------|
| **Pendiente de asignación** | Llegó pero aún no tiene profesional asignado |
| **Abierto** | Asignada al profesional; intentando primer contacto sin éxito |
| **En gestión** | Se logró el primer contacto exitoso con la persona |
| **En devolución** | No cumplió criterios; devuelta al equipo de seguimiento |
| **Conclusión del ciclo** | Proceso terminado (por objetivos, esquema 3×3, u otro motivo de cierre) |

### Transición clave
> El cambio de **"Abierto" → "En gestión"** ocurre en el momento en que se registra el **primer contacto exitoso**, no cuando se realiza la primera sesión formal.

---

## 9. Consentimiento informado — Solo en primera atención

**Pantalla afectada:** `FormSesionPsicosocial.jsx`, `TabSesiones.jsx`

### Cambio
La sección de **consentimiento informado** debe aparecer **únicamente en la primera atención**. No debe mostrarse en sesiones/contactos 2, 3, 4, etc.

El consentimiento se lee una sola vez; incluirlo en sesiones posteriores es incorrecto para el flujo real de trabajo.

---

## 10. Preguntas de seguridad — En todas las sesiones

**Pantalla afectada:** `FormSesionPsicosocial.jsx` (sección "Riesgo inminente")

### Cambio
Las siguientes preguntas deben aparecer en **todas las sesiones** (no solo la primera):

- **¿Se encuentra en riesgo inminente?**
- **¿Se encuentra en un lugar seguro?**

Justificación: el riesgo puede presentarse en cualquier momento del proceso, incluso en la cuarta sesión.

---

## 11. Cierre por cumplimiento de objetivos — Habilitado desde sesión 3

**Pantalla afectada:** `FormSesionPsicosocial.jsx` (sección de cierre)

### Cambio
A partir de la **tercera sesión**, el formulario debe ofrecer la posibilidad de cerrar el caso por **cumplimiento de objetivos**.

### Flujo propuesto
1. El profesional completa el formulario normal de la sesión (incluyendo plan de orientación, preguntas de seguridad, etc.)
2. Si es la sesión 3 o posterior, **al final del formulario** aparece la pregunta: ¿Desea cerrar el caso?
3. Si elige cerrar, se despliegan los **motivos de cierre** (ya definidos en `formSesionPsicosocialSchema.js`)
4. El **plan de orientación siempre aparece** en todas las sesiones, incluyendo la sesión de cierre

> El mockup actual (pantalla separada de cierre) debe integrarse al flujo del formulario de sesión, no como pantalla aparte.

---

## 12. Conducta suicida — Subtipo arrastrado desde la remisión

**Pantalla afectada:** `FormSesionPsicosocial.jsx` (sección "Conductas suicidas"), modal de validación

### Cambio
Cuando el agente de seguimiento remite un caso con criterio de "conducta suicida" y especifica el subtipo (ideación, amenaza, intento, etc.):
- Ese subtipo debe **arrastrarse y mostrarse** en el formulario del profesional psicosocial
- Se muestra en el **modal de validación** para que el psicólogo lo consulte al evaluar el caso
- El profesional **no puede modificar** este campo arrastrido; solo puede verlo

---

## 13. Vista del caso completo antes de validar

**Pantalla afectada:** `DetalleRemisionPsicosocial.jsx`

### Cambio
Antes de realizar la validación, el profesional debe poder **ver el caso completo** (seguimientos, timeline, etc.) para tomar una decisión informada.

La pantalla de detalle de remisión debe incluir acceso claro al expediente completo del caso, no solo los datos de la remisión en sí.

---

## Resumen de archivos a modificar

| Archivo | Cambios |
|---------|---------|
| `RemisionesPsicosocial.jsx` | Filtro por dupla; cards actualizables por filtro; terminología |
| `AdministrarDuplas.jsx` | Habilitar creación y eliminación con restricción de casos activos |
| `CalendarioPsicosocial.jsx` | Bloqueo de agenda; agendar sesión a psicóloga específica |
| `TabTareas.jsx` | Cambiar rol de validador: supervisor → profesional asignado |
| `TabInfoRemision.jsx` | Mostrar criterios y subtipos de remisión (solo lectura) |
| `FormSesionPsicosocial.jsx` | Consentimiento solo en sesión 1; preguntas de seguridad en todas; cierre habilitado desde sesión 3; subtipos de conducta suicida |
| `TabSesiones.jsx` | Renombrar sesiones → contactos; tipos de contacto; transición de estado al primer contacto exitoso |
| `MisRemisionesPsicosocial.jsx` | Actualizar terminología de estados |
| `DetalleRemisionPsicosocial.jsx` | Acceso al caso completo antes de validar |
| `formSesionPsicosocialSchema.js` | Ajustar lógica condicional por número de sesión; subtipos arrastrados |
| `remisionesPsicosocialData.js` | Actualizar `ESTADOS_REMISION` con nueva terminología y estados |

---

## Notas adicionales

- Los **motivos de cierre** ya están definidos en el formulario y se mantienen tal como están.
- Los ajustes que surjan durante el desarrollo se canalizan a través de **María Paula** al equipo de desarrollo.
- Esta reunión queda como **soporte de las historias de usuario** que complementan el prototipo para el equipo de desarrollo.
- El concepto "sesiones" en documentación interna y en el esquema puede mantenerse técnicamente; el cambio es principalmente en la **interfaz visible al usuario**.
