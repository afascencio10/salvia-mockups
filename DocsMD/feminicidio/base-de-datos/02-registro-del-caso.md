# 02 · Registro del caso (13 secciones)

El registro es **lineal y acumulativo** (N-04, N-05): se va llenando sección por sección, en cualquier llamada, mientras
el seguimiento corre en paralelo (N-08). Cada sección se puede preguardar (incompleta) o guardar completa, y cada
edición queda en el timeline con su antes → después.

[← Índice](README.md) · Preguntas de cada sección: [`04-diccionario-de-campos.md`](04-diccionario-de-campos.md#3-registro-del-caso-13-secciones--registro_seccion-y-registro_bloque_item)

## Cómo se guardan las respuestas

El registro tiene **146 preguntas guardables** (más 5 calculadas por el sistema) repartidas en 13 secciones, y la hoja de
especificación todavía puede cambiar (los catálogos están marcados «de ejemplo»). Una columna por pregunta obligaría a
migrar la base cada vez que se ajuste el formulario. Por eso se propone:

| Qué | Dónde | Por qué |
|---|---|---|
| Respuestas de cada sección | `registro_seccion.valores` (`jsonb`: `{ "m1_2_nombres": "…", … }`) | Una fila por caso y sección; la clave es el id de la pregunta |
| Personas de los bloques repetibles (vocero, huérfanas/os, dependientes) | `registro_bloque_item.valores` (`jsonb`), una fila por persona | Cada persona se agrega, edita o quita sola |
| Datos que se consultan, filtran o validan mucho | **Columnas promovidas** en `caso` y `caso_apertura` (ver abajo) | Índices y reportes sin abrir el JSON |
| Qué versión del formulario se usó | `registro_seccion.formulario_version_id` | Para interpretar respuestas viejas si el formulario cambia |
| Quién cambió qué | `evento` + `evento_cambio` ([`05`](05-timeline-y-auditoria.md)) | Antes → después de cada pregunta |

> La alternativa (una tabla con una fila por respuesta, o una columna por pregunta) y sus costos están en
> [D-02](07-decisiones-y-pendientes.md#d-02--respuestas-del-registro-en-json-o-en-columnas).

**Reglas del contenido del JSON** (las aplica la aplicación y se prueban con el esquema del formulario, no la base):

- Solo se guardan las preguntas **visibles** según las condiciones del formulario (`condicional`); si una respuesta deja
  oculta otra, esa otra se **borra** del JSON (el prototipo hace lo mismo al guardar).
- Las preguntas `multiple` se guardan como lista; las `single` y `dropdown`, como texto (hoy el texto de la opción; ver [D-03](07-decisiones-y-pendientes.md#d-03--códigos-estables-en-las-opciones)); las `date` como `AAAA-MM-DD`; las `time` como `HH:MM`; las `number` como número.
- Las preguntas `auto` (número de caso, edad al momento del hecho, fecha del hecho en 2.1, «¿ya estaba registrada en SALVIA?») **no se guardan**: se calculan al mostrarlas.
- Los **valores vacíos no se guardan** (ni `""` ni `[]` ni `null`).

---

## `formulario_version`

Versiones de los cuatro formularios del módulo. La definición completa (secciones, preguntas, opciones, condiciones,
obligatoriedad) vive aquí como JSON, así la base puede validar y reconstruir cualquier formulario viejo. En el prototipo
esa definición es el código de `entradaSchema.js`, `registroSchema.js` y `seguimientoSchema.js`.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `formulario` | enum `formulario` | No | `reporte` · `apertura` · `registro` · `seguimiento` |
| `version` | integer | No | 1, 2, 3… |
| `definicion` | jsonb | No | Estructura del formulario (equivalente al esquema del prototipo) |
| `vigente_desde` | timestamptz | No | |
| `vigente_hasta` | timestamptz | Sí | Nulo si es la versión vigente |
| `publicado_por` | uuid | No | FK → `usuario` |
| `nota` | text | Sí | Qué cambió |

Restricciones: único (`formulario`, `version`); índice único parcial (`formulario`) donde `vigente_hasta` es nulo (una versión vigente por formulario).

**Regla de uso.** Un caso nuevo usa la versión vigente. Lo ya guardado conserva la versión con que se llenó; al editar
una sección vieja, la aplicación la migra a la versión vigente y deja el cambio en el timeline.

## `seccion_registro`

Catálogo de las 13 secciones. Es contenido fijo (se carga con la instalación); sirve para dar nombre, orden y módulo a cada `seccion_id`.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | text | No | Clave primaria. Ver la lista de abajo |
| `codigo` | text | No | Número que ve la persona: `0.1`, `4.1.1`… |
| `modulo` | smallint | No | 0 a 5 |
| `titulo` | text | No | |
| `orden` | smallint | No | Posición en el menú |
| `tiene_bloque` | boolean | No | `true` en 1.1, 3 y 4.2 |
| `maximo_items` | smallint | Sí | Tope del bloque (1.1 = 2); nulo = sin tope |

| `id` | Código | Módulo | Sección | Bloque repetible |
|---|---|:-:|---|---|
| `m0_1` | 0.1 | 0 | Datos previos al contacto y acciones institucionales adelantadas | |
| `m0_2` | 0.2 | 0 | Consentimiento informado y construcción de confianza | |
| `m1_1` | 1.1 | 1 | Datos de familiar vocero/a | Vocero/a (máx. 2) |
| `m1_2` | 1.2 | 1 | Identificación de la mujer víctima de feminicidio | |
| `m2_1` | 2.1 | 2 | Hechos del caso | |
| `m2_2` | 2.2 | 2 | Datos del presunto feminicida | |
| `m2_3` | 2.3 | 2 | Proceso judicial | |
| `m3` | 3 | 3 | Huérfanas y huérfanos por feminicidio | Huérfana/o (sin tope) |
| `m4_1` | 4.1 | 4 | Medidas de emergencia | |
| `m4_1_1` | 4.1.1 | 4 | Acción simbólica (valoración inicial y consentimiento) | |
| `m4_2` | 4.2 | 4 | Personas dependientes no huérfanas | Persona dependiente (sin tope) |
| `m5_1` | 5.1 | 5 | Resumen y análisis profesional | |
| `m5_2` | 5.2 | 5 | Plan de acción general | |

---

## `registro_seccion`

Una fila por caso y sección: su estado y sus respuestas. **Se crean las 13 filas al abrir el caso** (todas en
`sin_iniciar`), así el avance «n de 13» es un simple conteo. Las filas de precarga (ver [`01`](01-entrada-y-flujo-del-caso.md#caso_apertura)) llegan ya con algunas respuestas pero siguen en `sin_iniciar` hasta que la persona guarda la sección.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `caso_id` | uuid | No | FK → `caso` |
| `seccion_id` | text | No | FK → `seccion_registro` |
| `estado` | enum `estado_seccion` | No | `sin_iniciar` (por defecto) · `preguardada` (faltan obligatorios) · `completa` |
| `valores` | jsonb | No | Respuestas de la sección (sin las del bloque repetible). Por defecto `{}` |
| `formulario_version_id` | uuid | No | FK → `formulario_version` (formulario `registro`) |
| `editado_por` | uuid | Sí | FK → `usuario` |
| `editado_en` | timestamptz | Sí | «Última edición de la sección» que muestra el detalle |
| `llamada_id` | uuid | Sí | FK → `llamada`: la llamada en la que se guardó por última vez |
| `completada_en` | timestamptz | Sí | Primera vez que quedó `completa` |

Clave primaria: (`caso_id`, `seccion_id`).

Reglas (las aplica la aplicación; las marcadas con ⚙ conviene reforzarlas con disparadores):

1. **Solo se edita durante una llamada activa** del agente asignado (N-05). La supervisión y el Agente Integral leen, no editan.
2. **Compuerta del consentimiento.** Todas las secciones salvo 0.1 y 0.2 se habilitan cuando `caso.autoriza_registro = 'si'`. Si es `no`, no se habilita ninguna más y, **al guardar 0.2 completa** con «No», el caso se cierra (`caso_cierre.tipo = 'sin_consentimiento'`, evento `consentimiento_negado`). ⚙ Al guardar 0.2, la aplicación copia `m0_2_autoriza` a `caso.autoriza_registro`.
3. **Sin otras precedencias.** El análisis A-01 y el prototipo no exigen un orden entre las demás secciones; se pueden llenar en cualquier orden y en cualquier llamada.
4. **Completa** = todas las preguntas visibles y obligatorias tienen respuesta y no hay errores de consistencia. Si no, se guarda como `preguardada` (se permite guardar incompleto).
5. **Avance del registro** = número de filas `completa` sobre 13 (vista `v_progreso_registro`). Al llegar a 13/13 la aplicación llena `caso.registro_completo_en` y crea el evento `registro_completo`; el estado del caso no cambia.
6. ⚙ **Consistencia entre sección y bloque.** `m3_total` debe ser igual al número de huérfanas/os activos y `m4_2_total` al de dependientes activos; si no, no se puede marcar `completa`.
7. Un cambio en la sección **crea un evento** (`seccion_guardada` o `seccion_preguardada`) con los cambios campo a campo y una fila en `llamada_seccion_editada`.

Índices: (`caso_id`, `estado`). Si se necesitan búsquedas dentro de las respuestas, índice GIN sobre `valores` (ver las columnas candidatas a promover, abajo).

## `registro_bloque_item`

Las personas de los tres bloques repetibles. Cada fila es **una persona**: un familiar vocero/a (1.1), una huérfana/o (3) o una persona dependiente (4.2). Los campos de cada una están en [`04`](04-diccionario-de-campos.md#3-registro-del-caso-13-secciones--registro_seccion-y-registro_bloque_item) (18 preguntas para el vocero, 23 para huérfanas/os —más la edad al momento del hecho, que se calcula— y 8 para dependientes).

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria (en el prototipo es el `_id` del ítem) |
| `caso_id` | uuid | No | FK → `caso` |
| `seccion_id` | text | No | `m1_1` · `m3` · `m4_2` (FK → `seccion_registro`, con la condición `tiene_bloque`) |
| `orden` | smallint | No | Posición dentro de la sección (1, 2, 3…) |
| `valores` | jsonb | No | Respuestas de esa persona |
| `formulario_version_id` | uuid | No | FK → `formulario_version` |
| `creado_por` | uuid | No | FK → `usuario` |
| `creado_en` | timestamptz | No | |
| `editado_por` | uuid | Sí | FK → `usuario` |
| `editado_en` | timestamptz | Sí | |
| `eliminado_por` | uuid | Sí | FK → `usuario`. Quitar una persona es borrado lógico |
| `eliminado_en` | timestamptz | Sí | El timeline guarda «Se quitó» con el nombre |

Restricciones:

- Índice único parcial (`caso_id`, `seccion_id`, `orden`) donde `eliminado_en` es nulo.
- ⚙ **Tope del vocero (1.1):** máximo 2 ítems activos, y máximo 1 si `m0_2_vocero_unico = 'Sí'`.
- El primer vocero nace de la **precarga** de la apertura (nombre, parentesco y teléfonos de contacto).
- Reglas de consistencia con `m3_total` y `m4_2_total`: ver la regla 6 de arriba.

---

## Columnas candidatas a promover

El JSON basta para guardar y mostrar el registro. Para **reportes, filtros y alertas** conviene copiar a columnas (con
índice) los datos de abajo; la aplicación los llena al guardar la sección. Es una lista de partida, no cerrada.

| Dato | Pregunta de origen | Dónde | Para qué |
|---|---|---|---|
| Autoriza el registro | `m0_2_autoriza` | `caso.autoriza_registro` | Compuerta de las secciones y filtro de casos cerrados sin consentimiento |
| Documento de la víctima | `m1_2_tipo_documento`, `m1_2_numero_documento` | `caso_documento` *(propuesta)* o consulta al JSON | Búsqueda y duplicados con el documento **del registro** (hoy solo se indexa el de la apertura) |
| Fecha del hecho | `m1_2_fecha_hecho` / `m2_1_fecha_hecho` | consulta al JSON | Reportes por periodo |
| Lugar del hecho | `m2_1_departamento`, `m2_1_municipio` | consulta al JSON | Reportes territoriales |
| Total de huérfanas/os | `m3_total` | consulta al JSON o conteo de `registro_bloque_item` | Alerta «n huérfanas/os» y preguntas orientadoras del seguimiento |
| Perfil de la víctima | `m1_2_identidad_genero`, `m1_2_grupo_etnico`, `m1_2_nacionalidad`… | consulta al JSON | Reportes poblacionales (**datos sensibles**, ver [`07`](07-decisiones-y-pendientes.md#datos-sensibles-y-permisos)) |

Mientras no haya un requisito de reporte definido, no se promueve nada más: es más barato agregar una columna después
(con un `UPDATE` desde el JSON) que mantener duplicados que nadie usa.

> **Pendiente de producto:** el prototipo no define reportes ni indicadores; estas columnas se afinan cuando existan.
