# 01 · Entrada y flujo del caso

Tablas del camino que recorre un caso hasta que tiene un agente de familiares: **reporte → apertura → validación →
asignación**, más el **cierre** y la reapertura. Las reglas de estado vienen de
[`PROTOTIPO_FEMINICIDIO.md`](../../../PROTOTIPO_FEMINICIDIO.md) (sección «El flujo en una mirada») y de las notas N-01, N-02, N-06, N-07 y N-08.

[← Índice](README.md)

## Estados del caso y quién los cambia

```mermaid
stateDiagram-v2
  [*] --> pendiente_validacion: abrir caso (Agente Integral)
  pendiente_validacion --> validado: validar (Supervisión)
  pendiente_validacion --> devuelto: devolver con comentario (Supervisión)
  devuelto --> pendiente_validacion: corregir y reenviar (Agente Integral)
  validado --> asignado: asignar a un agente de familiares (Supervisión)
  asignado --> en_atencion: primera llamada efectiva
  asignado --> asignado: reasignar (Supervisión)
  en_atencion --> en_atencion: reasignar (Supervisión)
  en_atencion --> cerrado_sin_consentimiento: sección 0.2 = «No»
  en_atencion --> ciclo_concluido: seguimiento con «concluye el ciclo» = «Sí»
  cerrado_sin_consentimiento --> en_atencion: reabrir (Supervisión)
  ciclo_concluido --> en_atencion: reabrir (Supervisión)
```

Dos precisiones del prototipo que la base debe respetar:

- Al reabrir, el caso vuelve a `en_atencion` si ya hubo alguna llamada efectiva y a `asignado` si no la hubo; conserva el mismo agente, el registro y el seguimiento donde habían quedado.
- Completar las 13 secciones del registro **no cambia el estado** (N-08): solo deja el evento «Registro del caso completo».

---

## `usuario`

