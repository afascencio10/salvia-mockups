# Decisiones de base de datos · Módulo Familiares de víctimas de feminicidio

Registro de las decisiones sobre **qué tablas usa el módulo** y cómo se relacionan. Se toman una a una con el equipo de
producto y se van agregando aquí. Cuando haya varias decididas, de este registro sale la documentación de las tablas.

> **Alcance.** Solo decisiones tomadas por el equipo, con lo que se desprende de ellas y lo que falta por confirmar.
> Las deducciones no son decisiones: están marcadas como **por confirmar**.
>
> **Referencia funcional.** El prototipo y sus notas ([`notas-del-producto.md`](notas-del-producto.md),
> [`PROTOTIPO_FEMINICIDIO.md`](../../PROTOTIPO_FEMINICIDIO.md)) describen qué datos maneja cada paso del flujo.

## Resumen

| Código | Decisión | Estado |
|---|---|---|
| [BD-01](#bd-01--los-reportes-de-feminicidio-van-en-la-misma-tabla-de-reportes) | Los reportes de feminicidio van en la misma tabla de reportes de la plataforma | Decidida |

---

## BD-01 · Los reportes de feminicidio van en la misma tabla de reportes

**Decisión.** Los reportes de feminicidio se guardan en **la misma tabla de reportes donde hoy están los demás**. Esa tabla
ya recibe los reportes de víctimas de violencia y de hombres, y todo lo de la nueva versión de reportes. **No se crea una
tabla de reportes aparte** para feminicidio.

**Qué cubre.** Solo el **reporte** (el aviso de un posible caso, N-02). La apertura, la validación, la asignación, el
registro del caso y el seguimiento no están decididos todavía.

### Lo que se desprende de la decisión

Estos puntos son consecuencia directa de usar una sola tabla; el detalle de cada uno queda **por confirmar**.

1. **Un solo lugar para todos los reportes.** La bandeja «Reportes de feminicidio» pasa a ser una vista filtrada de la tabla general (los de feminicidio), no una tabla propia.
2. **Hay que poder distinguir el tipo de reporte.** La tabla general debe permitir identificar cuáles son de feminicidio (por una columna de tipo o por el formulario con el que se llenó). *Por confirmar: cómo distingue hoy los tipos.*
3. **Los datos propios del reporte de feminicidio deben caber en esa tabla.** El prototipo guarda: canal por el que llegó, quién reporta (nombre, entidad, contacto), nombre y documento de la víctima si se conocen, fecha y lugar del hecho, descripción, alerta de niñas y niños, riesgo inmediato y observaciones. *Por confirmar: cuáles ya existen en la tabla general, cuáles hay que agregar y si algunos se guardan en un campo flexible.*
4. **El reporte puede descartarse con motivo.** El estado `por registrar → registrado | descartado` y el motivo de descarte son del flujo de feminicidio (Q-04). *Por confirmar: si la tabla general ya maneja estados y descarte o si se agregan.*
5. **El caso apunta al reporte.** Se mantiene la regla: un reporte da, como mucho, un caso de feminicidio, y el caso guarda la referencia al reporte (un caso también puede abrirse sin reporte previo).
6. **Códigos.** El prototipo usa `REP-AAAA-NNNN`. *Por confirmar: cómo se numeran los reportes en la tabla general y si los de feminicidio conservan ese formato.*

### Por confirmar

| # | Pregunta |
|---|---|
| 1 | ¿Cómo se llama la tabla general de reportes y en qué esquema está? |
| 2 | ¿Cómo distingue hoy los reportes de víctimas de violencia, de hombres y de la «nueva versión de reportes»? |
| 3 | ¿Qué hay que agregar a esa tabla para los campos de feminicidio (punto 3)? |
| 4 | Ya existe una tabla de reportes **solo de feminicidio** creada en la base: ¿se migran sus filas a la tabla general y se retira, o se conserva? |
