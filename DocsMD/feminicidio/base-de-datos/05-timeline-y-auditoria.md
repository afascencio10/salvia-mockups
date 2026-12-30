# 05 · Timeline y auditoría

El **timeline** es la historia completa del caso: cada cosa que pasa deja un evento, y cada edición de un dato deja el
valor de antes y el de después. Es la fuente de la pestaña «Timeline» del detalle del caso y la prueba de quién hizo qué.

[← Índice](README.md)

## Principios

- **Solo se agrega.** `evento` y `evento_cambio` no se editan ni se borran (se retira el permiso de `UPDATE` y `DELETE` y se refuerza con un disparador). Una corrección es un evento nuevo.
- **Cada acción que cambia algo crea su evento en la misma transacción** que el cambio. Si la acción falla, no queda evento; si el evento falla, no queda el cambio.
- **Se copia el nombre y el rol de quien actuó** en el evento: el timeline debe leerse igual aunque la persona cambie de nombre o de rol, o se desactive.
- **Las notas son eventos** (`tipo = 'nota'`): el agente (o la supervisión) escribe una nota libre y se ve en la línea de tiempo.
- El timeline mezcla lo que hace la persona y lo que hace el sistema (p. ej. «Registro del caso completo»); el sistema actúa con el rol `sistema`.

---

## `evento`

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `caso_id` | uuid | No | FK → `caso`. Todo evento pertenece a un caso (el evento «Reporte recibido» se crea al abrir el caso, con la fecha del reporte) |
| `ts` | timestamptz | No | Momento del evento. Es la hora real de la acción, **no** la de inserción, salvo en las cargas masivas |
| `tipo` | text | No | FK → `tipo_evento.codigo` |
| `categoria` | enum `categoria_evento` | No | `entrada` · `supervision` · `llamada` · `contacto` · `registro` · `seguimiento` · `gestion` · `cierre` · `nota`. Se repite de `tipo_evento` para filtrar sin unir (FK compuesta `tipo`, `categoria`) |
| `actor_id` | uuid | Sí | FK → `usuario`. Nulo si actuó el sistema |
| `actor_nombre` | text | No | Nombre copiado en el momento del evento |
| `actor_rol` | enum `rol_actor` | No | `agente_integral` · `agente_familiares` · `supervision` · `sistema` |
| `llamada_id` | uuid | Sí | FK → `llamada`: la llamada en la que ocurrió, si aplica (permite agrupar el timeline por llamada) |
| `ref_tipo` | enum `tipo_referencia` | Sí | `seccion` · `seguimiento` · `contacto`: a qué objeto lleva el vínculo del evento |
| `ref_id` | text | Sí | `seccion_id`, o el `id` del seguimiento o del contacto (`text` porque las secciones tienen id de texto) |
| `titulo` | text | No | Una línea: «Seguimiento 3 registrado» |
| `detalle` | text | Sí | Texto de apoyo. En las notas es el texto de la nota |
| `creado_en` | timestamptz | No | Por defecto `now()`: cuándo se insertó |

Índices: (`caso_id`, `ts`) para el timeline; (`caso_id`, `categoria`, `ts`) para los filtros por categoría; (`llamada_id`).

**Orden.** El timeline se lee en orden **ascendente** (más antiguos primero) y se puede invertir; se ordena por (`ts`, `creado_en`, `id`) para desempatar eventos de la misma acción.

**Filtro de «Llamada».** Como `llamada_id` es una columna, el filtro por llamada y el conteo de eventos por llamada son consultas directas.

## `evento_cambio`

El **antes → después** de cada pregunta que cambió en un evento (ediciones del registro, de la apertura reenviada, de la ruta de atención, de barreras y medidas, de la acción simbólica). Es lo que muestra el bloque «Cambios» de una tarjeta del timeline.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `evento_id` | uuid | No | FK → `evento` |
| `orden` | smallint | No | Posición dentro del evento |
| `campo` | text | No | Id de la pregunta (`m1_2_nombres`) o, en bloques, `<seccion>.<n>` para una persona agregada o quitada (`m3.0`) |
| `etiqueta` | text | No | Texto de la pregunta **copiado** en ese momento (con el prefijo del ítem si es de un bloque, p. ej. «Huérfana/o 2 · Nombre completo») |
| `antes` | jsonb | Sí | Valor anterior en bruto; nulo si no había |
| `despues` | jsonb | Sí | Valor nuevo en bruto; nulo si se borró |

Único (`evento_id`, `orden`). Índice (`campo`) si se quiere reconstruir el historial de una pregunta.

> **Diferencia con el prototipo.** El prototipo guarda `antes` y `despues` ya formateados como texto para mostrar
> («Sí», «12/03/2026», «Medellín, Antioquia»). Guardar el valor en bruto (como está en el JSON de la respuesta) y
> formatear al mostrar evita ambigüedades y permite buscar. La `etiqueta` sí se copia, porque el texto de una pregunta
> puede cambiar entre versiones del formulario.

**Qué eventos llevan cambios.** `seccion_guardada` y `seccion_preguardada` (diferencias de la sección y de su bloque),
`reenviado` (diferencias de la apertura corregida), `ruta_actualizada`, `barrera`, `me` y `accion_simbolica`. Los demás no.

**Sensibilidad.** `antes` y `despues` duplican datos personales y de salud o judiciales de la familia: tienen **la misma
protección y la misma regla de acceso** que la tabla de origen (ver [`07`](07-decisiones-y-pendientes.md#datos-sensibles-y-permisos)).

---

## `auditoria_acceso`

**Propuesta; no existe en el prototipo.** El timeline registra lo que se **cambia**; esta tabla registra lo que se
**consulta**, que en un módulo con datos de víctimas es igual de importante (quién abrió un caso que no era suyo, quién
exportó datos).

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | uuid | No | Clave primaria |
| `ts` | timestamptz | No | Por defecto `now()` |
| `usuario_id` | uuid | No | FK → `usuario` |
| `rol` | enum `rol_usuario` | No | Rol con el que actuó |
| `caso_id` | uuid | Sí | FK → `caso`. Nulo en consultas de lista |
| `accion` | enum `accion_acceso` | No | `ver_caso` · `ver_registro` · `ver_timeline` · `exportar` · `buscar` |
| `detalle` | jsonb | Sí | Parámetros útiles (filtros de la búsqueda, formato de la exportación). **Sin** datos personales |
| `ip` | inet | Sí | |

Reglas: solo se agrega; se registra siempre que alguien **distinto del agente asignado** abre un caso, y siempre en las
exportaciones; retención a definir ([D-09](07-decisiones-y-pendientes.md#d-09--retención-y-borrado-de-datos)).

Índices: (`caso_id`, `ts`), (`usuario_id`, `ts`).
