# Decisiones de base de datos · Módulo Familiares de víctimas de feminicidio

Registro de las decisiones sobre **qué tablas usa el módulo** y cómo se relacionan. Se toman una a una con el equipo de
producto y se van agregando aquí. Cuando haya varias decididas, de este registro sale la documentación de las tablas.

> **Alcance.** Solo decisiones tomadas por el equipo, con lo que se desprende de ellas y lo que falta por confirmar.
> Las deducciones no son decisiones: están marcadas como **por confirmar**.
>
> **Referencia funcional.** El prototipo y sus notas ([`notas-del-producto.md`](notas-del-producto.md),
> [`PROTOTIPO_FEMINICIDIO.md`](../../PROTOTIPO_FEMINICIDIO.md)) describen qué datos maneja cada paso del flujo.
>
> **Qué hay en este documento.** Solo nombres de tablas y decisiones. No hay datos, columnas ni datos de conexión.

## Resumen

| Código | Decisión | Estado |
|---|---|---|
| [BD-01](#bd-01--los-reportes-de-feminicidio-se-guardan-en-victim_contact) | Los reportes de feminicidio se guardan en `victim_contact`, la misma tabla de los demás reportes (no en `feminicide_report`) | Decidida |
| [BD-02](#bd-02--tablas-que-se-usan) | Tablas que se usan: 5 propias del módulo y 2 compartidas (`case_task` y `case_timeline_event`) | Decidida |
| [BD-03](#bd-03--tablas-que-no-se-usan) | Tablas que no se usan: `feminicide_report` y otras siete propias del módulo | Decidida |

### Mapa de las tablas

Todas están en el esquema `salvia`.

| Tabla | Estado |
|---|---|
| `victim_contact` (compartida) | **Se usa** para los reportes (BD-01) |
| `feminicide_case` | **Se usa** (BD-02) |
| `feminicide_scheduled_contact` | **Se usa** (BD-02) |
| `feminicide_follow_up` | **Se usa** (BD-02) |
| `feminicide_barrier` | **Se usa** (BD-02) |
| `feminicide_emergency_measure` | **Se usa** (BD-02) |
| `case_task` (compartida) | **Se usa** (BD-02) |
| `case_timeline_event` (compartida) | **Se usa** para los eventos del caso (BD-02) |
| `feminicide_report` | No se usa (BD-01 y BD-03) |
| `feminicide_case_validation` | No se usa (BD-03) |
| `feminicide_case_assignment` | No se usa (BD-03) |
| `feminicide_case_section` | No se usa (BD-03) |
| `feminicide_section_change` | No se usa (BD-03) |
| `feminicide_case_event` | No se usa (BD-03) |
| `feminicide_call` | No se usa (BD-03) |
| `feminicide_symbolic_action` | No se usa (BD-03) |

---

## BD-01 · Los reportes de feminicidio se guardan en `victim_contact`

**Decisión.** Los reportes de feminicidio se guardan en **`victim_contact`**, la misma tabla donde hoy están los reportes de
víctimas de violencia y de hombres, y todo lo de la nueva versión de reportes. **No se crea una tabla de reportes aparte**
y **no se usa `feminicide_report`**.

**Qué cubre.** Solo el **reporte** (el aviso de un posible caso, N-02).

### Lo que se desprende de la decisión (por confirmar)

1. **`victim_contact` es el encabezado del reporte.** Guarda el código, el estado, el agente, el equipo, el cierre con motivo, el radicado y el rol de quien reporta. El detalle del reporte vive en las tablas de formularios del contacto (`victim_contact_form1`, `victim_contact_form2` y `victim_contact_form2_v2`). Falta confirmar cuál es la «nueva versión».
2. **Los datos propios del reporte de feminicidio** (canal, quién reporta, víctima si se conoce, fecha y lugar del hecho, descripción, alerta de niñas y niños, riesgo inmediato y observaciones) **no están todos en `victim_contact`.** ¿Dónde se guardan? ¿En los formularios del contacto, en campos nuevos, o en ambos?
3. **Hay que poder distinguir el tipo de reporte** (feminicidio, víctimas de violencia, hombres, nueva versión). ¿Cómo se hace hoy?
4. **Estados y descarte.** El prototipo usa `por registrar → registrado | descartado`, con motivo de descarte (Q-04). `victim_contact` tiene su propio estado y un cierre con motivo. ¿Se usan para descartar un reporte de feminicidio?
5. **El caso apunta al reporte.** Un reporte da, como mucho, un caso (también puede abrirse sin reporte previo). El caso de feminicidio guarda hoy la referencia al reporte con un identificador de otro tipo que el de `victim_contact`. ¿Con cuál identificador se referencia, el número o el código?
6. **Eventos del reporte.** La tabla de eventos del caso ya tiene un campo para el contacto, así que los eventos de un reporte podrían guardarse ahí (BD-02).
7. **Códigos.** El prototipo usa `REP-AAAA-NNNN`. ¿Se conserva ese formato o se usa el código de `victim_contact`?
8. **Las filas de `feminicide_report`.** La tabla tiene datos que parecen de prueba. ¿Se migran a `victim_contact` o se descartan?

---

## BD-02 · Tablas que se usan

**Decisión.** El módulo usa estas tablas, además de `victim_contact` para los reportes (BD-01).

### Propias del módulo

| Tabla | Para qué (según el flujo del prototipo) |
|---|---|
| `feminicide_case` | Caso: la apertura y la vida del caso |
| `feminicide_scheduled_contact` | Contactos programados a futuro (pestaña «Contactos») |
| `feminicide_follow_up` | Seguimientos (el formulario repetitivo de cada llamada) |
| `feminicide_barrier` | Barreras |
| `feminicide_emergency_measure` | Medidas de emergencia |

### Compartidas con el resto de la plataforma

| Tabla | Para qué (según el flujo del prototipo) |
|---|---|
| `case_task` | Tareas del caso (pestaña «Tareas») |
| `case_timeline_event` | **Eventos del caso** (pestaña «Timeline»). Es la misma tabla que usan los demás casos. Decidido: los eventos del caso de feminicidio se guardan aquí, no en `feminicide_case_event`. |

Estas dos ya las usan otros casos de la plataforma. Los datos de feminicidio se guardarían junto a los demás.

### Lo que se desprende de usar tablas compartidas (por confirmar)

1. **Cómo se distinguen los casos de feminicidio** de los demás dentro de `case_task` y `case_timeline_event`.
2. **El identificador del caso.** Estas dos tablas lo guardan como texto y no tienen un vínculo formal con ninguna tabla de caso. El caso de feminicidio tiene un identificador de otro tipo, así que se guardaría convertido a texto y la base no comprobaría que exista.
3. **Las tareas ya están pensadas para colgar de barreras, medidas de emergencia y seguimientos.** Falta confirmar que esos vínculos apuntarán a las tablas `feminicide_*` y no a las de los otros casos.
4. **La acción simbólica ya no tiene tabla propia** (BD-03). En el prototipo es una tarea por momento del caso. ¿Se guarda como tarea en `case_task`?
5. **Los 27 tipos de evento del prototipo** (9 categorías) tienen que encajar en el tipo y la categoría de `case_timeline_event`. En el prototipo cada evento guarda además el antes y el después de cada cambio. ¿Dónde se guarda eso?

---

## BD-03 · Tablas que no se usan

**Decisión.** Estas ocho tablas **no se usan** en el módulo:

| Tabla | Lo que cubría según su nombre |
|---|---|
| `feminicide_report` | Reporte (ahora en `victim_contact`, BD-01) |
| `feminicide_case_validation` | Validación de la supervisión |
| `feminicide_case_assignment` | Asignación del caso a un agente |
| `feminicide_case_section` | Secciones del registro del caso |
| `feminicide_section_change` | Historial de cambios por sección |
| `feminicide_case_event` | Eventos del caso (ahora en `case_timeline_event`, BD-02) |
| `feminicide_call` | Llamadas |
| `feminicide_symbolic_action` | Acción simbólica |

### Preguntas que abre esta decisión (por confirmar)

El prototipo hace estas cosas y hoy no queda claro dónde se guardarían sin esas tablas.

| # | Función del prototipo | Pregunta |
|---|---|---|
| 1 | Validación de la supervisión (validado / devuelto con observaciones) | ¿Dónde se guarda el resultado de la validación? |
| 2 | Asignación del caso a un agente de familiares | ¿Basta con los datos de asignación del caso, o falta guardar el historial de asignaciones y reasignaciones? |
| 3 | Registro del caso por secciones, con modo edición y fecha de cada edición | ¿Dónde viven las secciones y cómo se registra cuándo se editó cada una? |
| 4 | Llamadas: resultado, resumen, una activa por caso, y su relación con los contactos programados | ¿Dónde se guardan las llamadas? |
| 5 | Acción simbólica por momento del caso | ¿Se guarda como tarea? (ver BD-02) |

---

## Por confirmar (preguntas generales)

| # | Pregunta |
|---|---|
| 1 | ¿Cómo distingue hoy `victim_contact` los reportes de víctimas de violencia, de hombres y de la «nueva versión de reportes»? (BD-01) |
| 2 | ¿Qué se hace con las filas actuales de `feminicide_report`? (BD-01) |
| 3 | ¿Cómo se distinguen los casos de feminicidio dentro de `case_task` y `case_timeline_event`? (BD-02) |
