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
| [BD-01](#bd-01--los-reportes-de-feminicidio-van-en-la-misma-tabla-de-reportes) | Los reportes de feminicidio van en la misma tabla de reportes de la plataforma | Decidida · **por aclarar** con BD-02 |
| [BD-02](#bd-02--tablas-que-se-usan) | Tablas que se usan: `feminicide_report`, `feminicide_case`, `feminicide_scheduled_contact` | Decidida |
| [BD-03](#bd-03--tablas-que-no-se-usan) | Tablas que no se usan: validación, asignación, secciones, cambios de sección, eventos y llamadas | Decidida |
| [Pendientes](#tablas-aún-sin-decidir) | Seguimientos, barreras, medidas de emergencia y acción simbólica | Sin decidir |

### Mapa de las tablas existentes del módulo

Son las 13 tablas con «feminicide» en el nombre, todas en el esquema `salvia`.

| Tabla | Estado |
|---|---|
| `feminicide_report` | **Se usa** (BD-02) |
| `feminicide_case` | **Se usa** (BD-02) |
| `feminicide_scheduled_contact` | **Se usa** (BD-02) |
| `feminicide_case_validation` | No se usa (BD-03) |
| `feminicide_case_assignment` | No se usa (BD-03) |
| `feminicide_case_section` | No se usa (BD-03) |
| `feminicide_section_change` | No se usa (BD-03) |
| `feminicide_case_event` | No se usa (BD-03) |
| `feminicide_call` | No se usa (BD-03) |
| `feminicide_follow_up` | Sin decidir |
| `feminicide_barrier` | Sin decidir |
| `feminicide_emergency_measure` | Sin decidir |
| `feminicide_symbolic_action` | Sin decidir |

---

## BD-01 · Los reportes de feminicidio van en la misma tabla de reportes

**Decisión.** Los reportes de feminicidio se guardan en **la misma tabla de reportes donde hoy están los demás**. Esa tabla
ya recibe los reportes de víctimas de violencia y de hombres, y todo lo de la nueva versión de reportes. **No se crea una
tabla de reportes aparte** para feminicidio.

**Qué cubre.** Solo el **reporte** (el aviso de un posible caso, N-02).

> **Por aclarar con BD-02.** BD-02 elige `feminicide_report` como tabla de reportes, y esa tabla es solo de feminicidio.
> Hay que confirmar cuál de estas dos lecturas vale: (a) `feminicide_report` **es** la tabla de reportes que se usará, o
> (b) los reportes de feminicidio van en la tabla general de reportes y `feminicide_report` se retira o se migra.

### Lo que se desprende de la decisión (por confirmar)

1. **Un solo lugar para todos los reportes.** La bandeja «Reportes de feminicidio» sería una vista filtrada de la tabla de reportes.
2. **Hay que poder distinguir el tipo de reporte** (feminicidio, víctimas de violencia, hombres, nueva versión).
3. **Los datos propios del reporte de feminicidio deben caber en la tabla elegida:** canal, quién reporta, víctima si se conoce, fecha y lugar del hecho, descripción, alerta de niñas y niños, riesgo inmediato y observaciones.
4. **El reporte puede descartarse con motivo.** Estado `por registrar → registrado | descartado` y motivo de descarte (Q-04).
5. **El caso apunta al reporte.** Un reporte da, como mucho, un caso, y el caso guarda la referencia al reporte (también puede abrirse sin reporte previo).
6. **Códigos.** El prototipo usa `REP-AAAA-NNNN`.

---

## BD-02 · Tablas que se usan

**Decisión.** El módulo usa estas tres tablas:

| Tabla | Para qué (según el flujo del prototipo) |
|---|---|
| `feminicide_report` | Reporte: el aviso de un posible caso |
| `feminicide_case` | Caso: la apertura y la vida del caso |
| `feminicide_scheduled_contact` | Contactos programados a futuro (pestaña «Contactos») |

---

## BD-03 · Tablas que no se usan

**Decisión.** Estas seis tablas **no se usan** en el módulo:

| Tabla | Lo que cubría según su nombre |
|---|---|
| `feminicide_case_validation` | Validación de la supervisión |
| `feminicide_case_assignment` | Asignación del caso a un agente |
| `feminicide_case_section` | Secciones del registro del caso |
| `feminicide_section_change` | Historial de cambios por sección |
| `feminicide_case_event` | Eventos del caso (timeline) |
| `feminicide_call` | Llamadas |

### Preguntas que abre esta decisión (por confirmar)

El prototipo hace estas cosas y hoy no queda claro dónde se guardarían sin esas tablas.

| # | Función del prototipo | Pregunta |
|---|---|---|
| 1 | Validación de la supervisión (validado / devuelto con observaciones) | ¿Dónde se guarda el resultado de la validación? |
| 2 | Asignación del caso a un agente de familiares | ¿Basta con los datos de asignación del caso, o falta guardar el historial de asignaciones y reasignaciones? |
| 3 | Registro del caso por secciones, con modo edición y fecha de cada edición | ¿Dónde viven las secciones y cómo se registra cuándo se editó cada una? |
| 4 | Llamadas: resultado, resumen, una activa por caso, y su relación con los contactos programados | ¿Dónde se guardan las llamadas? |
| 5 | Timeline del caso con el antes y el después de cada cambio | ¿De dónde sale el timeline? |

---

## Tablas aún sin decidir

Las cuatro siguientes no se han mencionado todavía, así que no se asume nada sobre ellas:

- `feminicide_follow_up` (seguimientos)
- `feminicide_barrier` (barreras)
- `feminicide_emergency_measure` (medidas de emergencia)
- `feminicide_symbolic_action` (acción simbólica)

## Por confirmar (preguntas generales)

| # | Pregunta |
|---|---|
| 1 | ¿Cómo se llama la tabla general de reportes y en qué esquema está? (BD-01) |
| 2 | ¿Cómo distingue hoy los reportes de víctimas de violencia, de hombres y de la «nueva versión de reportes»? (BD-01) |
| 3 | ¿`feminicide_report` es la tabla de reportes que se usará, o se migra a la general? (BD-01 y BD-02) |
