# 06 · Catálogos, enumeraciones y tipos de evento

Listas de apoyo del módulo. Hay dos clases:

- **Tablas de catálogo** — contenido que puede cambiar o crecer sin tocar el código (departamentos, motivos de descarte…).
- **Tipos enumerados (`enum`)** — valores cortos y estables que el código conoce (estados, resultados).

[← Índice](README.md)

> ⚠ **Los catálogos del prototipo son de ejemplo.** La hoja de especificación deja varias listas como «[Lista de …]» sin
> contenido (departamentos y municipios, pueblos indígenas, equipo EAIF, entidades); el prototipo las llenó con valores
> colombianos de muestra en `src/data/feminicidio/catalogos.js`. Antes de cargar datos reales hay que reemplazarlas por las
> listas oficiales ([D-11](07-decisiones-y-pendientes.md#d-11--catálogos-oficiales)).

---

## Tablas de catálogo

### `departamento`

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | smallint | No | Clave primaria |
| `codigo_dane` | char(2) | No | Código oficial del departamento, único. *(El prototipo no lo tiene; se propone para no depender del nombre)* |
| `nombre` | text | No | Único |

El prototipo trae 33 (32 departamentos y Bogotá D.C.).

### `municipio`

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | integer | No | Clave primaria |
| `codigo_dane` | char(5) | No | Código oficial del municipio, único |
| `departamento_id` | smallint | No | FK → `departamento` |
| `nombre` | text | No | Único dentro del departamento |

El prototipo incluye solo los municipios principales de 22 departamentos y una opción «Otro municipio»; esa opción es un
atajo del prototipo y **no debe existir** en la base: con el listado completo de municipios deja de hacer falta.

### `pueblo_indigena`

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | smallint | No | Clave primaria |
| `nombre` | text | No | Único |
| `activo` | boolean | No | Por defecto `true` |

El prototipo trae 15 valores de muestra (Arhuaco, Awá, Embera, Embera Chamí, Kankuamo, Kogui, Misak, Nasa, Pastos, Sikuani, Wayuu, Wiwa, Yanacona, Zenú y «Otro pueblo indígena»). Lo usan `m1_2_indigena_pueblo_pertenecia` y `m3_indigena_pueblo_pertenece`.

### `profesional_eaif`

Equipo para el Abordaje Integral del Feminicidio. Lo eligen las preguntas `m5_2_profesional`, `s5_as_3` y `s6_profesional`.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | smallint | No | Clave primaria |
| `nombre` | text | No | |
| `cargo` | text | No | «Profesional psicosocial», «Profesional jurídico», «Coordinadora EAIF», «Profesional de gestión territorial» |
| `usuario_id` | uuid | Sí | FK → `usuario`, si la persona también usa el sistema (**pendiente**: hoy son nombres sueltos) |
| `activo` | boolean | No | Por defecto `true` |

El prototipo guarda el texto «Nombre · Cargo» en la respuesta; en la base conviene guardar el `id` y mostrar el texto desde esta tabla.

### `canal_reporte`

Canales por los que llega la información. Lo usan `rp_canal` y `ap_canal`.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | smallint | No | Clave primaria |
| `etiqueta` | text | No | Único |
| `pide_entidad` | boolean | No | `true` si, al elegirlo, se pregunta la entidad de quien reporta (Enlace territorial; Entidad) |
| `activo` | boolean | No | Por defecto `true` |

Valores del prototipo: Línea 155 · Enlace territorial · Entidad (Fiscalía, Policía, Comisaría u otra) · Medios de comunicación o redes sociales · Familiar o persona cercana · Detección directa del equipo SALVIA.

### `motivo_descarte`

Motivos con los que el Agente Integral descarta un reporte (Q-04).

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `id` | smallint | No | Clave primaria |
| `etiqueta` | text | No | Único |
| `activo` | boolean | No | Por defecto `true` |

Valores del prototipo: Duplicado de un caso o reporte existente · No corresponde a un feminicidio (otra forma de violencia) · Información insuficiente y no se pudo ampliar · Otro motivo.

### `tipo_evento`

Los tipos de evento del timeline y su categoría. Es contenido fijo ligado al código (cada tipo lo genera una acción concreta).

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `codigo` | text | No | Clave primaria |
| `categoria` | enum `categoria_evento` | No | Único con `codigo` (para la FK compuesta de `evento`) |
| `etiqueta` | text | No | Nombre legible del tipo |
| `lleva_cambios` | boolean | No | Si sus eventos suelen traer filas en `evento_cambio` |

| Categoría | `codigo` | Lo genera |
|---|---|---|
| `entrada` | `reporte_recibido` | Al abrir un caso a partir de un reporte (con la fecha del reporte) |
| `entrada` | `caso_abierto` | El Agente Integral abre el caso con los datos mínimos |
| `entrada` | `reenviado` | El Agente Integral corrige una apertura devuelta y la reenvía (**con cambios**) |
| `supervision` | `validado` | La supervisión valida la apertura |
| `supervision` | `devuelto` | La supervisión devuelve la apertura con un comentario |
| `supervision` | `asignado` | La supervisión asigna el caso a un agente (uno por caso, también en asignación masiva) |
| `supervision` | `reasignado` | Cambio de agente, con motivo |
| `supervision` | `reabierto` | La supervisión reabre un caso cerrado, con motivo |
| `llamada` | `primer_contacto` | Primera llamada efectiva del caso: el agente toma el caso y el estado pasa a `en_atencion` |
| `llamada` | `llamada_iniciada` | El agente inicia una llamada efectiva (que no es la primera) |
| `llamada` | `intento_contacto` | Intento sin contacto (no contesta, ocupado, número errado, reprogramar); la llamada se guarda ya terminada |
| `llamada` | `llamada_finalizada` | El agente finaliza una llamada efectiva: duración, secciones editadas y si registró un seguimiento |
| `contacto` | `contacto_programado` | El agente agenda un contacto a futuro |
| `contacto` | `contacto_reprogramado` | Cambia la fecha, la hora, el canal o el motivo de un contacto |
| `contacto` | `contacto_cancelado` | Cancela un contacto, con motivo |
| `registro` | `seccion_guardada` | Guarda una sección **completa** (**con cambios**) |
| `registro` | `seccion_preguardada` | Guarda una sección incompleta (**con cambios**) |
| `registro` | `registro_completo` | Las 13 secciones quedaron completas (lo genera el sistema) |
| `seguimiento` | `seguimiento_borrador` | Se preguarda un seguimiento nuevo |
| `seguimiento` | `seguimiento_registrado` | Se cierra un seguimiento |
| `gestion` | `ruta_actualizada` | Cambió la ruta de atención institucional (**con cambios**) |
| `gestion` | `barrera` | Se registró o cambió de estado una barrera (**con cambios** al actualizar) |
| `gestion` | `me` | Se registró o cambió de estado una medida de emergencia (**con cambios** al actualizar) |
| `gestion` | `accion_simbolica` | Se registraron datos de un momento de la acción simbólica (**con cambios**) |
| `cierre` | `consentimiento_negado` | Sección 0.2 guardada con «No»: el caso se cierra sin consentimiento |
| `cierre` | `ciclo_concluido` | Un seguimiento concluye el ciclo de atención |
| `nota` | `nota` | Nota libre del agente o de la supervisión |

Son 27 tipos. El timeline los agrupa en 9 categorías (los filtros de la pantalla).

### `contador_codigo`

Genera los códigos legibles sin repetirlos, aunque dos personas creen un reporte al mismo tiempo.

| Columna | Tipo | Nulo | Descripción |
|---|---|:-:|---|
| `tipo` | enum `tipo_codigo` | No | `reporte` (prefijo `REP`) · `caso` (prefijo `FEM`) |
| `anio` | smallint | No | Año del código |
| `ultimo_numero` | integer | No | Último número entregado; por defecto 0 |

Clave primaria: (`tipo`, `anio`). El siguiente número se obtiene con `UPDATE … SET ultimo_numero = ultimo_numero + 1 … RETURNING`, que bloquea la fila y evita duplicados. Formato: `REP-2026-0001`, `FEM-2026-0001` (cuatro dígitos, o más si pasan de 9 999). El número reinicia cada año.

---

## Tipos enumerados

Todos son tipos `enum` de PostgreSQL. La columna «Lo que ve la persona» es la etiqueta de la pantalla.

| Tipo | Valores (lo que ve la persona) | Se usa en |
|---|---|---|
| `rol_usuario` | `agente_integral` (Agente Integral) · `agente_familiares` (Agente de familiares) · `supervision` (Supervisión de familiares) | `usuario.rol`, `auditoria_acceso.rol` |
| `rol_actor` | los tres anteriores y `sistema` | `evento.actor_rol` |
| `estado_reporte` | `por_registrar` (Por registrar) · `registrado` (Registrado) · `descartado` (Descartado) | `reporte.estado` |
| `estado_caso` | `pendiente_validacion` (Pendiente de validación) · `devuelto` (Devuelto al Agente Integral) · `validado` (Validado · por asignar) · `asignado` (Asignado · sin contacto) · `en_atencion` (En atención) · `cerrado_sin_consentimiento` (Cerrado · sin consentimiento) · `ciclo_concluido` (Ciclo concluido) | `caso.estado` |
| `prioridad_caso` | `normal` (Normal) · `alta` (Alta) | `caso.prioridad`, `caso_validacion.prioridad_resultante` |
| `si_no_nosabe` | `si` (Sí) · `no` (No) · `no_sabe` (No sabe) | `reporte`, `caso_apertura` |
| `si_no` | `si` · `no` | `caso_gestion_estado` |
| `si_no_pendiente` | `si` · `no` · `pendiente` | `caso.autoriza_registro` |
| `si_no_parcial` | `si` (Sí) · `parcialmente` (Parcialmente) · `no` (No) | `medida_emergencia.entregada`, `.respondio_necesidad` |
| `horario_contacto` | `manana` (Mañana) · `tarde` (Tarde) · `noche` (Noche) · `cualquier_momento` (Cualquier momento) | `caso_apertura.contacto_horario` |
| `resultado_validacion` | `validado` · `devuelto` | `caso_validacion.resultado` |
| `tipo_cierre` | `sin_consentimiento` · `ciclo_concluido` | `caso_cierre.tipo` |
| `estado_seccion` | `sin_iniciar` · `preguardada` · `completa` | `registro_seccion.estado` |
| `canal_contacto` | `llamada_telefonica` (Llamada telefónica) · `whatsapp_llamada` (WhatsApp (llamada)) · `videollamada` (Videollamada) | `llamada.canal`, `contacto_programado.canal` |
| `resultado_llamada` | `efectiva` (Efectiva) · `no_contesta` (No contesta) · `ocupado` (Ocupado) · `numero_errado` (Número errado) · `reprogramar` (Reprogramar) | `llamada.resultado` |
| `estado_contacto` | `programado` (Programado) · `realizado` (Realizado) · `cancelado` (Cancelado) | `contacto_programado.estado` |
| `estado_seguimiento` | `borrador` (Borrador) · `cerrado` (Cerrado; la pantalla dice «registrado») | `seguimiento.estado` |
| `estado_barrera` | `en_gestion` (En gestión) · `pendiente_respuesta` (Pendiente de respuesta institucional) · `no_superada` (No superada) · `superada` (Superada) | `barrera.estado` |
| `estado_medida` | `aprobada` (Aprobada) · `en_implementacion` (En proceso de implementación) · `implementada` (Implementada) · `finalizada` (Finalizada) · `no_implementada` (No implementada) | `medida_emergencia.estado` |
| `formulario` | `reporte` · `apertura` · `registro` · `seguimiento` | `formulario_version.formulario` |
| `categoria_evento` | `entrada` · `supervision` · `llamada` · `contacto` · `registro` · `seguimiento` · `gestion` · `cierre` · `nota` | `evento.categoria`, `tipo_evento.categoria` |
| `tipo_referencia` | `seccion` · `seguimiento` · `contacto` | `evento.ref_tipo` |
| `accion_acceso` | `ver_caso` · `ver_registro` · `ver_timeline` · `exportar` · `buscar` | `auditoria_acceso.accion` |
| `tipo_codigo` | `reporte` · `caso` | `contador_codigo.tipo` |

## Listas de opciones de las preguntas

Las opciones de cada pregunta cerrada de los formularios (tipos de documento, parentescos, entidades, necesidades,
tipos de barrera…) **no tienen tabla propia**: son parte de la definición del formulario
(`formulario_version.definicion`, ver [`02`](02-registro-del-caso.md#formulario_version)). Así una opción nueva es una versión
nueva del formulario y las respuestas viejas siguen significando lo mismo. El diccionario indica cuántas opciones tiene cada
pregunta; la lista completa está en `registroSchema.js`, `seguimientoSchema.js` y `entradaSchema.js`.

Las excepciones —listas que sí se vuelven tabla porque se comparten entre formularios o se administran aparte— son
departamentos y municipios, pueblos indígenas, equipo EAIF, canales de reporte y motivos de descarte (arriba).
