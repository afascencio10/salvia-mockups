# 07 · Decisiones, datos sensibles y pendientes

Lo que hay que **decidir** antes de crear las tablas, cómo proteger los datos del módulo y cómo se corresponde el estado del
prototipo con el modelo de datos.

[← Índice](README.md)

## Datos sensibles y permisos

El módulo guarda información sobre **víctimas de feminicidio y sus familias**: identidad y documentos, teléfonos y
ubicación de personas que pueden estar en riesgo, hechos de violencia, datos de salud y de discapacidad, pertenencia
étnica, orientación sexual e identidad de género, información judicial y datos de **niñas, niños y adolescentes**. Un
acceso indebido puede poner a alguien en peligro. Estas reglas son una propuesta de diseño (el prototipo no tiene
autenticación: los roles se simulan con una barra) y deben revisarse con quien responda por la protección de datos
personales (en Colombia, la Ley 1581 de 2012 y su regulación; **confirmar con el área jurídica**).

### Nivel de sensibilidad por tabla

| Nivel | Tablas | Por qué |
|---|---|---|
| **Muy alto** | `registro_seccion`, `registro_bloque_item`, `seguimiento`, `barrera`, `medida_emergencia`, `caso_gestion_estado`, `evento_cambio`, `llamada.notas` | Relato de los hechos, salud, discapacidad, etnia, identidad de género y orientación sexual, datos de menores, ubicación y situación económica de la familia |
| **Alto** | `reporte`, `caso_apertura`, `evento` (títulos y detalle), `contacto_programado`, `llamada` | Nombre y documento de la víctima, teléfonos de contacto, descripción de los hechos |
| **Medio** | `caso`, `caso_validacion`, `caso_asignacion`, `caso_cierre`, `auditoria_acceso` | Estado del caso y quién lo atiende |
| **Bajo** | catálogos, `formulario_version`, `contador_codigo`, `tipo_evento`, `seccion_registro` | Contenido sin datos personales |

### Quién puede qué

Resume el comportamiento del prototipo (`ACCESOS_POR_ROL.md`, `PROTOTIPO_FEMINICIDIO.md`). **L** = lee, **E** = crea o edita, **—** = no accede.

| Datos | Agente Integral | Agente de familiares | Supervisión | Enlace Territorial |
|---|:-:|:-:|:-:|:-:|
| `reporte` | L, E | — | L, E | E (solo crea) |
| `caso` y `caso_apertura` | L y E de los que abrió; E solo mientras el caso está `devuelto` | L de **sus** casos | L de todos | — |
| `caso_validacion`, `caso_asignacion`, `caso_cierre` (reapertura) | L | L de sus casos | L, E | — |
| `registro_seccion` y `registro_bloque_item` | — | L de sus casos; E solo en llamada activa | L (lectura) | — |
| `llamada`, `contacto_programado`, `seguimiento`, `barrera`, `medida_emergencia` | — | L de sus casos; E solo en llamada activa (los contactos se programan sin llamada) | L (lectura) | — |
| `evento` y `evento_cambio` | L de los casos que abrió | L de sus casos | L de todos | — |
| Notas del caso | — | E | **por confirmar** | — |
| Catálogos y `formulario_version` | L | L | L | L |

Los roles **Supervisor** y **Administrador** del menú general ven la lista de reportes y la tabla de casos en **solo lectura** (permiso inferido en `ACCESOS_POR_ROL.md`) y no entran al detalle del caso; si se mantiene así, solo necesitan leer las columnas de `v_caso_lista`.

Reglas de apoyo:

1. **Seguridad por fila.** En la base se activa *row level security* en las tablas de nivel alto y muy alto: el agente de familiares solo ve filas de casos cuyo `agente_actual_id` es él (y, mientras dure la reasignación, ninguna del anterior); el Agente Integral, las de los casos que él abrió; la supervisión, todas. Esto va **además** de las reglas de la aplicación, no en lugar de ellas.
2. **«Solo en llamada activa»** se valida en el servidor (hay una fila de `llamada` del caso con `fin` nulo y del mismo agente), no solo en la pantalla.
3. **Reasignación.** Al reasignar, el agente anterior pierde de inmediato el acceso al caso (queda solo su historial en el timeline).
4. **Estados cerrados.** En `cerrado_sin_consentimiento` el caso **no debe mostrar datos del registro** que la familia no autorizó: si `autoriza_registro = 'no'`, solo se leen la apertura y la sección 0.2.
5. **Auditar la lectura** (`auditoria_acceso`) de casos por personas distintas del agente asignado y toda exportación.
6. **Minimizar.** Las listas (`v_caso_lista`) muestran lo mínimo (código, nombre, estado); el documento y los teléfonos solo en el detalle.
7. **Cifrado.** En reposo para toda la base y copias de respaldo; evaluar cifrado por columna para documentos y teléfonos. Los registros del servidor (logs) **no** deben contener respuestas de formularios ni nombres.
8. **Ambientes de prueba.** Los datos del prototipo son ficticios; nunca se cargan datos reales en ambientes de desarrollo o de demostración.

