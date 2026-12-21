# Tablas relacionadas · Descargas

> **Para quién:** quien construye el servidor de la pantalla «Descargas» en Salvia-KL.
>
> **Qué contiene:** (1) la tabla nueva que guarda el trabajo, el bloqueo por persona y el
> registro de cada descarga, con su SQL propuesto y quién escribe y lee cada columna; (2) la
> tabla de etiquetas que traduce los códigos a texto; (3) las tablas que lee cada uno de los 11
> descargables y las llaves que las unen.
>
> Todo el SQL de este documento es una **propuesta**: lo obligatorio es el comportamiento, no los
> nombres. Las verificaciones de estructura se hicieron el 21-dic-2026 en la base «Salvia REgion»
> (solo estructura y conteos; no se leyó ningún dato personal).
>
> Relacionados: [índice](descargas-index.md) · [contrato de un descargable](contrato-descargable.md)
> · [especificación](descargas-especificacion.md) (§5.1 y Apéndice H) · [flujo principal
> E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md).

---

## 1. `salvia.download_job` · el trabajo, el bloqueo y el registro

Una sola tabla cumple tres papeles (DEC-04, DEC-06): es el **trabajo** que sigue el sondeo de
progreso, el **bloqueo** que limita a 3 trabajos en progreso por persona (DEF-10) y el
**registro** de quién pidió qué y cuándo. Una fila por solicitud; las filas no se borran (el
archivo sí, a los 5 días).

### 1.1 SQL propuesto

```sql
CREATE TABLE salvia.download_job (
    id                      uuid         PRIMARY KEY DEFAULT gen_random_uuid(),
    requested_by            varchar(36)  NOT NULL
                            REFERENCES security.general_user (general_user_i_code),
    requested_role          varchar(20)  NOT NULL,
    scope                   jsonb        NOT NULL DEFAULT '{"tipo":"nacional"}',
    download_key            smallint     NOT NULL CHECK (download_key > 0),
    form_key                varchar(60),
    filters                 jsonb        NOT NULL DEFAULT '{}',
    filters_summary         jsonb        NOT NULL DEFAULT '[]',
    include_drafts          boolean      NOT NULL DEFAULT false,
    include_test            boolean      NOT NULL DEFAULT false,
    download_all            boolean      NOT NULL DEFAULT false,
    status                  varchar(20)  NOT NULL DEFAULT 'en_cola'
                            CHECK (status IN ('en_cola','en_ejecucion','listo','fallido','expirado')),
    cutoff_at               timestamptz,
    expected_rows           bigint       NOT NULL DEFAULT 0 CHECK (expected_rows >= 0),
    rows_written            bigint       NOT NULL DEFAULT 0 CHECK (rows_written >= 0),
    file_name               varchar(120) NOT NULL,
    file_path               text,
    file_size_bytes         bigint,
    contains_personal_data  boolean      NOT NULL DEFAULT true,
    error                   text,
    requested_at            timestamptz  NOT NULL DEFAULT now(),
    started_at              timestamptz,
    finished_at             timestamptz,
    expires_at              timestamptz,
    download_count          integer      NOT NULL DEFAULT 0,
    first_downloaded_at     timestamptz,
    last_downloaded_at      timestamptz,
    notification_email      varchar(255),
    notification_url        text,
    notified_at             timestamptz,
    notification_error      text
);

-- «Mis descargas» (E-19) y el conteo de «en progreso» por persona (E-14, E-15, E-16, E-19)
CREATE INDEX download_job_user_requested_idx
    ON salvia.download_job (requested_by, requested_at DESC);

-- el cupo de 3: el conteo se hace bajo bloqueo, así que debe ser barato (E-16, sub-flujo B)
CREATE INDEX download_job_active_idx
    ON salvia.download_job (requested_by)
    WHERE status IN ('en_cola', 'en_ejecucion');

-- la tarea de vencimiento (E-20)
CREATE INDEX download_job_expiry_idx
    ON salvia.download_job (expires_at)
    WHERE status = 'listo';
```

Notas sobre el SQL:

- **Llave foránea a `security.general_user(general_user_i_code)`:** verificado que esa columna
  tiene restricción `UNIQUE` y es `varchar(36)`, así que la llave foránea es posible. Es
  opcional: sin ella la tabla funciona igual, pero con ella no queda un trabajo huérfano si se
  borra al usuario. Decidirlo con el equipo (ver GAPS).
