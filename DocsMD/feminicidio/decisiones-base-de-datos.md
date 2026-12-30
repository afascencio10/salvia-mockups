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
| [BD-01](#bd-01--los-reportes-de-feminicidio-van-en-la-misma-tabla-de-reportes) | Los reportes de feminicidio van en la misma tabla de reportes de la plataforma (no en `feminicide_report`) | Decidida · **confirmar** lectura |
| [BD-02](#bd-02--tablas-que-se-usan) | Tablas que se usan: 5 propias del módulo y 2 compartidas (`case_task` y la de eventos del caso) | Decidida |
| [BD-03](#bd-03--tablas-que-no-se-usan) | Tablas que no se usan: validación, asignación, secciones, cambios de sección, eventos, llamadas y acción simbólica | Decidida |

### Mapa de las tablas

Las 13 tablas con «feminicide» en el nombre están en el esquema `salvia`. Las dos compartidas también.

| Tabla | Estado |
|---|---|
| Tabla general de reportes (por identificar) | **Se usa** para los reportes (BD-01) |
| `feminicide_case` | **Se usa** (BD-02) |
| `feminicide_scheduled_contact` | **Se usa** (BD-02) |
| `feminicide_follow_up` | **Se usa** (BD-02) |
| `feminicide_barrier` | **Se usa** (BD-02) |
| `feminicide_emergency_measure` | **Se usa** (BD-02) |
| `case_task` (compartida) | **Se usa** (BD-02) |
| `case_timeline_event` (compartida, por confirmar que es esta) | **Se usa** (BD-02) |
| `feminicide_report` | No se usa (BD-01, por confirmar) |
| `feminicide_case_validation` | No se usa (BD-03) |
| `feminicide_case_assignment` | No se usa (BD-03) |
| `feminicide_case_section` | No se usa (BD-03) |
| `feminicide_section_change` | No se usa (BD-03) |
| `feminicide_case_event` | No se usa (BD-03) |
| `feminicide_call` | No se usa (BD-03) |
| `feminicide_symbolic_action` | No se usa (BD-03) |

---

## BD-01 · Los reportes de feminicidio van en la misma tabla de reportes

**Decisión.** Los reportes de feminicidio se guardan en **la misma tabla de reportes donde hoy están los demás**. Esa tabla
ya recibe los reportes de víctimas de violencia y de hombres, y todo lo de la nueva versión de reportes. **No se crea una
tabla de reportes aparte** para feminicidio.

**Qué cubre.** Solo el **reporte** (el aviso de un posible caso, N-02).

> **Por confirmar.** Primero se eligió `feminicide_report` y después se pidió «hacer lo que dije antes en cuanto a dónde
> guardar los reportes». Se entiende que **vale esta decisión (tabla general)** y que `feminicide_report`, que es solo de
> feminicidio, **no se usa**. Falta confirmarlo, y decidir qué pasa con las filas que esa tabla ya tiene.

### Lo que se desprende de la decisión (por confirmar)

1. **Un solo lugar para todos los reportes.** La bandeja «Reportes de feminicidio» sería una vista filtrada de la tabla de reportes.
2. **Hay que poder distinguir el tipo de reporte** (feminicidio, víctimas de violencia, hombres, nueva versión).
3. **Los datos propios del reporte de feminicidio deben caber en esa tabla:** canal, quién reporta, víctima si se conoce, fecha y lugar del hecho, descripción, alerta de niñas y niños, riesgo inmediato y observaciones.
4. **El reporte puede descartarse con motivo.** Estado `por registrar → registrado | descartado` y motivo de descarte (Q-04).
5. **El caso apunta al reporte.** Un reporte da, como mucho, un caso, y el caso guarda la referencia al reporte (también puede abrirse sin reporte previo).
6. **Códigos.** El prototipo usa `REP-AAAA-NNNN`.

---

## BD-02 · Tablas que se usan

**Decisión.** El módulo usa estas tablas, además de la de reportes (BD-01).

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
| `case_timeline_event` | Eventos del caso (pestaña «Timeline»). Se dijo «la misma tabla de case events»: se entiende que es la de eventos del timeline de los demás casos. **Por confirmar.** |

Estas dos ya las usan otros casos de la plataforma. Los datos de feminicidio se guardarían junto a los demás.

### Lo que se desprende de usar tablas compartidas (por confirmar)

1. **Cómo se distinguen los casos de feminicidio** de los demás dentro de `case_task` y `case_timeline_event`.
2. **El identificador del caso.** Estas dos tablas lo guardan como texto y no tienen un vínculo formal con ninguna tabla de caso. El caso de feminicidio tiene un identificador de otro tipo, así que se guardaría convertido a texto y la base no comprobaría que exista.
3. **Las tareas ya están pensadas para colgar de barreras, medidas de emergencia y seguimientos.** Falta confirmar que esos vínculos apuntarán a las tablas `feminicide_*` y no a las de los otros casos.
4. **La acción simbólica ya no tiene tabla propia** (BD-03). En el prototipo es una tarea por momento del caso. ¿Se guarda como tarea en `case_task`?

---

## BD-03 · Tablas que no se usan

**Decisión.** Estas siete tablas **no se usan** en el módulo:

| Tabla | Lo que cubría según su nombre |
|---|---|
| `feminicide_case_validation` | Validación de la supervisión |
| `feminicide_case_assignment` | Asignación del caso a un agente |
| `feminicide_case_section` | Secciones del registro del caso |
| `feminicide_section_change` | Historial de cambios por sección |
| `feminicide_case_event` | Eventos del caso (se usan los de la tabla compartida, BD-02) |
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
| 1 | ¿Cómo se llama la tabla general de reportes y en qué esquema está? (BD-01) |
| 2 | ¿Cómo distingue hoy los reportes de víctimas de violencia, de hombres y de la «nueva versión de reportes»? (BD-01) |
| 3 | ¿Confirmamos que `feminicide_report` no se usa y qué se hace con sus filas actuales? (BD-01) |
| 4 | ¿La tabla de «case events» es `case_timeline_event`? (BD-02) |