---

## Decisiones por tomar

Cada una dice qué propone este documento y qué cambiaría si se decide distinto.

### D-01 · Motor de base de datos

**Propone:** PostgreSQL 15 o superior. **Alternativa:** otro motor relacional con soporte de JSON (MySQL 8, SQL Server). Cambian los tipos
(`jsonb`, `text[]`, `enum`, índices parciales) y la forma de reforzar reglas, no la estructura. **Pendiente:** confirmar con el equipo técnico de SALVIA qué motor usa la plataforma.

### D-02 · Respuestas del registro en JSON o en columnas

**Propone:** `jsonb` por sección (y por persona en los bloques) más unas pocas columnas promovidas ([`02`](02-registro-del-caso.md#columnas-candidatas-a-promover)).
**A favor:** el formulario aún puede cambiar (catálogos «de ejemplo», 146 preguntas), se guardan solo las preguntas visibles y las respuestas viejas conservan su versión.
**En contra:** consultas e informes sobre una pregunta son menos directos y la base no valida los valores.
**Alternativas:** (a) una tabla `registro_respuesta (caso_id, campo_id, valor)` con una fila por pregunta: más consultable, más filas y más uniones; (b) una columna por pregunta: la más estricta, pero cada ajuste del formulario exige una migración.
**Pendiente:** si los reportes del módulo van a cruzar muchas preguntas del registro, conviene (a) o promover más columnas.

### D-03 · Códigos estables en las opciones

En el prototipo, una pregunta de opción guarda **el texto que se ve** («Sí», «Cédula de Ciudadanía»). Si ese texto cambia, las
respuestas viejas dejan de coincidir. **Propone:** cada opción de la definición del formulario tiene un `valor` (código estable, p. ej.
`cc`) y una `etiqueta`; el JSON guarda el `valor`. Los departamentos y municipios se guardan con su código DANE. **Costo:** definir los
códigos de unas 850 opciones (158 preguntas cerradas) de los formularios. **Si no se hace:** funciona, pero cambiar un texto exige migrar las respuestas.

### D-04 · Tablas propias para huérfanas/os y dependientes

**Propone:** dejarlos como ítems JSON de `registro_bloque_item`. **Alternativa:** una tabla `huerfano` y otra `persona_dependiente` con una columna por pregunta
(edad, régimen de salud, custodia, escolaridad, pensión…). Conviene si habrá reportes o alertas por menor (por ejemplo, «niñas y niños sin custodia definida» o «sin afiliación a salud»). **Pendiente de producto.**

### D-05 · Qué pasa con las barreras y medidas si un seguimiento responde «No»

El prototipo, al cerrar un seguimiento que responde «No» a «¿Se identificaron barreras?» (o a «¿Se otorgaron medidas?»), **deja la lista vacía** y
las gestiones anteriores desaparecen de la vista; solo queda el rastro en el timeline. **Propone:** no borrar; marcarlas con
`retirada_en` y que dejen de contar como tareas, pero se puedan consultar. **Pregunta de producto:** ¿responder «No» significa que todas quedaron superadas, que
se registraron por error o que ya no aplican? Cada caso debería dejar un estado distinto (`superada`, retirada por error…).

### D-06 · Reabrir un caso sin consentimiento

El prototipo permite a la supervisión reabrir un caso cerrado por falta de consentimiento y lo devuelve a `en_atencion` con el mismo agente. Pero mientras
`m0_2_autoriza` siga en «No», las demás secciones permanecen bloqueadas. **Propone:** al reabrir ese tipo de cierre, `caso.autoriza_registro` vuelve a `pendiente` y el agente debe repetir la sección 0.2 en la siguiente llamada. **Pendiente:** confirmar con producto (Q-07).

### D-07 · Llamada activa al reasignar

El prototipo **descarta** la llamada activa al reasignar el caso (`llamadaActiva = null`), pero deja la llamada sin `fin`. **Propone:** cerrarla con `fin = now()` (conserva su resultado `efectiva`) y un texto en `resumen` como «Cerrada por reasignación», para no dejar una llamada colgada que bloquee el índice único parcial y para que el agente anterior no pueda seguir editando.

### D-08 · Corregir un seguimiento ya cerrado

Hoy el reductor del prototipo no impide volver a guardar un seguimiento en la misma llamada después de cerrarlo (la pantalla lo muestra en lectura). **Propone:** `cerrado` es inmutable; una corrección se hace con un seguimiento nuevo o, dentro de la **misma llamada activa**, reabriendo el borrador. **Pendiente:** definir quién puede corregir y hasta cuándo (¿solo el agente, solo en la llamada, o también la supervisión?).

### D-09 · Retención y borrado de datos

La base no borra nada de un caso, pero la normativa de protección de datos obliga a definir **cuánto tiempo** se conservan los datos y cómo se atienden las solicitudes de
supresión de la familia. **Pendiente (jurídico):** plazo de retención por tabla, si el cierre sin consentimiento obliga a **anonimizar** lo ya guardado, y la retención de `auditoria_acceso` y de `evento_cambio` (que duplican datos personales). Hasta definirlo, ninguna fila se elimina.

### D-10 · Víctima ya registrada en SALVIA

La sección 1.2 tiene una pregunta calculada: «¿La víctima ya estaba registrada previamente en SALVIA?» (`m1_2_victima_estaba_registrada`). Eso supone una **tabla de personas**
de la plataforma que este módulo todavía no define. **Propone:** si existe, `caso_apertura` y el registro se enlazan a ella (`persona_id`); si no, la pregunta se calcula buscando el mismo
documento en otros módulos. **Pendiente:** conocer el modelo de personas de SALVIA.

### D-11 · Catálogos oficiales

Departamentos, municipios, pueblos indígenas, equipo EAIF y entidades son **valores de ejemplo** en el prototipo. Hay que cargar las listas oficiales (DANE para la geografía)
y definir quién administra el equipo EAIF y los motivos de descarte.

---

## Del prototipo a las tablas

Cómo se corresponde cada parte del estado actual del prototipo (`localStorage`, clave `salvia-feminicidio-mockup-v1`, versión del almacén 2) con el modelo de datos. Sirve de guía para quien construya el servidor.

| En el prototipo | En la base |
|---|---|
| `estado.seq.reporte`, `estado.seq.caso` | `contador_codigo` |
| `estado.persona` (rol y persona activos en la barra «Prototipo») | Sesión del usuario autenticado (no se guarda) |
| `reporte.valores.rp_*` | Columnas de `reporte` |
| `reporte.estado`, `reporte.casoId`, `reporte.descarte` | `reporte.estado`, `reporte.caso_id`, `motivo_descarte_id`, `detalle_descarte`, `descartado_por`, `descartado_en` |
| `caso.apertura.valores.ap_*`, `abiertoPor`, `abiertoEn` | Columnas de `caso_apertura` |
| `caso.estado`, `caso.prioridad`, `caso.reporteId` | `caso.estado`, `caso.prioridad`, `caso.reporte_id` |
| `caso.validacion` (estado, por, fecha, comentario, historial) | Filas de `caso_validacion`; el estado vigente sale de `caso.estado` |
| `caso.asignacion` y `caso.asignaciones[]` | `caso_asignacion` (la vigente tiene `hasta` nulo); `caso.agente_actual_id` |
| `caso.llamadaActiva` | La fila de `llamada` con `fin` nulo |
| `caso.llamadas[]` | `llamada`; `seccionesEditadas` → `llamada_seccion_editada` |
| `caso.contactos[]` y `reprogramaciones[]` | `contacto_programado` y `contacto_reprogramacion` |
| `caso.registro.valores` + `registro.secciones` | `registro_seccion` (`valores`, `estado`, `editado_en`, `editado_por`, `llamada_id`) |
| `caso.registro.bloques` (`m1_1`, `m3`, `m4_2`, con `_id`) | `registro_bloque_item` |
| `caso.seguimientos[]` | `seguimiento` (más `barrera` y `medida_emergencia` para sus bloques `s3_barreras` y `s4_me`) |
| `caso.gestiones.ruta` / `accionSimbolica` / `hayBarreras` / `hayME` | `caso_gestion_estado` |
| `caso.gestiones.barreras[]` / `me[]` | `barrera` / `medida_emergencia` y sus historiales |
| `caso.cierre` | `caso_cierre` |
| `caso.eventos[]` y `evento.cambios[]` | `evento` y `evento_cambio` |
| Alertas, progreso del registro, próximo seguimiento, tareas | Se calculan en vistas (`v_caso_lista`, `v_progreso_registro`, `v_proximo_contacto`, `v_tarea`); no se guardan |
| Identificadores `FEM-AAAA-NNNN-E001`, `-L01`, `-S01`, `-C01` | Se reemplazan por `uuid`; el código legible solo existe para reporte y caso. Si se quiere mostrar «llamada 2» o «seguimiento 3», se usa `n` |

Los datos de ejemplo del prototipo (11 casos y 15 reportes ficticios) **no se migran**: se vuelven datos de prueba (`seed`) en un ambiente de desarrollo.

## Qué no cubre este documento

- El esquema SQL final (tipos exactos, nombres de restricciones, particiones) y los scripts de migración.
- La API y los permisos de la aplicación (solo se indican las reglas que la base debe reforzar).
- Reportes e indicadores del módulo (la documentación fuente no los define).
- Integraciones con otros módulos de SALVIA (personas, entidades, enlace territorial).
- Notificaciones (alertas por correo o mensajes) y cargas de archivos o adjuntos: el prototipo no los tiene; si aparecen, necesitan tablas nuevas.
