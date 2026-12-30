# 03 · Llamadas, seguimiento y tareas

La parte **repetitiva** del módulo: cada contacto con la familia (llamada), la agenda de contactos a futuro, el
formulario de seguimiento de 7 módulos y las gestiones que tienen vida propia (barreras, medidas de emergencia y acción
simbólica), que el detalle del caso muestra como **tareas**.

[← Índice](README.md) · Preguntas del seguimiento: [`04-diccionario-de-campos.md`](04-diccionario-de-campos.md#4-seguimiento-7-módulos--seguimiento-seguimiento_barrera-seguimiento_medida_emergencia)

## Cómo se relacionan

```mermaid
flowchart LR
  A[contacto_programado<br/>agenda a futuro] -.->|una llamada efectiva<br/>la cumple| L
  L[llamada<br/>inicio, fin, resultado] -->|se trabaja en| S[seguimiento<br/>7 módulos]
  L --> R[llamada_seccion_editada<br/>secciones del registro tocadas]
  S -->|al cerrar| G[caso_gestion_estado<br/>ruta y acción simbólica vigentes]
  S -->|módulo 3| B[barrera + barrera_historial]
  S -->|módulo 4| M[medida_emergencia + medida_emergencia_historial]
  B --> T[v_tarea]
  M --> T
  G --> T
  S -->|módulo 7: concluye = Sí| C[caso_cierre]
```

---

## `llamada`

Cada contacto con la familia, **efectivo o no**. El agente la registra con «Iniciar llamada» y **elige el resultado en ese
momento**. Si es **efectiva**, la llamada queda **activa** (`fin` nulo) y se habilita el modo edición del registro y del
seguimiento (N-05) hasta que el agente pulse «Finalizar llamada». Si **no hubo contacto** (no contesta, ocupado, número
errado, reprogramar), la llamada se guarda ya terminada (`fin` = `inicio`) como un intento fallido y no habilita nada.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `n` | smallint | No | Número consecutivo dentro del caso (1, 2, 3…). Único con `caso_id` |
| `agente_id` | uuid | No | FK → `usuario`: el agente que llamó (el asignado en ese momento) |
| `inicio` | timestamptz | No | |
| `fin` | timestamptz | Sí | Nulo solo mientras la llamada efectiva esté activa. En un intento sin contacto es igual a `inicio` |
| `canal` | enum `canal_contacto` | No | `llamada_telefonica` · `whatsapp_llamada` · `videollamada` |
| `interlocutor` | text | Sí | Con quién se habló (la persona vocera u otra) |
| `resultado` | enum `resultado_llamada` | No | `efectiva` · `no_contesta` · `ocupado` · `numero_errado` · `reprogramar`. Se define al iniciar |
| `notas` | text | Sí | Notas del agente al registrar la llamada (útiles sobre todo en los intentos sin contacto) |
| `resumen` | text | Sí | Resumen opcional que escribe el agente al finalizar. Las secciones editadas y el seguimiento los agrega el sistema al texto del evento `llamada_finalizada` |
| `seguimiento_id` | uuid | Sí | FK → `seguimiento`: el seguimiento en el que se trabajó durante la llamada. Un mismo seguimiento en borrador puede retomarse en varias llamadas |

Restricciones y reglas:

- **Una sola llamada activa por caso:** índice único parcial (`caso_id`) donde `fin` es nulo. Reemplaza la columna «llamada activa» del prototipo.
- `fin` ≥ `inicio`; si `fin` es nulo, `resultado` debe ser `efectiva` (solo una llamada efectiva puede estar activa).
- La duración («Llamada 2 finalizada · 14 min») es `fin` − `inicio`, mínimo 1 minuto.
- Solo se puede iniciar una llamada si el caso está `asignado` o `en_atencion`, y solo la inicia el agente asignado.
- **Primera llamada efectiva** → `caso.estado` pasa de `asignado` a `en_atencion` y se crea el evento `primer_contacto`. Las llamadas no efectivas dejan el evento `intento_contacto`.
- **Intentos fallidos:** el prototipo cuenta los intentos no efectivos seguidos desde la última efectiva; desde el tercero sugiere avisar a la supervisión (Q-05). Se calcula, no se guarda.
- **Contacto cumplido:** al **iniciar** una llamada efectiva se marca como `realizado` el contacto programado más antiguo con fecha ≤ hoy, y se anota en el evento (ver `contacto_programado`).

Índices: (`caso_id`, `n`), (`agente_id`, `inicio`).

## `llamada_seccion_editada`

Qué secciones del registro se guardaron durante cada llamada. Lo muestran las tarjetas de «Contactos» («Secciones editadas en esta llamada»).

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `llamada_id` | uuid | No | FK → `llamada` |
| `seccion_id` | text | No | FK → `seccion_registro` |
| `completa` | boolean | No | Si quedó completa en esa llamada |
| `editado_en` | timestamptz | No | Última vez que se guardó en esa llamada |

Clave primaria: (`llamada_id`, `seccion_id`).

---

## `contacto_programado`

Agenda de contactos a futuro que arma el agente en la pestaña «Contactos». El más cercano es el «próximo seguimiento» de las alertas y de «Mis casos».

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `fecha` | date | No | Día programado |
| `hora` | time | Sí | Opcional |
| `canal` | enum `canal_contacto` | No | |
| `motivo` | text | Sí | Para qué se llamará |
| `estado` | enum `estado_contacto` | No | `programado` (por defecto) · `realizado` · `cancelado` |
| `llamada_id` | uuid | Sí | FK → `llamada`: la llamada que lo cumplió (solo si `realizado`) |
| `motivo_cancelacion` | text | Sí | Obligatorio si `cancelado` |
| `cerrado_en` | timestamptz | Sí | Cuando pasó a `realizado` o `cancelado` |
| `creado_por` | uuid | No | FK → `usuario` |
| `creado_en` | timestamptz | No | |

Restricciones:

- `realizado` ⇒ `llamada_id` no es nulo; `cancelado` ⇒ `motivo_cancelacion` y `cerrado_en` no son nulos.
- Solo se programa, reprograma o cancela mientras el caso esté `asignado` o `en_atencion`; si el caso se cierra, los contactos `programado` ya no cuentan como pendientes (la vista los ignora).
- Índice: (`caso_id`, `estado`, `fecha`).

**Próximo contacto de un caso** = la fecha más cercana entre sus contactos `programado`; si no hay ninguno, la fecha `proximo_seguimiento` del último seguimiento cerrado (vista `v_proximo_contacto`). La sugerencia de +15 días al cerrar un seguimiento es una **deducción** del prototipo (la documentación no define la periodicidad).

## `contacto_reprogramacion`

Cada vez que se cambia un contacto programado se conserva **cómo estaba antes**. El timeline lo cuenta («Contacto reprogramado: antes → después»).

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `contacto_id` | uuid | No | FK → `contacto_programado` |
| `fecha_anterior` | date | No | |
| `hora_anterior` | time | Sí | |
| `canal_anterior` | enum `canal_contacto` | No | **Propuesta:** el prototipo también permite cambiar canal y motivo al reprogramar, pero solo guarda fecha y hora anteriores |
| `motivo_anterior` | text | Sí | **Propuesta**, igual que el anterior |
| `reprogramado_por` | uuid | No | FK → `usuario` |
| `reprogramado_en` | timestamptz | No | |

---

## `seguimiento`

El formulario de seguimiento (7 módulos) que se diligencia en cada contacto efectivo, **desde la primera llamada y sin
esperar a que el registro esté completo** (N-08). Se puede dejar en borrador y se cierra al finalizar.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `n` | smallint | No | Consecutivo dentro del caso. Único con `caso_id` |
| `llamada_inicio_id` | uuid | No | FK → `llamada`: la llamada en la que se empezó |
| `llamada_cierre_id` | uuid | Sí | FK → `llamada`: la llamada en la que se cerró. Puede ser distinta de la de inicio si el borrador se retomó |
| `agente_id` | uuid | No | FK → `usuario` |
| `fecha` | date | No | Fecha del seguimiento |
| `estado` | enum `estado_seguimiento` | No | `borrador` (por defecto) · `cerrado` |
| `valores` | jsonb | No | Respuestas de los módulos 1, 2, 5, 6 y 7 **y** las compuertas del 3 y 4 (`s3_hay_barreras`, `s4_hay_me`). Las barreras y medidas van en sus tablas |
| `formulario_version_id` | uuid | No | FK → `formulario_version` (formulario `seguimiento`) |
| `proximo_seguimiento` | date | Sí | Copia de `s6_proximo` al cerrar (obligatoria en el formulario) |
| `concluye_ciclo` | boolean | Sí | Copia de `s7_concluye` al cerrar |
| `creado_en` | timestamptz | No | |
| `cerrado_en` | timestamptz | Sí | Obligatorio si `estado = 'cerrado'` |

Reglas:

- **Un borrador a la vez por caso.** Índice único parcial (`caso_id`) donde `estado = 'borrador'`. Un borrador no se pierde al terminar la llamada: la siguiente llamada lo **retoma** («Continuar seguimiento»), por eso `llamada.seguimiento_id` no es único.
- Se crea o edita **solo dentro de una llamada activa** del agente asignado (igual que el registro).
- **Al cerrar** (todo en una transacción): se validan las preguntas obligatorias visibles; se actualizan `caso_gestion_estado`, `barrera`, `medida_emergencia` y sus historiales; se crean los eventos del seguimiento y de cada gestión que cambió; y, si `concluye_ciclo` es verdadero, se crea el `caso_cierre` de tipo `ciclo_concluido` y el caso pasa a ese estado.
- Un seguimiento **cerrado no se edita** (ver [D-08](07-decisiones-y-pendientes.md#d-08--corregir-un-seguimiento-ya-cerrado)).
- **Valores de arranque.** Un seguimiento nuevo nace con las respuestas de ruta de atención y de acción simbólica del último estado vigente (`caso_gestion_estado`) y con las barreras y medidas ya registradas; quien lo llena solo actualiza lo que cambió. Esto lo hace la aplicación al abrir el borrador.
- **Preguntas orientadoras condicionales (módulo 1):** el grupo de huérfanas/os aparece solo si el caso las tiene (`m3_total` > 0 o con ítems) y el de medidas de emergencia solo si el caso tiene al menos una.

Índices: (`caso_id`, `n`), (`proximo_seguimiento`) donde `estado = 'cerrado'`.

## `caso_gestion_estado`

Relación 1 a 1 con `caso`. Guarda lo **vigente** de las gestiones que no tienen tabla propia, para leerlo sin recorrer todos los seguimientos. Es una consolidación: se reconstruye siempre desde el último seguimiento cerrado.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `caso_id` | uuid | No | Clave primaria y FK → `caso` |
| `ruta` | jsonb | No | Respuestas vigentes del módulo 2 (ruta de atención institucional y redes de apoyo). Por defecto `{}` |
| `accion_simbolica` | jsonb | No | Respuestas vigentes del módulo 5 (todos los momentos). Por defecto `{}` |
| `hay_barreras` | enum `si_no` | Sí | Última respuesta de `s3_hay_barreras` |
| `hay_medidas_emergencia` | enum `si_no` | Sí | Última respuesta de `s4_hay_me` |
| `seguimiento_id` | uuid | Sí | FK → `seguimiento`: el seguimiento que la actualizó por última vez |
| `actualizado_en` | timestamptz | No | |

Cada cambio en `ruta` o `accion_simbolica` deja un evento (`ruta_actualizada`, `accion_simbolica`) con los cambios campo a campo.

---

## `barrera`

Barreras institucionales que enfrenta la familia (módulo 3). **Tienen ciclo propio:** se registran en un seguimiento y se actualizan en los siguientes hasta quedar `superada`. Por eso son una tabla y no parte del JSON del seguimiento. Preguntas en [`04`](04-diccionario-de-campos.md#módulo-3--barreras-institucionales-en-la-ruta-de-atención).

| Columna | Tipo | Nulo | Pregunta / descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria (el `_id` del ítem en el prototipo) |
| `caso_id` | uuid | No | FK → `caso` |
| `sector` | text | No | `sector`: Salud, Justicia, Protección, Educación, Ministerio Público, Entidad Territorial, Atención Psicosocial, Reparación y Atención a Víctimas, Otros |
| `barreras` | text[] | Sí | `barreras`: barreras identificadas en el sector (la lista depende del sector; no aplica si el sector es «Otros») |
| `institucion` | text | Sí | `institucion` (lista según el sector) |
| `institucion_otra` | text | Sí | `institucion_otra` (si el sector es «Otros») |
| `departamento_id` | smallint | No | `departamento` · FK → `departamento` |
| `municipio_id` | integer | No | `municipio` · FK → `municipio` |
| `tipos` | text[] | No | `tipos`: tipo de barrera institucional (24 opciones) |
| `fecha` | date | No | `fecha`: cuándo se presentó |
| `funcionario` | text | Sí | `funcionario`: funcionaria/o, dependencia o entidad |
| `descripcion` | text | No | `descripcion` |
| `gestion` | text[] | No | `gestion`: gestión realizada frente a la barrera (9 opciones) |
| `gestion_otra` | text | Sí | `gestion_otra` |
| `estado` | enum `estado_barrera` | No | `estado`: `en_gestion` · `pendiente_respuesta` · `no_superada` · `superada`. **Estado actual** |
| `seguimiento_origen_id` | uuid | No | FK → `seguimiento`: donde se registró |
| `retirada_en` | timestamptz | Sí | Ver la regla de abajo |
| `retirada_en_seguimiento_id` | uuid | Sí | FK → `seguimiento` |
| `creado_en` | timestamptz | No | |
| `actualizado_en` | timestamptz | No | |

Equivalencias del estado (lo que ve la persona): `en_gestion` = «En gestión», `pendiente_respuesta` = «Pendiente de respuesta institucional», `no_superada` = «No superada», `superada` = «Superada».

**Qué cuenta como tarea:** una barrera es tarea **completada** si `estado = 'superada'`; en cualquier otro estado es **pendiente** (con el color de «en proceso», «pendiente» o «alerta» según el estado). El contador «n barrera(s) abierta(s)» de las alertas cuenta las que no están `superada` ni retiradas.

**Regla de retirada (pendiente D-05).** Si en un seguimiento posterior la persona responde «No» a «¿Se identificaron barreras?», el prototipo **quita** las barreras de la vista. En la base no se borra nada: las barreras activas se marcan con `retirada_en` y dejan de contar como tareas (ver [D-05](07-decisiones-y-pendientes.md#d-05--qué-pasa-con-las-barreras-y-medidas-si-un-seguimiento-responde-no)).

Índices: (`caso_id`, `estado`) donde `retirada_en` es nulo; (`departamento_id`, `sector`) para reportes de barreras por territorio.

## `barrera_historial`

El estado de cada barrera **en cada seguimiento** donde se tocó. Permite saber cuánto tardó una barrera en superarse.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `barrera_id` | uuid | No | FK → `barrera` |
| `seguimiento_id` | uuid | No | FK → `seguimiento` |
| `estado` | enum `estado_barrera` | No | Estado registrado en ese seguimiento |
| `estado_anterior` | enum `estado_barrera` | Sí | Nulo la primera vez |
| `registrado_en` | timestamptz | No | |
| `registrado_por` | uuid | No | FK → `usuario` |

Único (`barrera_id`, `seguimiento_id`). Los demás cambios de la barrera (descripción, gestión realizada…) quedan en `evento_cambio`.

## `medida_emergencia`

Medidas de emergencia (ME) otorgadas a la familia (módulo 4), también con ciclo propio. Preguntas en [`04`](04-diccionario-de-campos.md#módulo-4--seguimiento-a-medidas-de-emergencia-me).

| Columna | Tipo | Nulo | Pregunta / descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso` |
| `medidas` | text[] | No | `medida`: alojamiento, movilización y transporte, alimentación, atención psicosocial, servicio exequial y funerario, acción simbólica u otra definida |
| `medida_otra` | text | Sí | `medida_otra` (si eligió «Otra medida definida») |
| `fecha_otorgamiento` | date | No | `fecha_otorgamiento` |
| `estado` | enum `estado_medida` | No | `aprobada` · `en_implementacion` · `implementada` · `finalizada` · `no_implementada`. **Estado actual** |
| `entregada` | enum `si_no_parcial` | No | `entregada`: `si` · `parcialmente` · `no` |
| `fecha_entrega` | date | Sí | `fecha_entrega`; obligatoria si `entregada` es `si` o `parcialmente` |
| `respondio_necesidad` | enum `si_no_parcial` | Sí | `respondio_necesidad`; obligatoria si `entregada` es `si` o `parcialmente` |
| `observaciones` | text | Sí | `observaciones` |
| `seguimiento_origen_id` | uuid | No | FK → `seguimiento` |
| `retirada_en` | timestamptz | Sí | Igual que `barrera` (D-05) |
| `retirada_en_seguimiento_id` | uuid | Sí | FK → `seguimiento` |
| `creado_en` | timestamptz | No | |
| `actualizado_en` | timestamptz | No | |

Equivalencias del estado: `aprobada` = «Aprobada», `en_implementacion` = «En proceso de implementación», `implementada` = «Implementada», `finalizada` = «Finalizada», `no_implementada` = «No implementada».

**Qué cuenta como tarea:** **completada** si `estado` es `implementada` o `finalizada`; **pendiente** en los demás (`aprobada` → pendiente, `en_implementacion` → en proceso, `no_implementada` → alerta). La alerta «n ME sin entrega completa» cuenta las que tienen `entregada` distinto de `si`.

## `medida_emergencia_historial`

Igual que `barrera_historial`, para el estado de cada medida en cada seguimiento.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `medida_id` | uuid | No | FK → `medida_emergencia` |
| `seguimiento_id` | uuid | No | FK → `seguimiento` |
| `estado` | enum `estado_medida` | No | |
| `estado_anterior` | enum `estado_medida` | Sí | |
| `entregada` | enum `si_no_parcial` | No | La entrega también cambia entre seguimientos |
| `registrado_en` | timestamptz | No | |
| `registrado_por` | uuid | No | FK → `usuario` |

Único (`medida_id`, `seguimiento_id`).

---

## Acción simbólica (sin tabla propia)

La acción simbólica (módulo 5) se diligencia **por momentos** (Alistamiento, I. Sembrar la memoria, II. Cuidar y hacer
crecer, III. Florecer y cosechar) a lo largo de varios seguimientos, pero es **una por caso**. Por eso sus respuestas viven
en `caso_gestion_estado.accion_simbolica` (lo vigente) y en cada `seguimiento.valores` (lo que se respondió en cada
momento). Cada momento se muestra como una tarea:

- Aparece cuando se responde **su primera pregunta**.
- Está **en proceso** si faltan preguntas visibles por responder y **completada** cuando todas las visibles tienen respuesta.

Si más adelante hace falta consultar la acción simbólica en reportes (por ejemplo, cuántas se realizaron este año),
conviene promover a una tabla `accion_simbolica` con las preguntas 5.8 y 5.9; el prototipo no lo exige.

---

## Vistas para las pantallas

No son tablas: son consultas guardadas que alimentan las pantallas del prototipo.

| Vista | Qué devuelve | Pantalla |
|---|---|---|
| `v_caso_lista` | Una fila por caso con código, nombre de la víctima (del registro; si no hay, de la apertura), documento, departamento y municipio, estado, prioridad, agente, avance del registro, próximo contacto, número de alertas | Casos de feminicidio · Mis casos |
| `v_progreso_registro` | Por caso: secciones `completa`, `preguardada` y `sin_iniciar`, y el total (13) | Resumen · alertas |
| `v_proximo_contacto` | Por caso: la fecha del contacto `programado` más cercano o, si no hay, `proximo_seguimiento` del último seguimiento cerrado; y los días que faltan o que se pasó | Alertas «Seguimiento vencido / hoy / en n días» |
| `v_tarea` | Una fila por tarea: tipo (`barrera`, `medida_emergencia`, `accion_simbolica`), título, estado, si está completada, y la referencia a su fila | Detalle · Tareas |
| `v_carga_agente` | Por agente de familiares: casos activos (`asignado` y `en_atencion`) y casos con seguimiento vencido | Asignación y reasignación |

Las **alertas** del caso (riesgo inmediato reportado, sin contacto o con intentos fallidos, seguimiento vencido o próximo,
sin contacto hace 7 días o más, registro incompleto, barreras abiertas, medidas sin entrega completa, huérfanas/os) se
**calculan** a partir de estas vistas y de las tablas; no se guardan.