Personas que usan el módulo. **Propuesta:** si la plataforma ya tiene tabla de usuarios, esta se reduce a una referencia más el rol dentro del módulo.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `usuario_plataforma_id` | uuid | Sí | Referencia al usuario de la plataforma, si existe |
| `nombre` | text | No | Nombre completo (en los eventos se copia, ver [`05`](05-timeline-y-auditoria.md#evento)) |
| `rol` | enum `rol_usuario` | No | `agente_integral` · `agente_familiares` · `supervision` |
| `cargo` | text | Sí | Texto libre: «Agente de familiares», «Supervisora de familiares» |
| `activo` | boolean | No | Por defecto `true`. Quien deja de trabajar se desactiva, no se borra |
| `creado_en` | timestamptz | No | Por defecto `now()` |

Reglas: un usuario tiene **un** rol en el módulo. Los demás roles del menú (Supervisor, Administrador, Enlace Territorial) no actúan sobre el caso; ver `ACCESOS_POR_ROL.md`.

## `usuario_cobertura`

Departamentos que cubre cada agente de familiares. En el prototipo es solo una **pista** para la supervisión al asignar (la cobertura de cada persona es inventada); no restringe quién puede recibir un caso.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `usuario_id` | uuid | No | FK → `usuario` |
| `departamento_id` | smallint | No | FK → `departamento` |

Clave primaria: (`usuario_id`, `departamento_id`).

---

## `reporte`

Aviso de un **posible** caso (formulario de reporte, N-02). Lo crea quien reporta (Agente Integral, Supervisión o Enlace Territorial). Las preguntas están en [`04`](04-diccionario-de-campos.md#1-reporte-de-un-posible-caso-reporte).

| Columna | Tipo | Nulo | Pregunta / descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `codigo` | text | No | `REP-AAAA-NNNN`, único |
| `estado` | enum `estado_reporte` | No | `por_registrar` (por defecto) · `registrado` · `descartado` |
| `canal_id` | smallint | No | `rp_canal` · FK → `canal_reporte` |
| `reporta_nombre` | text | Sí | `rp_reporta_nombre` |
| `reporta_entidad` | text | Sí | `rp_reporta_entidad` (solo si el canal es enlace territorial o entidad) |
| `reporta_contacto` | text | Sí | `rp_reporta_contacto` (teléfono o correo; sirve para pedir ampliación, no para contactar a la familia) |
| `victima_nombre` | text | Sí | `rp_victima_nombre` |
| `victima_documento` | text | Sí | `rp_victima_documento` |
| `victima_documento_norm` | text | Sí | Solo los dígitos de `victima_documento`; sirve para detectar duplicados. Lo calcula la aplicación |
| `fecha_hecho` | date | No | `rp_fecha_hecho` (aproximada si no se sabe) |
| `departamento_id` | smallint | No | `rp_departamento` · FK → `departamento` |
| `municipio_id` | integer | No | `rp_municipio` · FK → `municipio` (debe pertenecer al departamento) |
| `descripcion` | text | No | `rp_descripcion` |
| `hay_ninos` | enum `si_no_nosabe` | No | `rp_ninos` |
| `hay_riesgo_inmediato` | enum `si_no_nosabe` | No | `rp_riesgo` |
| `observaciones` | text | Sí | `rp_observaciones` |
| `caso_id` | uuid | Sí | FK → `caso`. Se llena cuando el reporte se convierte en caso |
| `motivo_descarte_id` | smallint | Sí | FK → `motivo_descarte` |
| `detalle_descarte` | text | Sí | Texto libre del descarte |
| `descartado_por` | uuid | Sí | FK → `usuario` |
| `descartado_en` | timestamptz | Sí | |
| `creado_por` | uuid | No | FK → `usuario` |
| `creado_en` | timestamptz | No | Por defecto `now()` |

Restricciones:

- `estado = 'registrado'` ⇔ `caso_id` no es nulo (y `caso_id` es único: un reporte da, como mucho, un caso).
- `estado = 'descartado'` ⇔ `motivo_descarte_id`, `descartado_por` y `descartado_en` no son nulos. Un reporte descartado no vuelve atrás.
- `municipio_id` debe ser un municipio de `departamento_id` (clave foránea compuesta o disparador).

Índices: (`estado`, `creado_en` desc) para la lista; (`victima_documento_norm`) para avisar de reportes duplicados (Q-04); (`departamento_id`).

> El prototipo avisa si ya existe **otro reporte no descartado** con el mismo documento. Es un aviso, no una restricción única, porque un mismo hecho puede reportarse por dos vías antes de descartarse el duplicado.

---

## `caso`

El caso de feminicidio. Es la tabla alrededor de la cual cuelga todo lo demás. Solo lleva lo que se consulta en listas y filtros; los datos de la víctima y de la familia están en `caso_apertura` y en el registro.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `codigo` | text | No | `FEM-AAAA-NNNN`, único |
| `reporte_id` | uuid | Sí | FK → `reporte`, único. Nulo si el caso se abrió **sin reporte previo** (el prototipo lo permite) |
| `estado` | enum `estado_caso` | No | Ver el diagrama de arriba. Por defecto `pendiente_validacion` |
| `prioridad` | enum `prioridad_caso` | No | `normal` (por defecto) · `alta`. Nace `alta` si la apertura responde riesgo inmediato = «Sí»; la supervisión puede cambiarla al validar |
| `agente_actual_id` | uuid | Sí | FK → `usuario`. Copia del agente de la asignación vigente, para filtrar «Mis casos». Lo mantiene la aplicación; la verdad es `caso_asignacion` |
| `autoriza_registro` | enum `si_no_pendiente` | No | Copia de `m0_2_autoriza` (consentimiento, sección 0.2). `pendiente` (por defecto) · `si` · `no`. Es la compuerta que habilita las demás secciones |
| `registro_completo_en` | timestamptz | Sí | Momento en que las 13 secciones quedaron completas (evento `registro_completo`) |
| `version` | integer | No | Control de concurrencia; empieza en 1 |
| `creado_por` | uuid | No | FK → `usuario` (el Agente Integral que abrió el caso) |
| `creado_en` | timestamptz | No | Por defecto `now()` |
| `actualizado_en` | timestamptz | No | |

Restricciones y reglas:

- `agente_actual_id` no es nulo desde `asignado` y mientras el caso esté activo; es nulo antes. Debe coincidir con la fila vigente de `caso_asignacion`.
- Si `autoriza_registro = 'no'`, el estado solo puede ser `cerrado_sin_consentimiento` (o `en_atencion` tras una reapertura donde la supervisión lo permita; ver [D-06](07-decisiones-y-pendientes.md#d-06--reabrir-un-caso-sin-consentimiento)).
- **Llamada activa:** no es una columna; es la fila de `llamada` con `fin` nulo (como mucho una por caso, ver [`03`](03-llamadas-seguimiento-y-tareas.md#llamada)).

Índices: (`estado`), (`agente_actual_id`, `estado`), (`prioridad`, `creado_en`), (`creado_en` desc).

## `caso_apertura`

Datos mínimos con los que el Agente Integral abre el caso y que revisa la supervisión (N-07). Relación 1 a 1 con `caso`. Preguntas en [`04`](04-diccionario-de-campos.md#2-apertura-del-caso-caso_apertura).

| Columna | Tipo | Nulo | Pregunta / descripción |
|---|---|:-:|---|
| `caso_id` | uuid | No | Clave primaria y FK → `caso` |
| `canal_id` | smallint | No | `ap_canal` · FK → `canal_reporte` |
| `fecha_recepcion` | date | No | `ap_fecha_recepcion` |
| `victima_nombres` | text | No | `ap_nombres` |
| `victima_tipo_documento` | text | No | `ap_tipo_documento` (valor de la lista de la versión del formulario) |
| `victima_numero_documento` | text | No | `ap_numero_documento` |
| `victima_documento_norm` | text | No | Solo dígitos del anterior; lo calcula la aplicación. Se usa para avisar si ya existe **otro caso** con ese documento |
| `fecha_hecho` | date | No | `ap_fecha_hecho` |
| `departamento_id` | smallint | No | `ap_departamento` · FK → `departamento` |
| `municipio_id` | integer | No | `ap_municipio` · FK → `municipio` |
| `contacto_nombre` | text | No | `ap_contacto_nombre` |
| `contacto_parentesco` | text | No | `ap_contacto_parentesco` |
| `contacto_telefono` | text | No | `ap_contacto_telefono` |
| `contacto_telefono2` | text | Sí | `ap_contacto_telefono2` |
| `contacto_horario` | enum `horario_contacto` | Sí | `ap_contacto_horario`: `manana` · `tarde` · `noche` · `cualquier_momento` |
| `descripcion` | text | No | `ap_descripcion` |
| `hay_ninos` | enum `si_no_nosabe` | No | `ap_ninos` |
| `hay_riesgo_inmediato` | enum `si_no_nosabe` | No | `ap_riesgo` |
| `riesgo_detalle` | text | Sí | `ap_riesgo_detalle`; obligatorio si `hay_riesgo_inmediato = 'si'` |
| `entidades_conocen` | text[] | Sí | `ap_entidades` (varias opciones; «Ninguna» es excluyente) |
| `observaciones` | text | Sí | `ap_observaciones` |
| `abierto_por` | uuid | No | FK → `usuario` |
| `abierto_en` | timestamptz | No | |
| `actualizado_en` | timestamptz | No | Cambia cuando el Agente Integral corrige y reenvía una apertura devuelta |

Reglas:

- **Precarga del registro.** Al abrir el caso, la aplicación copia estos datos al registro: documento (0.1 y 1.2), nombres (1.2), fecha del hecho (1.2), departamento, municipio y descripción (2.1) y un primer familiar vocero (1.1) con nombre, parentesco y teléfonos de contacto. Desde ahí el registro y la apertura **son independientes**: editar el registro no cambia la apertura. La lista de casos muestra el nombre del registro si existe y el de la apertura si no (`v_caso_lista`).
- **Criterios de validación (N-07).** Los seis ítems que revisa la supervisión (documento de 5 o más dígitos, fecha no futura, departamento y municipio, contacto con teléfono de 7 o más dígitos, descripción de 40 o más caracteres, alertas respondidas) **se calculan en la aplicación**, no son restricciones: la supervisión puede devolver el caso por incumplirlos.
- Índices: (`victima_documento_norm`), (`departamento_id`, `municipio_id`), (`fecha_hecho`).

---

## `caso_validacion`

Cada revisión de la supervisión. El prototipo guarda el **historial** de validaciones y devoluciones; el estado vigente sale de `caso.estado`.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `resultado` | enum `resultado_validacion` | No | `validado` · `devuelto` |
| `comentario` | text | Sí | Obligatorio si `devuelto` (lo que debe corregir el Agente Integral) |
| `prioridad_resultante` | enum `prioridad_caso` | Sí | Prioridad fijada al validar, si la supervisión la cambió |
| `criterios` | jsonb | Sí | **Propuesta:** copia de la lista de seis criterios con su resultado en el momento de la revisión |
| `revisado_por` | uuid | No | FK → `usuario` (rol `supervision`) |
| `revisado_en` | timestamptz | No | |

Índice: (`caso_id`, `revisado_en`). El «reenvío» del Agente Integral no tiene tabla propia: queda como evento `reenviado` con los cambios campo a campo.

## `caso_asignacion`

Historial de agentes asignados. **Solo un agente de familiares por caso a la vez (N-06).** Sirve a la asignación, a la reasignación con motivo y a la asignación masiva.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `agente_id` | uuid | No | FK → `usuario` (rol `agente_familiares`) |
| `asignado_por` | uuid | No | FK → `usuario` (rol `supervision`) |
| `desde` | timestamptz | No | |
| `hasta` | timestamptz | Sí | Nulo mientras sea la asignación vigente |
| `motivo` | text | Sí | Comentario al asignar; **obligatorio al reasignar** |
| `lote_id` | uuid | Sí | **Propuesta:** agrupa los casos asignados juntos en una asignación masiva |

Restricciones:

- **Índice único parcial** (`caso_id`) donde `hasta` es nulo: garantiza un solo agente vigente.
- `hasta` debe ser mayor o igual que `desde`.
- Al reasignar, la aplicación cierra la fila vigente (`hasta = now()`), abre la nueva y actualiza `caso.agente_actual_id`. Si había una llamada activa, se cierra (el prototipo la descarta al reasignar; ver [D-07](07-decisiones-y-pendientes.md#d-07--llamada-activa-al-reasignar)).
- Solo se puede asignar un caso `validado`; se puede reasignar uno `asignado` o `en_atencion`.

La **carga de trabajo** que ve la supervisión al asignar sale de contar los casos activos por agente (vista `v_carga_agente`, en [`03`](03-llamadas-seguimiento-y-tareas.md#vistas-para-las-pantallas)).

## `caso_cierre`

Los dos cierres posibles y su reapertura. Un caso puede cerrarse y reabrirse varias veces, por eso es una tabla de historial y no columnas de `caso`.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `tipo` | enum `tipo_cierre` | No | `sin_consentimiento` (sección 0.2 = «No») · `ciclo_concluido` (seguimiento con conclusión = «Sí») |
| `cerrado_en` | timestamptz | No | |
| `cerrado_por` | uuid | No | FK → `usuario` (el agente que guardó 0.2 o cerró el seguimiento) |
| `seguimiento_id` | uuid | Sí | FK → `seguimiento`; solo en `ciclo_concluido` |
| `motivo` | text | Sí | `s7_motivo` (lista) o, en `sin_consentimiento`, lo que la familia manifestó en `m0_2_limitaciones` |
| `descripcion` | text | Sí | `s7_descripcion`: razones que sustentan la conclusión |
| `reabierto_en` | timestamptz | Sí | Nulo mientras el cierre esté vigente |
| `reabierto_por` | uuid | Sí | FK → `usuario` (supervisión) |
| `motivo_reapertura` | text | Sí | Obligatorio al reabrir |

Restricciones:

- **Índice único parcial** (`caso_id`) donde `reabierto_en` es nulo: un caso tiene como mucho un cierre vigente.
- `reabierto_en`, `reabierto_por` y `motivo_reapertura` se llenan juntos o ninguno.
- `caso.estado` es `cerrado_sin_consentimiento` o `ciclo_concluido` si y solo si existe un cierre vigente del mismo tipo.
- Las **preguntas del módulo 7** (acciones institucionales a partir de la conclusión) quedan en `seguimiento.valores`; aquí solo se copia lo necesario para consultar los cierres.