- **`gen_random_uuid()`:** viene incluida desde PostgreSQL 13 (la base consultada es 17.6).
  Un uuid aleatorio no se puede adivinar: es lo que protege la dirección `/descargas/:id` junto
  con la comprobación de dueño (DEC-05).
- **`status`:** los cinco estados de DEF-01. La restricción `CHECK` evita que el código escriba
  uno que no existe.
- **`download_key`:** número del descargable (1 a 11). No lleva `CHECK` hasta 11 para no tocar la
  tabla al agregar un descargable; lo valida el registro (E-16, paso 4).
- **`file_path`:** ruta local del archivo. Nunca sale hacia la pantalla (E-17).
- **`error`:** detalle técnico del fallo. Nunca sale hacia la pantalla.
- **`filters`:** solo los filtros **activos**, ya normalizados; sin el tipo de formulario del
  descargable 8 (va en `form_key`). Sin datos personales (DEC-17: no hay filtros por datos
  personales).
- **`filters_summary`:** lista de `{ "id", "etiqueta", "texto" }` en lenguaje claro, armada al
  solicitar. Es lo que muestran «Mis descargas» y la pantalla de progreso.
- **`notification_email`:** es el correo de **quien descarga** (dato personal de la persona
  usuaria, no de las personas atendidas). Se guarda al solicitar porque el aviso sale en segundo
  plano, sin petición de la que sacarlo.
- **Zona horaria:** todas las fechas son `timestamptz`; el servicio trabaja en America/Bogota
  (`time.Local` y el DSN de GORM) y las entrega con zona (`-05:00`).

### 1.2 Estados y transiciones permitidas

```text
(no existe) ──E-16 fase 1──► en_cola ──E-16 fase 2──► en_ejecucion ──► listo ──E-20──► expirado
                                │                          │
                                └──── E-16 sub-flujo D, ───┴──► fallido
                                      E-20 (colgados) y E-21 (reinicio)
```

Toda escritura de estado lleva su estado de origen en el `WHERE` (por ejemplo, `WHERE id = $1 AND
status = 'en_cola'`). Así dos procesos que se crucen nunca pisan un estado final, y una
actualización que no afecta ninguna fila es la señal de que otro proceso ya movió el trabajo.

### 1.3 Quién escribe cada columna

| Columna | La escribe | Cuándo |
| :--- | :--- | :--- |
| `id`, `requested_by`, `requested_role`, `scope`, `download_key`, `form_key`, `filters`, `filters_summary`, `include_drafts`, `include_test`, `download_all`, `contains_personal_data`, `expected_rows`, `file_name`, `notification_email`, `notification_url`, `requested_at` | [E-16](Flujos/flow-E16-cuando-recibe-la-solicitud-de-generar-un-descargable.md), sub-flujo B | Al crear el trabajo, en una sola transacción con el bloqueo por persona. Estado inicial `en_cola`. |
| `status` → `en_ejecucion`, `started_at`, `cutoff_at` | E-16, fase 2, paso 11 | Cuando el trabajo obtiene turno. `cutoff_at` fija el corte de los datos (DEF-09). |
| `rows_written` | E-16, fase 2, bucle de lotes | Después de cada lote escrito. |
| `status` → `listo`, `file_path`, `file_size_bytes`, `finished_at`, `expires_at`, `rows_written` | E-16, fase 2, paso 17 | Al cerrar el archivo. `expires_at = finished_at + 5 días` (DEC-08). |
| `notified_at` o `notification_error` | E-16, sub-flujo C | Después de enviar (o fallar al enviar) el aviso por correo. El trabajo sigue «listo». |
| `status` → `fallido`, `error`, `finished_at`, `file_path = NULL` | E-16, sub-flujo D | Ante cualquier error de la fase 2. |
| `download_count`, `first_downloaded_at`, `last_downloaded_at` | [E-18](Flujos/flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md), paso 7 | Cuando empieza la entrega del archivo. |
| `status` → `expirado`, `file_path = NULL` | E-18 (archivo ausente) y [E-20](Flujos/flow-E20-cuando-llega-la-hora-de-la-tarea-de-vencimiento.md) | Al detectar que venció o que el archivo desapareció. |
| `status` → `fallido` (colgados) | E-20, paso 4 | Trabajos «en ejecución» pasados del tiempo máximo, o «en cola» de más de 24 h. |
| `status` → `fallido` (reinicio) | [E-21](Flujos/flow-E21-cuando-arranca-el-servicio.md), paso 5 | Al arrancar el servicio: lo que estaba en cola o en ejecución se cierra. |

### 1.4 Quién lee la tabla

