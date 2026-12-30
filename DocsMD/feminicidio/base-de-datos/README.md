# Base de datos · Módulo Familiares de víctimas de feminicidio

Documentación de las **tablas** que se necesitan para construir el módulo de verdad (con servidor y base de datos),
tomando como modelo lo que hoy hace el prototipo: reporte → apertura → validación → asignación → llamadas con la
familia → registro del caso (13 secciones) y seguimiento recurrente → cierre o reapertura.

> **De dónde sale.** Del estado y las reglas del prototipo (`src/data/feminicidio/store.js`, `logica.js`, `seed.js`), de
> los esquemas de formularios (`entradaSchema.js`, `registroSchema.js`, `seguimientoSchema.js`, `catalogos.js`,
> `personas.js`) y de las decisiones de [`notas-del-producto.md`](../notas-del-producto.md) (N-01 a N-08, Q-01 a Q-08).
> Hoy todo vive en el navegador (`localStorage`); este documento propone cómo repartirlo en tablas.
>
> **Esto es una propuesta de diseño, no un esquema ya aprobado.** Lo que el prototipo no define se marca como
> **propuesta** y las dudas que requieren decisión están reunidas en [`07-decisiones-y-pendientes.md`](07-decisiones-y-pendientes.md).

## Documentos de esta carpeta

| Documento | Qué contiene |
|---|---|
| [`README.md`](README.md) | Este índice, los supuestos, las reglas generales, el diagrama y la lista de tablas |
| [`01-entrada-y-flujo-del-caso.md`](01-entrada-y-flujo-del-caso.md) | Usuarios, reporte, caso, apertura, validación, asignación y cierre |
| [`02-registro-del-caso.md`](02-registro-del-caso.md) | Las 13 secciones del registro, sus bloques repetibles y las versiones del formulario |
| [`03-llamadas-seguimiento-y-tareas.md`](03-llamadas-seguimiento-y-tareas.md) | Llamadas, contactos programados, seguimientos, barreras, medidas de emergencia y tareas |
| [`04-diccionario-de-campos.md`](04-diccionario-de-campos.md) | Todas las preguntas de los cuatro formularios (generado desde el código) |
| [`05-timeline-y-auditoria.md`](05-timeline-y-auditoria.md) | Línea de tiempo (eventos y cambios campo a campo) y auditoría de accesos |
| [`06-catalogos.md`](06-catalogos.md) | Catálogos, tipos enumerados y tipos de evento |
| [`07-decisiones-y-pendientes.md`](07-decisiones-y-pendientes.md) | Datos sensibles, permisos, decisiones por tomar y cómo migrar los datos del prototipo |

## Supuestos

1. **Motor: PostgreSQL 15 o superior.** Todavía no se ha definido el motor; se eligió este porque el modelo necesita columnas
   `jsonb`, listas (`text[]`), índices parciales y seguridad por fila. Si fuera otro motor, cambian los tipos pero no la estructura.
2. **Un esquema propio** (`feminicidio`) para que los nombres no choquen con los de otros módulos de SALVIA. En el texto
   las tablas se nombran sin el prefijo.
3. **Los usuarios y los roles ya existen en la plataforma.** La tabla `usuario` de este módulo es la parte mínima que
   necesita; si la plataforma ya tiene una, se reutiliza y solo se referencia.