| Quién | Qué lee | Para qué |
| :--- | :--- | :--- |
| [E-14](Flujos/flow-E14-cuando-recibe-la-solicitud-del-catalogo.md), [E-15](Flujos/flow-E15-cuando-recibe-la-solicitud-de-conteo.md), E-16 | Conteo de `en_cola` + `en_ejecucion` por `requested_by` | El cupo («En progreso: X de 3»). |
| [E-17](Flujos/flow-E17-cuando-recibe-la-consulta-de-estado.md) | Una fila por `id` **y** `requested_by` | Estado, avance y detalle de la solicitud. |
| [E-18](Flujos/flow-E18-cuando-recibe-la-solicitud-de-entrega-del-archivo.md) | Una fila por `id` **y** `requested_by` | Entregar el archivo y contar la descarga. |
| [E-19](Flujos/flow-E19-cuando-recibe-la-consulta-de-la-lista.md) | Las filas de `requested_by`, de la más reciente a la más antigua | «Mis descargas». |
| E-20, E-21 | Por estado y fecha | Vencimiento, colgados y recuperación. |

Regla: **todo acceso por `id` lleva `requested_by = quien consulta` dentro del mismo `WHERE`**.
Una fila ajena nunca se lee y se responde igual que una inexistente (DEC-05, DEF-32).

### 1.5 Migración

La tabla se crea con un archivo SQL manual en `migrationsProd/` con el nombre
`AAAAMMDD_download_job.sql`, como las demás migraciones de Salvia-KL (hay una tabla de estado
de desarrollo y producción en el README de esa carpeta). No se crea con `AutoMigrate`: el
arranque solo **verifica** que exista (E-21, paso 3).

Verificado el 21-dic-2026: en la base no existe ninguna tabla con «download» en el nombre, así
que `salvia.download_job` está libre.

---

## 2. Tabla de etiquetas · códigos a texto (DEF-16)

Los datos guardan códigos cortos (`ra`, `cd`, `f`, `v`, `i`…). El archivo debe llevar el texto
en español, nunca el código (regla B4 del [contrato](contrato-descargable.md)). Una tabla de
etiquetas hace esa traducción y la comparten los 11 descargables.

```sql
CREATE TABLE salvia.download_label (
    catalog      varchar(80)  NOT NULL,   -- p. ej. 'victim_case_form1.ethnic_group'
    code         varchar(60)  NOT NULL,   -- el código que guarda la base: 'ra', 'cd', 'f'…
    label        varchar(200) NOT NULL,   -- el texto en español
    sort_order   smallint     NOT NULL DEFAULT 0,   -- orden de las listas de selección múltiple
    PRIMARY KEY (catalog, code)
);
```

- **Quién la llena:** una migración de carga inicial con los textos que ya están en el código
  fuente o confirmados en la especificación (Apéndice A y Apéndice E). Los cerca de **20
  códigos sin texto confirmado** (PEN-04) no tienen fila: salen como «Otro (código xx)» hasta
  que el cliente los confirme; agregar la fila basta para corregirlos, sin tocar código.
- **Quién la lee:** `Etiquetas.Texto(catalogo, codigo)`, dentro de la función 2 de cada
  descargable. Se carga **una vez en memoria** al arrancar (y se refresca cada cierto tiempo): no
  se hace una consulta por celda.
- **Orden de las listas:** `sort_order` define el orden en que se escriben los valores de una
  selección múltiple (contrato, sección 4.2).

---

## 3. Qué tablas lee cada descargable

La entidad principal define qué es una fila del archivo. El detalle de cada columna y su fuente
está en la [especificación](descargas-especificacion.md), §10, y el resumen de lo que hay que
cuidar en las dos funciones, en el [contrato](contrato-descargable.md), sección 7. Todas las
tablas están en el esquema `salvia`.

| N.º | Descargable | Entidad principal (una fila por…) | Fecha base | Borrado lógico | Detalle |
| ---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Reporte | `victim_contact` | `victim_contact_creation_date` (sin zona, `NOT NULL`) | No tiene | Spec §10.1 |
| 2 | Registro · Formulario 1 | `victim_case` (solo con Formulario 1) | `victim_case_creation_date` (sin zona, `NOT NULL`) | No tiene | Spec §10.2 |
| 3 | Registro · Formulario 2 | `victim_case` (solo con Formulario 2) | igual que el 2 | No tiene | Spec §10.3 |
| 4 | Seguimiento V.4 | `follow_up_v2` | `form_submission.created_at` (con zona, nulable) | `deleted_at` | Spec §10.4 |
| 5 | Remisiones a Psicosocial | `psychosocial_support` | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.5 |
| 6 | Remisiones a Medidas de emergencia | `emergency_measure_referral` | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.6 |
| 7 | Notificaciones | `entity_letter` | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.7 |
| 8 | Formularios psicosociales | `team_contact` (solo sesiones con formulario) | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.8 |
| 9 | Medidas de emergencia concretas | `emergency_measure` | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.9 |
| 10 | Barreras | `barrier_v2` | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.10 |
| 11 | Entidades en la ruta | `entity_case` | `created_at` (con zona, nulable) | `deleted_at` | Spec §10.11 |