4. **Idioma.** Nombres de tablas y columnas en español sin tildes ni eñes (`anio`, `descripcion`), en `snake_case`.
5. **El prototipo es la referencia funcional**, no la técnica: por ejemplo, allí las listas de opciones guardan el texto
   que se ve en pantalla; en la base conviene guardar un código estable (ver [decisión D-03](07-decisiones-y-pendientes.md#d-03--códigos-estables-en-las-opciones)).

## Reglas generales

| Tema | Regla |
|---|---|
| **Identificador** | Cada tabla tiene `id uuid` (clave primaria, `gen_random_uuid()`). Lo que la gente ve (`REP-2026-0001`, `FEM-2026-0001`) va en la columna `codigo`, única, y se genera con `contador_codigo` (un contador por tipo y año) |
| **Fechas** | `date` para días (fecha del hecho, próximo contacto); `timestamptz` para momentos (se guardan en UTC y se muestran en hora de Colombia) |
| **Auditoría de filas** | Las tablas que se editan llevan `creado_en`, `creado_por`, `actualizado_en`, `actualizado_por`. El historial detallado va en el timeline ([`05`](05-timeline-y-auditoria.md)), no en estas columnas |
| **Borrado** | **No se borra nada** de un caso. Lo que se quita (un familiar vocero, una barrera) se marca con `eliminado_en` / `retirada_en`. Un caso nunca se elimina; se cierra |
| **Concurrencia** | `caso.version` (entero) se incrementa en cada cambio; quien guarda manda la versión que leyó y, si cambió, se rechaza (evita pisar el trabajo de otra persona) |
| **Respuestas de formularios** | Los datos fijos y pequeños (reporte, apertura) van en **columnas**. Los formularios largos y que cambian (registro de 13 secciones, seguimiento de 7 módulos) van en **`jsonb` por sección o módulo**, con la versión del formulario con que se llenaron. Detalle en [`02`](02-registro-del-caso.md) |
| **Historial** | El timeline es **solo de agregar** (`evento` y `evento_cambio` no se editan ni se borran) |
| **Enumeraciones** | Los valores cortos y estables (estados, resultados) son tipos `enum`; los que cambian con el contenido (departamentos, motivos de descarte) son tablas. Ver [`06`](06-catalogos.md) |

## Diagrama general

```mermaid
erDiagram
  usuario ||--o{ usuario_cobertura : cubre
  departamento ||--o{ usuario_cobertura : "es cubierto"
  departamento ||--o{ municipio : contiene

  reporte |o--o| caso : "se convierte en"
  caso ||--|| caso_apertura : "se abre con"
  caso ||--o{ caso_validacion : "se revisa"
  caso ||--o{ caso_asignacion : "se asigna"
  caso ||--o{ caso_cierre : "se cierra"
  usuario ||--o{ caso_asignacion : atiende

  caso ||--o{ registro_seccion : "13 secciones"
  caso ||--o{ registro_bloque_item : "vocero, huerfanos, dependientes"
  seccion_registro ||--o{ registro_seccion : define
  formulario_version ||--o{ registro_seccion : "versión usada"

  caso ||--o{ llamada : tiene
  llamada ||--o{ llamada_seccion_editada : edita
  caso ||--o{ contacto_programado : agenda
  contacto_programado ||--o{ contacto_reprogramacion : cambia
  llamada |o--o| contacto_programado : cumple
  seguimiento |o--o{ llamada : "se trabaja en"

  caso ||--o{ seguimiento : "se repite"
  caso ||--|| caso_gestion_estado : "estado vigente"
  caso ||--o{ barrera : tiene
  barrera ||--o{ barrera_historial : "estados"
  caso ||--o{ medida_emergencia : tiene
  medida_emergencia ||--o{ medida_emergencia_historial : "estados"
  seguimiento ||--o{ barrera_historial : registra
  seguimiento ||--o{ medida_emergencia_historial : registra

  caso ||--o{ evento : "timeline"
  evento ||--o{ evento_cambio : "antes y despues"
  tipo_evento ||--o{ evento : clasifica
  usuario ||--o{ auditoria_acceso : "consulta"
```

## Las 33 tablas

| # | Tabla | Qué guarda | Documento |
|--:|---|---|---|
| 1 | `usuario` | Personas que usan el módulo y su rol | [01](01-entrada-y-flujo-del-caso.md#usuario) |
| 2 | `usuario_cobertura` | Departamentos que cubre cada agente de familiares (ayuda para asignar) | [01](01-entrada-y-flujo-del-caso.md#usuario_cobertura) |
| 3 | `reporte` | Aviso de un posible caso (formulario de reporte) | [01](01-entrada-y-flujo-del-caso.md#reporte) |
| 4 | `caso` | El caso: estado, prioridad, agente actual | [01](01-entrada-y-flujo-del-caso.md#caso) |
| 5 | `caso_apertura` | Datos mínimos con los que se abrió el caso | [01](01-entrada-y-flujo-del-caso.md#caso_apertura) |
| 6 | `caso_validacion` | Cada revisión de la supervisión (validar o devolver) | [01](01-entrada-y-flujo-del-caso.md#caso_validacion) |
| 7 | `caso_asignacion` | Historial de agentes asignados (solo uno vigente) | [01](01-entrada-y-flujo-del-caso.md#caso_asignacion) |
| 8 | `caso_cierre` | Cierres del caso (sin consentimiento o ciclo concluido) y su reapertura | [01](01-entrada-y-flujo-del-caso.md#caso_cierre) |
| 9 | `formulario_version` | Versiones de los cuatro formularios | [02](02-registro-del-caso.md#formulario_version) |
| 10 | `seccion_registro` | Las 13 secciones del registro (catálogo) | [02](02-registro-del-caso.md#seccion_registro) |
| 11 | `registro_seccion` | Respuestas de cada sección del registro, por caso | [02](02-registro-del-caso.md#registro_seccion) |
| 12 | `registro_bloque_item` | Personas de los bloques repetibles (vocero, huérfanas/os, dependientes) | [02](02-registro-del-caso.md#registro_bloque_item) |
| 13 | `llamada` | Cada llamada o contacto efectuado con la familia | [03](03-llamadas-seguimiento-y-tareas.md#llamada) |
| 14 | `llamada_seccion_editada` | Qué secciones del registro se tocaron en cada llamada | [03](03-llamadas-seguimiento-y-tareas.md#llamada_seccion_editada) |
| 15 | `contacto_programado` | Agenda de contactos a futuro | [03](03-llamadas-seguimiento-y-tareas.md#contacto_programado) |
| 16 | `contacto_reprogramacion` | Cambios de fecha de un contacto programado | [03](03-llamadas-seguimiento-y-tareas.md#contacto_reprogramacion) |
| 17 | `seguimiento` | Cada seguimiento recurrente (7 módulos) | [03](03-llamadas-seguimiento-y-tareas.md#seguimiento) |
| 18 | `caso_gestion_estado` | Lo vigente de la ruta, la acción simbólica y las respuestas de entrada de barreras/ME | [03](03-llamadas-seguimiento-y-tareas.md#caso_gestion_estado) |
| 19 | `barrera` | Barreras institucionales, con ciclo propio | [03](03-llamadas-seguimiento-y-tareas.md#barrera) |
| 20 | `barrera_historial` | Estado de cada barrera en cada seguimiento | [03](03-llamadas-seguimiento-y-tareas.md#barrera_historial) |
| 21 | `medida_emergencia` | Medidas de emergencia, con ciclo propio | [03](03-llamadas-seguimiento-y-tareas.md#medida_emergencia) |
| 22 | `medida_emergencia_historial` | Estado de cada medida en cada seguimiento | [03](03-llamadas-seguimiento-y-tareas.md#medida_emergencia_historial) |
| 23 | `evento` | La línea de tiempo del caso | [05](05-timeline-y-auditoria.md#evento) |
| 24 | `evento_cambio` | Los cambios campo a campo (antes → después) de cada evento | [05](05-timeline-y-auditoria.md#evento_cambio) |
| 25 | `auditoria_acceso` | Quién consultó o exportó información de un caso (propuesta) | [05](05-timeline-y-auditoria.md#auditoria_acceso) |
| 26 | `departamento` | Catálogo geográfico | [06](06-catalogos.md#departamento) |
| 27 | `municipio` | Catálogo geográfico | [06](06-catalogos.md#municipio) |
| 28 | `pueblo_indigena` | Catálogo de pueblos indígenas | [06](06-catalogos.md#pueblo_indigena) |
| 29 | `profesional_eaif` | Equipo para el Abordaje Integral del Feminicidio | [06](06-catalogos.md#profesional_eaif) |
| 30 | `canal_reporte` | Canales por los que llega la información | [06](06-catalogos.md#canal_reporte) |
| 31 | `motivo_descarte` | Motivos para descartar un reporte | [06](06-catalogos.md#motivo_descarte) |
| 32 | `tipo_evento` | Tipos de evento del timeline y su categoría | [06](06-catalogos.md#tipo_evento) |
| 33 | `contador_codigo` | Contadores para `REP-AAAA-NNNN` y `FEM-AAAA-NNNN` | [06](06-catalogos.md#contador_codigo) |

Además se proponen **cinco vistas** (no son tablas) para las pantallas de lista y de detalle; están en
[`03`](03-llamadas-seguimiento-y-tareas.md#vistas-para-las-pantallas).

## De pantalla a tabla

| Pantalla del prototipo | Lee y escribe |
|---|---|
| Reportar feminicidio · Reportes | `reporte` |
| Apertura del caso (Agente Integral) | `caso`, `caso_apertura`, `registro_seccion` (precarga), `registro_bloque_item` (vocero) |
| Casos de feminicidio (Supervisión): validar y asignar | `caso`, `caso_validacion`, `caso_asignacion`, `usuario_cobertura` |
| Mis casos (agente de familiares) | vista `v_caso_lista` |
| Detalle · **Resumen** | `caso`, `caso_apertura`, vista `v_progreso_registro`, `caso_gestion_estado` |
| Detalle · **Registro del caso** | `registro_seccion`, `registro_bloque_item`, `llamada_seccion_editada` |
| Detalle · **Contactos** | `llamada`, `contacto_programado`, `contacto_reprogramacion` |
| Detalle · **Tareas** | vista `v_tarea` (sobre `barrera`, `medida_emergencia`, `caso_gestion_estado`), `caso_validacion`, `caso_asignacion` |
| Detalle · **Timeline** | `evento`, `evento_cambio` |
| Formulario de seguimiento | `seguimiento`, `barrera`, `medida_emergencia`, `caso_gestion_estado`, `caso_cierre` |