### 3.1 Las llaves que unen las tablas (lo que hay que cuidar)

Estos hechos se verificaron en la estructura de la base el 21-dic-2026 y están en el Apéndice H
de la especificación.

| Hecho | Consecuencia en el código |
| :--- | :--- |
| Las extensiones del Reporte se ligan por **id numérico**: `victim_contact_form1.victim_contact_form1_victim_contact`, `victim_contact_form2.victim_contact_form2_victim_contact` y `victim_contact_form2_v2.victim_contact_form2_v2_victim_contact_form2` (esta apunta a la fila de `victim_contact_form2`). | Se cargan por lote con una consulta por tabla (`CargarPorLlave`). |
| `victim_contact_attempt.victim_contact_attempt_victim_contact` es de **texto** y guarda el **código** `victim_contact_i_code`, no el id (los 29 intentos registrados coinciden por código y ninguno por id). | Los intentos de contacto se buscan **por código**, no por id (regla B3 del contrato). |
| El puente `rel_victim_case_form2_enums_victim_contact_form2` une la extensión del Reporte con el catálogo `victim_case_form2_enums` (código, nombre y categoría). | Las listas de selección múltiple se resuelven por puente y se traducen a texto. |
| `victim_contact` y `victim_case` **no tienen** `deleted_at`; las otras ocho tablas principales y `form_submission` sí. | `Definicion.ColumnaBorrado` queda vacía en los descargables 1 a 3 (regla F9). |
| La fecha base de los descargables 4 a 11 es `created_at` `timestamptz`, **nulable** y sin valor por defecto (hoy, 1 envío de formulario sin fecha). | Orden y cursor con `COALESCE(fecha, '1970-01-01')`; el rango obligatorio deja afuera lo que no tiene fecha (regla F4). |
| `form_submission` solo tiene `id`, `form_id`, `created_at`, `updated_at` y `deleted_at`; las respuestas viven en `answer` y los bloques repetidos en `repeater_entry`. | El Seguimiento V.4 y los formularios psicosociales se leen por `answer`, una consulta por lote (R-07). |
| `security.general_user.general_user_i_code` (`varchar(36)`) es único y es la llave de la persona. | `requested_by` de la tabla del trabajo. |

---

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Afecta |
| :--- | :--- |
| Llave foránea de `requested_by` hacia `security.general_user`: se propone, pero si se borran usuarios en producción conviene `ON DELETE RESTRICT` (conservar el registro) o quitarla. Decidir con el equipo. | Sección 1.1 |
| Permisos de la tabla para el rol de base de datos que usa el servicio (`GRANT`) y esquema definitivo (`salvia` es la propuesta). | Sección 1.5 |
| Idempotencia del POST (E-06 y E-16): si se decide una `Idempotency-Key`, la tabla necesita una columna `idempotency_key uuid` con índice único `(requested_by, idempotency_key)`. | Sección 1.1 |
| Varias instancias del servicio (R-03): haría falta una columna `worker_id` y un latido para recuperar solo los trabajos de instancias caídas (E-21, paso 5). La v1 supone una sola instancia (DEF-05, PEN-07). | Secciones 1.1 y 1.3 |
| Crecimiento de la tabla: la v1 conserva todas las filas (sirven de historial en «Mis descargas» y de registro). Si crece, definir archivado. | Sección 1 |
| Índices por fecha base de las tablas de origen (PEN-10): ninguna columna de fecha base tiene índice hoy; medir con más volumen antes de crearlos. | Sección 3 |
| Forma definitiva de la tabla de etiquetas (nombre, catálogos y quién la mantiene) y texto de los cerca de 20 códigos sin confirmar (PEN-04). | Sección 2 |
| Confirmar con Kreivo si «eliminar» un reporte o un caso se hace hoy por otro mecanismo (por ejemplo un estado) que también deba excluirse, ya que esas dos tablas no tienen `deleted_at`. | Sección 3.1 |
