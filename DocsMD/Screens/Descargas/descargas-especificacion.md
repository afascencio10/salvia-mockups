# Especificación funcional · Descargas de datos de SALVIA

| Campo | Valor |
| :--- | :--- |
| Versión | 1.2 · borrador para validación |
| Fecha | 18 de diciembre de 2026 · actualizada el 20 de diciembre de 2026 (sin «Ejecutar de nuevo», DEC-18; aviso por correo, un solo recorrido para todos los descargables y 3 trabajos en progreso por persona, DEC-19, DEC-20 y DEF-10) y el 21 de diciembre de 2026 (hechos verificados del Apéndice H) |
| Funcionalidad | Descargas de datos: 11 descargables, archivos CSV, trabajos en segundo plano con URL de progreso |
| Estado | 20 decisiones tomadas, 4 sobre el catálogo, 39 valores por defecto y 15 pendientes (1 bloquea el descargable 8) |
| Idioma | Español |
| Documentos relacionados | Flujos lógicos, tablas y contrato de los descargables en `DocsMD/Screens/Descargas/`. Prototipo navegable en `src/components/descargas/` (repositorio salvia-mockups). |
| Cifras | Volumen y cobertura medidos el 15 y el 16-dic-2026 en la base «Salvia REgion» (esquema `salvia`), con verificaciones puntuales del 18-dic-2026. La base sigue en uso: las cifras cambian a diario. |

## Fuentes

1. Documento de solicitud del cliente («Solicitudes de descarga de datos»): filtros, formato, acceso, trazabilidad y diccionarios de datos de Reporte (19 variables), Registro F1 (75) y Registro F2 (133).
2. Base de datos «Salvia REgion»: solo estructura y conteos agregados. No se leyó ningún dato personal.
3. Código de Salvia-KL, en modo lectura: reportes consolidados asíncronos, roles y permisos, envío de correo, tareas programadas, conexión a la base de datos y esquema (Apéndice H).
4. Decisiones del responsable de producto de SALVIA tomadas en conversación hasta el 20-dic-2026 (§11.1).
5. Libros de trabajo «Propuesta columnas descargables SALVIA» y «Propuesta filtros descargables SALVIA». De ahí salen las tablas de filtros y columnas, con los ajustes de las decisiones.
6. Prototipo navegable de las pantallas «Descargas», «Mis descargas» y de progreso (repositorio salvia-mockups, `src/components/descargas/`).

## Cómo leer este documento

| Marca | Significado |
| :--- | :--- |
| Decidido (DEC-xx) | Decisión explícita del responsable de producto. Está en el Registro de decisiones (§11.1). |
| Por defecto (DEF-xx) | Valor propuesto en esta especificación que no recibió objeción. Se considera vigente hasta que alguien lo cambie (§11.2). |
| Pendiente (PEN-xx) | Falta una decisión o una confirmación del cliente o del equipo técnico (§12). |
| Definido por el cliente | Viene de su documento de solicitud o de sus diccionarios de datos. |
| CAT-xx | Decisiones sobre el catálogo de descargables (§11.1). |
| PF-n y PC-n | Números de los pendientes que traían los libros de trabajo de filtros (27) y de columnas (50). Su estado actual está en el Apéndice G. |
| `D<n>-<nn>` | Identificador de un filtro: n es el número del descargable (D2-05 = quinto filtro del descargable 2). |

## Glosario

| Término | Significado |
| :--- | :--- |
| Descargable | Cada uno de los tipos de archivo que la plataforma puede generar (11 en la v1). En la pantalla es el «Módulo». |
| Entidad principal | La tabla de la base de datos que define qué es una fila del archivo. |
| Trabajo | La ejecución en segundo plano que genera un archivo. Queda guardado en una tabla y tiene una URL propia. |
| URL de progreso | La dirección única de un trabajo, donde la persona ve el avance y descarga el archivo. |
| Recorrido del descargable | Los pasos comunes a todos los descargables: validar, crear el trabajo, ejecutarlo en segundo plano, escribir el CSV, cerrar el trabajo y avisar por correo. Cada descargable aporta solo dos funciones propias (DEC-20, §5.6). |
| Alcance | Restricción territorial que aplica el servidor según el rol. En la v1 es «nacional» para ad y sv. |
| Dato identificable | Permite identificar a una persona: nombres, documento, teléfono, dirección, correo, fecha de nacimiento, coordenadas, nombre preferido o identitario. |
| Dato sensible | Revela información íntima o de especial protección: orientación sexual, identidad de género, pertenencia étnica, discapacidad, condición migratoria, hechos de violencia, ideación suicida, estado de gestación, etc. Es una clasificación de trabajo, no un concepto jurídico. |
| Sesión psicosocial | Un registro de `team_contact`: una atención de una remisión a psicosocial. Cada sesión usa uno de cuatro formularios. |
| F1 y F2 | Formulario 1 y Formulario 2 del Registro de casos (`victim_case_form1` y `victim_case_form2`). |
| DIVIPOLA | Código oficial de departamentos y municipios de Colombia. |
| Flujo de filas (streaming) | Escribir las filas al archivo a medida que se consultan, sin armar todo el archivo en memoria. |
| Paginación por llave | Consultar en lotes cortos ordenados por una llave (fecha base e identificador), continuando desde la última fila leída. |

## Contenido

- [1. Resumen ejecutivo](#1-resumen-ejecutivo)
- [2. Alcance](#2-alcance)
  - [2.1 Qué incluye la v1](#21-qué-incluye-la-v1)
  - [2.2 Los once descargables](#22-los-once-descargables)
  - [2.3 Fecha base del rango y nombre de los archivos](#23-fecha-base-del-rango-y-nombre-de-los-archivos)
  - [2.4 Fuera de la v1](#24-fuera-de-la-v1)
  - [2.5 Contexto técnico existente](#25-contexto-técnico-existente)
- [3. Flujo de usuario](#3-flujo-de-usuario)
  - [3.1 Pantalla «Descargas»](#31-pantalla-descargas)
  - [3.2 Página de progreso](#32-página-de-progreso)
  - [3.3 Pestaña «Mis descargas»](#33-pestaña-mis-descargas)
  - [3.4 Reglas de la pantalla](#34-reglas-de-la-pantalla)
- [4. Roles, permisos y acceso](#4-roles-permisos-y-acceso)
  - [4.1 Reglas de acceso al trabajo y al archivo](#41-reglas-de-acceso-al-trabajo-y-al-archivo)
- [5. Trabajos de descarga (propuesta técnica)](#5-trabajos-de-descarga-propuesta-técnica)
  - [5.1 Tabla de trabajos](#51-tabla-de-trabajos)
  - [5.2 Estados](#52-estados)
  - [5.3 Ejecución](#53-ejecución)
  - [5.4 El archivo](#54-el-archivo)
  - [5.5 Pantallas y API](#55-pantallas-y-api)
  - [5.6 Un solo recorrido para todos los descargables (DEC-20)](#56-un-solo-recorrido-para-todos-los-descargables-dec-20)
- [6. Registro de descargas](#6-registro-de-descargas)
- [7. Formato del CSV](#7-formato-del-csv)
- [8. Reglas generales de los filtros](#8-reglas-generales-de-los-filtros)
  - [8.1 Reglas](#81-reglas)
  - [8.2 Los 69 filtros de la v1 de un vistazo](#82-los-69-filtros-de-la-v1-de-un-vistazo)
- [9. Datos personales y sensibles](#9-datos-personales-y-sensibles)
  - [9.1 Decisión](#91-decisión)
  - [9.2 Qué columnas se clasifican](#92-qué-columnas-se-clasifican)
  - [9.3 Controles de la v1](#93-controles-de-la-v1)
  - [9.4 Lo que queda abierto](#94-lo-que-queda-abierto)
- [10. Especificación por descargable](#10-especificación-por-descargable)
  - [10.1 Descargable 1 · Reporte](#101-descargable-1--reporte)
  - [10.2 Descargable 2 · Registro · Formulario 1](#102-descargable-2--registro--formulario-1)
  - [10.3 Descargable 3 · Registro · Formulario 2](#103-descargable-3--registro--formulario-2)
  - [10.4 Descargable 4 · Seguimiento V.4](#104-descargable-4--seguimiento-v4)
  - [10.5 Descargable 5 · Remisiones a Psicosocial](#105-descargable-5--remisiones-a-psicosocial)
  - [10.6 Descargable 6 · Remisiones a Medidas de emergencia](#106-descargable-6--remisiones-a-medidas-de-emergencia)
  - [10.7 Descargable 7 · Notificaciones](#107-descargable-7--notificaciones)
  - [10.8 Descargable 8 · Formularios psicosociales](#108-descargable-8--formularios-psicosociales)
  - [10.9 Descargable 9 · Medidas de emergencia concretas](#109-descargable-9--medidas-de-emergencia-concretas)
  - [10.10 Descargable 10 · Barreras](#1010-descargable-10--barreras)
  - [10.11 Descargable 11 · Entidades en la ruta](#1011-descargable-11--entidades-en-la-ruta)
- [11. Registro de decisiones](#11-registro-de-decisiones)
  - [11.1 Decisiones tomadas](#111-decisiones-tomadas)
  - [11.2 Valores por defecto propuestos](#112-valores-por-defecto-propuestos)
  - [11.3 Cambios frente al documento del cliente](#113-cambios-frente-al-documento-del-cliente)
- [12. Pendientes, supuestos y riesgos](#12-pendientes-supuestos-y-riesgos)
  - [12.1 Pendientes](#121-pendientes)
  - [12.2 Supuestos](#122-supuestos)
  - [12.3 Riesgos](#123-riesgos)
- [Apéndice A. Valores de las listas de los filtros de la v1](#apéndice-a-valores-de-las-listas-de-los-filtros-de-la-v1)
- [Apéndice B. Filtros que no se publican en la v1](#apéndice-b-filtros-que-no-se-publican-en-la-v1)
- [Apéndice C. Filtros no recomendados](#apéndice-c-filtros-no-recomendados)
- [Apéndice D. Columnas excluidas](#apéndice-d-columnas-excluidas)
- [Apéndice E. Decodificaciones verificadas en el código](#apéndice-e-decodificaciones-verificadas-en-el-código)
- [Apéndice F. Hallazgos de calidad de datos](#apéndice-f-hallazgos-de-calidad-de-datos)
- [Apéndice G. Pendientes de los libros de trabajo y su estado actual](#apéndice-g-pendientes-de-los-libros-de-trabajo-y-su-estado-actual)
- [Apéndice H. Hechos verificados en el código y la infraestructura](#apéndice-h-hechos-verificados-en-el-código-y-la-infraestructura)
- [Apéndice I. Preguntas de bloques repetibles de los formularios psicosociales](#apéndice-i-preguntas-de-bloques-repetibles-de-los-formularios-psicosociales)

---

## 1. Resumen ejecutivo

SALVIA tendrá una pantalla web única, «Descargas», desde la cual los roles `ad` y `sv` generan archivos CSV con los datos de la plataforma. La persona elige uno de los 11 descargables, aplica filtros y confirma; el sistema genera el archivo en segundo plano, escribiendo las filas en flujo en un archivo del servidor, y la persona lo descarga desde una URL de progreso que solo ella puede abrir. Cada solicitud queda guardada en una tabla que además es el registro de descargas.

- **11 descargables y 14 archivos.** Los formularios psicosociales (8) generan un archivo por formulario; los demás, uno.
- **69 filtros en la v1** (12 obligatorios y 57 recomendados). Otros 121 (119 opcionales y 2 retirados) quedan para una fase posterior (Apéndice B).
- **912 columnas definidas** sumando los 14 archivos (el bloque común de las sesiones psicosociales se repite en sus cuatro archivos). Dos filas opcionales agrupan varias columnas del archivo (8 en el Registro F2 y 31 en el Seguimiento V.4); contándolas una por una, los archivos suman 949 columnas. Los encabezados de Reporte, Registro F1 y Registro F2 son los del diccionario del cliente.
- **Todos los archivos incluyen datos personales** (identificables y sensibles) para `ad` y `sv`; cada trabajo queda marcado «contiene datos personales» (DEC-17).
- **Formato:** solo CSV UTF-8 con BOM, fechas en hora de Colombia, textos y no códigos (DEC-09, DEF-15).
- **Archivos con vigencia de 5 días** en un directorio local del servidor (DEC-07, DEC-08); si el archivo desaparece antes, el trabajo pasa a «Expirado» y la pantalla avisa que ya no está disponible (DEF-02).
- **Un solo recorrido y aviso por correo.** Todos los descargables comparten el mismo recorrido (trabajo en la base de datos, ejecución en segundo plano, CSV en flujo y aviso por correo al terminar); cada uno aporta solo dos funciones: obtener sus datos con los filtros y escribirlos en sus columnas (DEC-19, DEC-20, §5.6).
- **Decisiones:** 20 del responsable de producto, 4 sobre el catálogo y 39 valores por defecto propuestos (§11). **Pendientes:** 15 (§12); solo uno, PEN-01, bloquea un descargable (el 8).

**Estado para construir.** Diez de los once descargables pueden construirse con lo decidido hasta hoy. El descargable 8 (Formularios psicosociales) necesita que se confirme una fila por sesión y cuatro archivos: los envíos de formularios que no tienen sesión no se pueden ligar a un caso, porque el envío (`form_submission`) no guarda caso ni remisión (PEN-01).

**Cómo se aparta del documento del cliente.** Solo CSV (sin Excel), «Descargar todo» por descargable y no de todos a la vez, sin ventanas de fechas para Registro F1 y F2, Seguimiento en un solo archivo, archivos con vigencia de 5 días y aviso por correo cuando el archivo está listo (§11.3). Hay que comunicárselo al cliente (PEN-02).

## 2. Alcance

### 2.1 Qué incluye la v1

- Una pantalla web «Descargas» con selección del descargable, filtros, confirmación, progreso y descarga (§3).
- Una pestaña «Mis descargas» con las solicitudes de cada persona (§3.3).
- Once descargables, con filtros obligatorios y recomendados y todas las columnas propuestas (§10).
- Trabajos persistentes en una tabla de la base de datos, que es también el registro de descargas (§5 y §6).
- Aviso por correo a la persona cuando su archivo queda listo (DEC-19).
- Acceso para los roles `ad` y `sv`, con datos de todo el país y un parámetro de alcance listo para sumar otros roles (§4).

### 2.2 Los once descargables

| N.º | Descargable | Entidad principal | Cada fila es… | Registros (16-dic) | Archivos | Columnas | Filtros v1 |
| ---: | :--- | :--- | :--- | :--- | ---: | :--- | ---: |
| 1 | Reporte | `victim_contact` | 1 fila por reporte | 3.516 | 1 | 39 | 4 |
| 2 | Registro · Formulario 1 | `victim_case` | 1 fila por caso con Formulario 1 | 14.168 | 1 | 79 | 11 |
| 3 | Registro · Formulario 2 | `victim_case` | 1 fila por caso con Formulario 2 | 3.347 | 1 | 153 | 12 |
| 4 | Seguimiento V.4 | `follow_up_v2` | 1 fila por seguimiento diligenciado con el formulario «Seguimiento V.4» | 174 | 1 | 69 | 8 |
| 5 | Remisiones a Psicosocial | `psychosocial_support` | 1 fila por remisión a psicosocial | 68 | 1 | 43 | 5 |
| 6 | Remisiones a Medidas de emergencia | `emergency_measure_referral` | 1 fila por remisión a medidas de emergencia | 92 | 1 | 38 | 5 |
| 7 | Notificaciones | `entity_letter` | 1 fila por oficio a una entidad | 235 | 1 | 43 | 5 |
| 8 | Formularios psicosociales | `team_contact` | 1 fila por sesión psicosocial; un archivo por tipo de formulario | 298 sesiones (232 con formulario) | 4 | 85 · 84 · 77 · 77 (por archivo) | 5 |
| 9 | Medidas de emergencia concretas | `emergency_measure` | 1 fila por medida de emergencia concreta | 203 | 1 | 34 | 5 |
| 10 | Barreras | `barrier_v2` | 1 fila por barrera de acceso a la ruta | 209 | 1 | 49 | 4 |
| 11 | Entidades en la ruta | `entity_case` | 1 fila por entidad (sede) vinculada a la ruta de un caso | 128 | 1 | 42 | 5 |

Los registros son los vivos (sin borrado lógico) de la medición del 16-dic-2026. La base sigue en uso: el 18-dic el Seguimiento V.4 ya tenía 187 envíos y había 300 sesiones psicosociales (234 con formulario). El libro de columnas se midió un día antes (15-dic) y sus cifras difieren levemente; en esta especificación mandan las del 16-dic salvo que se indique otra fecha.

### 2.3 Fecha base del rango y nombre de los archivos

| N.º | Descargable | Fecha base del rango | Cómo se compara | Archivo |
| ---: | :--- | :--- | :--- | :--- |
| 1 | Reporte | `victim_contact.victim_contact_creation_date` | hora local de Colombia (sin zona): se compara sin convertir | `reporte_AAAAMMDD_HHMMSS.csv` |
| 2 | Registro · Formulario 1 | `victim_case.victim_case_creation_date` | hora local de Colombia (sin zona): se compara sin convertir | `registro_formulario1_AAAAMMDD_HHMMSS.csv` |
| 3 | Registro · Formulario 2 | `victim_case.victim_case_creation_date` | hora local de Colombia (sin zona): se compara sin convertir | `registro_formulario2_AAAAMMDD_HHMMSS.csv` |
| 4 | Seguimiento V.4 | `form_submission.created_at` | instante UTC: se convierten los límites a UTC-5 | `seguimiento_v4_AAAAMMDD_HHMMSS.csv` |
| 5 | Remisiones a Psicosocial | `psychosocial_support.created_at` | instante UTC: se convierten los límites a UTC-5 | `remisiones_psicosocial_AAAAMMDD_HHMMSS.csv` |
| 6 | Remisiones a Medidas de emergencia | `emergency_measure_referral.created_at` | instante UTC: se convierten los límites a UTC-5 | `remisiones_medidas_emergencia_AAAAMMDD_HHMMSS.csv` |
| 7 | Notificaciones | `entity_letter.created_at` | instante UTC: se convierten los límites a UTC-5 | `notificaciones_AAAAMMDD_HHMMSS.csv` |
| 8 | Formularios psicosociales | `team_contact.created_at` | instante UTC: se convierten los límites a UTC-5 | `formulario_primer_contacto_AAAAMMDD_HHMMSS.csv`; `formulario_primera_atencion_AAAAMMDD_HHMMSS.csv`; `formulario_atencion_psicosocial_AAAAMMDD_HHMMSS.csv`; `formulario_cierre_psicosocial_AAAAMMDD_HHMMSS.csv` |
| 9 | Medidas de emergencia concretas | `emergency_measure.created_at` | instante UTC: se convierten los límites a UTC-5 | `medidas_emergencia_AAAAMMDD_HHMMSS.csv` |
| 10 | Barreras | `barrier_v2.created_at` | instante UTC: se convierten los límites a UTC-5 | `barreras_AAAAMMDD_HHMMSS.csv` |
| 11 | Entidades en la ruta | `entity_case.created_at` | instante UTC: se convierten los límites a UTC-5 | `entidades_ruta_AAAAMMDD_HHMMSS.csv` |

La fecha base es la fecha de creación del registro principal, salvo el Seguimiento V.4 (fecha del envío del formulario, porque 4.868 seguimientos se crearon de golpe el 2-jun-2026) y los formularios psicosociales (creación de la sesión). Las cinco formas de comparar una fecha están en la regla 6 (§8.1).

### 2.4 Fuera de la v1

- El ítem 12 «Otros módulos» del documento del cliente, sin definición (DEF-24).
- Los archivos de detalle del Seguimiento V.4 (4b entidades y 4c barreras), las columnas de resumen en texto y los filtros por sector de la entidad y de la barrera (DEC-15).
- Los 119 filtros opcionales y los 2 retirados (Apéndice B).
- El formulario «Cierre de proceso psicosocial», los envíos psicosociales sin sesión y las sesiones sin formulario (PEN-01).
- Otros formularios psicosociales: Entrevista de Caracterización, Registro de Caso y Cierre de caso (DEF-23), y los formularios de seguimiento anteriores al V.4 (DEF-22).
- Excel y ZIP (DEC-09) y la descarga de todos los descargables a la vez (DEC-10).
- La app móvil Flutter (DEF-18) y el rol `en` (previsto con el parámetro de alcance, DEC-13).
- Pantalla de auditoría del registro (PEN-14), cancelación de trabajos (DEF-10), almacenamiento externo o cifrado de los archivos (DEC-07, R-01).

### 2.5 Contexto técnico existente

La v1 se apoya en lo que ya existe en Salvia-KL (Go con gin y gorm, web en Vue 3 y plantillas Go): el reporte consolidado asíncrono actual, los roles y permisos y el esquema de datos. Los hechos verificados en el código están en el Apéndice H; los reportes consolidados actuales (`/api/v1/reportes/*`) quedan intactos (DEF-18).

## 3. Flujo de usuario

### 3.1 Pantalla «Descargas»

Es una sola pantalla (DEC-01). La secuencia es:

1. **Elegir el descargable.** La pantalla lista los 11 descargables con una descripción de una línea. Es el «Módulo» del documento del cliente. Al cambiar de descargable se reinician los filtros. En «Formularios psicosociales» aparece además el selector obligatorio «Tipo de formulario» (cuatro opciones, selección única).
2. **Ver y aplicar los filtros.** Se muestran el rango de fechas (obligatorio, con el último mes por defecto) y los filtros recomendados del descargable (§10). Las listas muestran el texto en español y cuántos registros tiene cada opción. Donde existen, hay casillas «Incluir borradores» (descargable 3) y «Incluir datos de prueba» (descargable 6).
3. **Elegir la acción.** «Descargar» continúa con los filtros elegidos. «Descargar todo» pide los datos completos del descargable elegido: quita el rango y los filtros avanzados, mantiene el alcance del rol y las casillas de borradores y datos de prueba (en el descargable 8 mantiene el selector de formulario).
4. **Confirmar en una ventana emergente.** Antes de que empiece el trabajo en segundo plano la ventana muestra: el descargable (y el formulario), un resumen de los filtros en lenguaje claro, el alcance («Todo el país»), el número de registros esperados, el aviso «El archivo incluye datos personales y sensibles» y la vigencia («Disponible hasta 5 días»). Botones «Confirmar y generar» y «Cancelar». Con 0 registros solo se muestra el aviso, sin confirmar. Si el resultado es muy grande, se avisa que tardará. También muestra cuántas descargas en progreso tiene la persona (por ejemplo, «2 de 3») y, con el máximo alcanzado, no deja confirmar (DEF-10).
5. **Ir a la URL de progreso.** Al confirmar, la persona es redirigida a `/descargas/:id`, la URL única del trabajo. Desde ahí sigue el avance y, cuando el archivo esté listo, lo descarga a su computador. La página dice a qué correo se avisará cuando el archivo esté completo (DEC-19).

### 3.2 Página de progreso

La URL `/descargas/:id` pertenece a un trabajo y solo la abre quien lo solicitó (DEC-05). Funciona después de cambiar de pestaña o de cerrar e iniciar sesión, porque el estado vive en el backend (DEC-04). Muestra el descargable y los filtros aplicados (solo lectura), el estado, las fechas de solicitud, inicio y fin, y la vigencia. La pantalla consulta el estado cada pocos segundos (DEF-28).

| Estado | Qué ve la persona | Qué puede hacer |
| :--- | :--- | :--- |
| En cola | El trabajo fue creado y espera su turno. La pantalla dice a qué correo se avisará cuando el archivo esté completo (DEC-19). | Esperar. Puede salir de la página: la URL sigue viva. |
| En ejecución | Barra de progreso: filas escritas sobre las esperadas (es una estimación) y hora de inicio. Mismo aviso del correo (DEC-19). | Esperar. Puede cambiar de pestaña, cerrar sesión y volver. |
| Listo | Tamaño del archivo, número de filas y «Disponible hasta» (fecha y hora de Colombia, 5 días después de terminar). Dice a qué correo y cuándo se envió el aviso (DEC-19). | «Descargar archivo» (CSV). Se puede descargar varias veces mientras exista el archivo. |
| Fallido | Mensaje en lenguaje claro («No se pudo generar el archivo»). El detalle técnico se guarda en el registro y no se muestra. | Hacer una solicitud nueva desde «Descargas». No hay «Ejecutar de nuevo» (DEC-18). |
| Expirado | «El archivo ya no está disponible» (pasaron 5 días o el archivo desapareció, por ejemplo por un reinicio del servidor). | Hacer una solicitud nueva desde «Descargas»: queda en otra fila y con otra URL (DEC-18). |

### 3.3 Pestaña «Mis descargas»

Lista las solicitudes de la persona, de la más reciente a la más antigua, con paginación, y desde cada fila se navega a su URL (DEC-12). Columnas:

| Columna | Contenido |
| :--- | :--- |
| Fecha de solicitud | Fecha y hora de Colombia en que se confirmó la descarga. |
| Descargable | Nombre del descargable y, en el 8, el formulario. |
| Filtros | Resumen corto de los filtros usados («Descargar todo» si no hubo filtros). |
| Estado | En cola, en ejecución, listo, fallido o expirado. |
| Registros y tamaño | Filas y tamaño del archivo, cuando está listo. |
| Disponible hasta | Fecha y hora de vencimiento del archivo. |
| Acciones | «Ver progreso» (lleva a la URL del trabajo) y «Descargar» (si está listo). No hay «Ejecutar de nuevo» (DEC-18). |

### 3.4 Reglas de la pantalla

- Cada solicitud genera un solo archivo (DEC-02, DEC-09).
- La pantalla no deja confirmar si falta un filtro obligatorio (el rango de fechas, y el tipo de formulario en el descargable 8).
- Cada persona puede tener a lo sumo 3 trabajos en progreso (en cola o en ejecución) a la vez (DEF-10); al llegar al máximo, la ventana de confirmación avisa, no deja confirmar y ofrece abrir «Mis descargas».
- Cuando el archivo queda listo, la persona recibe un aviso por correo (DEC-19, DEF-37).
- «Mis descargas» solo muestra las solicitudes de la propia persona (DEC-05).
- La v1 no incluye una pantalla de auditoría del registro de todas las descargas (PEN-14).

## 4. Roles, permisos y acceso

En la v1 solo descargan los roles `ad` y `sv`, con datos de todo el país (DEC-13). Un permiso nuevo para las descargas se asigna a ambos en `PermissionsByRole` (DEF-29).

| Rol | ¿Descarga en la v1? | Alcance de los datos | Nota |
| :--- | :--- | :--- | :--- |
| `ad` | Sí | Nacional | Hoy ya puede usar los reportes consolidados. |
| `sv` | Sí | Nacional | Hoy ya puede usar los reportes consolidados. |
| `en` (Enlace Territorial) | No en la v1 | Previsto: su departamento asignado (`AssignedDepartmentID`) | Hoy limita las listas de casos por departamento. Se suma con el parámetro de alcance (DEC-13). |
| Otros roles | No | — | «Coordinación» y «gestión del conocimiento» del documento del cliente no existen como rol (PEN-09). |

**Parámetro de alcance.** Todas las consultas de los descargables reciben un alcance (hoy «nacional»). Para sumar el rol `en` basta con pasar su departamento asignado; no hay que reescribir las consultas.

### 4.1 Reglas de acceso al trabajo y al archivo

- La pertenencia del trabajo (quién lo pidió) se comprueba **en el servidor**, en el endpoint de estado y en el de descarga. El `UserID` del trabajo no se compara hoy en el reporte consolidado: no se replica ese comportamiento (DEF-32).
- Una persona distinta del solicitante recibe «no encontrado»; no se le revela que el trabajo existe.
- Sin sesión iniciada, la URL pide ingresar y, al ingresar, vuelve a la misma URL.
- El rol se vuelve a comprobar en cada descarga: si la persona dejó de tener el permiso, no descarga.
- El archivo tiene un nombre aleatorio, no está en una ruta servida como estática y solo se entrega por el endpoint autenticado, con `Content-Disposition: attachment` y `Cache-Control: no-store`.
- Ningún dato personal viaja en URL ni en parámetros de consulta (regla del repositorio): los filtros van en el cuerpo de una petición POST y el nombre del archivo no lleva datos personales.

## 5. Trabajos de descarga (propuesta técnica)

Esta sección es una propuesta técnica para cumplir las decisiones DEC-03 a DEC-08, DEC-19 y DEC-20; los nombres de tablas, campos y rutas se pueden cambiar. La tabla de trabajos vive en la base de datos (DEC-04) y sirve también como registro (DEC-06).

### 5.1 Tabla de trabajos

| Campo | Tipo | Para qué |
| :--- | :--- | :--- |
| id | uuid | Identificador del trabajo y de su URL. No adivinable. |
| requested_by | texto de 36 (`general_user_i_code`) | Quién lo pidió. Define quién puede abrir la URL (DEC-05). |
| requested_role | texto | Rol con que lo pidió, para el registro. |
| scope | JSON | Alcance aplicado a las consultas. En la v1: nacional (DEC-13). |
| download_key | texto o entero | Descargable (1 a 11). |
| form_key | texto | Tipo de formulario; solo en el descargable 8. |
| filters | JSON | Filtros elegidos. En la v1 no hay filtros por datos personales ni listas de códigos. |
| filters_summary | JSON | Resumen de los filtros en lenguaje claro (lista de etiqueta y texto), armado al solicitar. Lo muestran «Mis descargas» y la página de progreso. |
| include_drafts, include_test | booleanos | Casillas «Incluir borradores» y «Incluir datos de prueba». |
| download_all | booleano | Si se pidió con «Descargar todo». |
| status | texto | En cola, en ejecución, listo, fallido o expirado (DEF-01). |
| cutoff_at | fecha-hora con zona | Instante de corte de los datos (DEF-09). |
| expected_rows, rows_written | enteros | Conteo previo y avance. |
| file_name, file_path | texto | Nombre visible y ruta local del archivo. La ruta no se expone. |
| file_size_bytes | entero grande | Tamaño del archivo terminado. |
| contains_personal_data | booleano | Marca de DEC-17. |
| error | texto | Detalle técnico del fallo. No se muestra a la persona. |
| requested_at, started_at, finished_at, expires_at | fechas-hora con zona | Ciclo de vida. `expires_at` = fin del trabajo + 5 días (DEC-08). |
| download_count, first_downloaded_at, last_downloaded_at | entero y fechas-hora | Descargas repetidas (DEF-06). |
| notification_email, notification_url, notified_at, notification_error | texto, texto, fecha-hora con zona y texto | Correo de la cuenta y enlace a la página de progreso, guardados al solicitar (el aviso sale en segundo plano, sin petición de la que sacar el dominio); cuándo se envió el aviso y el error si el envío falló (DEC-19, DEF-37). El correo es un dato personal de quien descarga, no de las personas atendidas. |

### 5.2 Estados

- en cola → en ejecución → listo → expirado (a los 5 días, o antes si falta el archivo).
- en cola o en ejecución → fallido (error al generar, o servicio reiniciado: DEF-03).
- fallido y expirado son estados finales: la persona hace una solicitud nueva desde «Descargas» (otra fila, otra URL) y el trabajo anterior se conserva en el registro (DEC-18).

### 5.3 Ejecución

1. Al confirmar, la API valida el permiso y los filtros (DEF-38), vuelve a contar los registros, comprueba que la persona tenga menos de 3 trabajos en progreso y crea el trabajo «en cola» con el correo de la cuenta. Responde con el `id` y deja el trabajo en la cola del proceso (DEF-08, DEF-10).
2. Cuando el trabajo obtiene turno (hay un tope global de trabajos que se ejecutan a la vez), pasa a «en ejecución» y toma el instante de corte (`cutoff_at`): los registros creados después no entran (DEF-09). Una goroutine del mismo proceso lo ejecuta en segundo plano.
3. Lee en lotes cortos ordenados por la fecha base y el identificador (paginación por llave). Cada lote es una consulta corta, porque el pooler de conexiones agota las consultas largas.
4. Para no multiplicar filas, las tablas hijas y los puentes se resuelven por lotes (una consulta por tabla relacionada y lote) y se resumen en la fila (conteos, última fecha, listas).
5. Aplica la tabla de etiquetas (código → texto en español) y las reglas de formato de §7, y escribe cada lote al archivo en flujo (BOM al inicio de la primera escritura). Actualiza `rows_written` en cada lote.
6. Escribe en un archivo temporal y lo renombra al terminar, de modo que nunca se pueda descargar un archivo incompleto.
7. Al terminar guarda tamaño, filas, `finished_at` y `expires_at` (fin + 5 días), pasa a «listo», libera el turno y envía el aviso por correo (DEC-19, DEF-37). Si falla, guarda el error, borra el archivo parcial y pasa a «fallido», sin correo.
8. Límites: 3 trabajos en progreso por persona, un tope global de ejecuciones a la vez configurable (propuesta: 1), tiempo máximo generoso por trabajo y sin cancelación en la v1 (DEF-10).

### 5.4 El archivo

- Ubicación: un directorio local del servidor, configurable por variable de entorno (DEC-07). Hoy ningún proceso escribe descargas en disco; el Dockerfile no declara volúmenes y el despliegue parece ser Render, cuyo disco es efímero.
- Vigencia: 5 días desde que el trabajo termina (DEC-08). Es un techo, no una garantía.
- Limpieza: una tarea nueva borra los archivos vencidos y marca el trabajo «expirado» (DEF-04).
- Si al descargar el archivo no existe, el trabajo pasa a «expirado» y la pantalla muestra «El archivo ya no está disponible» (DEF-02).
- Permisos del archivo: lectura y escritura solo para el proceso del servicio; nombre aleatorio.
- No se define un límite de espacio en disco en la v1; es un riesgo (§12.3).

### 5.5 Pantallas y API

| Ruta | Qué hace |
| :--- | :--- |
| Pantalla `GET /descargas` | Nueva descarga: elegir descargable, filtros, confirmar. |
| Pantalla `GET /descargas/mis-descargas` | Pestaña «Mis descargas». |
| Pantalla `GET /descargas/:id` | URL de progreso del trabajo. |
| `GET /api/v1/descargas/catalogo` | Descargables que la persona puede usar, con sus filtros (tipo, si es obligatorio y las opciones con cuántos registros tiene cada una) y sus casillas, más los límites de la pantalla (máximo de descargas en progreso, vigencia y umbral de archivo grande) y cuántas tiene la persona en progreso. Los conteos se calculan en el servidor con consultas agrupadas y pueden guardarse en memoria unos minutos. |
| `POST /api/v1/descargas/conteo` | Cuerpo: descargable y filtros. Responde el número de registros que cumplen y cuántos trabajos en progreso tiene la persona (para la ventana de confirmación). |
| `POST /api/v1/descargas` | Cuerpo: descargable, filtros y casillas. Valida, crea el trabajo y responde el `id`. Con el máximo de trabajos en progreso responde 409. |
| `GET /api/v1/descargas` | Lista paginada de los trabajos de la persona que consulta («Mis descargas»), con cuántos tiene en progreso. |
| `GET /api/v1/descargas/:id` | Estado, progreso y metadatos del trabajo (solo del solicitante). |
| `GET /api/v1/descargas/:id/archivo` | Entrega el CSV si el trabajo está «listo» y el archivo existe; cuenta la descarga. |

Los filtros viajan siempre en el cuerpo de las peticiones POST, nunca en la URL ni en parámetros de consulta. Los endpoints de los reportes consolidados actuales no se tocan.

### 5.6 Un solo recorrido para todos los descargables (DEC-20)

Todos los descargables pasan por el mismo recorrido. Lo único que cambia de uno a otro son dos funciones y la definición de sus filtros y columnas.

| Parte del recorrido | Quién la escribe | Qué hace |
| :--- | :--- | :--- |
| Validar permiso, descargable y filtros | Compartido | Comprueba el rol, que el descargable exista y que cada filtro cumpla su definición (obligatorio, tipo, opciones, fechas). Las reglas están en DEF-38. |
| Contar los registros | Compartido, con la función 1 | Arma el conteo con el mismo predicado que usa la lectura, para que el número de la ventana de confirmación y las filas del archivo coincidan. |
| Crear el trabajo y controlar el máximo | Compartido | Bloquea por persona, cuenta los trabajos en progreso (máximo 3), inserta el trabajo «en cola» con el correo de la cuenta y responde el `id`. |
| Cola, turno y estados | Compartido | Cola en el proceso, tope global de ejecuciones, paso a «en ejecución», corte, cierre y estados finales (§5.2). |
| Archivo temporal, BOM, encabezado y renombrado | Compartido | Crea el archivo con nombre aleatorio, escribe el BOM y el encabezado con las columnas del descargable y, al terminar, lo renombra. |
| Escribir las filas en el CSV | Compartido | Comillas, coma, CRLF, celdas vacías, saltos de línea dentro de la celda y, si se decide, protección contra fórmulas (PEN-13). |
| Avance, error y limpieza | Compartido | Actualiza `rows_written` en cada lote; si algo falla, borra el archivo parcial y deja el trabajo «fallido». |
| Aviso por correo | Compartido | Envía el aviso cuando el trabajo queda «listo» y guarda cuándo (DEF-37). |
| Estado, lista, entrega y vencimiento | Compartido | Endpoints de consulta y de descarga, y tarea de limpieza (§5.5, DEF-04). |
| Función 1: obtener los datos | Propia de cada descargable | Con los filtros ya validados, el alcance, el corte y el cursor, devuelve el siguiente lote de registros de su entidad principal (más lo que necesite de las tablas relacionadas) y, en su variante de conteo, cuántos hay. Aplica filtros, borrado lógico, casillas de borradores y de datos de prueba, y el orden por fecha base e identificador. |
| Función 2: escribir las columnas | Propia de cada descargable | Convierte cada registro del lote en las celdas de sus columnas, en el orden y con los encabezados de §10: textos en vez de códigos, Sí/No, fechas, listas de selección múltiple, conteos de bloques repetidos y columnas vacías sin fuente. |
| Definición del descargable | Propia de cada descargable (datos, no lógica) | Nombre, descripción, filtros con sus opciones y reglas, casillas, columnas y base del nombre del archivo. |

Un descargable nuevo se agrega escribiendo esas dos funciones y su definición, y registrándolo; el resto no se toca. Los flujos lógicos de la pantalla (`DocsMD/Screens/Descargas/Flujos/`) describen el recorrido paso a paso, y `DocsMD/Screens/Descargas/contrato-descargable.md`, el contrato de las dos funciones.

## 6. Registro de descargas

Cada solicitud es una fila de la tabla de trabajos y, por eso, queda registrada (DEC-06). Se guarda:

| Qué | Detalle |
| :--- | :--- |
| Quién | Persona que pidió la descarga y su rol. |
| Cuándo | Fechas de solicitud, inicio y fin, y de cada descarga del archivo (primera y última). |
| Qué | Descargable (y formulario), filtros elegidos, alcance, si fue «Descargar todo» y las casillas de borradores y datos de prueba. |
| Resultado | Estado, filas, tamaño y, si falló, el error. |
| Datos personales | Marca «contiene datos personales» (DEC-17). |
| Descargas | Cantidad de veces que se descargó el archivo (DEF-06). |
| Aviso | Correo al que se avisó y cuándo (DEC-19). |

- Es la misma tabla de trabajos (DEC-06): no hay una segunda tabla de auditoría.
- Se conserva indefinidamente; los archivos sí vencen a los 5 días (DEF-07).
- No se guarda el contenido del archivo. En la v1 los filtros no incluyen datos personales ni listas de códigos, por lo que lo guardado en `filters` no es un dato personal.
- La v1 no tiene pantalla de auditoría: el registro se consulta en la base de datos (PEN-14).
- El correo del aviso es un dato personal de quien descarga (no de las personas atendidas). Se guarda en el trabajo para poder mostrar a qué correo se avisó aunque la cuenta cambie de correo después.

## 7. Formato del CSV

| Aspecto | Regla |
| :--- | :--- |
| Codificación | UTF-8 con BOM (`EF BB BF`) al inicio del archivo. Definido por el cliente. |
| Delimitador y comillas | Coma. Las celdas con coma, comillas o saltos de línea van entre comillas dobles; las comillas internas se duplican. |
| Fin de línea | CRLF (`\r\n`), que es lo que mejor lee Excel. |
| Encabezado | Una sola fila. Es el «Nombre del campo» del diccionario del cliente en los descargables 1, 2 y 3, en el mismo orden; en los demás, el encabezado propuesto en §10 (DEF-17). |
| Fechas y horas | Fecha-hora `AAAA-MM-DD HH:MM:SS` en hora de Colombia (UTC-5). Fecha `AAAA-MM-DD`. Hora `HH:MM`. Definido por el cliente. |
| Números | Punto decimal y sin separador de miles. |
| Sí / No | Se escribe «Sí» o «No»; la celda queda vacía cuando no hay dato. |
| Valores vacíos | Celda vacía (nunca «NULL»). |
| Textos, no códigos | Las respuestas salen con el texto completo de la opción, nunca con el código. Los códigos sin texto confirmado salen como «Otro (código xx)» (DEF-16). Definido por el cliente. |
| Selección múltiple | Una sola celda con los textos separados por «; » (DEF-15). |
| Texto libre | Se conserva tal cual, incluidos los saltos de línea dentro de la celda. |
| Bloques repetidos | No se aplanan: el Seguimiento V.4 y los formularios psicosociales traen una columna con la cantidad de entradas (DEC-15). |
| Nombre del archivo | `<descargable>_<AAAAMMDD_HHMMSS>.csv`, con la fecha y hora de Colombia de la solicitud (DEF-26). |
| Orden de las filas | Por la fecha base del descargable y, para desempatar, por el identificador de la fila (DEF-27). |
| Fórmulas | Pendiente: protección contra fórmulas. Un texto libre que empiece por `=`, `+`, `-` o `@` podría ejecutarse como fórmula al abrir el CSV en Excel; se recomienda anteponer un apóstrofo, solo en las columnas de texto libre. No está decidido (PEN-13). |

- Al abrir el CSV con doble clic, Excel puede mostrar documentos y teléfonos largos en notación científica o quitar ceros a la izquierda. Para conservarlos, conviene importar el archivo indicando que esas columnas son texto. Es una nota para la guía de usuario.
- El único CSV que la plataforma lee hoy es la carga masiva del directorio (`directory_bulk_upload_service.go`), que usa la coma como delimitador por defecto; el formato de las descargas es independiente de esa carga.
- Seis columnas de los diccionarios del cliente piden la fecha como `DD/MM/AAAA`, en contradicción con la regla general `AAAA-MM-DD`: «Fecha de gestión» del Reporte (#18); «Fecha de nacimiento» (#9) y «Fecha en que ocurrieron los hechos» (#61) del Formulario 1; y «Fecha del hecho» (#21), «Fecha de nacimiento» (#94) y «Fecha de inicio en ASP» (#122) del Formulario 2. Mientras el cliente no confirme cuál prevalece, se aplica la regla general `AAAA-MM-DD` a todas las fechas (PEN-12).

## 8. Reglas generales de los filtros

### 8.1 Reglas

| # | Tema | Regla en la v1 | Estado | Referencia |
| ---: | :--- | :--- | :--- | :--- |
| 1 | Filtros de la pantalla | El documento del cliente pide dos filtros: «Módulo» y «Rango de fechas». «Módulo» es el descargable que se elige (regla 2) y el rango de fechas es el único filtro obligatorio de cada descargable; en el descargable 8 también es obligatorio el tipo de formulario. Se publican además los filtros recomendados (57 en total); los opcionales no se publican en la v1. | Decidido | DEC-02, DEC-11 |
| 2 | Qué es «Módulo» | Es el descargable que se elige primero (1 a 11), uno por vez. El ítem 12 «Otros módulos» sigue sin definición y queda fuera. | Decidido | DEC-02, DEF-24 |
| 3 | Cómo se combinan los filtros | Entre filtros distintos se aplica Y (el registro debe cumplir todos). Dentro de una selección múltiple se aplica O (basta una de las opciones). Sin selección = sin restricción. | Por defecto | Convención de las pantallas de filtro |
| 4 | Opción «(Sin dato)» | Toda lista cuyo campo puede venir vacío incluye la opción «(Sin dato)», para no perder registros al filtrar y poder pedirlos a propósito. Ejemplo: el equipo del caso está vacío en 14.374 de 17.515 casos (82 %). | Por defecto | — |
| 5 | Fecha base del rango | El rango filtra por la fecha de creación del registro principal de cada descargable, en hora de Colombia (UTC-5): desde las 00:00:00 del primer día hasta las 23:59:59 del último (el día final se incluye). La columna exacta de cada descargable está en §2.3. | Definido por el cliente (hora y formato); columna por defecto | DEF-19 |
| 6 | Cómo se compara según el tipo de columna | Hay cinco tipos de columna de fecha y cada uno se compara distinto: (1) `timestamp` sin zona (caso y reporte): ya guarda la hora de Colombia, se compara sin convertir; (2) `timestamptz` (la mayoría): se convierten los límites a UTC-5, no la columna; (3) fecha pura a las 00:00 UTC (fecha programada de seguimientos y sesiones): se compara el día UTC; (4) `date` (fecha de los hechos, de la remisión): comparación directa; (5) texto AAAA-MM-DD (fecha de la barrera): se valida el formato antes de convertir. Es la causa del problema que describe el cliente: el rango trae registros de otros días. | Por defecto (regla técnica) | PC-3, PC-9 |
| 7 | Rango por defecto | Al abrir la pantalla el rango viene con el último mes. «Descargar todo» no usa rango (regla 21). Los reportes consolidados de hoy rechazan un rango vacío (error 400); la nueva pantalla no los reemplaza. | Por defecto | DEF-11 |
| 8 | Tope de días y tamaño | Sin tope de días ni de tamaño. La descarga se genera en segundo plano y los trabajos se guardan en la base de datos. | Decidido | DEC-03, DEC-04 |
| 9 | Vista previa del conteo | Antes de generar, la pantalla muestra «N registros» con los filtros aplicados. Si son 0 no se genera archivo y se avisa; si son muchos, se avisa que tardará. | Por defecto | DEF-12 |
| 10 | Registro F1 y F2 | Son descargables distintos. El rango del usuario manda y se entregan los casos que coinciden con el formulario del descargable elegido. No hay ventanas del cliente. Hay 14.168 casos F1 y 3.347 F2 (ninguno tiene ambos). | Decidido | DEC-14 |
| 11 | Registros eliminados | Los registros con borrado lógico (`deleted_at`) nunca salen, sin opción de incluirlos. | Por defecto | DEF-14 |
| 12 | Borradores y datos de prueba | Por defecto no salen los casos en estado «Borrador» (206 casos del Formulario 2) ni los datos de prueba (17 remisiones a medidas de emergencia con el equipo «seed-rme»). Una casilla permite incluirlos, también con «Descargar todo». | Por defecto | DEF-13 |
| 13 | Alcance territorial | En la v1 los roles ad y sv ven todo el país. El servidor siempre aplica un parámetro de alcance a las consultas (hoy «nacional»), de modo que sumar el rol `en` limitado a su departamento no obligue a rehacer las consultas. Las listas de departamento y municipio ofrecen los permitidos por el alcance. | Decidido | DEC-13 |
| 14 | Roles que descargan | Solo `ad` y `sv`. Los roles «coordinación» y «gestión del conocimiento» del documento del cliente no existen en la plataforma. | Decidido | DEC-13, PEN-09 |
| 15 | Sin filtros por datos personales | No se ofrecen filtros por nombre, documento, teléfono, correo, dirección ni coordenadas. Para buscar casos concretos se usa el código de caso o de reporte (filtro opcional, no publicado en la v1). | Por defecto | Regla de clasificación de datos del repositorio |
| 16 | Búsqueda por códigos | Filtro opcional, no publicado en la v1. Cuando se habilite: la lista de códigos de caso o de reporte viaja solo en el cuerpo de la petición (POST), nunca en la URL, y solo la ven los roles autorizados. Tope propuesto: 1.000 códigos por consulta. Un código de caso identifica a una víctima. | Aplazado | DEC-11 |
| 17 | Filtros sensibles | Identidad de género, orientación sexual, grupo étnico, discapacidad, condición migratoria y estado de gestación son filtros opcionales y sensibles (10 filtros); no se publican en la v1. Si se publican después: solo roles con permiso específico y aviso cuando el resultado trae menos de 5 registros. | Aplazado | DEC-11, PF-9 |
| 18 | Registro de cada descarga | Cada solicitud queda registrada en la tabla de trabajos: quién, cuándo, qué descargable, filtros elegidos, cantidad de registros, estado y si contiene datos personales. | Decidido | DEC-06, DEF-07 |
| 19 | Índices por fecha | Se recomienda crear un índice por la fecha base de cada descargable y convertir los límites del rango (no la columna) para que la base pueda usarlo. Hoy ninguna columna de fecha tiene índice; con los volúmenes actuales no es grave (`victim_case` tiene 17.515 filas), pero crece. | Pendiente (técnico) | PEN-10 |
| 20 | Fecha de creación y fecha del hecho | El rango obligatorio filtra por cuándo se creó el registro en la plataforma, no por cuándo ocurrieron los hechos o se hizo la gestión. Hay cargas masivas: 4.868 seguimientos tienen fecha de creación 2-jun-2026, por eso el Seguimiento V.4 usa la fecha del envío del formulario. Los filtros por «fecha de los hechos» de los formularios 1 y 2 (D2-22 y D3-06) sí se publican, como recomendados; los demás filtros de «Otras fechas» (fecha programada, de realización, de la remisión y de la barrera) son opcionales y no se publican en la v1. | Por defecto | DEF-19 |
| 21 | Botón «Descargar todo» | Descarga los datos completos del descargable elegido: quita el rango y los filtros avanzados, respeta el alcance del rol y las casillas de borradores y datos de prueba. En el descargable 8 se mantiene el selector de formulario. | Decidido | DEC-10, DEF-11 |
| 22 | Listas con texto, no con códigos | Las listas muestran el texto en español del catálogo y, entre paréntesis, cuántos registros tiene cada opción; lo que se compara es el código guardado. Los códigos sin etiqueta confirmada se muestran como «Otro (código xx)». | Por defecto | DEF-16 |
| 23 | Valores escritos de dos formas | Los valores que se escriben de dos formas se unen en una sola opción al listar y al filtrar (realizado y realizada, agendada y programada, mi_salvia y misalvia). | Por defecto | DEF-36 |
| 24 | Un solo archivo por solicitud | Cada solicitud genera un solo CSV. El Seguimiento V.4 es un solo archivo (los filtros de detalle de entidades y barreras no se publican). En los formularios psicosociales el tipo de formulario es un filtro obligatorio de selección única: cada formulario es un archivo distinto. | Decidido | DEC-09, DEC-15, DEC-16 |

### 8.2 Los 69 filtros de la v1 de un vistazo

| ID | Descargable | Filtro | Prioridad | Control | Sensibilidad |
| :--- | :--- | :--- | :--- | :--- | :--- |
| D1-01 | 1 · Reporte | Rango de fechas · fecha de creación del reporte | Obligatorio | Rango de fechas (desde – hasta) | General |
| D1-02 | 1 · Reporte | Estado del reporte | Recomendado | Selección múltiple | General |
| D1-03 | 1 · Reporte | ¿El reporte generó un caso? | Recomendado | Sí / No / Todos | General |
| D1-04 | 1 · Reporte | Tipo de reporte (quién reporta) | Recomendado | Selección múltiple | General |
| D2-01 | 2 · Registro · Formulario 1 | Rango de fechas · fecha de creación del caso | Obligatorio | Rango de fechas (desde – hasta) | General |
| D2-02 | 2 · Registro · Formulario 1 | Departamento → Municipio de atención | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D2-04 | 2 · Registro · Formulario 1 | Rango de edad | Recomendado | Selección múltiple | General |
| D2-05 | 2 · Registro · Formulario 1 | Sexo | Recomendado | Selección múltiple | General |
| D2-09 | 2 · Registro · Formulario 1 | Nacionalidad | Recomendado | Selección múltiple | General |
| D2-12 | 2 · Registro · Formulario 1 | Ocurrencia de los hechos (primera vez o recurrente) | Recomendado | Selección única | General |
| D2-13 | 2 · Registro · Formulario 1 | Violencia experimentada | Recomendado | Selección múltiple | General |
| D2-15 | 2 · Registro · Formulario 1 | Relación con la persona agresora | Recomendado | Selección múltiple | General |
| D2-17 | 2 · Registro · Formulario 1 | Existe riesgo feminicida | Recomendado | Sí / No / Todos | General |
| D2-18 | 2 · Registro · Formulario 1 | ¿Está en riesgo inminente? | Recomendado | Sí / No / Todos | General |
| D2-22 | 2 · Registro · Formulario 1 | Rango de fechas · fecha de los hechos | Recomendado | Rango de fechas (desde – hasta) | General |
| D3-01 | 3 · Registro · Formulario 2 | Rango de fechas · fecha de creación del caso | Obligatorio | Rango de fechas (desde – hasta) | General |
| D3-02 | 3 · Registro · Formulario 2 | Estado del caso | Recomendado | Selección múltiple | General |
| D3-03 | 3 · Registro · Formulario 2 | Nivel de riesgo del tamizaje | Recomendado | Selección múltiple | General |
| D3-04 | 3 · Registro · Formulario 2 | Departamento → Municipio del hecho | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D3-06 | 3 · Registro · Formulario 2 | Rango de fechas · fecha del hecho | Recomendado | Rango de fechas (desde – hasta) | General |
| D3-07 | 3 · Registro · Formulario 2 | Rango de edad | Recomendado | Selección múltiple | General |
| D3-08 | 3 · Registro · Formulario 2 | Tipos de violencia | Recomendado | Selección múltiple | General |
| D3-09 | 3 · Registro · Formulario 2 | Ámbitos de la violencia | Recomendado | Selección múltiple | General |
| D3-12 | 3 · Registro · Formulario 2 | Frecuencia de la agresión | Recomendado | Selección múltiple | General |
| D3-13 | 3 · Registro · Formulario 2 | Relación con la persona agresora | Recomendado | Selección múltiple | General |
| D3-15 | 3 · Registro · Formulario 2 | Población de especial protección | Recomendado | Selección múltiple | General |
| D3-20 | 3 · Registro · Formulario 2 | Nacionalidad | Recomendado | Selección múltiple | General |
| D4-01 | 4 · Seguimiento V.4 | Rango de fechas · diligenciamiento del seguimiento | Obligatorio | Rango de fechas (desde – hasta) | General |
| D4-02 | 4 · Seguimiento V.4 | Estado del seguimiento | Recomendado | Selección múltiple | General |
| D4-05 | 4 · Seguimiento V.4 | Equipo de seguimiento | Recomendado | Selección múltiple | General |
| D4-06 | 4 · Seguimiento V.4 | Nivel de riesgo del seguimiento | Recomendado | Selección múltiple | General |
| D4-13 | 4 · Seguimiento V.4 | ¿Hubo nuevos hechos de violencia desde el último seguimiento? | Recomendado | Sí / No / Todos | General |
| D4-14 | 4 · Seguimiento V.4 | ¿Hay necesidades que requieren remisión a los equipos? | Recomendado | Sí / No / Todos | General |
| D4-15 | 4 · Seguimiento V.4 | Equipos a los que remite | Recomendado | Selección múltiple | General |
| D4-17 | 4 · Seguimiento V.4 | ¿Se concluye el ciclo de atención? | Recomendado | Sí / No / Todos | General |
| D5-01 | 5 · Remisiones a Psicosocial | Rango de fechas · fecha de la remisión | Obligatorio | Rango de fechas (desde – hasta) | General |
| D5-02 | 5 · Remisiones a Psicosocial | Tipo de remisión | Recomendado | Selección múltiple | General |
| D5-03 | 5 · Remisiones a Psicosocial | Estado de la remisión | Recomendado | Selección múltiple | General |
| D5-04 | 5 · Remisiones a Psicosocial | Equipo que remite | Recomendado | Selección múltiple | General |
| D5-12 | 5 · Remisiones a Psicosocial | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D6-01 | 6 · Remisiones a Medidas de emergencia | Rango de fechas · registro de la remisión en la plataforma | Obligatorio | Rango de fechas (desde – hasta) | General |
| D6-02 | 6 · Remisiones a Medidas de emergencia | Estado de la remisión | Recomendado | Selección múltiple | General |
| D6-03 | 6 · Remisiones a Medidas de emergencia | Urgencia | Recomendado | Selección única | General |
| D6-06 | 6 · Remisiones a Medidas de emergencia | Equipo que remite | Recomendado | Selección múltiple | General |
| D6-11 | 6 · Remisiones a Medidas de emergencia | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D7-01 | 7 · Notificaciones | Rango de fechas · fecha de creación del oficio | Obligatorio | Rango de fechas (desde – hasta) | General |
| D7-02 | 7 · Notificaciones | Estado del oficio | Recomendado | Selección múltiple | General |
| D7-04 | 7 · Notificaciones | Sector de la entidad | Recomendado | Selección múltiple | General |
| D7-05 | 7 · Notificaciones | Entidad | Recomendado | Lista con búsqueda | General |
| D7-12 | 7 · Notificaciones | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D8-01 | 8 · Formularios psicosociales | Rango de fechas · creación de la sesión | Obligatorio | Rango de fechas (desde – hasta) | General |
| D8-02 | 8 · Formularios psicosociales | Tipo de formulario (define el archivo) | Obligatorio | Selección única (obligatoria) | General |
| D8-03 | 8 · Formularios psicosociales | Tipo de sesión | Recomendado | Selección múltiple | General |
| D8-04 | 8 · Formularios psicosociales | Estado de la sesión | Recomendado | Selección múltiple | General |
| D8-11 | 8 · Formularios psicosociales | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D9-01 | 9 · Medidas de emergencia concretas | Rango de fechas · fecha de creación de la medida | Obligatorio | Rango de fechas (desde – hasta) | General |
| D9-02 | 9 · Medidas de emergencia concretas | Tipo de medida | Recomendado | Selección múltiple | General |
| D9-03 | 9 · Medidas de emergencia concretas | Estado de la medida | Recomendado | Selección múltiple | General |
| D9-04 | 9 · Medidas de emergencia concretas | ¿Es de riesgo inminente? | Recomendado | Sí / No / Todos | General |
| D9-08 | 9 · Medidas de emergencia concretas | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D10-01 | 10 · Barreras | Rango de fechas · fecha de registro de la barrera | Obligatorio | Rango de fechas (desde – hasta) | General |
| D10-02 | 10 · Barreras | Sector de la barrera | Recomendado | Selección múltiple | General |
| D10-03 | 10 · Barreras | Estado de la barrera | Recomendado | Selección múltiple | General |
| D10-14 | 10 · Barreras | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D11-01 | 11 · Entidades en la ruta | Rango de fechas · fecha en que se vinculó la entidad | Obligatorio | Rango de fechas (desde – hasta) | General |
| D11-02 | 11 · Entidades en la ruta | Sector de la entidad | Recomendado | Selección múltiple | General |
| D11-03 | 11 · Entidades en la ruta | Departamento → Municipio de la sede | Recomendado | Departamento → Municipio (en cascada) | Territorial |
| D11-04 | 11 · Entidades en la ruta | Entidad | Recomendado | Lista con búsqueda | General |
| D11-12 | 11 · Entidades en la ruta | Departamento → Municipio del caso | Recomendado | Departamento → Municipio (en cascada) | Territorial |

Ningún filtro de la v1 es sensible ni identificador: 10 son territoriales (departamento y municipio) y el resto son generales. El detalle de cada uno está en la sección de su descargable (§10).

## 9. Datos personales y sensibles

### 9.1 Decisión

Los archivos descargados incluyen datos personales (identificables y sensibles) para los roles `ad` y `sv`, y cada trabajo queda marcado como «contiene datos personales» en el registro (DEC-17). Todos los descargables llevan al menos una columna identificable.

### 9.2 Qué columnas se clasifican

- **Identificable:** permite identificar a una persona (nombres, documento, teléfono, dirección, correo, fecha de nacimiento, coordenadas, nombre preferido o identitario).
- **Sensible:** revela información íntima o de especial protección (orientación sexual, identidad de género, pertenencia étnica, discapacidad, condición migratoria, hechos de violencia, ideación suicida, estado de gestación, etc.).
- Es una clasificación de trabajo, no un concepto jurídico. En las tablas de columnas de §10 está marcada columna por columna.

| N.º | Descargable | Columnas | Identificables | Sensibles | ¿Contiene datos personales? |
| ---: | :--- | ---: | ---: | ---: | :--- |
| 1 | Reporte | 39 | 13 | 3 | Sí |
| 2 | Registro · Formulario 1 | 79 | 18 | 19 | Sí |
| 3 | Registro · Formulario 2 | 153 | 18 | 35 | Sí |
| 4 | Seguimiento V.4 | 69 | 1 | 0 | Sí |
| 5 | Remisiones a Psicosocial | 43 | 7 | 0 | Sí |
| 6 | Remisiones a Medidas de emergencia | 38 | 6 | 0 | Sí |
| 7 | Notificaciones | 43 | 10 | 0 | Sí |
| 8 | Formularios psicosociales (bloque común de los cuatro archivos) | 85 | 5 | 0 | Sí |
| 9 | Medidas de emergencia concretas | 34 | 4 | 0 | Sí |
| 10 | Barreras | 49 | 4 | 1 | Sí |
| 11 | Entidades en la ruta | 42 | 4 | 0 | Sí |
|  | **Total** (el bloque común del 8 se cuenta una vez; sin las preguntas psicosociales) |  | 90 | 58 |  |

En el descargable 8 las columnas de la tabla cuentan el bloque común de la sesión. Las 199 preguntas de los formularios no están clasificadas (PEN-05).

### 9.3 Controles de la v1

- Solo los roles `ad` y `sv` pueden generar y descargar archivos (DEC-13).
- Cada trabajo queda marcado «contiene datos personales» en el registro, junto con quién, cuándo y qué filtros (DEC-06, DEC-17).
- La ventana de confirmación avisa que el archivo incluye datos personales y sensibles (§3.1).
- El archivo vive como máximo 5 días y se entrega solo a quien lo pidió (DEC-05, DEC-08).
- No hay filtros por datos personales: no se puede buscar por nombre, documento, teléfono, correo, dirección ni coordenadas (regla 15).
- Los filtros y los nombres de archivo no llevan datos personales; la búsqueda por códigos, cuando se habilite, viaja por POST (regla 16).
- El correo de aviso no adjunta el archivo ni lleva datos de las personas atendidas ni los filtros (DEF-37).

### 9.4 Lo que queda abierto

- Validación jurídica del cliente sobre el tratamiento de datos personales y sensibles (Ley 1581 de 2012), la finalidad y el tiempo de vida del archivo (PEN-03). Es una recomendación y no bloquea el desarrollo.
- Las respuestas a las preguntas de los formularios psicosociales no están clasificadas; se recomienda tratar todo el archivo como sensible (PEN-05).
- La clasificación Identificable/Sensible de las columnas es una clasificación de trabajo, no un concepto jurídico.
- El archivo no se cifra en reposo en la v1 (R-01).
- Minimización: el cliente puede quitar columnas opcionales con datos personales (PEN-06). Hoy se entregan todas (DEF-25).

## 10. Especificación por descargable

Cada subsección trae la ficha del descargable, las tablas relacionadas, los filtros de la v1 y las columnas del archivo. La cobertura de los filtros es del 16-dic-2026 y el llenado de las columnas del 15-dic-2026. Prioridad de columna: **Esencial** (sin ella el archivo pierde sentido), **Recomendada** (aporta a la gestión o al análisis) y **Opcional** (complementaria; el cliente puede quitarla). Relación: las categorías del marco de Miro (Principal, Extensión 1:1, Hija 1:N, Padre N:1, Puente N:M, Catálogo, Persona o equipo, Ubicación, Formulario dinámico, Transversal, Inferida, Derivada).

### 10.1 Descargable 1 · Reporte

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `victim_contact` |
| Cada fila es… | 1 fila por reporte |
| Registros (16-dic-2026) | 3.516 |
| Fecha base del rango | `victim_contact.victim_contact_creation_date` · hora local de Colombia (sin zona): se compara sin convertir |
| Archivo | `reporte_AAAAMMDD_HHMMSS.csv` |
| Columnas | 39 (19 esenciales · 5 recomendadas · 15 opcionales) |
| Datos personales | 13 identificables · 3 sensibles |
| Filtros en la v1 | 4 (1 obligatorio · 3 recomendados); no publicados: 3 |
| Diccionario del cliente | 19 variables (encabezados y orden respetados) |

Un reporte (`victim_contact`) es la primera noticia de una posible situación de violencia, antes de que exista un caso. El archivo trae una fila por reporte, con el contenido de la versión del formulario de reporte con que se registró.

- El reporte tiene dos versiones de formulario: v1 (2.951 reportes), v2 (565) y v2 ampliado (16). Las variables del diccionario se alimentan de una u otra con `COALESCE`.
- Solo 147 de 3.516 reportes (4 %) generaron un caso.
- El tipo de reporte solo existe en los 565 reportes del Formulario 2 y el municipio solo en los del Formulario 1.
- Diccionario del cliente: 19 variables, respetadas tal cual y en su orden.
- Sin fuente en la BD: «Canal de reporte» (sale como columna vacía, DEF-33). Poco llenado: autorización de datos personales (solo 16 reportes v2 ampliados la guardan), «Usted es una persona» (0 de 565) y fecha y resultado de la gestión (solo derivables de 29 intentos de contacto).
- No se ofrecen filtros por canal, funcionario/a ni equipo del reporte porque casi no tienen datos (canal sin fuente; funcionario/a 13 de 3.516; equipo 0).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-33 · Columnas sin fuente.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `victim_contact` | Principal | Entidad principal: define la fila del archivo |
| `victim_contact_form1` | Extensión (1:1) | Reportes v1: documento, ubicación, perfil y relato (2.951 reportes) |
| `victim_contact_form2` | Extensión (1:1) | Reportes v2: tipo de reporte, quién reporta, hora de contacto (565 reportes) |
| `victim_contact_form2_v2` | Extensión (1:1) | Ampliación v2: autorización, anonimato, parentesco (16 reportes) |
| `rel_victim_case_form2_enums_victim_contact_form2` | Puente (N:M) | Ajustes razonables (multi-selección) |
| `victim_case_form2_enums` | Catálogo / enumerado | Etiquetas de tipo de reporte, ajustes razonables, etc. |
| `victim_contact_attempt` | Hija (1:N) | Intentos de contacto (29 en total) |
| `victim_case` | Hija (1:N) | Casos creados a partir del reporte (160) |

**Filtros de la v1 (4)**

- **D1-01 · Rango de fechas · fecha de creación del reporte** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se compara sin convertir de zona (la columna ya guarda la hora de Colombia): columna ≥ desde 00:00:00 y < (hasta + 1 día) 00:00:00.
  - Campo fuente: `victim_contact.victim_contact_creation_date` · tipo de dato: timestamp sin zona · hora local de Colombia
  - Columna del archivo que se filtra: «Fecha de creación»
  - Cobertura (con dato / total): 3.516 / 3.516 (100 %)
  - Existe hoy en la plataforma: Parcial: el reporte consolidado de contactos ya filtra por este rango (máximo 366 días, hora de Bogotá)
  - Sensibilidad: General
  - Observaciones: 3.516 reportes creados entre el 20-may-2024 y el 14-dic-2026.
- **D1-02 · Estado del reporte** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: v = Válido (1.247) · i = Inválido (2.269) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `victim_contact.victim_contact_status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado del reporte»
  - Cobertura (con dato / total): 3.516 / 3.516 (100 %)
  - Existe hoy en la plataforma: Sí · lista «Reportes de víctimas» (estado del reporte)
  - Sensibilidad: General
  - Observaciones: 65 % de los reportes están en «Inválido».
- **D1-03 · ¿El reporte generó un caso?** — Recomendado · Indicadores Sí / No
  - Control: Sí / No / Todos.
  - Opciones o valores: sí = Sí (el reporte generó un caso) (147) · no = No (3.369) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí = existe al menos un caso que apunta al reporte; No = ninguno. Se calcula con una verificación de existencia, no es una columna.
  - Campo fuente: `victim_case.victim_case_victim_contact` = `victim_contact.victim_contact_id` · tipo de dato: cálculo: existe o no un caso enlazado
  - Columna del archivo que se filtra: «¿El reporte generó un caso?»
  - Cobertura (con dato / total): 3.516 / 3.516 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Solo 147 reportes (4 %) generaron caso: sirve para medir cuántos reportes llegan a ser un caso.
- **D1-04 · Tipo de reporte (quién reporta)** — Recomendado · Tipo o clase
  - Control: Selección múltiple.
  - Opciones o valores: report_type_v = Es la víctima (formulario v1) (106) · report_type_r = Reporta un hecho de otra persona (formulario v1) (443) · report_type_v2_victima = Víctima (formulario v2) (9) · report_type_v2_tercero = Tercera persona (formulario v2) (3) · report_type_v2_familiar = Familiar de víctima de feminicidio u homicidio (v2) (3) · report_type_v2_hombre = Hombre con posibilidad de ejercer violencia (v2) (1) · (Sin dato: 2.951) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_contact_form2.victim_contact_form2_report_type · victim_contact_form2.victim_contact_form2_report_type_details` · tipo de dato: entero · identificador de catálogo
  - Columna del archivo que se filtra: «Tipo de reporte»
  - Cobertura (con dato / total): 565 / 3.516 (16 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Solo existe en los 565 reportes del Formulario 2; los 2.951 del Formulario 1 no tienen tipo y quedan en «Reporte sin Formulario 2».

**Columnas del archivo (39)**

**Bloque · Identificación del reporte** (3 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de reporte | fila 4 | `victim_contact.victim_contact_i_code` | Principal | Texto | Esencial |  | 3.516 / 3.516 (100 %) |  |
| 2 | Fecha de creación | fila 5 | `victim_contact.victim_contact_creation_date` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) · UTC-5 | Esencial |  | 3.516 / 3.516 (100 %) |  |
| 3 | Canal de reporte | fila 6 |  | Sin fuente en la BD | Lista (texto completo) | Esencial |  | — | NO existe columna de canal (Página web / App / Formulario análogo / Línea 155). Decisión: agregar el campo al reporte o dejar la columna vacía hasta que exista. |

**Bloque · Quién reporta** (9 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 4 | Autorización de datos personales | fila 7 | `victim_contact_form2_v2.victim_contact_form2_v2_authorization_answer` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 16 / 565 (2,8 %) | Solo existe en el formulario v2 ampliado (16 reportes). En los demás reportes quedaría vacía. |
| 5 | Ajuste razonable | fila 8 | `rel_victim_case_form2_enums_victim_contact_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría adjustments_gbv (12 opciones) | Esencial |  | 461 / 565 (82 %) | Multi-selección: una fila del puente por opción marcada. Separador entre opciones pendiente de definir. |
| 6 | Tipo de reporte | fila 9 | `victim_contact_form2.victim_contact_form2_report_type` | Extensión (1:1) | Lista (texto completo) · categoría report_type (v / r) y report_type_v2 (víctima / tercero / familiar / hombre) | Esencial |  | 565 / 565 (100 %) |  |
| 7 | ¿Estaría dispuesto(a) a recibir una llamada para ahondar en la descripción de los hechos? | fila 10 | `victim_contact_form2.victim_contact_form2_will_receive_call` | Extensión (1:1) | Lista (texto completo) · yes_no | Esencial |  | 118 / 565 (21 %) | Solo aplica cuando quien reporta es la víctima. En v2 ampliado también existe victim_contact_form2_v2_reporter_will_receive_call. |
| 8 | Usted es una persona | fila 11 | `victim_contact_form2.victim_contact_form2_report_type_details` | Extensión (1:1) | Lista (texto completo) · categoría report_type_details (Educadora par ASP, Enlace Territorial, Servidora MIyE, Otra, Anónima) | Esencial |  | 0 / 565 (0,0 %) | La columna y el catálogo coinciden con el diccionario, pero hoy no hay ningún reporte con dato (0 de 565). |
| 9 | ¿Usted tiene algún rol de cuidado, representación o acompañamiento de la víctima? | fila 12 | `victim_contact_form2.victim_contact_form2_has_care_role` | Extensión (1:1) | Lista (texto completo) · yes_no | Esencial |  | 449 / 565 (79 %) |  |
| 10 | ¿La víctima tiene conocimiento de este reporte? | fila 13 | `victim_contact_form2.victim_contact_form2_victim_aware_of_report` | Extensión (1:1) | Lista (texto completo) · yes_no | Esencial |  | 446 / 565 (79 %) |  |
| 11 | Nombres y apellidos de quién reporta | fila 14 | `victim_contact_form2.victim_contact_form2_reporter_names` | Extensión (1:1) | Texto | Esencial | Identificable | 282 / 565 (50 %) | Se concatena con victim_contact_form2_v2.victim_contact_form2_v2_reporter_last_names cuando existe (el diccionario pide un solo campo). |
| 12 | Teléfono de contacto de quién reporta | fila 15 | `victim_contact_form2.victim_contact_form2_reporter_phone` | Extensión (1:1) | Número | Esencial | Identificable | 565 / 565 (100 %) |  |

**Bloque · Persona víctima** (5 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 13 | Nombres de la víctima | fila 16 | `victim_contact.victim_contact_names` | Principal | Texto | Esencial | Identificable | 3.384 / 3.516 (96 %) |  |
| 14 | Apellidos de la víctima | fila 17 | `victim_contact.victim_contact_last_names` | Principal | Texto | Esencial | Identificable | 3.280 / 3.516 (93 %) |  |
| 15 | Teléfono de contacto en Colombia de la víctima | fila 18 | COALESCE(`victim_contact_form2.victim_contact_form2_victim_col_phone`, `victim_contact_form1.victim_contact_form1_phone`) | Extensión (1:1) | Número | Esencial | Identificable | 3.516 / 3.516 (100 %) | v2 usa victim_col_phone; v1 usa victim_contact_form1_phone. |
| 16 | Mejor hora de contacto para devolver la llamada a la víctima | fila 19 | `victim_contact_form2.victim_contact_form2_best_contact_time` | Extensión (1:1) | Hora (HH:MM) | Esencial |  | 565 / 565 (100 %) | En v2 ampliado se complementa con victim_contact_form2_v2_reporter_best_contact_time. |
| 17 | Descripción de los hechos | fila 20 | COALESCE(`victim_contact_form2.victim_contact_form2_facts_description`, `victim_contact_form1.victim_contact_form1_facts_description`) | Extensión (1:1) | Texto | Esencial | Sensible | 3.516 / 3.516 (100 %) |  |

**Bloque · Gestión del reporte (la diligencia la operadora)** (2 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 18 | Fecha de gestión | fila 21 | max(`victim_contact_attempt.victim_contact_attempt_date`) | Hija (1:N) | Fecha (DD/MM/AAAA) | Esencial |  | 29 / 3.516 (0,8 %) | Derivada del último intento de contacto. Solo hay 29 intentos registrados frente a 3.516 reportes, por lo que casi todo quedaría vacío. |
| 19 | Resultado de la gestión | fila 22 | `victim_contact_attempt.victim_contact_attempt_result + victim_case.victim_case_victim_contact` | Hija (1:N) | Lista (texto completo) | Esencial |  | 29 / 3.516 (0,8 %) | Propuesta: «Contacto efectivo - Registro Salvia» si el reporte generó un caso; «No hubo contacto efectivo» si el último intento es fallido. «Hubo contacto pero no es efectivo» no tiene equivalente en BD. |

**Bloque · Complementos propuestos (no están en el diccionario)** (8 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 20 | Versión del formulario de reporte |  | `victim_contact_form2_v2.victim_contact_form2_v2_victim_contact_form2` | Derivada (cálculo) | Texto (v1 / v2 / v2 ampliado) | Recomendada |  | — | Derivada: v1 si solo existe victim_contact_form1; v2 si existe victim_contact_form2; v2 ampliado si existe el registro v2. |
| 21 | Estado del reporte |  | `victim_contact.victim_contact_status` | Principal | Lista (texto completo) · VICTIM_CONTACT_STATUS (v = Válido · i = Inválido) | Recomendada |  | 3.516 / 3.516 (100 %) | 1.247 válidos · 2.269 inválidos. |
| 22 | Descripción del estado |  | `victim_contact.victim_contact_status_description` | Principal | Texto | Recomendada |  | 2.269 / 3.516 (65 %) | Motivo de la invalidez o del estado (65 % con dato). |
| 23 | Intentos de contacto (cantidad) |  | count(`victim_contact_attempt.victim_contact_attempt_id`) | Hija (1:N) | Número | Opcional |  | 29 / 3.516 (0,8 %) |  |
| 24 | Funcionario/a que hizo el último intento |  | `victim_contact_attempt.victim_contact_attempt_agent` | Hija (1:N) | Texto (nombre) | Opcional |  | 29 / 3.516 (0,8 %) | Se resuelve a nombre con el perfil del usuario (general_user_profile). |
| 25 | ¿El reporte generó un caso? |  | `victim_case.victim_case_victim_contact` | Hija (1:N) | Sí / No | Recomendada |  | 160 / 3.516 (4,6 %) |  |
| 26 | Código de caso generado |  | `victim_case.victim_case_i_code` | Hija (1:N) | Texto | Recomendada |  | 160 / 3.516 (4,6 %) | Llave para cruzar el reporte con los descargables de Registro. |
| 27 | Fecha de creación del caso |  | `victim_case.victim_case_creation_date` | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 160 / 3.516 (4,6 %) |  |

**Bloque · Datos propios del formulario v1 (opcionales; el diccionario no los pide)** (9 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 28 | Tipo de documento (reporte v1) |  | `victim_contact_form1.victim_contact_form1_doc_type` | Extensión (1:1) | Texto | Opcional | Identificable | 2.572 / 2.951 (87 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 29 | Número de documento (reporte v1) |  | `victim_contact_form1.victim_contact_form1_doc_number` | Extensión (1:1) | Texto | Opcional | Identificable | 2.951 / 2.951 (100 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 30 | Fecha de nacimiento (reporte v1) |  | `victim_contact_form1.victim_contact_form1_birth_date` | Extensión (1:1) | Texto | Opcional | Identificable | 2.951 / 2.951 (100 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 31 | Municipio (reporte v1) |  | `victim_contact_form1.victim_contact_form1_town_code` | Extensión (1:1) | Texto | Opcional | Identificable | 2.544 / 2.951 (86 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 32 | Dirección (reporte v1) |  | `victim_contact_form1.victim_contact_form1_address` | Extensión (1:1) | Texto | Opcional | Identificable | 2.316 / 2.951 (78 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 33 | Identidad de género (reporte v1) |  | `victim_contact_form1.victim_contact_form1_gender_identity` | Extensión (1:1) | Texto | Opcional | Sensible | 2.258 / 2.951 (77 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 34 | Orientación sexual (reporte v1) |  | `victim_contact_form1.victim_contact_form1_sexual_orientation` | Extensión (1:1) | Texto | Opcional | Sensible | 2.148 / 2.951 (73 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 35 | Procedencia (reporte v1) |  | `victim_contact_form1.victim_contact_form1_origin` | Extensión (1:1) | Texto | Opcional | Identificable | 2.164 / 2.951 (73 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |
| 36 | Ocupación (reporte v1) |  | `victim_contact_form1.victim_contact_form1_occupation` | Extensión (1:1) | Texto | Opcional | Identificable | 2.122 / 2.951 (72 %) | Solo reportes v1 (2.951). Decodificar con los mismos catálogos del Formulario 1. |

**Bloque · Ampliación del formulario v2 (opcional)** (3 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 37 | Anonimato del reporte |  | `victim_contact_form2_v2.victim_contact_form2_v2_anonimato` | Extensión (1:1) | Texto · categoría anonimato (anónimo / propio) | Opcional |  | 3 / 16 (19 %) | Solo 3 de 16 reportes v2 ampliados. |
| 38 | Parentesco de quien reporta |  | `victim_contact_form2_v2.victim_contact_form2_v2_parentesco` | Extensión (1:1) | Texto · categoría parentesco (familia / familia social / otra) | Opcional |  | 3 / 16 (19 %) |  |
| 39 | Correo de quien reporta |  | `victim_contact_form2_v2.victim_contact_form2_v2_reporter_email` | Extensión (1:1) | Texto | Opcional | Identificable | 3 / 16 (19 %) |  |

**Pendientes relacionados**

- **PC-10** (Por defecto; DEF-33) — Canal de reporte: no existe en la BD.
- **PC-11** (Abierto; PEN-12) — Autorización de datos personales: solo 16 reportes v2 ampliados la guardan.
- **PC-12** (Abierto; PEN-12) — «Usted es una persona»: existe la columna y su catálogo, pero 0 de 565 reportes tienen dato.
- **PC-13** (Abierto; PEN-12) — Fecha y Resultado de la gestión: hoy solo se pueden derivar de 29 intentos de contacto; falta un lugar donde la operadora los registre.
- **PF-24** (Por defecto; Apéndice C) — Filtros del Reporte sin datos: ¿El cliente necesita filtrar por canal del reporte, funcionario/a o equipo del reporte?

### 10.2 Descargable 2 · Registro · Formulario 1

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `victim_case` |
| Cada fila es… | 1 fila por caso con Formulario 1 |
| Registros (16-dic-2026) | 14.168 |
| Fecha base del rango | `victim_case.victim_case_creation_date` · hora local de Colombia (sin zona): se compara sin convertir |
| Archivo | `registro_formulario1_AAAAMMDD_HHMMSS.csv` |
| Columnas | 79 (75 esenciales · 0 recomendadas · 4 opcionales) |
| Datos personales | 18 identificables · 19 sensibles |
| Filtros en la v1 | 11 (1 obligatorio · 10 recomendados); no publicados: 14 |
| Diccionario del cliente | 75 variables (encabezados y orden respetados) |

Casos (`victim_case`) registrados con el Formulario 1 (`victim_case_form1`). Una fila por caso.

- 14.168 casos creados entre el 21-may-2024 y el 4-mar-2026. Ningún caso tiene los dos formularios.
- Sin ventanas de fechas (DEC-14): los 3.364 casos anteriores al 5-nov-2024 y los 2 creados de madrugada el 4-mar-2026 quedan en este descargable.
- Diccionario del cliente: 75 variables, respetadas tal cual y en su orden.
- Registro y Seguimiento no se mezclan: el archivo no trae métricas de seguimiento ni de remisiones.
- Los códigos de la BD (`ra`, `cd`, `f`, `r`, `k`…) salen como texto completo; hoy ese texto solo existe en el código del backend (`Enums.go`, Apéndice E) y hace falta la tabla de etiquetas (DEF-16).
- La edad se calcula desde la fecha de nacimiento: la columna de edad no es confiable (4.313 casos no coinciden y 1.127 tienen fecha de nacimiento no válida).
- «¿Es usted la víctima?» no tiene columna en el caso (sale vacía, DEF-33). Las 6 preguntas nuevas del tamizaje guardan «a», que en el código es «No Aplica» (confirmar con Kreivo).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-14 · Registro F1 y F2 son descargables distintos; DEC-17 · Los archivos incluyen datos personales; DEF-16 · Etiquetas en español; DEF-33 · Columnas sin fuente.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `victim_case` | Principal | Entidad principal: define la fila del archivo |
| `victim_case_form1` | Extensión (1:1) | Datos del Formulario 1 (14.168 casos) |
| `rel_case_owner_victim_case` | Puente (N:M) | Historial de funcionarios |
| `case_owner` | Persona / equipo | Funcionario/a asignado/a |
| `security.general_user_profile` | Persona / equipo | Nombre de los funcionarios |
| `security.town` | Ubicación | Lugar de ocurrencia y de atención (DIVIPOLA) |
| `security.city` | Ubicación | Municipio |
| `security.department` | Ubicación | Departamento |
| `victim_contact` | Padre (N:1) | Reporte de origen (160 casos) |

**Filtros de la v1 (11)**

- **D2-01 · Rango de fechas · fecha de creación del caso** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se compara sin convertir de zona (la columna ya guarda la hora de Colombia): columna ≥ desde 00:00:00 y < (hasta + 1 día) 00:00:00. Sin ventana del cliente: el rango del usuario manda (DEC-14).
  - Campo fuente: `victim_case.victim_case_creation_date` · tipo de dato: timestamp sin zona · hora local de Colombia
  - Columna del archivo que se filtra: «Fecha de creación»
  - Cobertura (con dato / total): 14.168 / 14.168 (100 %)
  - Existe hoy en la plataforma: Parcial: los reportes consolidados ya usan un rango de fecha de creación (máximo 366 días)
  - Sensibilidad: General
  - Observaciones: 14.168 casos con Formulario 1, creados entre el 21-may-2024 y el 4-mar-2026. Los 3.364 anteriores al 5-nov-2024 y los 2 del 4-mar-2026 de madrugada quedan en este descargable (DEC-14).
- **D2-02 · Departamento → Municipio de atención** — Recomendado · Ubicación
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Lugar de atención»
  - Cobertura (con dato / total): 14.168 / 14.168 (100 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Todos los casos con Formulario 1 tienen un municipio de atención válido.
- **D2-04 · Rango de edad** — Recomendado · Características de la víctima
  - Control: Selección múltiple.
  - Opciones o valores: 0-5 = 0 a 5 años (31) · 6-11 = 6 a 11 años (6) · 12-17 = 12 a 17 años (42) · 18-28 = 18 a 28 años (3.662) · 29-59 = 29 a 59 años (8.695) · 60+ = 60 años o más (605) · (Sin dato: 1.127) (lista completa en el Apéndice A)
  - Cómo se aplica: Edad = años cumplidos entre la fecha de nacimiento y la fecha de creación del caso. NO se usa la columna de edad (no es confiable). Una fecha de nacimiento de más de 110 años o posterior a la creación cae en «No válida».
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_birth_date · victim_case.victim_case_creation_date` · tipo de dato: cálculo (no es una columna)
  - Columna del archivo que se filtra: «Fecha de nacimiento / Edad (años cumplidos)»
  - Cobertura (con dato / total): 13.041 / 14.168 (92 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: La columna «edad» difiere de la edad calculada en 4.313 casos y vale 0 en unos 3.400. 1.127 casos (8 %) tienen fecha de nacimiento no válida. Los 6 rangos siguen los ciclos de vida de uso habitual (confirmar con el cliente).
- **D2-05 · Sexo** — Recomendado · Características de la víctima
  - Control: Selección múltiple.
  - Opciones o valores: m = Hombre (305) · w = Mujer (13.773) · i = Intersexual (7) · (Sin dato: 83) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_gender` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Sexo»
  - Cobertura (con dato / total): 14.085 / 14.168 (99 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
- **D2-09 · Nacionalidad** — Recomendado · Características de la víctima
  - Control: Selección múltiple.
  - Opciones o valores: c = Colombiana (13.674) · f = Extranjera (411) · (Sin dato: 83) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_nationality` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Nacionalidad»
  - Cobertura (con dato / total): 14.085 / 14.168 (99 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
- **D2-12 · Ocurrencia de los hechos (primera vez o recurrente)** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección única.
  - Opciones o valores: r = Recurrente (10.270) · f = Primera vez (3.898) (lista completa en el Apéndice A)
  - Cómo se aplica: Igual al valor elegido; «Todos» = sin restricción.
  - Campo fuente: `victim_case_form1.victim_case_form1_facts_occurrence` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Ocurrencia de los hechos»
  - Cobertura (con dato / total): 14.168 / 14.168 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: El diccionario del cliente dice Sí/No pero la plataforma guarda Primera vez / Recurrente (ver Pendientes de columnas).
- **D2-13 · Violencia experimentada** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección múltiple.
  - Opciones o valores: ph = Física (6.468) · ps = Psicológica (5.842) · sx = Sexual (918) · ot = Otras (468) · pm = Patrimonial o económica (314) · … (8 opciones en total; ver «Valores de listas») (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_violence_experienced` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Violencia experimentada»
  - Cobertura (con dato / total): 14.168 / 14.168 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: En el Formulario 1 cada caso guarda un solo tipo de violencia (no hay casos con varias).
- **D2-15 · Relación con la persona agresora** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección múltiple.
  - Opciones o valores: pn = Pareja permanente/temporal (5.870) · ex = Expareja (5.176) · na = Ninguno (503) · ot = Otro (476) · fl = Familiar convivivente (454) · … (17 opciones en total; ver «Valores de listas») · (Sin dato: 3) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_relationship_with_aggressor` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Relación con el agresor»
  - Cobertura (con dato / total): 14.165 / 14.168 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 2 códigos (pp, tp: 70 casos) no están en el catálogo del código.
- **D2-17 · Existe riesgo feminicida** — Recomendado · Riesgo y urgencia
  - Control: Sí / No / Todos.
  - Opciones o valores: y = Sí (8.308) · n = No (5.860) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí / No según el valor guardado; «Todos» = sin restricción.
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_femicide_risk` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Existe riesgo feminicida»
  - Cobertura (con dato / total): 14.168 / 14.168 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Es una respuesta de la persona, distinta del nivel de riesgo del Formulario 2.
- **D2-18 · ¿Está en riesgo inminente?** — Recomendado · Riesgo y urgencia
  - Control: Sí / No / Todos.
  - Opciones o valores: y = Sí (3.713) · n = No (5.426) · (Sin dato: 5.029) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form1.victim_case_form1_victim_imminent_risk` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «¿Está usted actualmente en riesgo inminente?»
  - Cobertura (con dato / total): 9.139 / 14.168 (65 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: La pregunta se agregó el 10-jul-2025: solo 9.139 de 14.168 casos (65 %) tienen respuesta; los demás quedan vacíos.
- **D2-22 · Rango de fechas · fecha de los hechos** — Recomendado · Otras fechas (hechos, programada, realización…)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Compara la fecha elegida en el formulario (sin hora): columna ≥ desde y < (hasta + 1 día). No se convierte de zona.
  - Campo fuente: `victim_case_form1.victim_case_form1_facts_date` · tipo de dato: timestamp sin zona · fecha elegida por la persona
  - Columna del archivo que se filtra: «Fecha en que ocurrieron los hechos»
  - Cobertura (con dato / total): 14.168 / 14.168 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Es una fecha del evento, distinta de la fecha de creación del caso: puede ser muy anterior.

**Columnas del archivo (79)**

**Bloque · Identificación del caso** (4 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | fila 4 | `victim_case.victim_case_i_code` | Principal | Texto | Esencial |  | 17.501 / 17.501 (100 %) |  |
| 2 | Fecha de creación | fila 5 | `victim_case.victim_case_creation_date` | Principal | AAAA-MM-DD HH:MM:SS | Esencial |  | 17.501 / 17.501 (100 %) | Convertir a hora de Colombia (UTC-5). |
| 3 | Estado del caso | fila 6 | `victim_case.victim_case_status` | Principal | Lista (texto completo) · VICTIM_CASE_STATUS: ra = enrutado aprobado · bo = borrador · cd = cerrado · te = terminado · in = iniciado · c = completado | Esencial |  | 17.500 / 17.501 (99,9 %) | Hoy: ra 17.189 · bo 206 · cd 93 · te 6 · in 5 · c 1. Decidir si los borradores salen en la descarga. |
| 4 | Historial de funcionarios | fila 7 | `rel_case_owner_victim_case.victim_case_id + rel_case_owner_victim_case.case_owner_id + rel_case_owner_victim_case.rel_case_owner_victim_case_status + rel_case_owner_victim_case.rel_case_owner_victim_case_creation_date + case_owner.case_owner_general_user + security.general_user_profile.general_user_profile_names + security.general_user_profile.general_user_profile_last_names` | Puente (N:M) | Texto · estado a = Activo · i = Inactivo (CASE_OWNER_STATUS) | Esencial |  | — | Texto con la secuencia «nombre (activo/inactivo, desde fecha)» ordenada por fecha. 25.854 asignaciones registradas en el puente. |

**Bloque · Datos de la persona** (27 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 5 | Nombres | fila 8 | `victim_case.victim_case_victim_names` | Principal | Texto | Esencial | Identificable | 17.501 / 17.501 (100 %) |  |
| 6 | Apellidos | fila 9 | `victim_case.victim_case_victim_last_names` | Principal | Texto | Esencial | Identificable | 17.500 / 17.501 (99,9 %) |  |
| 7 | Nombre identitario | fila 10 | `victim_case_form1.victim_case_form1_victim_nick` | Extensión (1:1) | Texto | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |
| 8 | Edad (años cumplidos) | fila 11 | `victim_case_form1.victim_case_form1_age` | Extensión (1:1) | Número | Esencial |  | 14.085 / 14.168 (99 %) | Si viene vacía se calcula con la fecha de nacimiento. |
| 9 | Fecha de nacimiento | fila 12 | `victim_case_form1.victim_case_form1_victim_birth_date` | Extensión (1:1) | Fecha (DD/MM/AAAA) | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |
| 10 | Tipo de documento | fila 13 | `victim_case.victim_case_victim_doc_type` | Principal | Lista (texto completo) · DOCUMENT_TYPE: cc, ce, ti, te, ps, ni, dn, np, rc, sc, pp, pt, sn | Esencial | Identificable | 17.497 / 17.501 (99,9 %) |  |
| 11 | Número de documento | fila 14 | `victim_case.victim_case_victim_doc_number` | Principal | Texto | Esencial | Identificable | 17.497 / 17.501 (99,9 %) |  |
| 12 | Nacionalidad | fila 15 | `victim_case_form1.victim_case_form1_victim_nationality` | Extensión (1:1) | Lista (texto completo) · c = Colombiana · f = Extranjera | Esencial |  | 14.085 / 14.168 (99 %) |  |
| 13 | Otra nacionalidad | fila 16 | `victim_case_form1.victim_case_form1_victim_nationality_other` | Extensión (1:1) | Texto | Esencial |  | 2.789 / 14.168 (20 %) |  |
| 14 | Si extranjero, ¿condición migratoria? | fila 17 | `victim_case_form1.victim_case_form1_victim_foreigner_immigration_status` | Extensión (1:1) | Texto · r = Regular · i = Irregular | Esencial | Sensible | 516 / 14.168 (3,6 %) |  |
| 15 | Dirección | fila 18 | `victim_case_form1.victim_case_form1_victim_address` | Extensión (1:1) | Texto | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |
| 16 | Número de teléfono | fila 19 | `victim_case_form1.victim_case_form1_victim_phone` | Extensión (1:1) | Número | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |
| 17 | Sexo | fila 20 | `victim_case_form1.victim_case_form1_victim_gender` | Extensión (1:1) | Lista (texto completo) · m = Hombre · w = Mujer · i = Intersexual | Esencial |  | 14.085 / 14.168 (99 %) |  |
| 18 | Identidad de género | fila 21 | `victim_case_form1.victim_case_form1_victim_gender_identity` | Extensión (1:1) | Lista (texto completo) · GENDER_IDENTITY (Enums.go) | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 19 | Otra identidad de género | fila 22 | `victim_case_form1.victim_case_form1_victim_gender_identity_other` | Extensión (1:1) | Texto | Esencial | Sensible | 3.180 / 14.168 (22 %) |  |
| 20 | Orientación sexual | fila 23 | `victim_case_form1.victim_case_form1_victim_sexual_orientation` | Extensión (1:1) | Lista (texto completo) · he, lb, gy, bs, ot (SEXUAL_ORIENTATION) | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 21 | Otra orientación sexual | fila 24 | `victim_case_form1.victim_case_form1_victim_sexual_orientation_other` | Extensión (1:1) | Texto | Esencial | Sensible | 3.139 / 14.168 (22 %) |  |
| 22 | Procedencia | fila 25 | `victim_case_form1.victim_case_form1_victim_origin` | Extensión (1:1) | Lista (texto completo) · r = Rural · u = Urbano | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 23 | Ocupación | fila 26 | `victim_case_form1.victim_case_form1_victim_occupation` | Extensión (1:1) | Lista (texto completo) · OCCUPATION (13 opciones) | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 24 | Otra ocupación | fila 27 | `victim_case_form1.victim_case_form1_victim_occupation_other` | Extensión (1:1) | Texto | Esencial |  | 9.748 / 14.168 (69 %) |  |
| 25 | Grupo étnico | fila 28 | `victim_case_form1.victim_case_form1_victim_ethnic_group` | Extensión (1:1) | Lista (texto completo) · in, af, rg, no (ETHNIC_GROUP) | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 26 | Otro grupo étnico | fila 29 | `victim_case_form1.victim_case_form1_victim_ethnic_group_other` | Extensión (1:1) | Texto | Esencial | Sensible | 2.721 / 14.168 (19 %) |  |
| 27 | Si es afrodescendiente | fila 30 | `victim_case_form1.victim_case_form1_victim_if_afro` | Extensión (1:1) | Lista (texto completo) · AFRO_COMMUNTITIES | Esencial | Sensible | 278 / 14.168 (2,0 %) |  |
| 28 | Si es indígena | fila 31 | `victim_case_form1.victim_case_form1_victim_if_indigenous` | Extensión (1:1) | Lista (texto completo) · COLOMBIAN_INDIGENOUS | Esencial | Sensible | 140 / 14.168 (1,0 %) |  |
| 29 | Lengua | fila 32 | `victim_case_form1.victim_case_form1_victim_if_indigenous_tongue` | Extensión (1:1) | Lista (texto completo) · INDIGENOUS_TONGUES | Esencial |  | 47 / 14.168 (0,3 %) |  |
| 30 | ¿Es una persona campesina? | fila 33 | `victim_case_form1.victim_case_form1_victim_if_peasant` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No | Esencial | Sensible | 14.082 / 14.168 (99 %) |  |
| 31 | ¿Es una persona víctima del conflicto armado? | fila 34 | `victim_case_form1.victim_case_form1_victim_if_armed_conflict` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No | Esencial | Sensible | 14.082 / 14.168 (99 %) |  |

**Bloque · Contacto y hogar** (8 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 32 | Nombres del contacto | fila 35 | `victim_case_form1.victim_case_form1_victim_contact_names` | Extensión (1:1) | Texto | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |
| 33 | Teléfono del contacto | fila 36 | `victim_case_form1.victim_case_form1_victim_contact_phone` | Extensión (1:1) | Número | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |
| 34 | Parentesco | fila 37 | `victim_case_form1.victim_case_form1_victim_contact_kinship` | Extensión (1:1) | Texto | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 35 | Personas a cargo | fila 38 | `victim_case_form1.victim_case_form1_victim_dependents` | Extensión (1:1) | Número · m = Madre · f = Padre · s = Hermanos · n = Ninguna · o = Otro (VICTIM_CASE_VICTIM_DEPENDENTS) | Esencial |  | 14.085 / 14.168 (99 %) | El diccionario dice «numérico» pero la BD guarda una categoría: validar con el cliente. |
| 36 | Número de hijos | fila 39 | `victim_case_form1.victim_case_form1_victim_children_number` | Extensión (1:1) | Número | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 37 | Estado civil | fila 40 | `victim_case_form1.victim_case_form1_victim_marital_status` | Extensión (1:1) | Lista (texto completo) · si, ma, fu, wd, fv, ot (MARITAL_STATUS) | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 38 | Otro estado civil | fila 41 | `victim_case_form1.victim_case_form1_victim_marital_status_other` | Extensión (1:1) | Texto | Esencial |  | 2.943 / 14.168 (21 %) |  |
| 39 | Edades de los hijos | fila 42 | `victim_case_form1.victim_case_form1_victim_children_age` | Extensión (1:1) | Texto | Esencial |  | 11.527 / 14.168 (81 %) |  |

**Bloque · Discapacidad y apoyo** (3 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 40 | Discapacidad | fila 43 | `victim_case_form1.victim_case_form1_victim_disability` | Extensión (1:1) | Lista (texto completo) · no, ad, vi, mo, co, at, mu (DISABILITY) | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 41 | Requiere apoyo especial | fila 44 | `victim_case_form1.victim_case_form1_victim_special_support` | Extensión (1:1) | Texto | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 42 | Correo electrónico | fila 45 | `victim_case_form1.victim_case_form1_victim_e_mail` | Extensión (1:1) | Texto | Esencial | Identificable | 14.168 / 14.168 (100 %) |  |

**Bloque · Hechos y tamizaje** (19 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 43 | ¿Es usted la víctima? | fila 46 |  | Sin fuente en la BD | Lista (texto completo) | Esencial |  | — | No hay columna «¿Es usted la víctima?» en el caso. Podría deducirse del reporte de origen (160 casos) o agregarse como campo. |
| 44 | Descripción de los hechos | fila 47 | `victim_case_form1.victim_case_form1_facts_description` | Extensión (1:1) | Texto | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 45 | ¿Ha recibido amenazas de muerte o de daño grave? | fila 48 | `victim_case_form1.victim_case_form1_victim_death_threats` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica (YES_NO_NA) | Esencial |  | 9.139 / 14.168 (65 %) |  |
| 46 | ¿El agresor tiene acceso a armas? | fila 49 | `victim_case_form1.victim_case_form1_victim_aggressor_has_weapons` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 9.139 / 14.168 (65 %) |  |
| 47 | ¿Ha sufrido violencia física o sexual antes? | fila 50 | `victim_case_form1.victim_case_form1_experienced_physical_or_sexual_violence_befor` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial | Sensible | 9.139 / 14.168 (65 %) |  |
| 48 | ¿Está usted actualmente en riesgo inminente? | fila 51 | `victim_case_form1.victim_case_form1_victim_imminent_risk` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 9.139 / 14.168 (65 %) |  |
| 49 | Violencia física aumentada (último año) | fila 52 | `victim_case_form1.victim_case_form1_physical_violence_increased` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial | Sensible | 5.560 / 14.168 (39 %) | Pregunta nueva del tamizaje (desde 2025-07-10). |
| 50 | Separado de pareja (último año) | fila 53 | `victim_case_form1.victim_case_form1_separated_from_partner_last_year` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 5.560 / 14.168 (39 %) | Pregunta nueva del tamizaje. |
| 51 | Amenazado con arma/objeto | fila 54 | `victim_case_form1.victim_case_form1_threatened_with_weapon` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 5.560 / 14.168 (39 %) | Pregunta nueva del tamizaje. |
| 52 | Amenaza de muerte a ella/hijos | fila 55 | `victim_case_form1.victim_case_form1_threatened_to_kill_or_harm_children` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 5.560 / 14.168 (39 %) | Pregunta nueva del tamizaje. |
| 53 | Celoso violento constantemente | fila 56 | `victim_case_form1.victim_case_form1_jealous_and_violent` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 5.560 / 14.168 (39 %) | Pregunta nueva del tamizaje. |
| 54 | Cree capaz de matarla | fila 57 | `victim_case_form1.victim_case_form1_believes_capable_of_killing` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No · a = No aplica | Esencial |  | 5.560 / 14.168 (39 %) | Pregunta nueva del tamizaje. |
| 55 | Ocurrencia de los hechos | fila 58 | `victim_case_form1.victim_case_form1_facts_occurrence` | Extensión (1:1) | Lista (texto completo) · f = Primera vez · r = Recurrente (OCCURRENCE) | Esencial |  | 14.168 / 14.168 (100 %) | El diccionario dice Sí/No pero la plataforma guarda Primera vez / Recurrente: validar con el cliente. |
| 56 | ¿Ha reportado la situación previamente? | fila 59 | `victim_case_form1.victim_case_form1_victim_previously_reported_situation` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No | Esencial |  | 14.085 / 14.168 (99 %) |  |
| 57 | Si responde sí a la anterior | fila 60 | `victim_case_form1.victim_case_form1_victim_if_previously_reported` | Extensión (1:1) | Lista (texto completo) · cf, fi, ml, is, ip, ot, dr | Esencial |  | 11.396 / 14.168 (80 %) |  |
| 58 | A partir de qué hora empezó (HH:MM) | fila 61 | `victim_case_form1.victim_case_form1_facts_start_time` | Extensión (1:1) | Hora (HH:MM) | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 59 | Hasta qué hora duró (HH:MM) | fila 62 | `victim_case_form1.victim_case_form1_facts_end_time` | Extensión (1:1) | Hora (HH:MM) | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 60 | Día de la semana | fila 63 | `victim_case_form1.victim_case_form1_facts_weekday` | Extensión (1:1) | Lista (texto completo) · 1 = Lunes … 7 = Domingo (WEEK_DAY) | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 61 | Fecha en que ocurrieron los hechos | fila 64 | `victim_case_form1.victim_case_form1_facts_date` | Extensión (1:1) | Fecha (DD/MM/AAAA) | Esencial |  | 14.168 / 14.168 (100 %) |  |

**Bloque · Violencia y agresor** (12 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 62 | Violencia experimentada | fila 65 | `victim_case_form1.victim_case_form1_victim_violence_experienced` | Extensión (1:1) | Lista (texto completo) · ph, ps, sx, pm, vc, re, po, ot (VIOLENCE_EXPERIENCED) | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 63 | Otro tipo de violencia experimentada | fila 66 | `victim_case_form1.victim_case_form1_victim_violence_experienced_other` | Extensión (1:1) | Texto | Esencial | Sensible | 10.102 / 14.168 (71 %) |  |
| 64 | Ámbito de la violencia | fila 67 | `victim_case_form1.victim_case_form1_victim_violence_scope` | Extensión (1:1) | Lista (texto completo) · VIOLENCE_SCOPE (21 opciones) | Esencial | Sensible | 14.168 / 14.168 (100 %) |  |
| 65 | Escenario de la violencia | fila 68 | `victim_case_form1.victim_case_form1_victim_violence_scene` | Extensión (1:1) | Lista (texto completo) · VIOLENCE_SCENES | Esencial | Sensible | 14.082 / 14.168 (99 %) |  |
| 66 | Existe riesgo feminicida | fila 69 | `victim_case_form1.victim_case_form1_victim_femicide_risk` | Extensión (1:1) | Lista (texto completo) · y = Sí · n = No | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 67 | Agresor | fila 70 | `victim_case_form1.victim_case_form1_victim_aggressor` | Extensión (1:1) | Lista (texto completo) · k = Conocido · u = Desconocido | Esencial |  | 14.168 / 14.168 (100 %) |  |
| 68 | Relación con el agresor | fila 71 | `victim_case_form1.victim_case_form1_victim_relationship_with_aggressor` | Extensión (1:1) | Lista (texto completo) · RELATIONSHIP_WITH_AGGRESSOR (15 opciones) | Esencial |  | 14.165 / 14.168 (99,9 %) |  |
| 69 | Nombres del agresor | fila 72 | `victim_case_form1.victim_case_form1_victim_aggressor_name` | Extensión (1:1) | Texto | Esencial | Identificable | 13.366 / 14.168 (94 %) |  |
| 70 | Tipo de documento del agresor | fila 73 | `victim_case_form1.victim_case_form1_victim_aggressor_doc_type` | Extensión (1:1) | Lista (texto completo) · DOCUMENT_TYPE | Esencial | Identificable | 12.843 / 14.168 (91 %) |  |
| 71 | Número de documento del agresor | fila 74 | `victim_case_form1.victim_case_form1_victim_aggressor_doc_number` | Extensión (1:1) | Texto | Esencial | Identificable | 12.550 / 14.168 (89 %) |  |
| 72 | Dirección del agresor | fila 75 | `victim_case_form1.victim_case_form1_victim_aggressor_address` | Extensión (1:1) | Texto | Esencial | Identificable | 12.587 / 14.168 (89 %) |  |
| 73 | Teléfono del agresor | fila 76 | `victim_case_form1.victim_case_form1_victim_aggressor_phone` | Extensión (1:1) | Número | Esencial | Identificable | 12.380 / 14.168 (87 %) |  |

**Bloque · Ubicación** (2 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 74 | Lugar de ocurrencia | fila 77 | `victim_case_form1.victim_case_form1_violence_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Extensión (1:1) | Lista (texto completo) · DIVIPOLA vía security.town → city → department | Esencial |  | — | Mostrar «Departamento - Municipio». |
| 75 | Lugar de atención | fila 78 | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Principal | Lista (texto completo) · DIVIPOLA vía security.town → city → department | Esencial |  | — | Coincide con 17.287 de 17.501 casos. |

**Bloque · Complementos propuestos (no están en el diccionario)** (4 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 76 | Código de reporte de origen |  | `victim_contact.victim_contact_i_code` | Padre (N:1) | Texto | Opcional |  | 160 / 17.501 (0,9 %) | Solo 160 casos nacieron de un reporte enlazado; sirve para cruzar con el descargable de Reporte. |
| 77 | Equipo asignado al caso |  | `victim_case.victim_case_team` | Principal | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo 18 % de los casos. |
| 78 | Latitud del domicilio |  | `victim_case_form1.victim_case_form1_victim_living_latitude` | Extensión (1:1) | Texto | Opcional | Identificable | 14.168 / 14.168 (100 %) | Coordenadas: confirmar si el cliente las quiere. |
| 79 | Longitud del domicilio |  | `victim_case_form1.victim_case_form1_victim_living_longitude` | Extensión (1:1) | Texto | Opcional | Identificable | 14.168 / 14.168 (100 %) |  |

**Pendientes relacionados**

- **PC-14** (Por defecto; DEF-33) — «¿Es usted la víctima?»: no hay columna en el caso.
- **PC-15** (Abierto; PEN-12) — «Personas a cargo» y «Ocurrencia de los hechos»: el diccionario y la BD no coinciden en el tipo de dato.
- **PC-16** (Abierto; PEN-12) — Estado del caso: decidir si borradores (bo), iniciados (in) y terminados (te) salen en la descarga.
- **PC-17** (Abierto; PEN-12) — Las 6 preguntas nuevas del tamizaje guardan «a»: en el código es «No aplica» (YES_NO_NA); confirmar con Kreivo.
- **PF-12** (Abierto; PEN-11) — Fechas de nacimiento y edad: ¿Se corrigen las fechas de nacimiento no válidas y la columna de edad?

### 10.3 Descargable 3 · Registro · Formulario 2

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `victim_case` |
| Cada fila es… | 1 fila por caso con Formulario 2 |
| Registros (16-dic-2026) | 3.347 |
| Fecha base del rango | `victim_case.victim_case_creation_date` · hora local de Colombia (sin zona): se compara sin convertir |
| Archivo | `registro_formulario2_AAAAMMDD_HHMMSS.csv` |
| Columnas | 153 (133 esenciales · 3 recomendadas · 17 opcionales); una fila opcional agrupa varias columnas, de modo que el archivo tiene 160 columnas |
| Datos personales | 18 identificables · 35 sensibles |
| Filtros en la v1 | 12 (1 obligatorio · 11 recomendados); no publicados: 18 |
| Diccionario del cliente | 133 variables (encabezados y orden respetados) |

Casos (`victim_case`) registrados con el Formulario 2 (`victim_case_form2`). Una fila por caso.

- 3.347 casos: 3.022 en «Enrutado aprobado» (90 %), 206 en «Borrador» (excluidos por defecto, DEF-13) y 119 en otros estados (cerrado, iniciado, terminado…).
- Sin ventanas de fechas (DEC-14): el rango del usuario manda.
- Diccionario del cliente: 133 variables, respetadas tal cual y en su orden.
- Cada columna de selección guarda un número que apunta a `victim_case_form2_enums` (937 filas en 77 categorías). Ese catálogo trae un nombre técnico (por ejemplo «…_po_ia»), no la etiqueta en español: hace falta la tabla de etiquetas (DEF-16).
- Los dos bloques de tamizaje (pareja / no pareja) usan los mismos campos del formulario con sufijo `_2` en la BD. El nivel de riesgo del tamizaje va de 1 a 4 (Bajo, Moderado, Alto, Extremo).
- «Consentimiento para gestión de caso y notificaciones» no existe como columna (sale vacía, DEF-33).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-14 · Registro F1 y F2 son descargables distintos; DEC-17 · Los archivos incluyen datos personales; DEF-13 · Borradores y datos de prueba; DEF-16 · Etiquetas en español; DEF-33 · Columnas sin fuente.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `victim_case` | Principal | Entidad principal: define la fila del archivo |
| `victim_case_form2` | Extensión (1:1) | Datos del Formulario 2 (3.333 casos) |
| `victim_case_form2_enums` | Catálogo / enumerado | Etiquetas de las 77 categorías de respuesta (937 opciones) |
| `rel_victim_case_form2_enums_victim_case_form2` | Puente (N:M) | Respuestas de selección múltiple (46.801 filas) |
| `rel_case_owner_victim_case` | Puente (N:M) | Historial de funcionarios |
| `case_owner` | Persona / equipo | Funcionario/a asignado/a |
| `security.town` | Ubicación | Municipios del hecho y de residencia |
| `security.department` | Ubicación | Departamentos |
| `security.general_user_profile` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `victim_contact_form2_v2` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `victim_contact_form2` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (12)**

- **D3-01 · Rango de fechas · fecha de creación del caso** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se compara sin convertir de zona (la columna ya guarda la hora de Colombia): columna ≥ desde 00:00:00 y < (hasta + 1 día) 00:00:00. Sin ventana del cliente: el rango del usuario manda (DEC-14).
  - Campo fuente: `victim_case.victim_case_creation_date` · tipo de dato: timestamp sin zona · hora local de Colombia
  - Columna del archivo que se filtra: «Fecha de creación»
  - Cobertura (con dato / total): 3.347 / 3.347 (100 %)
  - Existe hoy en la plataforma: Parcial: los reportes consolidados ya usan un rango de fecha de creación (máximo 366 días)
  - Sensibilidad: General
  - Observaciones: 3.347 casos con Formulario 2, creados desde el 4-mar-2026 a las 09:08.
- **D3-02 · Estado del caso** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: ra = Enrutado aprobado (3.022) · bo = Borrador (206) · cd = Cerrado (93) · in = Iniciado (15) · te = Terminado (10) · … (10 opciones en total; ver «Valores de listas») · (Sin dato: 1) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case.victim_case_status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado del caso»
  - Cobertura (con dato / total): 3.346 / 3.347 (100 %)
  - Existe hoy en la plataforma: Sí · Lista de Casos (estado del caso)
  - Sensibilidad: General
  - Observaciones: Aquí sí separa: 206 casos son borradores. El catálogo tiene 5 estados más (primer contacto, enrutado por aprobar, vencido, con novedades, inválido) que hoy no tienen casos.
- **D3-03 · Nivel de riesgo del tamizaje** — Recomendado · Riesgo y urgencia
  - Control: Selección múltiple.
  - Opciones o valores: 1 = Bajo (503) · 2 = Moderado (782) · 3 = Alto (1.267) · 4 = Extremo (589) · (Sin dato: 206) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form2.victim_case_form2_risk_level` · tipo de dato: entero · 1 a 4
  - Columna del archivo que se filtra: «Nivel de riesgo del tamizaje»
  - Cobertura (con dato / total): 3.141 / 3.347 (94 %)
  - Existe hoy en la plataforma: Sí · Lista de Casos (nivel de riesgo)
  - Sensibilidad: General
  - Observaciones: Los 206 casos sin nivel son los borradores. El nivel del tamizaje v3 (tzv3) es otra columna del archivo.
- **D3-04 · Departamento → Municipio del hecho** — Recomendado · Ubicación
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case_form2.victim_case_form2_facts_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del hecho · Municipio del hecho»
  - Cobertura (con dato / total): 3.116 / 3.347 (93 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: Territorial
  - Observaciones: 32 departamentos y 385 municipios con casos.
- **D3-06 · Rango de fechas · fecha del hecho** — Recomendado · Otras fechas (hechos, programada, realización…)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: La fecha del hecho es una fecha sin hora: columna ≥ desde y ≤ hasta.
  - Campo fuente: `victim_case_form2.victim_case_form2_facts_date` · tipo de dato: date · fecha sin hora
  - Columna del archivo que se filtra: «Fecha del hecho»
  - Cobertura (con dato / total): 3.347 / 3.347 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Es una fecha del evento, distinta de la fecha de creación del caso.
- **D3-07 · Rango de edad** — Recomendado · Características de la víctima
  - Control: Selección múltiple.
  - Opciones o valores: 0-5 = 0 a 5 años (19) · 6-11 = 6 a 11 años (2) · 12-17 = 12 a 17 años (1) · 18-28 = 18 a 28 años (947) · 29-59 = 29 a 59 años (2.076) · 60+ = 60 años o más (92) · (Sin dato: 210) (lista completa en el Apéndice A)
  - Cómo se aplica: Edad = años cumplidos entre la fecha de nacimiento y la fecha de creación del caso; los 6 rangos son los mismos del Formulario 1. Fecha de nacimiento de más de 110 años o posterior a la creación = «No válida».
  - Campo fuente: `victim_case_form2.victim_case_form2_birth_date · victim_case.victim_case_creation_date` · tipo de dato: cálculo (no es una columna)
  - Columna del archivo que se filtra: «Fecha de nacimiento (calculado)»
  - Cobertura (con dato / total): 3.137 / 3.347 (94 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 210 casos (6 %) con fecha de nacimiento no válida; 19 casos de 0 a 5 años conviene validarlos (pueden ser fechas por defecto).
- **D3-08 · Tipos de violencia** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección múltiple.
  - Opciones o valores: ps = Psicológica / emocional (2.968) · fi = Física (1.948) · po = Patrimonial o económica (1.066) · se = Sexual (639) · vi = Vicaria (a través de hijos/as u otras personas dependientes) (548) · pl = Política (44) · re = Reproductiva (24) (lista completa en el Apéndice A)
  - Cómo se aplica: La persona puede marcar varias opciones: el registro entra si tiene al menos una de las elegidas (O). Se consulta la tabla puente de listas del Formulario 2, filtrando por la categoría.
  - Campo fuente: `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id · victim_case_form2_enums.victim_case_form2_enums_category` · tipo de dato: entero · llave de victim_case_form2_enums (texto técnico → etiqueta en español)
  - Columna del archivo que se filtra: «Tipos de violencia»
  - Cobertura (con dato / total): 3.126 / 3.347 (93 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Listas de selección múltiple: un caso puede tener varios tipos (7.223 marcas en 3.126 casos). Los subtipos (física, psicológica, sexual…) son otras categorías de la misma tabla.
- **D3-09 · Ámbitos de la violencia** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección múltiple.
  - Opciones o valores: ic = Ámbito intrafamiliar (esposos y/o compañeros permanentes y/o parejas de hecho y/o familiares) Conviviente (1.342) · rn = Ámbito relacional (parejas, exparejas, otros/as) que NO conviven (1.227) · ad = Ámbito digital (333) · co = Ámbito comunitario y/o vecinal y/o organizativo (218) · al = Ámbito laboral (128) · … (13 opciones en total; ver «Valores de listas») (lista completa en el Apéndice A)
  - Cómo se aplica: La persona puede marcar varias opciones: el registro entra si tiene al menos una de las elegidas (O). Se consulta la tabla puente de listas del Formulario 2, filtrando por la categoría.
  - Campo fuente: `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id · victim_case_form2_enums.victim_case_form2_enums_category` · tipo de dato: entero · llave de victim_case_form2_enums (texto técnico → etiqueta en español)
  - Columna del archivo que se filtra: «Ámbitos de la violencia»
  - Cobertura (con dato / total): 3.126 / 3.347 (93 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
- **D3-12 · Frecuencia de la agresión** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección múltiple.
  - Opciones o valores: re = La agresión ha sido recurrente (más de 2 veces) (2.608) · pr = Es la primera vez que la agrede (394) · se = Es la segunda vez que la agrede (137) · (Sin dato: 208) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form2.victim_case_form2_recurrence_aggression` · tipo de dato: entero · llave de victim_case_form2_enums (texto técnico → etiqueta en español)
  - Columna del archivo que se filtra: «Frecuencia de la agresión»
  - Cobertura (con dato / total): 3.139 / 3.347 (94 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
- **D3-13 · Relación con la persona agresora** — Recomendado · Hechos de violencia y persona agresora
  - Control: Selección múltiple.
  - Opciones o valores: ex = Expareja o antigua pareja (1.279) · pi = Pareja íntima (1.052) · sr = Sin relación (202) · of = Otros familiares civiles o consanguíneos -Primo(a)- abuelo(a), tío(a), cuñado(a), suegro(a), madrastra, padrastro, etc.- (115) · ve = Vecino(a) (97) · … (20 opciones en total; ver «Valores de listas») · (Sin dato: 205) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form2.victim_case_form2_relationship_with_presumed_aggressor` · tipo de dato: entero · llave de victim_case_form2_enums (texto técnico → etiqueta en español)
  - Columna del archivo que se filtra: «Relación específica con agresor»
  - Cobertura (con dato / total): 3.142 / 3.347 (94 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 205 casos tienen un valor de relleno («No») en lugar de dato.
- **D3-15 · Población de especial protección** — Recomendado · Características de la víctima
  - Control: Selección múltiple.
  - Opciones o valores: nn = Ninguno (1.962) · cf = Mujer cabeza de familia (757) · vc = Víctimas del conflicto armado (361) · mb = Mujer buscadora de víctimas de desaparición forzada (72) · ls = Líderes(as) sociales (58) · … (17 opciones en total; ver «Valores de listas») (lista completa en el Apéndice A)
  - Cómo se aplica: La persona puede marcar varias opciones: el registro entra si tiene al menos una de las elegidas (O). Se consulta la tabla puente de listas del Formulario 2, filtrando por la categoría.
  - Campo fuente: `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id · victim_case_form2_enums.victim_case_form2_enums_category` · tipo de dato: entero · llave de victim_case_form2_enums (texto técnico → etiqueta en español)
  - Columna del archivo que se filtra: «Población de especial protección»
  - Cobertura (con dato / total): 3.128 / 3.347 (93 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Selección múltiple. «Ninguna» es la opción más frecuente (1.962).
- **D3-20 · Nacionalidad** — Recomendado · Características de la víctima
  - Control: Selección múltiple.
  - Opciones o valores: co = Colombiana (2.941) · ex = Extranjera (201) · ap = Apátrida (personas sin nacionalidad) (1) · (Sin dato: 204) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `victim_case_form2.victim_case_form2_nationality` · tipo de dato: entero · llave de victim_case_form2_enums (texto técnico → etiqueta en español)
  - Columna del archivo que se filtra: «Nacionalidad»
  - Cobertura (con dato / total): 3.143 / 3.347 (94 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General

**Columnas del archivo (153)**

**Bloque · Identificación del caso** (4 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | fila 4 | `victim_case.victim_case_i_code` | Principal | Texto | Esencial |  | 17.501 / 17.501 (100 %) |  |
| 2 | Fecha de creación | fila 5 | `victim_case.victim_case_creation_date` | Principal | AAAA-MM-DD HH:MM:SS | Esencial |  | 17.501 / 17.501 (100 %) | Convertir a hora de Colombia (UTC-5). |
| 3 | Estado del caso | fila 6 | `victim_case.victim_case_status` | Principal | Lista (texto completo) · VICTIM_CASE_STATUS | Esencial |  | 17.500 / 17.501 (99,9 %) | Texto completo del estado (ra = enrutado aprobado, cd = cerrado…). |
| 4 | Historial de funcionarios | fila 7 | `rel_case_owner_victim_case.victim_case_id + rel_case_owner_victim_case.case_owner_id + rel_case_owner_victim_case.rel_case_owner_victim_case_status + rel_case_owner_victim_case.rel_case_owner_victim_case_creation_date + case_owner.case_owner_general_user + security.general_user_profile.general_user_profile_names + security.general_user_profile.general_user_profile_last_names` | Puente (N:M) | Texto · estado a = Activo · i = Inactivo (CASE_OWNER_STATUS) | Esencial |  | — | Igual que en Formulario 1. |

**Bloque · Autorización y datos de contacto** (15 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 5 | Autorización para el tratamiento de datos personales | fila 8 | `victim_contact_form2_v2.victim_contact_form2_v2_authorization_answer` | Padre (N:1) | Lista (texto completo) · yes_no | Esencial |  | 16 / 16 (100 %) | El caso no guarda la autorización; solo existe en el reporte v2 ampliado (16 reportes). Hoy casi siempre quedaría vacía. |
| 6 | Tipo de contacto | fila 9 | `victim_contact_form2.victim_contact_form2_report_type` | Padre (N:1) | Lista (texto completo) · categoría report_type / report_type_v2 | Esencial |  | 565 / 565 (100 %) | No hay «tipo de contacto» en el caso. Solo se puede derivar del reporte de origen (160 casos): validar con el cliente. |
| 7 | Nombres y apellidos | fila 10 | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Principal | Texto | Esencial | Identificable | — | El diccionario pide un solo campo «Nombres y apellidos». |
| 8 | Nombre preferido | fila 11 | COALESCE(`victim_case_form2.victim_case_form2_victim_identity_name`, `victim_case_form2.victim_case_form2_identity_name`) | Extensión (1:1) | Texto | Esencial | Identificable | — |  |
| 9 | Teléfono de contacto en Colombia | fila 12 | `victim_case_form2.victim_case_form2_victim_phone` | Extensión (1:1) | Número | Esencial | Identificable | 3.333 / 3.333 (100 %) |  |
| 10 | Tipo de documento de identificación | fila 13 | `victim_case.victim_case_victim_doc_type` | Principal | Lista (texto completo) · DOCUMENT_TYPE_FORM2 (Enums.go) | Esencial | Identificable | 17.497 / 17.501 (99,9 %) |  |
| 11 | Número de documento de identificación | fila 14 | `victim_case.victim_case_victim_doc_number` | Principal | Texto | Esencial | Identificable | 17.497 / 17.501 (99,9 %) |  |
| 12 | ¿Se reconoce como persona con discapacidad? | fila 15 | `victim_case_form2.victim_case_form2_person_with_disability` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 13 | Ajustes razonables requeridos | fila 16 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría adjustments_gbv | Esencial |  | 3.123 / 3.333 (94 %) |  |
| 14 | ¿Requiere intérprete de idiomas? | fila 17 | `victim_case_form2.victim_case_form2_require_language_interpreter` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) | Si la respuesta es Sí, el idioma está en victim_case_form2_language_assistance. |
| 15 | Nombre de contacto de apoyo o emergencia | fila 18 | `victim_case_form2.victim_case_form2_support_contact_names` | Extensión (1:1) | Texto | Esencial | Identificable | 2.948 / 3.333 (88 %) |  |
| 16 | Teléfono de contacto de apoyo | fila 19 | `victim_case_form2.victim_case_form2_support_contact_phone` | Extensión (1:1) | Número | Esencial | Identificable | 3.333 / 3.333 (100 %) |  |
| 17 | Correo electrónico de contacto | fila 20 | `victim_case_form2.victim_case_form2_support_contact_email` | Extensión (1:1) | Texto | Esencial | Identificable | 1.848 / 3.333 (55 %) |  |
| 18 | Parentesco o relación con contacto | fila 21 | `victim_case_form2.victim_case_form2_support_contact_kinship` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría support_contact_kinship | Esencial |  | 3.078 / 3.333 (92 %) |  |
| 19 | Número de documento de identificación (víctima) | fila 22 | `victim_case.victim_case_victim_doc_number` | Principal | Texto | Esencial | Identificable | 17.497 / 17.501 (99,9 %) | Repite la variable de la fila 14 del diccionario: confirmar si se elimina. |

**Bloque · Hecho de violencia** (8 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 20 | Descripción breve de los hechos | fila 23 | `victim_case_form2.victim_case_form2_facts_description` | Extensión (1:1) | Texto | Esencial | Sensible | 3.130 / 3.333 (94 %) |  |
| 21 | Fecha del hecho | fila 24 | `victim_case_form2.victim_case_form2_facts_date` | Extensión (1:1) | Fecha (DD/MM/AAAA) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 22 | Hora del hecho | fila 25 | `victim_case_form2.victim_case_form2_facts_start_time` | Extensión (1:1) | Hora (HH:MM) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 23 | Departamento del hecho | fila 26 | `victim_case_form2.victim_case_form2_facts_town_code + security.town.town_code + security.city.city_name + security.department.department_name` | Extensión (1:1) | Lista (texto completo) | Esencial |  | 3.333 / 3.333 (100 %) | Se obtiene del código DIVIPOLA del municipio. |
| 24 | Municipio del hecho | fila 27 | `victim_case_form2.victim_case_form2_facts_town_code + security.town.town_code + security.town.town_name` | Extensión (1:1) | Lista (texto completo) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 25 | Zona del hecho | fila 28 | `victim_case_form2.victim_case_form2_facts_zone` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría facts_zone | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 26 | Dirección del hecho | fila 29 | `victim_case_form2.victim_case_form2_facts_address` | Extensión (1:1) | Texto | Esencial | Identificable | 3.125 / 3.333 (94 %) |  |
| 27 | Escenario del hecho | fila 30 | `victim_case_form2.victim_case_form2_scenario_violence` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría scenario_violence | Esencial |  | 3.333 / 3.333 (100 %) |  |

**Bloque · Tipos y ámbitos de violencia** (11 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 28 | Tipos de violencia | fila 31 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría type_violence_experienced | Esencial | Sensible | 3.126 / 3.333 (94 %) |  |
| 29 | Subtipo de violencia física | fila 32 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_fi | Esencial | Sensible | 1.636 / 3.333 (49 %) |  |
| 30 | Subtipo de violencia psicológica | fila 33 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_ps | Esencial | Sensible | 2.861 / 3.333 (86 %) |  |
| 31 | Subtipo de violencia sexual | fila 34 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_se | Esencial | Sensible | 557 / 3.333 (17 %) |  |
| 32 | Subtipo de violencia patrimonial/económica | fila 35 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_po | Esencial | Sensible | 726 / 3.333 (22 %) | Categoría «po» = patrimonial / económica. |
| 33 | Subtipo de violencia política | fila 36 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_pl | Esencial | Sensible | 30 / 3.333 (0,9 %) | Categoría «pl» = política. |
| 34 | Subtipo de violencia reproductiva | fila 37 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_re | Esencial | Sensible | 16 / 3.333 (0,5 %) |  |
| 35 | Subtipo de violencia vicaria | fila 38 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría subtype_violence_experienced_vi | Esencial | Sensible | 272 / 3.333 (8,2 %) |  |
| 36 | Ámbitos de la violencia | fila 39 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría scope_of_violence | Esencial | Sensible | 3.126 / 3.333 (94 %) |  |
| 37 | Sector laboral | fila 40 | `victim_case_form2.victim_case_form2_workplace_sector_occurrence` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría workplace_sector_occurrence | Esencial |  | 346 / 3.333 (10 %) |  |
| 38 | Motivación por género/orientación sexual | fila 41 | `victim_case_form2.victim_case_form2_violence_motivated_by_gender` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |

**Bloque · Reporte previo y agresor** (15 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 39 | Reporte previo a autoridad | fila 42 | `victim_case_form2.victim_case_form2_reported_previously` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 40 | Entidad donde reportó | fila 43 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría who_report_to | Esencial |  | 1.504 / 3.333 (45 %) |  |
| 41 | Efectividad de atención previa | fila 44 | `victim_case_form2.victim_case_form2_attention_was_appropriate` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 1.704 / 3.333 (51 %) |  |
| 42 | Frecuencia de la agresión | fila 45 | `victim_case_form2.victim_case_form2_recurrence_aggression` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría recurrence_aggression | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 43 | Número de personas agresoras | fila 46 | `victim_case_form2.victim_case_form2_num_agressors` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría num_agressors | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 44 | Cercanía con agresor principal | fila 47 | `victim_case_form2.victim_case_form2_proximity_principal_aggressor` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría proximity_principal_aggressor | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 45 | Relación específica con agresor | fila 48 | `victim_case_form2.victim_case_form2_relationship_with_presumed_aggressor` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría relationship_with_presumed_aggressor_01 | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 46 | Ocupación del agresor | fila 49 | `victim_case_form2.victim_case_form2_aggressors_occupation` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría aggressors_occupation / occupation / relationship_with_presumed_aggressor_02 | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 47 | Dependencia económica del agresor | fila 50 | `victim_case_form2.victim_case_form2_economically_dependent` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.114 / 3.333 (93 %) |  |
| 48 | Identidad de género percibida del agresor | fila 51 | `victim_case_form2.victim_case_form2_aggressor_gender_identity` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría aggressor_gender_identity | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 49 | Nombres del agresor | fila 52 | `victim_case_form2.victim_case_form2_aggressor_names` | Extensión (1:1) | Texto | Esencial | Identificable | 3.046 / 3.333 (91 %) |  |
| 50 | Tipo de documento del agresor | fila 53 | `victim_case_form2.victim_case_form2_aggressor_doc_type` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría victim_doc_type | Esencial | Identificable | 3.025 / 3.333 (91 %) |  |
| 51 | Número de documento del agresor | fila 54 | `victim_case_form2.victim_case_form2_aggressor_doc_number` | Extensión (1:1) | Texto | Esencial | Identificable | 2.633 / 3.333 (79 %) |  |
| 52 | Dirección del agresor | fila 55 | `victim_case_form2.victim_case_form2_aggressor_address` | Extensión (1:1) | Texto | Esencial | Identificable | 2.753 / 3.333 (83 %) |  |
| 53 | Teléfono del agresor | fila 56 | `victim_case_form2.victim_case_form2_aggressor_phone` | Extensión (1:1) | Número | Esencial | Identificable | 3.333 / 3.333 (100 %) |  |

**Bloque · Tamizaje de riesgo · preguntas comunes** (6 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 54 | Aumento de violencia física en últimos 60 días | fila 57 | `victim_case_form2.victim_case_form2_aggressor_violence_physical_increase` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 55 | Agresión o amenaza con arma | fila 58 | `victim_case_form2.victim_case_form2_aggressor_weapon_used` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 56 | Amenaza de muerte | fila 59 | `victim_case_form2.victim_case_form2_aggressor_threat_kill` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 57 | Acoso, persecución, destrucción de bienes | fila 60 | `victim_case_form2.victim_case_form2_aggressor_pursues_spies_destroys` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 58 | Percepción de capacidad de matar | fila 61 | `victim_case_form2.victim_case_form2_aggressor_capable_of_killing` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 59 | Acceso a armas del agresor | fila 62 | `victim_case_form2.victim_case_form2_aggressor_has_access_to_weapons` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 3.333 / 3.333 (100 %) |  |

**Bloque · Tamizaje · agresor pareja o expareja** (19 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 60 | Desempleo de pareja/expareja (pareja) | fila 63 | `victim_case_form2.victim_case_form2_partner_unemployed` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.348 / 3.333 (70 %) |  |
| 61 | Otras denuncias por violencia intrafamiliar (pareja) | fila 64 | `victim_case_form2.victim_case_form2_partner_other_denunciations` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 2.347 / 3.333 (70 %) |  |
| 62 | Antecedentes penales del agresor (pareja) | fila 65 | `victim_case_form2.victim_case_form2_aggressor_has_penal_background` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 63 | Desistimiento por discriminación (pareja) | fila 66 | `victim_case_form2.victim_case_form2_stopped_seeking_help` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.345 / 3.333 (70 %) | Validar que «Desistimiento por discriminación» corresponde a esta columna. |
| 64 | Coerción sexual (pareja) | fila 67 | `victim_case_form2.victim_case_form2_aggressor_forced_sex` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 2.347 / 3.333 (70 %) |  |
| 65 | Intento de estrangulamiento (pareja) | fila 68 | `victim_case_form2.victim_case_form2_aggressor_attempted_strangulation` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 66 | Consumo de drogas (pareja) | fila 69 | `victim_case_form2.victim_case_form2_aggressor_consumes_drugs` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 67 | Alcoholismo (pareja) | fila 70 | `victim_case_form2.victim_case_form2_aggressor_is_alcoholic` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 68 | Control de actividades diarias (pareja) | fila 71 | `victim_case_form2.victim_case_form2_partner_controls` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 69 | Golpes en vulnerabilidad física (pareja) | fila 72 | `victim_case_form2.victim_case_form2_aggressor_had_hit_in_vulnerability` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 70 | Chantaje con salud (pareja) | fila 73 | `victim_case_form2.victim_case_form2_victim_health_to_blackmail` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.345 / 3.333 (70 %) |  |
| 71 | Amenaza de suicidio (pareja) | fila 74 | `victim_case_form2.victim_case_form2_partner_threatened_suicide` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 2.347 / 3.333 (70 %) |  |
| 72 | Amenaza a hijos, mascotas o familiares (pareja) | fila 75 | `victim_case_form2.victim_case_form2_partner_threatened_damage_members` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.348 / 3.333 (70 %) |  |
| 73 | Ideación suicida en víctima (pareja) | fila 76 | `victim_case_form2.victim_case_form2_thoughts_of_self_harm` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 2.347 / 3.333 (70 %) |  |
| 74 | Aislamiento de redes (pareja) | fila 77 | `victim_case_form2.victim_case_form2_aggressor_limits_contact_support_networks` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 75 | Amenaza de outing (pareja) | fila 78 | `victim_case_form2.victim_case_form2_threatened_reveal_sexual_orientation` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 2.345 / 3.333 (70 %) |  |
| 76 | Convivencia actual con agresor (pareja) | fila 79 | `victim_case_form2.victim_case_form2_still_lives_with_aggressor` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.347 / 3.333 (70 %) |  |
| 77 | Celos extremos (pareja) | fila 80 | `victim_case_form2.victim_case_form2_aggressor_violently_jealous` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 2.346 / 3.333 (70 %) |  |
| 78 | Ponderación tamizaje (pareja) | fila 81 | `victim_case_form2.victim_case_form2_risk_score + victim_case_form2.victim_case_form2_risk_level` | Extensión (1:1) | Texto · risk_level (enum numérico) | Esencial |  | — | Cálculo automático. Hoy hay un solo puntaje por caso: se publica en «pareja» o en «no pareja» según el tipo de agresor (regla por validar). |

**Bloque · Tamizaje · agresor no pareja** (15 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 79 | Aprovechamiento vulnerabilidad física (no pareja) | fila 82 | `victim_case_form2.victim_case_form2_aggressor_taken_advantage_physical_vulnerabil` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 924 / 3.333 (28 %) |  |
| 80 | Desempleo del agresor (no pareja) | fila 83 | `victim_case_form2.victim_case_form2_aggressor_unemployed` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 922 / 3.333 (28 %) |  |
| 81 | Antecedentes penales del agresor (no pareja) | fila 84 | `victim_case_form2.victim_case_form2_aggressor_has_penal_background_2` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 915 / 3.333 (27 %) |  |
| 82 | Hostigamiento y acoso sexual (no pareja) | fila 85 | `victim_case_form2.victim_case_form2_aggressor_sexually_harassment` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 915 / 3.333 (27 %) |  |
| 83 | Coerción sexual (no pareja) | fila 86 | `victim_case_form2.victim_case_form2_aggressor_sexually_harassment_2` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 915 / 3.333 (27 %) | Validar: «Coerción sexual (no pareja)» podría no ser esta columna. |
| 84 | Motivación por prejuicio LGBTI (no pareja) | fila 87 | `victim_case_form2.victim_case_form2_violence_motivated_by_gender_2` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 910 / 3.333 (27 %) |  |
| 85 | Consumo de drogas (no pareja) | fila 88 | `victim_case_form2.victim_case_form2_aggressor_use_drugs` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 916 / 3.333 (27 %) |  |
| 86 | Alcoholismo (no pareja) | fila 89 | `victim_case_form2.victim_case_form2_aggressor_is_alcoholic_2` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 916 / 3.333 (27 %) |  |
| 87 | Afectación de rutinas (no pareja) | fila 90 | `victim_case_form2.victim_case_form2_aggressor_controls` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 915 / 3.333 (27 %) | Validar: «Afectación de rutinas (no pareja)» podría corresponder a esta columna. |
| 88 | Amenaza a familiares o mascotas (no pareja) | fila 91 | `victim_case_form2.victim_case_form2_aggressor_threatened_damage_members` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 915 / 3.333 (27 %) |  |
| 89 | Ideación suicida en víctima (no pareja) | fila 92 | `victim_case_form2.victim_case_form2_thoughts_of_self_harm_2` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 915 / 3.333 (27 %) |  |
| 90 | Espacios comunes con agresor (no pareja) | fila 93 | `victim_case_form2.victim_case_form2_aggressor_common_spaces` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 913 / 3.333 (27 %) |  |
| 91 | Relación jerárquica (no pareja) | fila 94 | `victim_case_form2.victim_case_form2_aggressor_hierarchy` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 913 / 3.333 (27 %) |  |
| 92 | Uso de autoridad para amenazar (no pareja) | fila 95 | `victim_case_form2.victim_case_form2_aggressor_used_position_authority` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial |  | 911 / 3.333 (27 %) |  |
| 93 | Ponderación tamizaje (no pareja) | fila 96 | `victim_case_form2.victim_case_form2_risk_score + victim_case_form2.victim_case_form2_risk_level` | Extensión (1:1) | Texto · risk_level (enum numérico) | Esencial |  | — | Igual que la fila 81, para agresores que no son pareja. |

**Bloque · Datos de la víctima: dificultades funcionales** (12 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 94 | Fecha de nacimiento | fila 97 | `victim_case_form2.victim_case_form2_birth_date` | Extensión (1:1) | Fecha (DD/MM/AAAA) | Esencial | Identificable | 3.333 / 3.333 (100 %) |  |
| 95 | Dificultades funcionales | fila 98 | `victim_case_form2.victim_case_form2_physical_mental_sensory_difficulties` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 96 | Oír | fila 99 | `victim_case_form2.victim_case_form2_activities_unable_to_hear` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 97 | Hablar | fila 100 | `victim_case_form2.victim_case_form2_activities_unable_to_talk` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 98 | Ver | fila 101 | `victim_case_form2.victim_case_form2_activities_unable_to_see` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 99 | Mover el cuerpo | fila 102 | `victim_case_form2.victim_case_form2_activities_unable_to_move` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 100 | Agarrar objetos | fila 103 | `victim_case_form2.victim_case_form2_activities_unable_to_take` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 101 | Entender/aprender/recordar | fila 104 | `victim_case_form2.victim_case_form2_activities_unable_to_understand` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 102 | Comer/vestirse/bañarse | fila 105 | `victim_case_form2.victim_case_form2_activities_unable_to_eat` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 103 | Relacionarse | fila 106 | `victim_case_form2.victim_case_form2_activities_unable_to_interact` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 104 | Hacer actividades sin problemas cardiacos/respiratorios | fila 107 | `victim_case_form2.victim_case_form2_activities_unable_to_do_everyday` | Extensión (1:1) | Texto | Esencial |  | 3.333 / 3.333 (100 %) | Escala 0-3 (sin dificultad … no puede hacerlo): se descarga con el texto completo. |
| 105 | Instrumentos de apoyo legal (Ley 1996) | fila 108 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría law_1996 | Esencial |  | 353 / 3.333 (11 %) |  |

**Bloque · Datos de la víctima: perfil** (16 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 106 | Nacionalidad | fila 109 | `victim_case_form2.victim_case_form2_nationality` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría nationality | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 107 | País de origen (si extranjero) | fila 110 | `victim_case_form2.victim_case_form2_specified_nationality` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría specified_nationality | Esencial |  | 418 / 3.333 (13 %) | Catálogo de 249 países. |
| 108 | Condición migratoria | fila 111 | `victim_case_form2.victim_case_form2_migration_condition` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría migration_condition | Esencial | Sensible | 418 / 3.333 (13 %) |  |
| 109 | Identidad de género | fila 112 | `victim_case_form2.victim_case_form2_gender_identity` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría gender_identity | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 110 | Orientación sexual | fila 113 | `victim_case_form2.victim_case_form2_sexual_orientation` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría sexual_orientation | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 111 | Sexo asignado al nacer | fila 114 | `victim_case_form2.victim_case_form2_assigned_sex_at_birth` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría assigned_sex_at_birth | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 112 | Población de especial protección | fila 115 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría specially_protected_population | Esencial |  | 3.128 / 3.333 (94 %) |  |
| 113 | Grupo étnico | fila 116 | `victim_case_form2.victim_case_form2_ethnic_affiliation` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría ethnic_affiliation | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 114 | Pueblo indígena específico | fila 117 | `victim_case_form2.victim_case_form2_indigenous_people` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría indigenous_people | Esencial | Sensible | 286 / 3.333 (8,6 %) | Catálogo de 122 pueblos. |
| 115 | Reconocimiento como campesino/a | fila 118 | `victim_case_form2.victim_case_form2_campesino_recognition` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |
| 116 | Estado civil | fila 119 | `victim_case_form2.victim_case_form2_marital_status` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría marital_status | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 117 | Nivel educativo | fila 120 | `victim_case_form2.victim_case_form2_last_education_level` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría last_education_level | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 118 | Ocupación | fila 121 | `victim_case_form2.victim_case_form2_occupation` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría occupation | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 119 | Forma de generación de ingresos | fila 122 | `victim_case_form2.victim_case_form2_income_generation_method` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría income_generation_method | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 120 | Tipo de vinculación laboral | fila 123 | `victim_case_form2.victim_case_form2_employment_relationship` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría employment_relationship | Esencial |  | 1.265 / 3.333 (38 %) |  |
| 121 | Modalidad de trabajo sexual (ASP) | fila 124 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría asp_mode | Esencial | Sensible | 44 / 3.333 (1,3 %) | Solo 44 casos (trabajo sexual); en el resto vacío por diseño. |

**Bloque · Trabajo sexual y vivienda** (6 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 122 | Fecha de inicio en ASP | fila 125 | `victim_case_form2.victim_case_form2_approx_start_asp` | Extensión (1:1) | Fecha (DD/MM/AAAA) | Esencial | Sensible | 3.333 / 3.333 (100 %) | La columna se llena en el 100 % de los casos (probable valor por defecto): validar antes de publicarla. |
| 123 | Motivo de inicio en ASP | fila 126 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría reason_asp | Esencial | Sensible | 44 / 3.333 (1,3 %) | Solo 44 casos (trabajo sexual); en el resto vacío por diseño. |
| 124 | Tenencia de vivienda | fila 127 | `victim_case_form2.victim_case_form2_housing_tenancy_form` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría housing_tenancy_form | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 125 | Estrato socioeconómico | fila 128 | `victim_case_form2.victim_case_form2_housing_stratum` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría housing_stratum | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 126 | Personas o animales a cargo | fila 129 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría has_dependents | Esencial |  | 3.126 / 3.333 (94 %) |  |
| 127 | Estado de gestación | fila 130 | `victim_case_form2.victim_case_form2_currently_pregnant` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría yes_no (Sí / No) | Esencial | Sensible | 3.333 / 3.333 (100 %) |  |

**Bloque · Residencia y plan de atención** (6 columnas)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 128 | Departamento de residencia actual | fila 131 | `victim_case_form2.victim_case_form2_residence_town + security.town.town_code + security.city.city_name + security.department.department_name` | Extensión (1:1) | Lista (texto completo) | Esencial |  | — | Se obtiene del código DIVIPOLA del municipio. |
| 129 | Municipio de residencia actual | fila 132 | `victim_case_form2.victim_case_form2_residence_town + security.town.town_code + security.town.town_name` | Extensión (1:1) | Lista (texto completo) | Esencial |  | — |  |
| 130 | Dirección de residencia | fila 133 | `victim_case_form2.victim_case_form2_residence_address` | Extensión (1:1) | Texto | Esencial | Identificable | 3.129 / 3.333 (94 %) |  |
| 131 | Zona de residencia | fila 134 | `victim_case_form2.victim_case_form2_residence_zone` | Extensión (1:1) | Lista (texto completo) · victim_case_form2_enums · categoría facts_zone / residence_zone | Esencial |  | 3.333 / 3.333 (100 %) |  |
| 132 | Acciones del plan de atención | fila 135 | `rel_victim_case_form2_enums_victim_case_form2.victim_case_form2_enums_id → victim_case_form2_enums.victim_case_form2_enums_name` | Puente (N:M) | Lista múltiple (texto completo) · categoría action_plan | Esencial |  | 3.116 / 3.333 (93 %) |  |
| 133 | Consentimiento para gestión de caso y notificaciones | fila 136 |  | Sin fuente en la BD | Texto | Esencial |  | — | No existe columna de consentimiento para gestión de caso y notificaciones. |

**Bloque · Complementos propuestos (no están en el diccionario)** (20 filas, que ocupan 27 columnas en el archivo)

| # | Encabezado | Diccionario | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 134 | Nivel de riesgo del tamizaje |  | `victim_case_form2.victim_case_form2_risk_level` | Extensión (1:1) | Texto · enum numérico (bajo / moderado / alto / extremo) | Recomendada |  | 3.128 / 3.333 (94 %) | Se llena en el 94 % de los casos. |
| 135 | Tipo tamizaje v3: tipo de riesgo |  | `victim_case_form2.victim_case_form2_tzv3_risk_type` | Extensión (1:1) | Texto · categoría tzv3_risk_type (pareja / no pareja) | Opcional |  | 9 / 3.333 (0,3 %) | Tamizaje v3: solo 214 casos. |
| 136 | Tamizaje v3: nivel de riesgo |  | `victim_case_form2.victim_case_form2_tzv3_risk_level` | Extensión (1:1) | Texto · categoría tzv3_risk_level (4 niveles) | Opcional |  | 9 / 3.333 (0,3 %) |  |
| 137 | Tamizaje v3: puntaje |  | `victim_case_form2.victim_case_form2_tzv3_risk_score` | Extensión (1:1) | Texto | Opcional |  | 9 / 3.333 (0,3 %) |  |
| 138 | Tamizaje v3: empate de puntaje |  | `victim_case_form2.victim_case_form2_tzv3_risk_tie_flag` | Extensión (1:1) | Sí / No | Opcional |  | 9 / 3.333 (0,3 %) |  |
| 139 | Tamizaje v3: factores generales (g1 a g7 y vpp) |  | `victim_case_form2.victim_case_form2_tzv3_g1` | Extensión (1:1) | 8 columnas (g1…g7, vpp) | Opcional |  | 214 / 3.333 (6,4 %) | Ocupa 8 columnas en el archivo (g1 a g7 y vpp). Detalle de respuestas; las 48 preguntas p1-p24 / np1-np24 se llenan en solo 6 casos y se excluyen. |
| 140 | ¿Requiere remisión? |  | `victim_case_form2.victim_case_form2_requires_referral` | Extensión (1:1) | Texto | Recomendada |  | 214 / 3.333 (6,4 %) | Bloque de ruta (214 casos). |
| 141 | Justificación de la remisión |  | `victim_case_form2.victim_case_form2_referral_justification` | Extensión (1:1) | Texto | Opcional |  | 2 / 3.333 (0,1 %) |  |
| 142 | ¿Ya reportó a una entidad? |  | `victim_case_form2.victim_case_form2_reported_to_entity` | Extensión (1:1) | Texto | Opcional |  | 214 / 3.333 (6,4 %) |  |
| 143 | ¿Salvia activa rutas? |  | `victim_case_form2.victim_case_form2_salvia_activates_routes` | Extensión (1:1) | Texto | Opcional |  | 214 / 3.333 (6,4 %) |  |
| 144 | ¿Está de acuerdo con la activación de ruta? |  | `victim_case_form2.victim_case_form2_agrees_route_activation` | Extensión (1:1) | Texto | Opcional |  | 214 / 3.333 (6,4 %) |  |
| 145 | ¿Identifica barreras? |  | `victim_case_form2.victim_case_form2_identifies_barriers` | Extensión (1:1) | Texto | Opcional |  | 214 / 3.333 (6,4 %) |  |
| 146 | ¿Desea alerta de riesgo inminente? |  | `victim_case_form2.victim_case_form2_wants_imminent_alert` | Extensión (1:1) | Texto | Opcional |  | 214 / 3.333 (6,4 %) |  |
| 147 | Nota de alerta inminente |  | `victim_case_form2.victim_case_form2_imminent_alert_note` | Extensión (1:1) | Texto | Opcional | Sensible | 2 / 3.333 (0,1 %) |  |
| 148 | Nota de acciones interinstitucionales |  | `victim_case_form2.victim_case_form2_interinstitutional_actions_note` | Extensión (1:1) | Texto | Opcional |  | 3 / 3.333 (0,1 %) |  |
| 149 | Tipo de discapacidad |  | `victim_case_form2.victim_case_form2_disability_type` | Extensión (1:1) | Texto · categoría disability_type (7 opciones) | Recomendada |  | 2 / 3.333 (0,1 %) |  |
| 150 | Explicación de la gestión de Salvia |  | `victim_case_form2.victim_case_form2_saliva_management_explanation` | Extensión (1:1) | Texto | Opcional |  | 3.124 / 3.333 (94 %) | Texto informativo que ve la víctima. |
| 151 | Pronombre |  | `victim_case_form2.victim_case_form2_victim_pronoun` | Extensión (1:1) | Texto · categoría pronoun (3 opciones) | Opcional | Sensible | 216 / 3.333 (6,5 %) |  |
| 152 | Correo electrónico de la víctima |  | `victim_case_form2.victim_case_form2_victim_email` | Extensión (1:1) | Texto | Opcional | Identificable | 7 / 3.333 (0,2 %) |  |
| 153 | ¿Permite reporte fácil? |  | `victim_case_form2.victim_case_form2_allows_easy_report` | Extensión (1:1) | Texto | Opcional |  | 2.917 / 3.333 (88 %) |  |

**Pendientes relacionados**

- **PC-18** (Por defecto; DEF-33) — Autorización, Tipo de contacto y Consentimiento: no existen como columnas del caso.
- **PC-19** (Abierto; PEN-12) — Filas 86, 90 y 66 del diccionario: mapeo a columna por validar con Kreivo.
- **PC-20** (Abierto; PEN-12) — La fila 22 repite el documento de la fila 14.
- **PC-21** (Abierto; PEN-12) — Ponderación del tamizaje: confirmar la regla pareja / no pareja.
- **PC-22** (Por defecto; DEF-16) — Etiquetas de catálogo: hace falta una tabla de etiquetas en español.

### 10.4 Descargable 4 · Seguimiento V.4

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `follow_up_v2` |
| Cada fila es… | 1 fila por seguimiento diligenciado con el formulario «Seguimiento V.4» |
| Registros (16-dic-2026) | 174 |
| Fecha base del rango | `form_submission.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `seguimiento_v4_AAAAMMDD_HHMMSS.csv` |
| Columnas | 69 (26 esenciales · 28 recomendadas · 15 opcionales); una fila opcional agrupa varias columnas, de modo que el archivo tiene 99 columnas |
| Datos personales | 1 identificable · 0 sensibles |
| Filtros en la v1 | 8 (1 obligatorio · 7 recomendados); no publicados: 19 |

Seguimientos (`follow_up_v2`) diligenciados con el formulario «Seguimiento V.4». Una fila por seguimiento, un solo archivo (DEC-15).

- 174 seguimientos el 16-dic; el 18-dic ya eran 187 envíos del formulario V.4: el descargable sigue creciendo.
- La fecha base es el envío del formulario (`form_submission.created_at`), porque la fecha de creación del seguimiento refleja una carga masiva: 4.868 seguimientos se crearon de golpe el 2-jun-2026 (migración).
- Una pregunta = una columna, en el orden del formulario. Las preguntas informativas (tipo «info») no son columnas.
- Los bloques repetidos (entidades y barreras) no se aplanan: son columnas con la cantidad de entradas (DEC-15). Quedan fuera de la v1 los archivos de detalle 4b y 4c, las columnas de resumen en texto y los filtros por sector de la entidad y de la barrera.
- Solo el código de caso se incluye de Registro, como llave.
- El cliente no entregó el diccionario del Seguimiento (estaba en un enlace de OneDrive no adjunto): los encabezados son una propuesta (PC-23).
- El formulario V.4 de la BD no incluye los bloques «barreras desde la atención anterior» ni «Gestión del riesgo realizada desde Salvia» que sí aparecen en la especificación del cliente (PC-26).
- Solo el formulario V.4: los formularios de seguimiento anteriores (341 + 1.848 + 136 registros) quedan fuera (DEF-22).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-15 · Seguimiento V.4 en un solo archivo; DEC-17 · Los archivos incluyen datos personales; DEF-19 · Fecha base del rango; DEF-22 · Seguimiento: solo V.4.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `follow_up_v2` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Solo la llave: el Seguimiento no mezcla variables de Registro |
| `form_submission` | Formulario dinámico | Envío del formulario V.4 (fecha y hora de diligenciamiento) |
| `form` | Formulario dinámico | Nombre y versión del formulario |
| `answer` | Formulario dinámico | Respuesta a cada pregunta (una columna por pregunta no repetida) |
| `question` | Formulario dinámico | Texto, tipo y opciones de la pregunta |
| `repeater_entry` | Formulario dinámico | Solo para contar las repeticiones de cada bloque (entidades, barreras nuevas y barreras con seguimiento) (DEC-15) |
| `follow_up_attempts` | Hija (1:N) | Intentos de contacto del seguimiento (649) |
| `psychosocial_support` | Hija (1:N) | Remisiones a psicosocial generadas |
| `emergency_measure_referral` | Hija (1:N) | Remisiones a medidas de emergencia generadas |
| `emergency_measure` | Hija (1:N) | Medidas de emergencia registradas |
| `barrier_v2` | Hija (1:N) | Barreras registradas en el seguimiento |
| `barrier_follow_up` | Hija (1:N) | Seguimientos de barreras |
| `entity_case_follow_up` | Hija (1:N) | Actualizaciones de la ruta por entidad |
| `entity_case_obligation` | Hija (1:N) | Obligaciones de entidades |
| `discapacidad_remision` | Hija (1:N) | Remisiones a Discapacidad (6) |
| `men_team_remision` | Hija (1:N) | Remisiones a equipo de Hombres (3) |
| `economic_stabilization` | Hija (1:N) | Estabilización económica (14) |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas generadas |
| `security.general_user_profile` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (8)**

Los filtros por pregunta del formulario V.4 (D4-13, D4-14, D4-15 y D4-17) se aplican sobre las respuestas guardadas en la tabla dinámica `answer`; para filtrar rápido conviene precalcularlas como columnas del archivo (R-07).

- **D4-01 · Rango de fechas · diligenciamiento del seguimiento** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `form_submission.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha y hora de diligenciamiento del formulario»
  - Cobertura (con dato / total): 174 / 174 (100 %)
  - Existe hoy en la plataforma: Parcial: el reporte consolidado de seguimientos ya filtra por rango de creación (máximo 366 días)
  - Sensibilidad: General
  - Observaciones: Se propone la fecha de envío del formulario V.4 (23-oct-2026 → 15-dic-2026) y no follow_up_v2.created_at, porque esa columna refleja cargas masivas (4.868 seguimientos creados el 2-jun-2026 por migración).
- **D4-02 · Estado del seguimiento** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: REALIZADO = Realizado (120) · VENCIDO = Vencido (23) · PENDIENTE = Pendiente (20) · NO_COMPLETADO = No completado (10) · REPROGRAMADO = Reprogramado (1) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `follow_up_v2.status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado del seguimiento»
  - Cobertura (con dato / total): 174 / 174 (100 %)
  - Existe hoy en la plataforma: Sí · Seguimientos (estado)
  - Sensibilidad: General
  - Observaciones: Los 23 «Vencido» y 20 «Pendiente» (25 %) son seguimientos aún sin hacer.
- **D4-05 · Equipo de seguimiento** — Recomendado · Equipo y personas que atienden
  - Control: Selección múltiple.
  - Opciones o valores: SIN_EQUIPO = Sin equipo (143) · Riesgo alto (19) · Riesgo bajo (11) · Hombres (0) · (Sin dato: 1) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `follow_up_v2.team` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Equipo de seguimiento»
  - Cobertura (con dato / total): 173 / 174 (99 %)
  - Existe hoy en la plataforma: Parcial: la Lista de Casos filtra por equipo del caso, no del seguimiento
  - Sensibilidad: General
  - Observaciones: 143 de 174 están en «Sin equipo»; el equipo «Hombres» existe pero hoy no tiene seguimientos V.4.
- **D4-06 · Nivel de riesgo del seguimiento** — Recomendado · Riesgo y urgencia
  - Control: Selección múltiple.
  - Opciones o valores: SIN_EVALUAR = Sin evaluar (150) · BAJO = Bajo (2) · MODERADO = Moderado (0) · ALTO = Alto (9) · EXTREMO = Extremo (13) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `follow_up_v2.risk_status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Nivel de riesgo»
  - Cobertura (con dato / total): 174 / 174 (100 %)
  - Existe hoy en la plataforma: Parcial: la Lista de Casos filtra por nivel de riesgo del caso
  - Sensibilidad: General
  - Observaciones: 150 de 174 están «Sin evaluar». Es el riesgo que registra el seguimiento, distinto del tamizaje del Formulario 2.
- **D4-13 · ¿Hubo nuevos hechos de violencia desde el último seguimiento?** — Recomendado · Respuestas clave del formulario
  - Control: Sí / No / Todos.
  - Opciones o valores: true = Sí (38) · false = No (109) · (Sin dato: 27) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `answer.value` (pregunta «¿Se registraron nuevos hechos de violencia desde el último seguimiento?» del formulario Seguimiento V.4; se une por `follow_up_v2.form_submission_id` = `answer.form_submission_id`) · tipo de dato: respuesta del formulario dinámico (tabla answer)
  - Columna del archivo que se filtra: «¿Hubo nuevos hechos de violencia desde el último seguimiento?»
  - Cobertura (con dato / total): 147 / 174 (84 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Es el indicador de «revictimización» más directo del formulario. Las respuestas viven en la tabla dinámica answer: para filtrar rápido conviene precalcularlas como columnas del archivo.
- **D4-14 · ¿Hay necesidades que requieren remisión a los equipos?** — Recomendado · Respuestas clave del formulario
  - Control: Sí / No / Todos.
  - Opciones o valores: true = Sí (67) · false = No (62) · (Sin dato: 45) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `answer.value` (pregunta «Durante la atención se han generado necesidades que requieran remisión» del formulario Seguimiento V.4; se une por `follow_up_v2.form_submission_id` = `answer.form_submission_id`) · tipo de dato: respuesta del formulario dinámico (tabla answer)
  - Columna del archivo que se filtra: «¿Hay necesidades que requieran remisión a los equipos?»
  - Cobertura (con dato / total): 129 / 174 (74 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Las respuestas viven en la tabla dinámica answer: para filtrar rápido conviene precalcularlas como columnas del archivo.
- **D4-15 · Equipos a los que remite** — Recomendado · Respuestas clave del formulario
  - Control: Selección múltiple.
  - Opciones o valores: medidas = Medidas de Emergencia (48) · psico = Atención psicosocial (17) · estabilizacion = Estabilización (10) · osignh = Psicosocial Personas OSIGNH (3) · discapacidad = Equipo Discapacidad (1) · hombres = Atención Hombres (1) · (Sin dato: 108) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `answer.value` (pregunta «Equipos» del formulario Seguimiento V.4; se une por `follow_up_v2.form_submission_id` = `answer.form_submission_id`) · tipo de dato: respuesta del formulario dinámico (tabla answer)
  - Columna del archivo que se filtra: «Equipos a los que remite»
  - Cobertura (con dato / total): 66 / 174 (38 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Selección múltiple. Las respuestas viven en la tabla dinámica answer: para filtrar rápido conviene precalcularlas como columnas del archivo.
- **D4-17 · ¿Se concluye el ciclo de atención?** — Recomendado · Respuestas clave del formulario
  - Control: Sí / No / Todos.
  - Opciones o valores: true = Sí (se concluye el ciclo) (6) · false = No (121) · (Sin dato: 47) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `answer.value` (pregunta «¿Se concluye el ciclo de atención?» del formulario Seguimiento V.4; se une por `follow_up_v2.form_submission_id` = `answer.form_submission_id`) · tipo de dato: respuesta del formulario dinámico (tabla answer)
  - Columna del archivo que se filtra: «¿Se concluye el ciclo de atención?»
  - Cobertura (con dato / total): 127 / 174 (73 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Las respuestas viven en la tabla dinámica answer: para filtrar rápido conviene precalcularlas como columnas del archivo.

**Columnas del archivo (69)**

**Bloque · Identificación del seguimiento** (18 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `follow_up_v2.case_id` | Principal | Texto | Esencial |  | 9.425 / 9.425 (100 %) | Única variable de Registro que se incluye (llave). |
| 2 | ID del seguimiento | `follow_up_v2.id` | Principal | Texto | Esencial |  | 9.425 / 9.425 (100 %) | Identificador del seguimiento (llave única de la fila). |
| 3 | N.º de seguimiento del caso | `follow_up_v2.sequence_number` | Principal | Número | Recomendada |  | 9.425 / 9.425 (100 %) |  |
| 4 | Estado del seguimiento | `follow_up_v2.status` | Principal | Lista (texto completo) · PENDIENTE · REALIZADO · VENCIDO · NO_COMPLETADO · REPROGRAMADO → texto completo | Esencial |  | 9.425 / 9.425 (100 %) | Se propone descargar solo los realizados con el formulario V.4. |
| 5 | Fecha programada | `follow_up_v2.scheduled_date` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 9.425 / 9.425 (100 %) |  |
| 6 | Hora programada | `follow_up_v2.scheduled_time` | Principal | Hora (HH:MM) | Recomendada |  | 5.561 / 9.425 (59 %) |  |
| 7 | Fecha de realización | `follow_up_v2.completed_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 2.020 / 9.425 (21 %) | 21 % global; debe estar llena en todos los realizados. |
| 8 | Fecha y hora de diligenciamiento del formulario | `form_submission.created_at` | Formulario dinámico | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 173 / 173 (100 %) | Vía follow_up_v2.form_submission_id = form_submission.id. |
| 9 | Formulario | `form.name` | Formulario dinámico | Texto | Recomendada |  | 173 / 173 (100 %) | Vía follow_up_v2.form_id = form.id («Seguimiento V.4»). Permite separar el V.4 de los formularios anteriores. |
| 10 | Equipo de seguimiento | `follow_up_v2.team` | Principal | Lista (texto completo) · Riesgo alto · Riesgo bajo · Hombres · SIN_EQUIPO | Esencial |  | 7.752 / 9.425 (82 %) |  |
| 11 | Nivel de riesgo | `follow_up_v2.risk_status` | Principal | Lista (texto completo) · SIN_EVALUAR · BAJO · MODERADO · ALTO · EXTREMO | Esencial |  | 7.061 / 9.425 (75 %) |  |
| 12 | Funcionario/a que realizó el seguimiento | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `follow_up_v2.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Esencial | Identificable | 8.777 / 9.425 (93 %) |  |
| 13 | ¿Seguimiento prioritario? | `follow_up_v2.is_priority` | Principal | Sí / No | Opcional |  | 9.425 / 9.425 (100 %) |  |
| 14 | Intentos de contacto (n) | `follow_up_v2.attempts` | Principal | Número | Recomendada |  | 9.425 / 9.425 (100 %) |  |
| 15 | Intentos contestados (n) | count(`follow_up_attempts.follow_up_id`) donde `follow_up_attempts.was_answered` = verdadero | Hija (1:N) | Número | Opcional |  | — |  |
| 16 | Fecha del último intento | `follow_up_v2.last_attempt_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 224 / 9.425 (2,4 %) |  |
| 17 | Resumen del seguimiento | `follow_up_v2.summary` | Principal | Texto | Recomendada |  | 2.120 / 9.425 (22 %) |  |
| 18 | Barreras activas vinculadas (n) | `follow_up_v2.active_barrier_ids` | Principal | Número (contar ids) | Opcional |  | 246 / 9.425 (2,6 %) | Hoy solo el 3 % de los seguimientos la llenan. |

**Bloque · Valoración del riesgo (sección 1)** (10 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 19 | Quién brindó la información | `answer.value` · pregunta 1.1 del formulario V.4 | Formulario dinámico | Lista (texto completo) · 3 opciones | Esencial |  | 147 / 174 (84 %) | Pregunta del formulario: «Indique quién brindó la información durante este seguimiento» (obligatoria) |
| 20 | Con quién (otra persona) | `answer.value` · pregunta 1.2 del formulario V.4 | Formulario dinámico | Texto | Opcional |  | 1 / 174 (0,6 %) | Pregunta del formulario: «Con quién» (obligatoria) |
| 21 | ¿Hubo nuevos hechos de violencia desde el último seguimiento? | `answer.value` · pregunta 1.4 del formulario V.4 | Formulario dinámico | Sí / No | Esencial |  | 147 / 174 (84 %) | Pregunta del formulario: «¿Se registraron nuevos hechos de violencia desde el último seguimiento?» (obligatoria) |
| 22 | Descripción de los nuevos hechos | `answer.value` · pregunta 1.5 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 38 / 174 (22 %) | Pregunta del formulario: «Registre los nuevos hechos: tiempo, modo, lugar y relación de la víctima con la persona agresora» (obligatoria) |
| 23 | Fecha de los nuevos hechos | `answer.value` · pregunta 1.6 del formulario V.4 | Formulario dinámico | Fecha (AAAA-MM-DD) | Recomendada |  | 37 / 174 (21 %) | Pregunta del formulario: «Fecha en la que se presentaron los hechos» (obligatoria) |
| 24 | Factores protectores presentes | `answer.value` · pregunta 1.7 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 8 opciones | Esencial |  | 145 / 174 (83 %) | Pregunta del formulario: «Indique los factores protectores que se presentan en el caso» (obligatoria) |
| 25 | Factores de riesgo presentes | `answer.value` · pregunta 1.8 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 14 opciones | Esencial |  | 144 / 174 (83 %) | Pregunta del formulario: «Indique si estos factores de riesgo se presentan en el caso» (obligatoria) |
| 26 | Factores de riesgo extremo identificados | `answer.value` · pregunta 1.9 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 9 opciones | Esencial |  | 144 / 174 (83 %) | Pregunta del formulario: «Si identifica algún factor de riesgo extremo, remita al equipo de riesgo. Verifique si ya hay articulación interinstitucional y priorice la protección» (obligatoria) |
| 27 | ¿Se confirma la reasignación a riesgo bajo? | `answer.value` · pregunta 1.12 del formulario V.4 | Formulario dinámico | Sí / No | Recomendada |  | 4 / 174 (2,3 %) | Pregunta del formulario: «¿Confirmar reasignación del caso a riesgo bajo?» (obligatoria) |
| 28 | Descripción de la situación de riesgo actual | `answer.value` · pregunta 1.13 del formulario V.4 | Formulario dinámico | Texto | Esencial |  | 143 / 174 (82 %) | Pregunta del formulario: «Describa la situación de riesgo actual y cómo los factores de riesgo y protectores influyen en que este se mantenga o modifique» (obligatoria) |

**Bloque · Seguimiento a medidas de emergencia (sección 2)** (6 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 29 | Aporte de la medida a la seguridad y a la reducción del riesgo | `answer.value` · pregunta 2.1 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 59 / 174 (34 %) | Pregunta del formulario: «¿De qué manera la medida ha contribuido a la gestión de su seguridad y la reducción del riesgo desde el último seguimiento?» (obligatoria) |
| 30 | Cómo se ha sentido con las medidas y qué cambios generaron | `answer.value` · pregunta 2.2 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 59 / 174 (34 %) | Pregunta del formulario: «¿Cómo se ha sentido con las medidas de emergencia recibidas y qué cambios han generado en su situación actual?» (obligatoria) |
| 31 | Percepción de las personas beneficiarias sobre las medidas | `answer.value` · pregunta 2.3 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 59 / 174 (34 %) | Pregunta del formulario: «¿Cómo perciben las personas beneficiarias las medidas otorgadas y de qué manera estas han impactado su bienestar o seguridad? (Si las personas benefic» (obligatoria) |
| 32 | Alternativas o estrategias de protección a mediano plazo | `answer.value` · pregunta 2.4 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 59 / 174 (34 %) | Pregunta del formulario: «Además de las medidas de emergencia, ¿qué alternativas o estrategias está construyendo para fortalecer su protección y bienestar a mediano plazo?» (obligatoria) |
| 33 | Compromisos (medidas de emergencia) | `answer.value` · pregunta 2.6 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 59 / 174 (34 %) | Pregunta del formulario: «Compromisos» (obligatoria) |
| 34 | Observaciones (medidas de emergencia) | `answer.value` · pregunta 2.8 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 59 / 174 (34 %) | Pregunta del formulario: «Observaciones» (obligatoria) |

**Bloque · Entidades (secciones 3 y 4) · parte no repetida** (2 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 35 | Entidades seleccionadas para actualizar | `answer.value` · pregunta 3.2 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) | Recomendada |  | 82 / 174 (47 %) | Pregunta del formulario: «Selección de la entidad a actualizar» (obligatoria) |
| 36 | ¿Ha puesto en conocimiento de alguna entidad los hechos? | `answer.value` · pregunta 4.1 del formulario V.4 | Formulario dinámico | Sí / No | Recomendada |  | 138 / 174 (79 %) | Pregunta del formulario: «¿Ha puesto en conocimiento de alguna entidad o institución los hechos de violencia reportados?» (obligatoria) |

**Bloque · Seguimiento al plan de acción (sección 5)** (13 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 37 | ¿Hay necesidades que requieran remisión a los equipos? | `answer.value` · pregunta 5.1 del formulario V.4 | Formulario dinámico | Sí / No | Esencial |  | 129 / 174 (74 %) | Pregunta del formulario: «Durante la atención se han generado necesidades que requieran remisión a los equipos SALVIA» (obligatoria) |
| 38 | Equipos a los que remite | `answer.value` · pregunta 5.2 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 6 equipos | Esencial |  | 66 / 174 (38 %) | Pregunta del formulario: «Equipos» (obligatoria) |
| 39 | Medidas de emergencia a las que remite | `answer.value` · pregunta 5.4 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 6 medidas | Esencial |  | 49 / 174 (28 %) | Pregunta del formulario: «Medidas de emergencia a las que remite» (obligatoria) |
| 40 | ¿La remisión a medidas de emergencia es de riesgo inminente? | `answer.value` · pregunta 5.5 del formulario V.4 | Formulario dinámico | Sí / No | Esencial |  | 47 / 174 (27 %) | Pregunta del formulario: «¿La remisión a medidas de emergencia es de riesgo inminente?» (obligatoria) |
| 41 | Motivo de la remisión | `answer.value` · pregunta 5.6 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 13 / 174 (7,5 %) | Pregunta del formulario: «Motivo de remisión» |
| 42 | Criterios de remisión a psicosocial | `answer.value` · pregunta 5.7 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 7 criterios | Recomendada |  | 17 / 174 (9,8 %) | Pregunta del formulario: «Criterios de remisión a psicosocial» (obligatoria) |
| 43 | Criterios de psicosocial para personas OSIGNH | `answer.value` · pregunta 5.14 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 2 criterios | Opcional |  | 3 / 174 (1,7 %) | Pregunta del formulario: «Criterios de psicosocial para personas OSIGNH» (obligatoria) |
| 44 | Equipo de Discapacidad | `answer.value` · pregunta 5.17 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 2 opciones | Opcional |  | 1 / 174 (0,6 %) | Pregunta del formulario: «Equipo Discapacidad» (obligatoria) |
| 45 | Estabilización | `answer.value` · pregunta 5.18 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 4 opciones | Recomendada |  | 10 / 174 (5,7 %) | Pregunta del formulario: «Estabilización» (obligatoria) |
| 46 | Elementos psicosociales aplicados en el seguimiento | `answer.value` · pregunta 5.19 del formulario V.4 | Formulario dinámico | Lista múltiple (texto completo) · 20 elementos | Esencial |  | 122 / 174 (70 %) | Pregunta del formulario: «Seleccione los elementos psicosociales aplicados en este seguimiento» (obligatoria) |
| 47 | Acciones realizadas en el seguimiento | `answer.value` · pregunta 5.20 del formulario V.4 | Formulario dinámico | Texto | Esencial |  | 121 / 174 (70 %) | Pregunta del formulario: «Describa las acciones realizadas en el seguimiento» (obligatoria) |
| 48 | Ajustes al plan de acción de Salvia | `answer.value` · pregunta 5.21 del formulario V.4 | Formulario dinámico | Texto | Esencial |  | 121 / 174 (70 %) | Pregunta del formulario: «Describa los ajustes que realiza al plan de acción de Salvia» (obligatoria) |
| 49 | Equipo al que se reasigna el caso | `answer.value` · pregunta 5.22 del formulario V.4 | Formulario dinámico | Lista (texto completo) · 4 equipos | Esencial |  | 122 / 174 (70 %) | Pregunta del formulario: «Equipo al que reasigna el caso» (obligatoria) |

**Bloque · Conclusión del ciclo de atención (sección 6)** (5 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 50 | ¿Se concluye el ciclo de atención? | `answer.value` · pregunta 6.1 del formulario V.4 | Formulario dinámico | Sí / No | Esencial |  | 127 / 174 (73 %) | Pregunta del formulario: «¿Se concluye el ciclo de atención?» (obligatoria) |
| 51 | Motivo de la conclusión del ciclo | `answer.value` · pregunta 6.3 del formulario V.4 | Formulario dinámico | Lista (texto completo) · 6 motivos | Esencial |  | 5 / 174 (2,9 %) | Pregunta del formulario: «Motivo de la conclusión del ciclo de atención» (obligatoria) |
| 52 | Descripción del criterio y de la orientación brindada | `answer.value` · pregunta 6.6 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 4 / 174 (2,3 %) | Pregunta del formulario: «Descripción del criterio y de la orientación brindada sobre continuidad de derechos y rutas disponibles» (obligatoria) |
| 53 | ¿Se realizó una acción institucional en la conclusión? | `answer.value` · pregunta 6.7 del formulario V.4 | Formulario dinámico | Sí / No | Recomendada |  | 7 / 174 (4,0 %) | Pregunta del formulario: «¿Se realizó alguna acción institucional en la conclusión del caso?» (obligatoria) |
| 54 | Descripción de las acciones de la conclusión | `answer.value` · pregunta 6.8 del formulario V.4 | Formulario dinámico | Texto | Recomendada |  | 2 / 174 (1,1 %) | Pregunta del formulario: «Describa las acciones desplegadas a partir de la conclusión del ciclo de atención:» |

**Bloque · Entidades y barreras (secciones 3 y 4) · cantidad de entradas de los bloques repetidos** (3 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 55 | Entidades reportadas en el seguimiento (n) | count(`repeater_entry.id`) para los grupos «Entidades del caso» y «Entidades a las que ya acudió» | Formulario dinámico | Número | Esencial |  | 129 / 174 (74 %) | 83 repeticiones en S3 + 95 en S4. |
| 56 | Barreras nuevas identificadas (n) | count(`repeater_entry.id`) del grupo «Barreras nuevas de esta entidad» | Formulario dinámico | Número | Esencial |  | — | 37 en S3 + 34 en S4. |
| 57 | Barreras con seguimiento en esta visita (n) | count(`repeater_entry.id`) del grupo «Seguimiento a barreras de esta entidad» | Formulario dinámico | Número | Recomendada |  | — | 207 repeticiones en 54 envíos. |

**Bloque · Gestión generada por el seguimiento (tablas hijas)** (11 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 58 | Remisiones a psicosocial generadas (n) | count(`psychosocial_support.id`) donde `psychosocial_support.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 59 | Remisiones a medidas de emergencia generadas (n) | count(`emergency_measure_referral.id`) donde `emergency_measure_referral.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 60 | Medidas de emergencia registradas (n) | count(`emergency_measure.id`) donde `emergency_measure.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Opcional |  | — |  |
| 61 | Remisiones a Discapacidad (n) | count(`discapacidad_remision.id`) donde `discapacidad_remision.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Opcional |  | — | Solo 6 en total. |
| 62 | Remisiones a equipo de Hombres (n) | count(`men_team_remision.id`) donde `men_team_remision.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Opcional |  | — | Solo 3 en total. |
| 63 | Estabilización económica (n) | count(`economic_stabilization.id`) donde `economic_stabilization.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Opcional |  | — | 14 en total. |
| 64 | Barreras registradas (n) | count(`barrier_v2.id`) donde `barrier_v2.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 65 | Seguimientos de barreras (n) | count(`barrier_follow_up.id`) donde `barrier_follow_up.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Opcional |  | — |  |
| 66 | Actualizaciones de la ruta (n) | count(`entity_case_follow_up.id`) donde `entity_case_follow_up.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 67 | Obligaciones de entidades registradas (n) | count(`entity_case_obligation.id`) donde `entity_case_obligation.follow_up_id` = `follow_up_v2.id` | Hija (1:N) | Número | Opcional |  | — |  |
| 68 | Tareas generadas (n) | count(`case_task.id`) donde `case_task.follow_up_id` = `follow_up_v2.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |

**Bloque · Indicadores por opción (opcional)** (1 fila, que ocupa 31 columnas en el archivo)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 69 | Indicador por factor protector (8), por factor de riesgo (14) y por factor de riesgo extremo (9) | `answer.value` de las preguntas 1.7, 1.8 y 1.9 separado por opción | Formulario dinámico | 31 columnas 1 / 0 | Opcional |  | — | Ocupa 31 columnas en el archivo (8 + 14 + 9), una por opción, con 1 o 0. Repite lo que ya dicen las columnas 24, 25 y 26, que traen el texto de cada opción; sirve para análisis estadístico. Se entrega por DEF-25; se puede quitar o pasar a una descarga aparte (PEN-06). |

**Pendientes relacionados**

- **PC-23** (Abierto; PEN-12) — Falta el diccionario de Seguimiento del cliente (estaba en un enlace de OneDrive no adjunto): los encabezados son una propuesta.
- **PC-26** (Abierto; PEN-12) — El V.4 de la BD no tiene todos los bloques de la especificación.
- **PC-27** (Por defecto; DEF-15) — Separador de las listas múltiples (3 factores, equipos, elementos psicosociales).
- **PF-19** (Cerrado; DEC-11) — Preguntas del Seguimiento V.4 que son filtro: ¿Cuáles de las 11 preguntas propuestas del formulario V.4 se convierten en filtro?

### 10.5 Descargable 5 · Remisiones a Psicosocial

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `psychosocial_support` |
| Cada fila es… | 1 fila por remisión a psicosocial |
| Registros (16-dic-2026) | 68 |
| Fecha base del rango | `psychosocial_support.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `remisiones_psicosocial_AAAAMMDD_HHMMSS.csv` |
| Columnas | 43 (5 esenciales · 22 recomendadas · 16 opcionales) |
| Datos personales | 7 identificables · 0 sensibles |
| Filtros en la v1 | 5 (1 obligatorio · 4 recomendados); no publicados: 10 |

Remisiones a psicosocial (`psychosocial_support`). Una fila por remisión. La remisión es el «encabezado» del proceso psicosocial; el detalle de cada sesión sale en el descargable 8.

- 68 remisiones. 20 aún no tienen profesional y 35 no tienen equipo.
- 1 remisión tiene fecha de creación errónea (año 0001) y no sale en ningún rango de fechas (PEN-11).
- Los valores de tipo y de estado están mezclados (por ejemplo «ACTIVE» y «abierto»; «derivacion», «osignh», «psicosocial»): se normalizan en el texto que se descarga (DEF-36).
- Un caso puede tener varias remisiones: una fila por remisión (DEF-34).
- Incluye la identificación de la persona (DEC-17).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-31 · Contexto del caso en los descargables 5 a 11; DEF-34 · Una fila por remisión (descargables 5 y 6); DEF-36 · Normalización de valores.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `psychosocial_support` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `follow_up_v2` | Padre (N:1) | Seguimiento que originó la remisión (79 %) |
| `dupla` | Persona / equipo | Dupla psicosocial asignada |
| `security.general_user_profile` | Persona / equipo | Nombre de quien remite y de la profesional |
| `team_contact` | Hija (1:N) | Sesiones y formularios psicosociales de la remisión |
| `contact_attempts` | Hija (1:N) | Intentos de contacto con la persona |
| `imminent_alert` | Hija (1:N) | Alertas de riesgo inminente |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas asociadas |
| `security.department` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.town` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (5)**

- **D5-01 · Rango de fechas · fecha de la remisión** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `psychosocial_support.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha de la remisión»
  - Cobertura (con dato / total): 68 / 68 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 68 remisiones: 67 creadas entre el 18-may-2026 y el 16-dic-2026 y 1 con fecha errónea (año 0001), que quedaría fuera de cualquier rango hasta que se corrija.
- **D5-02 · Tipo de remisión** — Recomendado · Tipo o clase
  - Control: Selección múltiple.
  - Opciones o valores: derivacion = Derivación (64) · osignh = OSIGNH (3) · psicosocial = Psicosocial (1) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `psychosocial_support.type` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Tipo de remisión»
  - Cobertura (con dato / total): 68 / 68 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 64 de 68 son «Derivación».
- **D5-03 · Estado de la remisión** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: abierto = Abierto (12) · en_gestion = En gestión (31) · en_devolucion = En devolución (4) · cerrado = Cerrado (16) · ACTIVE = ACTIVE (valor heredado; no está en la lista de la pantalla) (5) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `psychosocial_support.status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado de la remisión»
  - Cobertura (con dato / total): 68 / 68 (100 %)
  - Existe hoy en la plataforma: Sí · Psicosocial (estado de la remisión)
  - Sensibilidad: General
  - Observaciones: El valor heredado «ACTIVE» (5 remisiones) no está en la lista de la pantalla: conviene normalizarlo.
- **D5-04 · Equipo que remite** — Recomendado · Equipo y personas que atienden
  - Control: Selección múltiple.
  - Opciones o valores: Riesgo bajo (12) · Riesgo alto (9) · Supervisor (6) · SIN_EQUIPO = Sin equipo (6) · (Sin dato: 35) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `psychosocial_support.submitted_by_team` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Equipo que remite»
  - Cobertura (con dato / total): 33 / 68 (49 %)
  - Existe hoy en la plataforma: Sí · Psicosocial (equipo remitente)
  - Sensibilidad: General
  - Observaciones: 35 de 68 remisiones no tienen equipo.
- **D5-12 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (psychosocial_support.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Columnas del archivo (43)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `psychosocial_support.case_id` | Principal | Texto | Esencial |  | 66 / 66 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · La remisión** (12 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID de la remisión | `psychosocial_support.id` | Principal | Texto | Esencial |  | 66 / 66 (100 %) |  |
| 11 | Tipo de remisión | `psychosocial_support.type` | Principal | Lista (texto completo) · derivacion (63) · osignh (2) · psicosocial (1) | Esencial |  | 66 / 66 (100 %) |  |
| 12 | Estado de la remisión | `psychosocial_support.status` | Principal | Lista (texto completo) · en_gestion (30) · cerrado (16) · abierto (11) · ACTIVE (5) · en_devolucion (4) | Esencial |  | 66 / 66 (100 %) | «ACTIVE» y «abierto» parecen el mismo estado: normalizar. |
| 13 | Fecha de la remisión | `psychosocial_support.created_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 66 / 66 (100 %) |  |
| 14 | Última actualización | `psychosocial_support.updated_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 66 / 66 (100 %) |  |
| 15 | Equipo que remite | `psychosocial_support.submitted_by_team` | Principal | Texto | Recomendada |  | 32 / 66 (48 %) |  |
| 16 | Funcionario/a que remite | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `psychosocial_support.submitted_by` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 31 / 66 (47 %) |  |
| 17 | N.º del seguimiento de origen | `follow_up_v2.sequence_number` | Padre (N:1) | Número | Recomendada |  | 52 / 66 (79 %) | Vía psychosocial_support.follow_up_id. |
| 18 | Fecha del seguimiento de origen | `follow_up_v2.completed_at` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | — |  |
| 19 | Criterios de remisión | `psychosocial_support.referral_criteria` | Principal | Texto | Recomendada |  | 8 / 66 (12 %) |  |
| 20 | Evidencia de la remisión | `psychosocial_support.referral_evidence` | Principal | Texto | Opcional |  | 3 / 66 (4,5 %) |  |
| 21 | Notas | `psychosocial_support.notes` | Principal | Texto | Recomendada |  | 9 / 66 (14 %) |  |

**Bloque · Atención asignada** (10 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 22 | Dupla asignada | `dupla.name` | Persona / equipo | Texto | Recomendada |  | 15 / 66 (23 %) | Vía psychosocial_support.dupla_id = dupla.id. |
| 23 | Profesional psicosocial asignado/a | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `psychosocial_support.professional_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 45 / 66 (68 %) |  |
| 24 | Psicóloga/o de la dupla | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `dupla.psychologist_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | — |  |
| 25 | Trabajador/a social de la dupla | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `dupla.social_worker_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | — |  |
| 26 | ¿Ya se hizo el primer contacto? | `psychosocial_support.ya_hizo_primer_contacto` | Principal | Sí / No | Recomendada |  | 66 / 66 (100 %) |  |
| 27 | ¿Ya se hizo la primera atención? | `psychosocial_support.ya_hizo_primera_atencion` | Principal | Sí / No | Recomendada |  | 66 / 66 (100 %) |  |
| 28 | N.º de sesiones (campo de la remisión) | `psychosocial_support.session_count` | Principal | Número | Opcional |  | 66 / 66 (100 %) |  |
| 29 | Preferencia de horario | `psychosocial_support.schedule_preference` | Principal | Texto | Opcional |  | 4 / 66 (6,1 %) |  |
| 30 | Fecha programada de la gestión | `psychosocial_support.scheduled_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 8 / 66 (12 %) |  |
| 31 | Próximo intento de contacto | `psychosocial_support.next_contact_attempt_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 1 / 66 (1,5 %) |  |

**Bloque · Gestión psicosocial (resumen de las sesiones e intentos)** (12 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 32 | Sesiones registradas (n) | count(`team_contact.id`) donde `team_contact.psicosocial_id` = `psychosocial_support.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 33 | Sesiones completadas (n) | count(`team_contact.id`) donde `team_contact.is_completed` = verdadero | Hija (1:N) | Número | Recomendada |  | — |  |
| 34 | Fecha de la primera sesión realizada | min(`team_contact.completed_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — |  |
| 35 | Fecha de la última sesión realizada | max(`team_contact.completed_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — |  |
| 36 | Tipo de la última sesión | `team_contact.session_type` | Hija (1:N) | Lista (texto completo) · PRIMER_CONTACTO · PRIMERA_ATENCION · ATENCION_PSICOSOCIAL · CIERRE… | Recomendada |  | — |  |
| 37 | ¿Tiene sesión de cierre? | `team_contact.session_type` = CIERRE o CIERRE_NO_CONSENTIMIENTO | Hija (1:N) | Sí / No | Recomendada |  | — |  |
| 38 | Intentos de contacto (n) | count(`contact_attempts.id`) donde `contact_attempts.psicosocial_id` = `psychosocial_support.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 39 | Intentos contestados (n) | count(`contact_attempts.id`) donde `contact_attempts.was_answered` = verdadero | Hija (1:N) | Número | Recomendada |  | — |  |
| 40 | ¿La persona dio su consentimiento? | `contact_attempts.consent_given` | Hija (1:N) | Sí / No | Recomendada |  | 80 / 204 (39 %) | Último valor registrado; 80 de 204 intentos tienen respuesta. |
| 41 | Fecha del último intento | max(`contact_attempts.attempt_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | — |  |
| 42 | Alertas de riesgo inminente (n) | count(`imminent_alert.id`) donde `imminent_alert.referral_id` = `psychosocial_support.id` | Hija (1:N) | Número | Opcional |  | — | Solo 5 alertas en total. |
| 43 | Tareas asociadas (n) | count(`case_task.id`) donde `case_task.psychosocial_support_id` = `psychosocial_support.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |

**Pendientes relacionados**

- **PC-28** (Por defecto; DEF-36) — Normalizar tipos y estados («ACTIVE» / «abierto»).
- **PC-29** (Abierto; PEN-12) — ¿«derivacion» es el tipo estándar y «osignh» / «psicosocial» son excepciones?
- **PC-30** (Cerrado; DEC-17) — Decidir si la remisión incluye la identificación de la persona o solo el código de caso.

### 10.6 Descargable 6 · Remisiones a Medidas de emergencia

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `emergency_measure_referral` |
| Cada fila es… | 1 fila por remisión a medidas de emergencia |
| Registros (16-dic-2026) | 92 |
| Fecha base del rango | `emergency_measure_referral.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `remisiones_medidas_emergencia_AAAAMMDD_HHMMSS.csv` |
| Columnas | 38 (7 esenciales · 17 recomendadas · 14 opcionales) |
| Datos personales | 6 identificables · 0 sensibles |
| Filtros en la v1 | 5 (1 obligatorio · 4 recomendados); no publicados: 9 |

Remisiones a medidas de emergencia (`emergency_measure_referral`). Una fila por remisión. No existe un «formulario de medidas de emergencia»: la remisión es el pedido y cada medida concreta se descarga en el descargable 9.

- 92 remisiones en 18 estados distintos (13 con 3 registros o menos): se agrupan por etapa manteniendo el detalle (DEF-21).
- 17 remisiones son datos de prueba (equipo «seed-rme») y salen solo con la casilla «Incluir datos de prueba» (DEF-13).
- El bloque de revisión (profesional, concepto, resultado, fecha) solo se llena en cerca del 25 % de los casos.
- Las medidas se resumen en columnas (conteos) y su detalle sale en el descargable 9 (DEF-34).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-13 · Borradores y datos de prueba; DEF-21 · Estados de la remisión a medidas de emergencia; DEF-34 · Una fila por remisión (descargables 5 y 6).

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `emergency_measure_referral` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `follow_up_v2` | Padre (N:1) | Seguimiento que originó la remisión (76 %) |
| `form_submission` | Formulario dinámico | Formulario de caracterización (9 %) |
| `security.general_user_profile` | Persona / equipo | Quién remite, revisa y es asignado |
| `emergency_measure` | Hija (1:N) | Medidas concretas que salen de la remisión (86 % de las 198 medidas) |
| `emergency_measure_event` | Hija (1:N) | Historial de eventos de las medidas (138) |
| `imminent_alert` | Hija (1:N) | Alertas de riesgo inminente |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas asociadas |
| `security.department` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.town` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (5)**

- **D6-01 · Rango de fechas · registro de la remisión en la plataforma** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `emergency_measure_referral.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha de registro en la plataforma»
  - Cobertura (con dato / total): 92 / 92 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 92 remisiones registradas entre el 14-sep-2026 y el 16-dic-2026. La «fecha de la remisión» (referred_at) es una fecha sin hora y coincide con el día de registro (hora de Colombia) en las 92 remisiones.
- **D6-02 · Estado de la remisión** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: pendiente_de_revision = Pendiente de revisión (30) · riesgo_inminente_por_decidir_via = Riesgo inminente: por decidir vía (14) · asignada = Asignada (12) · en_seguimiento = En seguimiento (9) · descartada = Descartada (4) · … (18 opciones en total; ver «Valores de listas») (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `emergency_measure_referral.status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado de la remisión»
  - Cobertura (con dato / total): 92 / 92 (100 %)
  - Existe hoy en la plataforma: Sí · Remisiones a medidas de emergencia (estado)
  - Sensibilidad: General
  - Observaciones: 18 estados distintos; 30 remisiones esperan revisión y 14 están en «riesgo inminente: por decidir vía». Conviene agrupar los 4 estados «Riesgo inminente…» bajo un solo encabezado en la pantalla.
- **D6-03 · Urgencia** — Recomendado · Riesgo y urgencia
  - Control: Selección única.
  - Opciones o valores: normal = Normal (63) · riesgo_inminente = Riesgo inminente (29) (lista completa en el Apéndice A)
  - Cómo se aplica: Igual al valor elegido; «Todos» = sin restricción.
  - Campo fuente: `emergency_measure_referral.urgency` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Urgencia»
  - Cobertura (con dato / total): 92 / 92 (100 %)
  - Existe hoy en la plataforma: Sí · Remisiones a medidas de emergencia (urgencia)
  - Sensibilidad: General
  - Observaciones: 29 de 92 son de riesgo inminente.
- **D6-06 · Equipo que remite** — Recomendado · Equipo y personas que atienden
  - Control: Selección múltiple.
  - Opciones o valores: Riesgo bajo (45) · Riesgo alto (11) · SIN_EQUIPO = Sin equipo (1) · seed-rme = seed-rme (parece dato de prueba) (17) · (Sin dato: 18) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `emergency_measure_referral.submitted_by_team` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Equipo que remite»
  - Cobertura (con dato / total): 74 / 92 (80 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 17 remisiones tienen el equipo «seed-rme», que parece dato de prueba: se propone excluirlas por defecto (ver Reglas).
- **D6-11 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (emergency_measure_referral.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Columnas del archivo (38)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `emergency_measure_referral.case_id` | Principal | Texto | Esencial |  | 89 / 89 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · La remisión** (11 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID de la remisión | `emergency_measure_referral.id` | Principal | Texto | Esencial |  | 89 / 89 (100 %) |  |
| 11 | Fecha de la remisión | `emergency_measure_referral.referred_at` | Principal | Fecha (AAAA-MM-DD) | Esencial |  | 89 / 89 (100 %) |  |
| 12 | Estado de la remisión | `emergency_measure_referral.status` | Principal | Lista (texto completo) · 14 estados distintos (catálogo del backend) | Esencial |  | 89 / 89 (100 %) |  |
| 13 | Urgencia | `emergency_measure_referral.urgency` | Principal | Lista (texto completo) · normal (60) · riesgo_inminente (29) | Esencial |  | 89 / 89 (100 %) |  |
| 14 | Motivo de la remisión | `emergency_measure_referral.reason` | Principal | Texto | Recomendada |  | 17 / 89 (19 %) |  |
| 15 | Equipo que remite | `emergency_measure_referral.submitted_by_team` | Principal | Texto | Recomendada |  | 74 / 89 (83 %) |  |
| 16 | Funcionario/a que remite | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `emergency_measure_referral.submitted_by` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 87 / 89 (98 %) |  |
| 17 | N.º del seguimiento de origen | `follow_up_v2.sequence_number` | Padre (N:1) | Número | Recomendada |  | 68 / 89 (76 %) | Vía emergency_measure_referral.follow_up_id. |
| 18 | Formulario de caracterización diligenciado | `emergency_measure_referral.characterization_submission_id` | Formulario dinámico | Sí / No | Opcional |  | 8 / 89 (9,0 %) |  |
| 19 | Fecha de registro en la plataforma | `emergency_measure_referral.created_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 89 / 89 (100 %) |  |
| 20 | Última actualización | `emergency_measure_referral.updated_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 89 / 89 (100 %) |  |

**Bloque · Asignación y revisión** (6 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 21 | Funcionario/a asignado/a | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `emergency_measure_referral.assigned_agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 34 / 89 (38 %) |  |
| 22 | Comentario de asignación | `emergency_measure_referral.assignment_comment` | Principal | Texto | Opcional |  | 5 / 89 (5,6 %) |  |
| 23 | Profesional que revisa | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `emergency_measure_referral.review_professional_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 22 / 89 (25 %) |  |
| 24 | Resultado de la revisión | `emergency_measure_referral.review_result` | Principal | Lista (texto completo) | Recomendada |  | 22 / 89 (25 %) |  |
| 25 | Concepto de la revisión | `emergency_measure_referral.review_concept` | Principal | Texto | Recomendada |  | 22 / 89 (25 %) |  |
| 26 | Fecha de la revisión | `emergency_measure_referral.review_date` | Principal | Fecha (AAAA-MM-DD) | Recomendada |  | 22 / 89 (25 %) |  |

**Bloque · Medidas que salen de la remisión (resumen)** (12 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 27 | Medidas de emergencia (n) | count(`emergency_measure.id`) donde `emergency_measure.referral_id` = `emergency_measure_referral.id` | Hija (1:N) | Número | Esencial |  | — |  |
| 28 | Tipos de medida solicitados | `emergency_measure.type` (valores distintos) | Hija (1:N) | Lista múltiple (texto completo) · alojamiento · transporte · alimentación · vestuario · apoyo psicológico · otras · casa de acogida · medida de protección · aseo · botón de pánico | Esencial |  | — |  |
| 29 | Medidas activas (n) | count(`emergency_measure.id`) donde `emergency_measure.status` = ACTIVE | Hija (1:N) | Número | Recomendada |  | — |  |
| 30 | Medidas entregadas (n) | count(`emergency_measure.id`) donde `emergency_measure.status` = ENTREGADA | Hija (1:N) | Número | Recomendada |  | — |  |
| 31 | Medidas cerradas (n) | count(`emergency_measure.id`) donde `emergency_measure.status` = CLOSED | Hija (1:N) | Número | Recomendada |  | — |  |
| 32 | Avance promedio de las medidas (%) | avg(`emergency_measure.progress_percent`) | Hija (1:N) | Número | Recomendada |  | — |  |
| 33 | Valor total cotizado | sum(`emergency_measure.quoted_value`) | Hija (1:N) | Número (COP) | Opcional |  | 14 / 198 (7,1 %) | Solo 14 de 198 medidas tienen valor cotizado. |
| 34 | Eventos registrados (n) | count(`emergency_measure_event.id`) donde `emergency_measure_event.referral_id` = `emergency_measure_referral.id` | Hija (1:N) | Número | Opcional |  | — |  |
| 35 | Fecha del último evento | max(`emergency_measure_event.created_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — |  |
| 36 | Tipo del último evento | `emergency_measure_event.type` | Hija (1:N) | Lista (texto completo) · cotizacion_enviada · cotizacion · avance · otorgada · comentario | Opcional |  | — |  |
| 37 | Alertas de riesgo inminente (n) | count(`imminent_alert.id`) donde `imminent_alert.referral_id` = `emergency_measure_referral.id` | Hija (1:N) | Número | Opcional |  | — |  |
| 38 | Tareas asociadas (n) | count(`case_task.id`) donde `case_task.emergency_measure_referral_id` = `emergency_measure_referral.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |

**Pendientes relacionados**

- **PC-31** (Por defecto; DEF-16, DEF-21) — Catálogo de los 14 estados de la remisión (falta etiqueta en español).
- **PC-32** (Por defecto; DEF-34) — ¿Las medidas se descargan en columnas resumen (aquí) o solo en el descargable 9?
- **PC-33** (Por defecto; DEF-34) — Un caso puede tener varias remisiones: confirmar que se quiere una fila por remisión y no por caso.
- **PF-27** (Por defecto; DEF-21) — Estados de la remisión a medidas de emergencia: ¿Se agrupan los 18 estados en pocos grupos?

### 10.7 Descargable 7 · Notificaciones

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `entity_letter` |
| Cada fila es… | 1 fila por oficio a una entidad |
| Registros (16-dic-2026) | 235 |
| Fecha base del rango | `entity_letter.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `notificaciones_AAAAMMDD_HHMMSS.csv` |
| Columnas | 43 (8 esenciales · 17 recomendadas · 18 opcionales) |
| Datos personales | 10 identificables · 0 sensibles |
| Filtros en la v1 | 5 (1 obligatorio · 4 recomendados); no publicados: 10 |

Oficios o notificaciones a una entidad (`entity_letter`). Una fila por oficio. El nombre «Notificaciones» por confirmar con el cliente (PEN-08).

- 235 oficios. 89 (38 %) no tienen entidad asociada y solo 18 tienen respuesta.
- El oficio pasa por estados (por proyectar, para revisar, aprobación jurídica, radicado, respondido) y cada estado tiene su responsable.
- La fecha de radicación no existe como columna: solo se puede inferir del historial (`case_timeline_event`) (PC-35).
- Solo 94 de 235 oficios tienen ubicación de la entidad (el departamento como identificador interno y el municipio como código DIVIPOLA) (PC-36).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-31 · Contexto del caso en los descargables 5 a 11.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `entity_letter` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `barrier_v2` | Padre (N:1) | Barrera que motiva el oficio (79 %) |
| `entity_branch` | Padre (N:1) | Sede de la entidad destinataria (62 %) |
| `entity` | Padre (N:1) | Entidad: nombre, sector y plazo de respuesta |
| `security.department` | Ubicación | Ubicación de la entidad (40 %) |
| `security.general_user_profile` | Persona / equipo | Quién gestiona, registra, revisa y radica |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas del flujo del oficio |
| `case_timeline_event` | Transversal (tareas / línea de tiempo) | Hitos del oficio en la línea de tiempo |
| `security.town` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (5)**

- **D7-01 · Rango de fechas · fecha de creación del oficio** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `entity_letter.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha de creación del oficio»
  - Cobertura (con dato / total): 235 / 235 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 235 oficios creados entre el 10-jun-2026 y el 14-dic-2026.
- **D7-02 · Estado del oficio** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: por_proyectar = Por proyectar (141) · para_revisar = Para revisar (46) · en_correccion = En corrección (16) · aprobacion_juridica = Aprobación jurídica (9) · para_radicar = Para radicar (0) · radicado = Radicado (5) · respondido = Respondido (18) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `entity_letter.state` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado del oficio»
  - Cobertura (con dato / total): 235 / 235 (100 %)
  - Existe hoy en la plataforma: Sí · Oficios (estado)
  - Sensibilidad: General
  - Observaciones: 141 de 235 oficios siguen «Por proyectar»; «Para radicar» existe pero hoy no tiene oficios.
- **D7-04 · Sector de la entidad** — Recomendado · Entidad y sector
  - Control: Selección múltiple.
  - Opciones o valores: js = Justicia (76) · he = Salud (36) · pt = Protección (30) · os = Otros sectores (2) · ot = Otro (2) · (Sin dato: 89) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `entity.entity_sector · entity_letter.entity_branch_id · entity_branch.entity_id` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Sector de la entidad»
  - Cobertura (con dato / total): 146 / 235 (62 %)
  - Existe hoy en la plataforma: Parcial: «Oficios» ya filtra por entidad
  - Sensibilidad: General
  - Observaciones: 89 de 235 oficios (38 %) no tienen entidad asociada.
- **D7-05 · Entidad** — Recomendado · Entidad y sector
  - Control: Lista con búsqueda.
  - Opciones o valores: 11 entidades con oficios (51 en el catálogo); lista con búsqueda
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `entity.entity_name · entity_letter.entity_branch_id` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Entidad»
  - Cobertura (con dato / total): 146 / 235 (62 %)
  - Existe hoy en la plataforma: Sí · Oficios (entidad)
  - Sensibilidad: General
- **D7-12 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (entity_letter.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Columnas del archivo (43)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `entity_letter.case_id` | Principal | Texto | Esencial |  | 235 / 235 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · El oficio** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID del oficio | `entity_letter.id` | Principal | Texto | Esencial |  | 235 / 235 (100 %) |  |
| 11 | Estado del oficio | `entity_letter.state` | Principal | Lista (texto completo) · por_proyectar (141) · para_revisar (46) · respondido (18) · en_correccion (16) · aprobacion_juridica (9) · radicado (5) | Esencial |  | 235 / 235 (100 %) |  |
| 12 | Prioridad | `entity_letter.priority` | Principal | Lista (texto completo) | Esencial |  | 235 / 235 (100 %) |  |
| 13 | Fecha de creación del oficio | `entity_letter.created_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 235 / 235 (100 %) |  |
| 14 | Última actualización | `entity_letter.updated_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 235 / 235 (100 %) |  |
| 15 | Asunto | `entity_letter.subject` | Principal | Texto | Recomendada |  | 92 / 235 (39 %) |  |
| 16 | Motivo de corrección | `entity_letter.reason_correction` | Principal | Texto | Recomendada |  | 24 / 235 (10 %) | Solo en oficios en corrección. |
| 17 | Enlace al documento | `entity_letter.url_kofax` | Principal | URL | Opcional |  | 88 / 235 (37 %) | Enlace interno al documento en Kofax: confirmar si se publica. |

**Bloque · Entidad destinataria** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 18 | Entidad | COALESCE(`entity.entity_name`, `entity_letter.entidad`) | Padre (N:1) | Texto | Esencial |  | — | entity_letter.entidad es texto libre (37 %); entity.entity_name sale de la sede enlazada (62 %). |
| 19 | Sede de la entidad | `entity_branch.entity_branch_name` | Padre (N:1) | Texto | Recomendada |  | 146 / 235 (62 %) |  |
| 20 | Sector de la entidad | `entity.entity_sector` | Padre (N:1) | Lista (texto completo) · he = Salud · js = Justicia · pt = Protección · pm = Ministerio Público · os = Otros sectores | Recomendada |  | — |  |
| 21 | Plazo de respuesta de la entidad (días) | `entity.entity_response_time` | Padre (N:1) | Número | Recomendada |  | — |  |
| 22 | Dependencia o funcionario/a destinatario | `entity_letter.official_dependency` | Principal | Texto | Recomendada |  | 92 / 235 (39 %) |  |
| 23 | Departamento de la entidad | `entity_letter.department_id + security.department.department_name` | Ubicación | Texto | Recomendada |  | 94 / 235 (40 %) | Confirmar si department_id guarda el id o el código. |
| 24 | Municipio de la entidad | `entity_letter.town_id + security.town.town_name` | Ubicación | Texto | Recomendada |  | 94 / 235 (40 %) |  |
| 25 | Correo de la entidad | `entity_letter.correo_entidad` | Principal | Texto | Opcional | Identificable | 22 / 235 (9,4 %) |  |

**Bloque · Barrera asociada** (3 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 26 | Sector de la barrera | `barrier_v2.sector` | Padre (N:1) | Lista (texto completo) | Recomendada |  | 186 / 235 (79 %) | Vía entity_letter.barrier_id = barrier_v2.id. |
| 27 | Estado de la barrera | `barrier_v2.status` | Padre (N:1) | Lista (texto completo) | Opcional |  | 186 / 235 (79 %) |  |
| 28 | Fecha de la barrera | `barrier_v2.barrier_date` | Padre (N:1) | Fecha (AAAA-MM-DD) | Opcional |  | 186 / 235 (79 %) |  |

**Bloque · Responsables del flujo** (5 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 29 | Funcionario/a que gestiona | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `entity_letter.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 225 / 235 (96 %) |  |
| 30 | Registrado por | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `entity_letter.register_by` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 93 / 235 (40 %) |  |
| 31 | Revisado por | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `entity_letter.review_by` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 32 / 235 (14 %) |  |
| 32 | Radicado por | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `entity_letter.radicado_by` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 22 / 235 (9,4 %) |  |
| 33 | Revisó la respuesta | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `entity_letter.response_review_by` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 18 / 235 (7,7 %) |  |

**Bloque · Radicación y respuesta** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 34 | Número de radicado | `entity_letter.numero_radicado` | Principal | Texto | Esencial |  | 22 / 235 (9,4 %) |  |
| 35 | Asunto del radicado | `entity_letter.asunto_radicado` | Principal | Texto | Opcional |  | 22 / 235 (9,4 %) |  |
| 36 | Fecha de radicación | `case_timeline_event.date` | Transversal (tareas / línea de tiempo) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — | No hay columna propia. Se infiere del evento de «radicado» en la línea de tiempo (case_timeline_event.entity_letter_id) o se agrega el campo. |
| 37 | Fecha de respuesta de la entidad | `entity_letter.response_date` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 18 / 235 (7,7 %) |  |
| 38 | Asunto de la respuesta | `entity_letter.asunto_respuesta` | Principal | Texto | Opcional |  | 18 / 235 (7,7 %) |  |
| 39 | Correo del remitente de la respuesta | `entity_letter.correo_remitente` | Principal | Texto | Opcional | Identificable | 18 / 235 (7,7 %) |  |
| 40 | Días hasta la respuesta | `entity_letter.response_date` - `entity_letter.created_at` | Derivada (cálculo) | Número | Recomendada |  | — |  |
| 41 | ¿Respondió dentro del plazo? | `entity_letter.response_date` vs `entity.entity_response_time` | Derivada (cálculo) | Sí / No | Recomendada |  | — |  |

**Bloque · Tareas e historial (resumen)** (2 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 42 | Tareas del oficio (n) | count(`case_task.id`) donde `case_task.entity_letter_id` = `entity_letter.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |
| 43 | Hitos en la línea de tiempo (n) | count(`case_timeline_event.id`) donde `case_timeline_event.entity_letter_id` = `entity_letter.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |

**Pendientes relacionados**

- **PC-34** (Abierto; PEN-08) — Confirmar con el cliente que «Notificaciones» = oficios a entidades (entity_letter).
- **PC-35** (Abierto; PEN-12) — La fecha de radicación no se guarda: ¿se infiere del historial o se agrega el campo?
- **PC-36** (Abierto; PEN-12) — Confirmar si department_id / city_id / town_id guardan ids o códigos DIVIPOLA.
- **PF-17** (No aplica en v1; PEN-11) — Fecha de respuesta de los oficios: ¿Se corrige la fecha de respuesta anterior a la creación del oficio?

### 10.8 Descargable 8 · Formularios psicosociales

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `team_contact` |
| Cada fila es… | 1 fila por sesión psicosocial (`team_contact`); un archivo por formulario |
| Registros (16-dic-2026) | 298 sesiones el 16-dic; 232 tienen formulario y se reparten en los cuatro archivos |
| Fecha base del rango | `team_contact.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `formulario_primer_contacto_AAAAMMDD_HHMMSS.csv`; `formulario_primera_atencion_AAAAMMDD_HHMMSS.csv`; `formulario_atencion_psicosocial_AAAAMMDD_HHMMSS.csv`; `formulario_cierre_psicosocial_AAAAMMDD_HHMMSS.csv` |
| Columnas | Primer Contacto Psicosocial: 85; Primera Atención Psicosocial: 84; Atención Psicosocial: 77; Cierre Psicosocial: 77 |
| Datos personales | Bloque común: 5 identificables · 0 sensibles; preguntas sin clasificar (PEN-05) |
| Filtros en la v1 | 5 (2 obligatorios · 3 recomendados); no publicados: 9 |

Sesiones psicosociales (`team_contact`) con sus respuestas al formulario que usó cada una. Una fila por sesión; un archivo por formulario (DEC-16).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-16 · Formularios psicosociales: un archivo por formulario; DEC-17 · Los archivos incluyen datos personales; DEF-23 · Otros formularios psicosociales; DEF-30 · Descargable 8: una fila por sesión.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `team_contact` | Principal | Entidad principal: define la fila del archivo |
| `psychosocial_support` | Padre (N:1) | Remisión psicosocial a la que pertenece la sesión (100 %) |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `form_submission` | Formulario dinámico | Envío del formulario (77 %) |
| `form` | Formulario dinámico | Nombre del formulario |
| `answer` | Formulario dinámico | Respuesta a cada pregunta (columnas dinámicas, ver hoja 8b) |
| `dupla` | Persona / equipo | Dupla de la sesión (12 %) |
| `security.general_user_profile` | Persona / equipo | Profesional que atendió |
| `barrier_v2` | Hija (1:N) | Barreras registradas desde la sesión (8 % de las barreras) |
| `entity_case_follow_up` | Hija (1:N) | Actualizaciones de ruta registradas en la sesión |
| `entity_case_obligation` | Hija (1:N) | Obligaciones registradas en la sesión |
| `security.department` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.town` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (5)**

- **D8-01 · Rango de fechas · creación de la sesión** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `team_contact.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «(columna nueva sugerida: Fecha de creación de la sesión)»
  - Cobertura (con dato / total): 298 / 298 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 298 sesiones creadas entre el 28-may-2026 y el 15-dic-2026. Se propone esta fecha porque existe en todas; el envío del formulario solo existe en 232 (66 sesiones aún no tienen formulario).
- **D8-02 · Tipo de formulario (define el archivo)** — Obligatorio · Tipo o clase
  - Control: Selección única (obligatoria).
  - Opciones o valores: Primer Contacto Psicosocial (107) · Primera Atención Psicosocial (42) · Atención Psicosocial (40) · Cierre Psicosocial (43) (lista completa en el Apéndice A)
  - Cómo se aplica: Define qué archivo se genera: cada solicitud produce un solo CSV, con las sesiones que usaron ese formulario. Sin valor por defecto: la persona debe elegir uno (DEC-16, DEF-30).
  - Campo fuente: `team_contact.form_id · form.name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Tipo de formulario»
  - Cobertura (con dato / total): 232 / 298 (78 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Las 66 sesiones sin formulario no salen en ningún archivo. El formulario «Cierre de proceso psicosocial» (38 envíos y ninguna sesión) queda fuera de la v1 (PEN-01).
- **D8-03 · Tipo de sesión** — Recomendado · Tipo o clase
  - Control: Selección múltiple.
  - Opciones o valores: PRIMER_CONTACTO = Primer contacto (76) · PRIMERA_ATENCION = Primera atención (38) · ATENCION_PSICOSOCIAL = Atención psicosocial (36) · CIERRE = Cierre (41) · PRIMER_CONTACTO_CON_ATENCION = Primer contacto con atención (28) · CONTACTO_SIN_ATENCION = Contacto sin atención (12) · CIERRE_NO_CONSENTIMIENTO = Cierre por no consentimiento (1) · (Sin dato: 66) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `team_contact.session_type` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Tipo de sesión»
  - Cobertura (con dato / total): 232 / 298 (78 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 66 sesiones no tienen tipo.
- **D8-04 · Estado de la sesión** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: agendada = Agendada (81) · programada = Programada (12) · en_proceso = En proceso (23) · realizado = Realizada (67) · realizada = Realizada (escritura distinta) (1) · cancelada = Cancelada (13) · (Sin dato: 101) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `team_contact.status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado de la sesión»
  - Cobertura (con dato / total): 197 / 298 (66 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: Hay escrituras duplicadas: «realizado» y «realizada», «agendada» y «programada». Se deben normalizar al listar.
- **D8-11 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (team_contact.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Cómo se arman los cuatro archivos**

- Cada sesión usa uno de cuatro formularios distintos (Primer Contacto, Primera Atención, Atención Psicosocial y Cierre Psicosocial). Hay un archivo por formulario (DEC-16).
- Cada solicitud genera un solo CSV; por eso el tipo de formulario es un filtro obligatorio de selección única (D8-02, DEF-30).
- Orden de las columnas de cada archivo: primero las 28 columnas comunes de la sesión, después una columna por cada pregunta no repetida del formulario y al final las 3 columnas con la cantidad de entradas de los bloques repetidos.
- Los bloques repetibles de los formularios (barreras, entidades y obligaciones) no se aplanan: se cuentan, y su detalle sale en los descargables 10 y 11.
- Una pregunta = una columna, con el texto de la pregunta como encabezado. Si el mismo texto se repite en el formulario, el encabezado lleva delante la sección («Sección · Pregunta»).
- El llenado de las columnas comunes se midió sobre todas las sesiones (288 el 15-dic), no por formulario. El «% respondido» de las preguntas es sobre los envíos de ese formulario.

**Archivos**

| Formulario | Archivo | Sesiones (16-dic) | Preguntas del formulario | Columnas propias | Bloques repetibles (se cuentan) | Columnas del archivo |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| Primer Contacto Psicosocial | `formulario_primer_contacto_AAAAMMDD_HHMMSS.csv` | 107 | 76 | 54 | 22 | 85 |
| Primera Atención Psicosocial | `formulario_primera_atencion_AAAAMMDD_HHMMSS.csv` | 42 | 99 | 53 | 46 | 84 |
| Atención Psicosocial | `formulario_atencion_psicosocial_AAAAMMDD_HHMMSS.csv` | 40 | 92 | 46 | 46 | 77 |
| Cierre Psicosocial | `formulario_cierre_psicosocial_AAAAMMDD_HHMMSS.csv` | 43 | 92 | 46 | 46 | 77 |

**Por qué quedan fuera los envíos sin sesión (PEN-01)**

Un envío de formulario (`form_submission`) solo tiene `id`, `form_id` y fechas: no guarda caso ni remisión. La única forma de saber de qué caso es un envío psicosocial es la sesión (`team_contact.form_submission_id` y `team_contact.case_id`). Por eso los envíos sin sesión no se pueden ligar a un caso y no entran en la v1. Medición del 18-dic-2026 (solo conteos; las cifras difieren levemente de las del 16-dic porque la base sigue en uso):

| Formulario | Envíos | Con sesión | Sin sesión (no entran) |
| :--- | ---: | ---: | ---: |
| Primer Contacto Psicosocial | 148 | 108 | 40 |
| Primera Atención Psicosocial | 47 | 42 | 5 |
| Atención Psicosocial | 59 | 40 | 19 |
| Cierre Psicosocial | 67 | 44 | 23 |
| Cierre de proceso psicosocial | 38 | 0 | 38 |
| **Total** | 359 | 234 | 125 |

- 125 envíos no tienen sesión: 38 son del formulario «Cierre de proceso psicosocial» (ninguna sesión lo usa y no tiene una pregunta con el código de caso o de remisión) y 87 son de los cuatro formularios con sesión.
- 66 de las 298 sesiones (22 %) no tienen formulario y tampoco salen en ningún archivo: solo tienen datos de agenda.
- **Corrección frente a una recomendación anterior.** Los libros de trabajo (PF-20 y PC-37) recomendaban una fila por envío, con cinco archivos. Se cambió a una fila por sesión y cuatro archivos al verificar que el envío no guarda el caso; coincide con lo descrito por el responsable de producto (cada sesión usa uno de cuatro formularios, un archivo por formulario).

**Columnas comunes de los cuatro archivos (28 + 3)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `team_contact.case_id` | Principal | Texto | Esencial |  | 288 / 288 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · La sesión** (19 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID de la sesión | `team_contact.id` | Principal | Texto | Esencial |  | 288 / 288 (100 %) |  |
| 11 | Tipo de formulario | `form.name` | Formulario dinámico | Lista (texto completo) | Esencial |  | 222 / 288 (77 %) | Vía team_contact.form_id = form.id. |
| 12 | Tipo de sesión | `team_contact.session_type` | Principal | Lista (texto completo) · PRIMER_CONTACTO (68) · CIERRE (40) · PRIMERA_ATENCION (38) · ATENCION_PSICOSOCIAL (35) · PRIMER_CONTACTO_CON_ATENCION (28) · CONTACTO_SIN_ATENCION (12) · CIERRE_NO_CONSENTIMIENTO (1) | Esencial |  | 222 / 288 (77 %) | 66 sesiones sin tipo (vacío). |
| 13 | ID de la remisión psicosocial | `team_contact.psicosocial_id` | Principal | Texto | Esencial |  | 288 / 288 (100 %) |  |
| 14 | Tipo de la remisión | `psychosocial_support.type` | Padre (N:1) | Lista (texto completo) | Recomendada |  | — |  |
| 15 | Estado de la remisión | `psychosocial_support.status` | Padre (N:1) | Lista (texto completo) | Recomendada |  | — |  |
| 16 | Fecha programada | `team_contact.scheduled_date` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 263 / 288 (91 %) |  |
| 17 | Hora programada | `team_contact.scheduled_time` | Principal | Hora (HH:MM) | Opcional |  | 182 / 288 (63 %) |  |
| 18 | ¿Sesión completada? | `team_contact.is_completed` | Principal | Sí / No | Esencial |  | 288 / 288 (100 %) |  |
| 19 | Estado de la sesión | `team_contact.status` | Principal | Lista (texto completo) | Recomendada |  | 197 / 288 (68 %) |  |
| 20 | Fecha de realización | `team_contact.completed_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 197 / 288 (68 %) |  |
| 21 | Fecha y hora de diligenciamiento del formulario | `form_submission.created_at` | Formulario dinámico | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 222 / 288 (77 %) |  |
| 22 | Profesional que atendió | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `team_contact.professional_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Esencial | Identificable | 141 / 288 (49 %) |  |
| 23 | Dupla | `dupla.name` | Persona / equipo | Texto | Recomendada |  | 35 / 288 (12 %) | Vía team_contact.dupla_id = dupla.id. |
| 24 | Equipo | `team_contact.team` | Principal | Texto | Opcional |  | 25 / 288 (8,7 %) |  |
| 25 | Registrado por | `team_contact.registered_by_name` | Principal | Texto | Opcional | Identificable | 58 / 288 (20 %) |  |
| 26 | ¿Sesión psicosocial? | `team_contact.is_psico_session` | Principal | Sí / No | Opcional |  | 288 / 288 (100 %) |  |
| 27 | Resumen de la sesión | `team_contact.summary` | Principal | Texto | Opcional |  | 5 / 288 (1,7 %) |  |
| 28 | Observaciones | `team_contact.observations` | Principal | Texto | Recomendada |  | 45 / 288 (16 %) |  |

**Columnas de cantidad de entradas (al final de cada archivo)**

Van después de las preguntas propias del formulario, así que su posición cambia de un archivo a otro: son las tres últimas columnas de cada archivo.

| Posición | Encabezado | Fuente en la BD | Relación | Formato | Prioridad | Notas |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Antepenúltima | Barreras registradas en la sesión (n) | count(`barrier_v2.id`) donde `barrier_v2.team_contact_id` = `team_contact.id` | Hija (1:N) | Número | Recomendada | Detalle en el descargable 10. |
| Penúltima | Actualizaciones de ruta registradas en la sesión (n) | count(`entity_case_follow_up.id`) donde `entity_case_follow_up.team_contact_id` = `team_contact.id` | Hija (1:N) | Número | Recomendada | Detalle en el descargable 11. |
| Última | Obligaciones registradas en la sesión (n) | count(`entity_case_obligation.id`) donde `entity_case_obligation.team_contact_id` = `team_contact.id` | Hija (1:N) | Número | Opcional |  |

**Columnas de preguntas de cada formulario**

**Primer Contacto Psicosocial** — 54 columnas de preguntas, 22 preguntas de bloques repetibles que solo se cuentan.

| # | Sección | Encabezado | Tipo de respuesta | Obligatoria | Respuestas / envíos | % respondido | Tratamiento | Prioridad |
| ---: | :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| 1 | Primer contacto | ¿La atención es individual o en dupla? | Selección única | Sí | 101 / 138 | 73 % | Columna propia | Esencial |
| 2 | Primer contacto | ¿Se encuentra en un lugar seguro? | Selección única | Sí | 101 / 138 | 73 % | Columna propia | Esencial |
| 3 | Primer contacto | ¿Se encuentra en riesgo inminente? | Selección única | Sí | 8 / 138 | 6 % | Columna propia | Opcional |
| 4 | Primer contacto | Primer contacto · Describa las acciones realizadas ante la situación de riesgo inminente | Texto | Sí | 4 / 138 | 3 % | Columna propia | Opcional |
| 5 | Primer contacto | ¿Hay voluntariedad para la atención? | Selección única | Sí | 101 / 138 | 73 % | Columna propia | Esencial |
| 6 | Primer contacto | Primer contacto · Plan de orientación | Selección múltiple | No | 24 / 138 | 17 % | Columna propia | Recomendada |
| 7 | Primer contacto | Primer contacto · Compromisos | Texto | Sí | 72 / 138 | 52 % | Columna propia | Esencial |
| 8 | Primer contacto | Primer contacto · Observaciones | Texto | No | 49 / 138 | 36 % | Columna propia | Recomendada |
| 9 | Primer contacto | Primer contacto · Hay nuevos hechos de violencia | Sí / No | Sí | 101 / 138 | 73 % | Columna propia | Esencial |
| 10 | Primer contacto | Primer contacto · Descripción de los hechos | Texto | No | 8 / 138 | 6 % | Columna propia | Opcional |
| 11 | Primer contacto | Primer contacto · Fecha de los hechos | Fecha | No | 8 / 138 | 6 % | Columna propia | Opcional |
| 12 | Primer contacto | Continuar Primera Atención | Sí / No | Sí | 101 / 138 | 73 % | Columna propia | Esencial |
| 13 | Primer contacto | ¿Tiene una orientación sexual e identidad de género no hegemónicas (OSIGHN)? | Selección única | Sí | 30 / 138 | 22 % | Columna propia | Recomendada |
| 14 | Primer contacto | Primer contacto · ¿Agendar nueva sesión? | Selección única | Sí | 3 / 138 | 2 % | Columna propia | Opcional |
| 15 | Primer contacto | Primer contacto · Fecha próxima atención | Fecha | Sí | 16 / 138 | 12 % | Columna propia | Recomendada |
| 16 | Primer contacto | Primer contacto · Hora próxima atención | Hora | Sí | 2 / 138 | 1 % | Columna propia | Opcional |
| 17 | Primer contacto | Desde la atención anterior se han identificado barreras institucionales | Sí / No | Sí | 61 / 138 | 44 % | Columna propia | Recomendada |
| 18 | OSIGHN | ¿Con qué nombre se identifica o prefiere que le llamemos? | Texto | Sí | 6 / 138 | 4 % | Columna propia | Opcional |
| 19 | OSIGHN | ¿Cuáles son los nombres y apellidos que aparecen en su documento de identidad? | Texto | Sí | 6 / 138 | 4 % | Columna propia | Opcional |
| 20 | OSIGHN | ¿Con qué pronombre(es) prefieres que me refiera a ti? | Selección única | Sí | 6 / 138 | 4 % | Columna propia | Opcional |
| 21 | OSIGHN | Identidad de Género | Selección única | Sí | 6 / 138 | 4 % | Columna propia | Opcional |
| 22 | OSIGHN | ¿Cuál? | Texto | Sí | 0 / 138 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 23 | OSIGHN | Sexo asignado al nacer | Selección única | Sí | 6 / 138 | 4 % | Columna propia | Opcional |
| 24 | OSIGHN | Orientación sexual | Selección única | Sí | 6 / 138 | 4 % | Columna propia | Opcional |
| 25 | Primera Atención | Primera Atención · Describa las acciones realizadas ante la situación de riesgo inminente | Texto | Sí | 0 / 138 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 26 | Primera Atención | ¿Qué consentimiento informado se debe mostrar? | Selección única | Sí | 26 / 138 | 19 % | Columna propia | Recomendada |
| 27 | Primera Atención | ¿Acepta el consentimiento informado para la atención psicosocial? | Selección única | Sí | 43 / 138 | 31 % | Columna propia | Recomendada |
| 28 | Primera Atención | Confirmación consentimiento persona de apoyo: ¿Acepta usted, como persona de apoyo, los mi | Selección única | No | 35 / 138 | 25 % | Columna propia | Recomendada |
| 29 | Primera Atención | ¿La persona da su consentimiento para ser contactada de manera posterior con fin de evalua | Selección única | Sí | 41 / 138 | 30 % | Columna propia | Recomendada |
| 30 | Primera Atención | Ingresa por conducta suicida asociada a VBG o VpP | Selección única | Sí | 41 / 138 | 30 % | Columna propia | Recomendada |
| 31 | Primera Atención | Tipo de conducta suicida | Selección única | No | 16 / 138 | 12 % | Columna propia | Recomendada |
| 32 | Primera Atención | Primera Atención · Contenido de la atención | Texto | Sí | 41 / 138 | 30 % | Columna propia | Recomendada |
| 33 | Primera Atención | Primera Atención · Plan de orientación | Selección múltiple | No | 22 / 138 | 16 % | Columna propia | Recomendada |
| 34 | Primera Atención | Plan de trabajo y recomendaciones | Texto | Sí | 41 / 138 | 30 % | Columna propia | Recomendada |
| 35 | Primera Atención | Primera Atención · Compromisos | Texto | Sí | 41 / 138 | 30 % | Columna propia | Recomendada |
| 36 | Primera Atención | Primera Atención · ¿Agendar nueva sesión? | Selección única | Sí | 30 / 138 | 22 % | Columna propia | Recomendada |
| 37 | Primera Atención | Primera Atención · Fecha próxima atención | Fecha | Sí | 28 / 138 | 20 % | Columna propia | Recomendada |
| 38 | Primera Atención | Primera Atención · Hora próxima atención | Hora | Sí | 17 / 138 | 12 % | Columna propia | Recomendada |
| 39 | Primera Atención | Primera Atención · Observaciones | Texto | No | 23 / 138 | 17 % | Columna propia | Recomendada |
| 40 | Primera Atención | Cerrar remisión | Sí / No | Sí | 22 / 138 | 16 % | Columna propia | Recomendada |
| 41 | Derivación a equipos SALVIA | ¿Durante la atención se han generado necesidades que requieran remisión a los equipos SALV | Sí / No | Sí | 25 / 138 | 18 % | Columna propia | Recomendada |
| 42 | Derivación a equipos SALVIA | ¿Cuáles equipos? | Selección múltiple | Sí | 7 / 138 | 5 % | Columna propia | Opcional |
| 43 | Derivación a equipos SALVIA | ¿Cuáles medidas de emergencia? | Selección múltiple | No | 4 / 138 | 3 % | Columna propia | Opcional |
| 44 | Derivación a equipos SALVIA | Criterios de remisión — Atención Hombres | Selección múltiple | No | 0 / 138 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 45 | Derivación a equipos SALVIA | Criterios de remisión — Salvia Dignidad | Selección múltiple | No | 0 / 138 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 46 | Derivación a equipos SALVIA | Criterios de remisión — Estabilización | Selección múltiple | No | 2 / 138 | 1 % | Columna propia | Opcional |
| 47 | Derivación a equipos SALVIA | Describa los elementos que evidencia para realizar la remisión | Texto | Sí | 7 / 138 | 5 % | Columna propia | Opcional |
| 48 | Cierre | Motivo de cierre | Selección única | Sí | 3 / 138 | 2 % | Columna propia | Opcional |
| 49 | Cierre | Cierre · Contenido de la atención | Texto | Sí | 3 / 138 | 2 % | Columna propia | Opcional |
| 50 | Cierre | Cierre · Plan de orientación | Selección múltiple | No | 2 / 138 | 1 % | Columna propia | Opcional |
| 51 | Cierre | Temas trabajados durante la atención | Texto | Sí | 3 / 138 | 2 % | Columna propia | Opcional |
| 52 | Cierre | Cierre · Hay nuevos hechos de violencia | Sí / No | Sí | 3 / 138 | 2 % | Columna propia | Opcional |
| 53 | Cierre | Cierre · Descripción de los hechos | Texto | No | 0 / 138 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 54 | Cierre | Cierre · Fecha de los hechos | Fecha | No | 0 / 138 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |

**Primera Atención Psicosocial** — 53 columnas de preguntas, 46 preguntas de bloques repetibles que solo se cuentan.

| # | Sección | Encabezado | Tipo de respuesta | Obligatoria | Respuestas / envíos | % respondido | Tratamiento | Prioridad |
| ---: | :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| 1 | Contacto Primera Atención | ¿La atención es individual o en dupla? | Selección única | Sí | 21 / 47 | 45 % | Columna propia | Recomendada |
| 2 | Contacto Primera Atención | ¿La llamada fue efectiva? | Selección única | Sí | 21 / 47 | 45 % | Columna propia | Recomendada |
| 3 | Contacto Primera Atención | ¿Se encuentra en un lugar seguro? | Selección única | Sí | 20 / 47 | 43 % | Columna propia | Recomendada |
| 4 | Contacto Primera Atención | ¿Se encuentra en riesgo inminente? | Selección única | Sí | 4 / 47 | 9 % | Columna propia | Opcional |
| 5 | Contacto Primera Atención | Contacto Primera Atención · Hay nuevos hechos de violencia | Sí / No | Sí | 20 / 47 | 43 % | Columna propia | Recomendada |
| 6 | Contacto Primera Atención | Contacto Primera Atención · Descripción de los hechos | Texto | No | 1 / 47 | 2 % | Columna propia | Opcional |
| 7 | Contacto Primera Atención | Contacto Primera Atención · Fecha de los hechos | Fecha | No | 1 / 47 | 2 % | Columna propia | Opcional |
| 8 | Contacto Primera Atención | ¿Es atención o solo contacto? | Selección única | Sí | 21 / 47 | 45 % | Columna propia | Recomendada |
| 9 | Contacto Primera Atención | ¿Tiene una orientación sexual e identidad de género no hegemónicas (OSIGHN)? | Selección única | Sí | 9 / 47 | 19 % | Columna propia | Recomendada |
| 10 | Contacto Primera Atención | Observaciones del contacto | Texto | No | 11 / 47 | 23 % | Columna propia | Recomendada |
| 11 | Contacto Primera Atención | Contacto Primera Atención · ¿Agendar nueva sesión? | Selección única | Sí | 3 / 47 | 6 % | Columna propia | Opcional |
| 12 | Contacto Primera Atención | Fecha nueva | Fecha | No | 1 / 47 | 2 % | Columna propia | Opcional |
| 13 | Contacto Primera Atención | Contacto Primera Atención · Hora próxima atención | Hora | Sí | 1 / 47 | 2 % | Columna propia | Opcional |
| 14 | Contacto Primera Atención | Desde la atención anterior se han identificado barreras institucionales | Sí / No | Sí | 18 / 47 | 38 % | Columna propia | Recomendada |
| 15 | OSIGHN | ¿Con qué nombre se identifica o prefiere que le llamemos? | Texto | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 16 | OSIGHN | ¿Cuáles son los nombres y apellidos que aparecen en su documento de identidad? | Texto | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 17 | OSIGHN | ¿Con qué pronombre(es) prefieres que me refiera a ti? | Selección única | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 18 | OSIGHN | Identidad de Género | Selección única | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 19 | OSIGHN | ¿Cuál? | Texto | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 20 | OSIGHN | Sexo asignado al nacer | Selección única | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 21 | OSIGHN | Orientación sexual | Selección única | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 22 | Identificación de Entidades | ¿Ha puesto en conocimiento de alguna entidad/institución los hechos de violencia reportado | Sí / No | Sí | 15 / 47 | 32 % | Columna propia | Recomendada |
| 23 | Identificación de Entidades | ¿Está usted de acuerdo con que SALVIA realice la activación de la Ruta de Atención? | Selección única | Sí | 14 / 47 | 30 % | Columna propia | Recomendada |
| 24 | Primera Atención | Describa las acciones realizadas ante la situación de riesgo inminente | Texto | Sí | 1 / 47 | 2 % | Columna propia | Opcional |
| 25 | Primera Atención | ¿Qué consentimiento informado se debe mostrar? | Selección única | Sí | 7 / 47 | 15 % | Columna propia | Recomendada |
| 26 | Primera Atención | ¿Acepta el consentimiento informado para la atención psicosocial? | Selección única | Sí | 15 / 47 | 32 % | Columna propia | Recomendada |
| 27 | Primera Atención | Confirmación consentimiento persona de apoyo: ¿Acepta usted, como persona de apoyo, los mi | Selección única | No | 9 / 47 | 19 % | Columna propia | Recomendada |
| 28 | Primera Atención | ¿La persona da su consentimiento para ser contactada de manera posterior con fin de evalua | Selección única | Sí | 14 / 47 | 30 % | Columna propia | Recomendada |
| 29 | Primera Atención | Ingresa por conducta suicida asociada a VBG o VpP | Selección única | Sí | 14 / 47 | 30 % | Columna propia | Recomendada |
| 30 | Primera Atención | Tipo de conducta suicida | Selección única | No | 7 / 47 | 15 % | Columna propia | Recomendada |
| 31 | Primera Atención | Primera Atención · Contenido de la atención | Texto | Sí | 14 / 47 | 30 % | Columna propia | Recomendada |
| 32 | Primera Atención | Primera Atención · Plan de orientación | Selección múltiple | No | 7 / 47 | 15 % | Columna propia | Recomendada |
| 33 | Primera Atención | Plan de trabajo y recomendaciones | Texto | Sí | 14 / 47 | 30 % | Columna propia | Recomendada |
| 34 | Primera Atención | Compromisos | Texto | Sí | 14 / 47 | 30 % | Columna propia | Recomendada |
| 35 | Primera Atención | Primera Atención · ¿Agendar nueva sesión? | Selección única | Sí | 8 / 47 | 17 % | Columna propia | Recomendada |
| 36 | Primera Atención | Fecha próxima atención | Fecha | Sí | 8 / 47 | 17 % | Columna propia | Recomendada |
| 37 | Primera Atención | Primera Atención · Hora próxima atención | Hora | Sí | 2 / 47 | 4 % | Columna propia | Opcional |
| 38 | Primera Atención | Observaciones | Texto | No | 6 / 47 | 13 % | Columna propia | Recomendada |
| 39 | Primera Atención | Cerrar remisión | Sí / No | Sí | 6 / 47 | 13 % | Columna propia | Recomendada |
| 40 | Derivación a equipos SALVIA | ¿Durante la atención se han generado necesidades que requieran remisión a los equipos SALV | Sí / No | Sí | 6 / 47 | 13 % | Columna propia | Recomendada |
| 41 | Derivación a equipos SALVIA | ¿Cuáles equipos? | Selección múltiple | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 42 | Derivación a equipos SALVIA | ¿Cuáles medidas de emergencia? | Selección múltiple | No | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 43 | Derivación a equipos SALVIA | Criterios de remisión — Atención Hombres | Selección múltiple | No | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 44 | Derivación a equipos SALVIA | Criterios de remisión — Salvia Dignidad | Selección múltiple | No | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 45 | Derivación a equipos SALVIA | Criterios de remisión — Estabilización | Selección múltiple | No | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 46 | Derivación a equipos SALVIA | Describa los elementos que evidencia para realizar la remisión | Texto | Sí | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 47 | Cierre | Motivo de cierre | Selección única | Sí | 2 / 47 | 4 % | Columna propia | Opcional |
| 48 | Cierre | Cierre · Contenido de la atención | Texto | Sí | 2 / 47 | 4 % | Columna propia | Opcional |
| 49 | Cierre | Cierre · Plan de orientación | Selección múltiple | No | 1 / 47 | 2 % | Columna propia | Opcional |
| 50 | Cierre | Temas trabajados durante la atención | Texto | Sí | 2 / 47 | 4 % | Columna propia | Opcional |
| 51 | Cierre | Cierre · Hay nuevos hechos de violencia | Sí / No | Sí | 2 / 47 | 4 % | Columna propia | Opcional |
| 52 | Cierre | Cierre · Descripción de los hechos | Texto | No | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 53 | Cierre | Cierre · Fecha de los hechos | Fecha | No | 0 / 47 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |

**Atención Psicosocial** — 46 columnas de preguntas, 46 preguntas de bloques repetibles que solo se cuentan.

| # | Sección | Encabezado | Tipo de respuesta | Obligatoria | Respuestas / envíos | % respondido | Tratamiento | Prioridad |
| ---: | :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| 1 | Contacto Atención Psicosocial | ¿La atención es individual o en dupla? | Selección única | Sí | 33 / 58 | 57 % | Columna propia | Esencial |
| 2 | Contacto Atención Psicosocial | ¿La llamada fue efectiva? | Selección única | Sí | 33 / 58 | 57 % | Columna propia | Esencial |
| 3 | Contacto Atención Psicosocial | ¿Se encuentra en un lugar seguro? | Selección única | Sí | 27 / 58 | 47 % | Columna propia | Recomendada |
| 4 | Contacto Atención Psicosocial | ¿Se encuentra en riesgo inminente? | Selección única | Sí | 2 / 58 | 3 % | Columna propia | Opcional |
| 5 | Contacto Atención Psicosocial | Describa las acciones realizadas ante la situación de riesgo inminente | Texto | Sí | 1 / 58 | 2 % | Columna propia | Opcional |
| 6 | Contacto Atención Psicosocial | Contacto Atención Psicosocial · Hay nuevos hechos de violencia | Sí / No | Sí | 27 / 58 | 47 % | Columna propia | Recomendada |
| 7 | Contacto Atención Psicosocial | Contacto Atención Psicosocial · Descripción de los hechos | Texto | No | 7 / 58 | 12 % | Columna propia | Recomendada |
| 8 | Contacto Atención Psicosocial | Contacto Atención Psicosocial · Fecha de los hechos | Fecha | No | 7 / 58 | 12 % | Columna propia | Recomendada |
| 9 | Contacto Atención Psicosocial | ¿Es atención o solo contacto? | Selección única | Sí | 33 / 58 | 57 % | Columna propia | Esencial |
| 10 | Contacto Atención Psicosocial | ¿Tiene una orientación sexual e identidad de género no hegemónicas (OSIGHN)? | Selección única | Sí | 9 / 58 | 16 % | Columna propia | Recomendada |
| 11 | Contacto Atención Psicosocial | Observaciones del contacto | Texto | No | 13 / 58 | 22 % | Columna propia | Recomendada |
| 12 | Contacto Atención Psicosocial | Contacto Atención Psicosocial · ¿Agendar nueva sesión? | Selección única | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 13 | Contacto Atención Psicosocial | Fecha nueva | Fecha | No | 8 / 58 | 14 % | Columna propia | Recomendada |
| 14 | Contacto Atención Psicosocial | Contacto Atención Psicosocial · Hora próxima atención | Hora | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 15 | Contacto Atención Psicosocial | Desde la atención anterior se han identificado barreras institucionales | Sí / No | Sí | 25 / 58 | 43 % | Columna propia | Recomendada |
| 16 | OSIGHN | ¿Con qué nombre se identifica o prefiere que le llamemos? | Texto | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 17 | OSIGHN | ¿Cuáles son los nombres y apellidos que aparecen en su documento de identidad? | Texto | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 18 | OSIGHN | ¿Con qué pronombre(es) prefieres que me refiera a ti? | Selección única | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 19 | OSIGHN | Identidad de Género | Selección única | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 20 | OSIGHN | ¿Cuál? | Texto | Sí | 0 / 58 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 21 | OSIGHN | Sexo asignado al nacer | Selección única | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 22 | OSIGHN | Orientación sexual | Selección única | Sí | 4 / 58 | 7 % | Columna propia | Opcional |
| 23 | Identificación de Entidades | ¿Ha puesto en conocimiento de alguna entidad/institución los hechos de violencia reportado | Sí / No | Sí | 19 / 58 | 33 % | Columna propia | Recomendada |
| 24 | Identificación de Entidades | ¿Está usted de acuerdo con que SALVIA realice la activación de la Ruta de Atención? | Selección única | Sí | 19 / 58 | 33 % | Columna propia | Recomendada |
| 25 | Atención Psicosocial | Atención Psicosocial · Contenido de la atención | Texto | Sí | 22 / 58 | 38 % | Columna propia | Recomendada |
| 26 | Atención Psicosocial | Atención Psicosocial · Plan de orientación | Selección múltiple | No | 8 / 58 | 14 % | Columna propia | Recomendada |
| 27 | Atención Psicosocial | Compromisos | Texto | Sí | 22 / 58 | 38 % | Columna propia | Recomendada |
| 28 | Atención Psicosocial | Atención Psicosocial · ¿Agendar nueva sesión? | Selección única | Sí | 12 / 58 | 21 % | Columna propia | Recomendada |
| 29 | Atención Psicosocial | Fecha próxima atención | Fecha | Sí | 17 / 58 | 29 % | Columna propia | Recomendada |
| 30 | Atención Psicosocial | Atención Psicosocial · Hora próxima atención | Hora | Sí | 7 / 58 | 12 % | Columna propia | Recomendada |
| 31 | Atención Psicosocial | Observaciones | Texto | No | 8 / 58 | 14 % | Columna propia | Recomendada |
| 32 | Atención Psicosocial | Cerrar remisión | Sí / No | Sí | 8 / 58 | 14 % | Columna propia | Recomendada |
| 33 | Derivación a equipos SALVIA | ¿Durante la atención se han generado necesidades que requieran remisión a los equipos SALV | Sí / No | Sí | 7 / 58 | 12 % | Columna propia | Recomendada |
| 34 | Derivación a equipos SALVIA | ¿Cuáles equipos? | Selección múltiple | Sí | 1 / 58 | 2 % | Columna propia | Opcional |
| 35 | Derivación a equipos SALVIA | ¿Cuáles medidas de emergencia? | Selección múltiple | No | 1 / 58 | 2 % | Columna propia | Opcional |
| 36 | Derivación a equipos SALVIA | Criterios de remisión — Atención Hombres | Selección múltiple | No | 1 / 58 | 2 % | Columna propia | Opcional |
| 37 | Derivación a equipos SALVIA | Criterios de remisión — Salvia Dignidad | Selección múltiple | No | 0 / 58 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 38 | Derivación a equipos SALVIA | Criterios de remisión — Estabilización | Selección múltiple | No | 1 / 58 | 2 % | Columna propia | Opcional |
| 39 | Derivación a equipos SALVIA | Describa los elementos que evidencia para realizar la remisión | Texto | Sí | 1 / 58 | 2 % | Columna propia | Opcional |
| 40 | Cierre | Motivo de cierre | Selección única | Sí | 3 / 58 | 5 % | Columna propia | Opcional |
| 41 | Cierre | Cierre · Contenido de la atención | Texto | Sí | 3 / 58 | 5 % | Columna propia | Opcional |
| 42 | Cierre | Cierre · Plan de orientación | Selección múltiple | No | 2 / 58 | 3 % | Columna propia | Opcional |
| 43 | Cierre | Temas trabajados durante la atención | Texto | Sí | 3 / 58 | 5 % | Columna propia | Opcional |
| 44 | Cierre | Cierre · Hay nuevos hechos de violencia | Sí / No | Sí | 3 / 58 | 5 % | Columna propia | Opcional |
| 45 | Cierre | Cierre · Descripción de los hechos | Texto | No | 0 / 58 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 46 | Cierre | Cierre · Fecha de los hechos | Fecha | No | 0 / 58 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |

**Cierre Psicosocial** — 46 columnas de preguntas, 46 preguntas de bloques repetibles que solo se cuentan.

| # | Sección | Encabezado | Tipo de respuesta | Obligatoria | Respuestas / envíos | % respondido | Tratamiento | Prioridad |
| ---: | :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| 1 | Contacto Cierre | ¿La atención es individual o en dupla? | Selección única | Sí | 33 / 66 | 50 % | Columna propia | Esencial |
| 2 | Contacto Cierre | ¿La llamada fue efectiva? | Selección única | Sí | 33 / 66 | 50 % | Columna propia | Esencial |
| 3 | Contacto Cierre | ¿Se encuentra en un lugar seguro? | Selección única | Sí | 17 / 66 | 26 % | Columna propia | Recomendada |
| 4 | Contacto Cierre | ¿Se encuentra en riesgo inminente? | Selección única | Sí | 1 / 66 | 2 % | Columna propia | Opcional |
| 5 | Contacto Cierre | Describa las acciones realizadas ante la situación de riesgo inminente | Texto | Sí | 1 / 66 | 2 % | Columna propia | Opcional |
| 6 | Contacto Cierre | Contacto Cierre · Hay nuevos hechos de violencia | Sí / No | Sí | 17 / 66 | 26 % | Columna propia | Recomendada |
| 7 | Contacto Cierre | Contacto Cierre · Descripción de los hechos | Texto | No | 1 / 66 | 2 % | Columna propia | Opcional |
| 8 | Contacto Cierre | Contacto Cierre · Fecha de los hechos | Fecha | No | 1 / 66 | 2 % | Columna propia | Opcional |
| 9 | Contacto Cierre | ¿Es atención o solo contacto? | Selección única | Sí | 34 / 66 | 52 % | Columna propia | Esencial |
| 10 | Contacto Cierre | ¿Tiene una orientación sexual e identidad de género no hegemónicas (OSIGHN)? | Selección única | Sí | 7 / 66 | 11 % | Columna propia | Recomendada |
| 11 | Contacto Cierre | Observaciones del contacto | Texto | No | 11 / 66 | 17 % | Columna propia | Recomendada |
| 12 | Contacto Cierre | Contacto Cierre · ¿Agendar nueva sesión? | Selección única | Sí | 1 / 66 | 2 % | Columna propia | Opcional |
| 13 | Contacto Cierre | Fecha nueva | Fecha | No | 3 / 66 | 5 % | Columna propia | Opcional |
| 14 | Contacto Cierre | Contacto Cierre · Hora próxima atención | Hora | Sí | 1 / 66 | 2 % | Columna propia | Opcional |
| 15 | Contacto Cierre | Desde la atención anterior se han identificado barreras institucionales | Sí / No | Sí | 28 / 66 | 42 % | Columna propia | Recomendada |
| 16 | OSIGHN | ¿Con qué nombre se identifica o prefiere que le llamemos? | Texto | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 17 | OSIGHN | ¿Cuáles son los nombres y apellidos que aparecen en su documento de identidad? | Texto | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 18 | OSIGHN | ¿Con qué pronombre(es) prefieres que me refiera a ti? | Selección única | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 19 | OSIGHN | Identidad de Género | Selección única | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 20 | OSIGHN | ¿Cuál? | Texto | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 21 | OSIGHN | Sexo asignado al nacer | Selección única | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 22 | OSIGHN | Orientación sexual | Selección única | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 23 | Identificación de Entidades | ¿Ha puesto en conocimiento de alguna entidad/institución los hechos de violencia reportado | Sí / No | Sí | 25 / 66 | 38 % | Columna propia | Recomendada |
| 24 | Identificación de Entidades | ¿Está usted de acuerdo con que SALVIA realice la activación de la Ruta de Atención? | Selección única | Sí | 25 / 66 | 38 % | Columna propia | Recomendada |
| 25 | Atención Psicosocial (Cierre) | Atención Psicosocial (Cierre) · Contenido de la atención | Texto | Sí | 24 / 66 | 36 % | Columna propia | Recomendada |
| 26 | Atención Psicosocial (Cierre) | Atención Psicosocial (Cierre) · Plan de orientación | Selección múltiple | No | 5 / 66 | 8 % | Columna propia | Opcional |
| 27 | Atención Psicosocial (Cierre) | Compromisos | Texto | Sí | 24 / 66 | 36 % | Columna propia | Recomendada |
| 28 | Atención Psicosocial (Cierre) | Atención Psicosocial (Cierre) · ¿Agendar nueva sesión? | Selección única | Sí | 7 / 66 | 11 % | Columna propia | Recomendada |
| 29 | Atención Psicosocial (Cierre) | Fecha próxima atención | Fecha | Sí | 18 / 66 | 27 % | Columna propia | Recomendada |
| 30 | Atención Psicosocial (Cierre) | Atención Psicosocial (Cierre) · Hora próxima atención | Hora | Sí | 1 / 66 | 2 % | Columna propia | Opcional |
| 31 | Atención Psicosocial (Cierre) | Observaciones | Texto | No | 7 / 66 | 11 % | Columna propia | Recomendada |
| 32 | Atención Psicosocial (Cierre) | Cerrar remisión | Sí / No | Sí | 24 / 66 | 36 % | Columna propia | Recomendada |
| 33 | Derivación a equipos SALVIA | ¿Durante la atención se han generado necesidades que requieran remisión a los equipos SALV | Sí / No | Sí | 5 / 66 | 8 % | Columna propia | Opcional |
| 34 | Derivación a equipos SALVIA | ¿Cuáles equipos? | Selección múltiple | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 35 | Derivación a equipos SALVIA | ¿Cuáles medidas de emergencia? | Selección múltiple | No | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 36 | Derivación a equipos SALVIA | Criterios de remisión — Atención Hombres | Selección múltiple | No | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 37 | Derivación a equipos SALVIA | Criterios de remisión — Salvia Dignidad | Selección múltiple | No | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 38 | Derivación a equipos SALVIA | Criterios de remisión — Estabilización | Selección múltiple | No | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 39 | Derivación a equipos SALVIA | Describa los elementos que evidencia para realizar la remisión | Texto | Sí | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 40 | Cierre | Motivo de cierre | Selección única | Sí | 18 / 66 | 27 % | Columna propia | Recomendada |
| 41 | Cierre | Cierre · Contenido de la atención | Texto | Sí | 18 / 66 | 27 % | Columna propia | Recomendada |
| 42 | Cierre | Cierre · Plan de orientación | Selección múltiple | No | 2 / 66 | 3 % | Columna propia | Opcional |
| 43 | Cierre | Temas trabajados durante la atención | Texto | Sí | 18 / 66 | 27 % | Columna propia | Recomendada |
| 44 | Cierre | Cierre · Hay nuevos hechos de violencia | Sí / No | Sí | 18 / 66 | 27 % | Columna propia | Recomendada |
| 45 | Cierre | Cierre · Descripción de los hechos | Texto | No | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |
| 46 | Cierre | Cierre · Fecha de los hechos | Fecha | No | 0 / 66 | 0 % | Columna propia · sin respuestas a la fecha (pregunta condicional o nueva) | Opcional |

**Pendientes relacionados**

- **PC-37** (Por defecto; DEF-30, PEN-01) — Hay 125 envíos de formularios psicosociales sin sesión (team_contact) asociada (verificado el 16-dic-2026: 357 envíos, 232 con sesión): decidir si el descargable parte del envío (recomendado) o de la sesión.
- **PC-38** (Por defecto; DEF-23) — Confirmar si los formularios «Entrevista de Caracterización» (24), «Registro de Caso» (8) y «Cierre de caso» (3) forman parte de este descargable.
- **PC-39** (Cerrado; DEC-16) — Un archivo por formulario (propuesto) o un solo archivo con todas las preguntas (muchas columnas vacías).
- **PC-40** (Abierto; PEN-12) — Verificar que las barreras y entidades diligenciadas dentro de los formularios psicosociales quedan en barrier_v2 y entity_case: solo 17 barreras y 23 actualizaciones de ruta tienen sesión de origen.
- **PF-20** (Por defecto; DEF-30) — Sesión o envío como fila del descargable 8: ¿Cada fila es una sesión o un envío de formulario?

### 10.9 Descargable 9 · Medidas de emergencia concretas

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `emergency_measure` |
| Cada fila es… | 1 fila por medida de emergencia concreta |
| Registros (16-dic-2026) | 203 |
| Fecha base del rango | `emergency_measure.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `medidas_emergencia_AAAAMMDD_HHMMSS.csv` |
| Columnas | 34 (5 esenciales · 16 recomendadas · 13 opcionales) |
| Datos personales | 4 identificables · 0 sensibles |
| Filtros en la v1 | 5 (1 obligatorio · 4 recomendados); no publicados: 6 |

Medidas de emergencia concretas (`emergency_measure`). Una fila por medida; cada remisión puede producir varias (alojamiento, transporte, alimentación…).

- 203 medidas. Alojamiento y transporte suman el 67 %.
- El avance (%) casi no se usa: 191 de 203 están en 0.
- Las fechas de emisión y de vencimiento y la autoridad que emite existen como columnas pero están vacías en todas las medidas (PC-41). El valor cotizado solo lo tienen 14 de 198 (PC-42).
- Falta definir la «fecha de entrega» de la medida: evento «otorgada» o estado ENTREGADA (PC-43).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-31 · Contexto del caso en los descargables 5 a 11.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `emergency_measure` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `emergency_measure_referral` | Padre (N:1) | Remisión que originó la medida (86 %) |
| `follow_up_v2` | Padre (N:1) | Seguimiento de origen (80 %) |
| `emergency_measure_event` | Hija (1:N) | Historial de la medida: cotizaciones, avances y entrega (138) |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas (hoy ninguna se enlaza con una medida) |
| `case_timeline_event` | Transversal (tareas / línea de tiempo) | Hitos en la línea de tiempo |
| `security.department` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.town` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user_profile` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (5)**

- **D9-01 · Rango de fechas · fecha de creación de la medida** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `emergency_measure.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha de creación»
  - Cobertura (con dato / total): 203 / 203 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 203 medidas creadas entre el 5-jun-2026 y el 16-dic-2026.
- **D9-02 · Tipo de medida** — Recomendado · Tipo o clase
  - Control: Selección múltiple.
  - Opciones o valores: alojamiento = Alojamiento (71) · transporte = Transporte (65) · alimentacion = Alimentación (29) · vestuario = Vestuario (20) · apoyo_psico = Apoyo psicosocial (8) · … (11 opciones en total; ver «Valores de listas») (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `emergency_measure.type` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Tipo de medida»
  - Cobertura (con dato / total): 203 / 203 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 11 tipos; alojamiento y transporte son 67 % de las medidas.
- **D9-03 · Estado de la medida** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: ACTIVE = Activa (168) · ENTREGADA = Entregada (29) · CLOSED = Cerrada (6) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `emergency_measure.status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado de la medida»
  - Cobertura (con dato / total): 203 / 203 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
- **D9-04 · ¿Es de riesgo inminente?** — Recomendado · Riesgo y urgencia
  - Control: Sí / No / Todos.
  - Opciones o valores: sí = Sí (50) · no = No (153) (lista completa en el Apéndice A)
  - Cómo se aplica: Sí / No según el valor guardado; «Todos» = sin restricción.
  - Campo fuente: `emergency_measure.riesgo_inminente` · tipo de dato: booleano
  - Columna del archivo que se filtra: «¿Riesgo inminente?»
  - Cobertura (con dato / total): 203 / 203 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 50 de 203 medidas.
- **D9-08 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (emergency_measure.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Columnas del archivo (34)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `emergency_measure.case_id` | Principal | Texto | Esencial |  | 198 / 198 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · La medida** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID de la medida | `emergency_measure.id` | Principal | Texto | Esencial |  | 198 / 198 (100 %) |  |
| 11 | Tipo de medida | `emergency_measure.type` | Principal | Lista (texto completo) · alojamiento (70) · transporte (63) · alimentacion (28) · vestuario (20) · apoyo_psico (8) · otras (4) · casa_acogida (2) · medida_proteccion (1) · aseo (1) · boton_panico (1) | Esencial |  | 198 / 198 (100 %) |  |
| 12 | Estado de la medida | `emergency_measure.status` | Principal | Lista (texto completo) · ACTIVE (163) · ENTREGADA (29) · CLOSED (6) | Esencial |  | 198 / 198 (100 %) |  |
| 13 | Avance (%) | `emergency_measure.progress_percent` | Principal | Número | Recomendada |  | 198 / 198 (100 %) |  |
| 14 | ¿Riesgo inminente? | `emergency_measure.riesgo_inminente` | Principal | Sí / No | Recomendada |  | 198 / 198 (100 %) |  |
| 15 | Fecha de creación | `emergency_measure.created_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 198 / 198 (100 %) |  |
| 16 | Última actualización | `emergency_measure.updated_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 198 / 198 (100 %) |  |
| 17 | Notas | `emergency_measure.notes` | Principal | Texto | Opcional |  | 5 / 198 (2,5 %) |  |

**Bloque · Remisión y seguimiento de origen** (6 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 18 | ID de la remisión de origen | `emergency_measure.referral_id` | Principal | Texto | Recomendada |  | 170 / 198 (86 %) |  |
| 19 | Fecha de la remisión | `emergency_measure_referral.referred_at` | Padre (N:1) | Fecha (AAAA-MM-DD) | Recomendada |  | — |  |
| 20 | Urgencia de la remisión | `emergency_measure_referral.urgency` | Padre (N:1) | Lista (texto completo) | Recomendada |  | — |  |
| 21 | Estado de la remisión | `emergency_measure_referral.status` | Padre (N:1) | Lista (texto completo) | Recomendada |  | — |  |
| 22 | Resultado de la revisión de la remisión | `emergency_measure_referral.review_result` | Padre (N:1) | Lista (texto completo) | Opcional |  | — |  |
| 23 | N.º del seguimiento de origen | `follow_up_v2.sequence_number` | Padre (N:1) | Número | Recomendada |  | 159 / 198 (80 %) | Vía emergency_measure.follow_up_id. |

**Bloque · Cotización** (5 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 24 | Valor cotizado | `emergency_measure.quoted_value` | Principal | Número (COP) | Recomendada |  | 14 / 198 (7,1 %) |  |
| 25 | Estado de la cotización | `emergency_measure.quote_status` | Principal | Lista (texto completo) | Recomendada |  | 7 / 198 (3,5 %) |  |
| 26 | Comentario de la cotización | `emergency_measure.quote_comment` | Principal | Texto | Opcional |  | 9 / 198 (4,5 %) |  |
| 27 | Enlace de la cotización | `emergency_measure.quote_link` | Principal | URL | Opcional |  | 5 / 198 (2,5 %) |  |
| 28 | Comentario de revisión de la cotización | `emergency_measure.quote_review_comment` | Principal | Texto | Opcional |  | 2 / 198 (1,0 %) |  |

**Bloque · Historial de la medida (resumen de los eventos)** (6 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 29 | Eventos registrados (n) | count(`emergency_measure_event.id`) donde `emergency_measure_event.measure_id` = `emergency_measure.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 30 | Fecha del último evento | max(`emergency_measure_event.created_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — |  |
| 31 | Tipo del último evento | `emergency_measure_event.type` | Hija (1:N) | Lista (texto completo) · cotizacion · cotizacion_enviada · avance · otorgada · comentario | Opcional |  | — |  |
| 32 | Fecha de otorgamiento | min(`emergency_measure_event.created_at`) donde `emergency_measure_event.type` = otorgada | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — | Hoy solo 10 eventos «otorgada». |
| 33 | Último comentario o avance registrado | `emergency_measure_event.text` | Hija (1:N) | Texto | Opcional |  | — |  |
| 34 | Quién registró el último evento | `emergency_measure_event.actor_name` | Hija (1:N) | Texto | Opcional | Identificable | — |  |

**Pendientes relacionados**

- **PC-41** (Abierto; PEN-12) — Fecha de emisión, vencimiento y autoridad: ¿el cliente las espera? Hoy no se capturan.
- **PC-42** (Abierto; PEN-12) — Valor cotizado: solo 14 de 198 medidas lo tienen.
- **PC-43** (Abierto; PEN-12) — Definir cuál es la «fecha de entrega» de la medida (evento «otorgada» o estado ENTREGADA).

### 10.10 Descargable 10 · Barreras

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `barrier_v2` |
| Cada fila es… | 1 fila por barrera de acceso a la ruta |
| Registros (16-dic-2026) | 209 |
| Fecha base del rango | `barrier_v2.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `barreras_AAAAMMDD_HHMMSS.csv` |
| Columnas | 49 (12 esenciales · 22 recomendadas · 15 opcionales) |
| Datos personales | 4 identificables · 1 sensible |
| Filtros en la v1 | 4 (1 obligatorio · 3 recomendados); no publicados: 13 |

Barreras de acceso a la ruta (`barrier_v2`). Una fila por barrera.

- 209 barreras. 98 (47 %) aún no tienen seguimientos.
- Las barreras específicas y las estructurales se guardan como listas de códigos separados por coma: se decodifican con los catálogos de barreras (salud 12, justicia 18, protección 13, institucionales 5, económicas 2, territoriales 1, diferencial 12) a través de la tabla de etiquetas (DEF-16).
- La ubicación propia de la barrera está incompleta y con formatos mezclados (departamento falta en 70 de 209; municipio en 107): el filtro territorial usa la ubicación del caso (PF-13).
- Las barreras llegan desde el formulario de seguimiento y desde los formularios psicosociales; solo 17 tienen sesión de origen (PC-40).
- El estado de la barrera mezcla valores (OPEN, En Gestion, MANAGED): se normalizan al descargar (DEF-36).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-16 · Etiquetas en español; DEF-31 · Contexto del caso en los descargables 5 a 11; DEF-36 · Normalización de valores.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `barrier_v2` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `follow_up_v2` | Padre (N:1) | Seguimiento donde se identificó (96 %) |
| `team_contact` | Padre (N:1) | Sesión psicosocial donde se identificó (8 %) |
| `entity_branch` | Padre (N:1) | Sede de la entidad (45 %) |
| `entity` | Padre (N:1) | Entidad y sector |
| `security.department` | Ubicación | Departamento, ciudad y municipio (67 %) |
| `security.general_user_profile` | Persona / equipo | Quién registró la barrera |
| `victim_case_form2_enums` | Catálogo / enumerado | Etiquetas de barreras específicas y estructurales |
| `barrier_follow_up` | Hija (1:N) | Seguimientos de la barrera (407) |
| `entity_letter` | Hija (1:N) | Oficios enviados por la barrera |
| `entity_case` | Inferida (caso + sede) | Entidad en la ruta (se une por caso y sede) |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas |
| `security.town` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (4)**

- **D10-01 · Rango de fechas · fecha de registro de la barrera** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `barrier_v2.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha de registro»
  - Cobertura (con dato / total): 209 / 209 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 209 barreras registradas entre el 4-jun-2026 y el 11-dic-2026.
- **D10-02 · Sector de la barrera** — Recomendado · Entidad y sector
  - Control: Selección múltiple.
  - Opciones o valores: justicia = Justicia (84) · proteccion = Protección (58) · salud = Salud (57) · otras_instituciones = Otras instituciones (6) · transversales = Transversales (3) · barrera_transversal = Barrera transversal (1) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `barrier_v2.sector` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Sector de la barrera»
  - Cobertura (con dato / total): 209 / 209 (100 %)
  - Existe hoy en la plataforma: Parcial: «Barreras» ya filtra por entidad y estado
  - Sensibilidad: General
  - Observaciones: Justicia, protección y salud concentran 95 % de las barreras.
- **D10-03 · Estado de la barrera** — Recomendado · Estado
  - Control: Selección múltiple.
  - Opciones o valores: OPEN = Abierta (34) · En Gestion = En gestión (150) · MANAGED = Gestionada / articulada (25) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.
  - Campo fuente: `barrier_v2.status` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Estado de la barrera»
  - Cobertura (con dato / total): 209 / 209 (100 %)
  - Existe hoy en la plataforma: Sí · Barreras (estado)
  - Sensibilidad: General
  - Observaciones: Los valores mezclan formatos («OPEN», «En Gestion», «MANAGED»): se deben normalizar al listar.
- **D10-14 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (barrier_v2.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Columnas del archivo (49)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `barrier_v2.case_id` | Principal | Texto | Esencial |  | 209 / 209 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · La barrera** (19 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID de la barrera | `barrier_v2.id` | Principal | Texto | Esencial |  | 209 / 209 (100 %) |  |
| 11 | Sector de la barrera | `barrier_v2.sector` | Principal | Lista (texto completo) · justicia (86) · proteccion (58) · salud (57) · otras_instituciones (6) · transversales (3) · barrera_transversal (1) | Esencial |  | 209 / 209 (100 %) |  |
| 12 | Estado de la barrera | `barrier_v2.status` | Principal | Lista (texto completo) · En Gestion (150) · OPEN (36) · MANAGED (25) | Esencial |  | 209 / 209 (100 %) | Estados mezclados en español e inglés: normalizar. |
| 13 | Barreras específicas | `barrier_v2.specific_barriers` | Principal | Lista múltiple (texto completo) · victim_case_form2_enums · categorías barrier_health / barrier_justice / barrier_protect según el sector | Esencial |  | 182 / 209 (87 %) |  |
| 14 | Otra barrera (descripción) | `barrier_v2.other_barrier_desc` | Principal | Texto | Recomendada |  | 37 / 209 (18 %) |  |
| 15 | Barreras institucionales y de talento humano | `barrier_v2.structural_institutional` | Principal | Lista múltiple (texto completo) · categoría barrier_institutional (5) | Recomendada |  | 77 / 209 (37 %) |  |
| 16 | Barreras económicas y socioeconómicas | `barrier_v2.structural_economic` | Principal | Lista múltiple (texto completo) · categoría barrier_economic (2) | Recomendada |  | 32 / 209 (15 %) |  |
| 17 | Barreras territoriales y geográficas | `barrier_v2.structural_territorial` | Principal | Lista múltiple (texto completo) · categoría barrier_territorial (1) | Opcional |  | 23 / 209 (11 %) |  |
| 18 | Barreras por ausencia de enfoque diferencial | `barrier_v2.structural_differential` | Principal | Lista múltiple (texto completo) · categoría barrier_differential (12) | Recomendada |  | 31 / 209 (15 %) |  |
| 19 | Fecha en que se presentó la barrera | `barrier_v2.barrier_date` | Principal | Fecha (AAAA-MM-DD) | Esencial |  | 205 / 209 (98 %) | Hoy es un texto: convertir a fecha. |
| 20 | Funcionario/a o dependencia donde se presentó | `barrier_v2.official_dependency` | Principal | Texto | Esencial |  | 205 / 209 (98 %) |  |
| 21 | Descripción de la barrera | `barrier_v2.description` | Principal | Texto | Esencial | Sensible | 205 / 209 (98 %) |  |
| 22 | Gestión de la barrera | `barrier_v2.management_actions` | Principal | Texto · Posible lista de códigos (categoría barrier_management, 6) más texto: validar | Esencial |  | 204 / 209 (98 %) |  |
| 23 | Instituciones específicas | `barrier_v2.specific_institutions` | Principal | Texto | Recomendada |  | 106 / 209 (51 %) |  |
| 24 | Nombre de la institución | `barrier_v2.institution_name` | Principal | Texto | Opcional |  | 6 / 209 (2,9 %) |  |
| 25 | ¿Enlace territorial activado? | `barrier_v2.enlace_activado` | Principal | Sí / No | Recomendada |  | 209 / 209 (100 %) |  |
| 26 | Fecha de registro | `barrier_v2.created_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 209 / 209 (100 %) |  |
| 27 | Última actualización | `barrier_v2.updated_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 209 / 209 (100 %) |  |
| 28 | Registrada por | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `barrier_v2.created_by_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 203 / 209 (97 %) |  |

**Bloque · Entidad y ubicación** (6 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 29 | Entidad | `entity.entity_name` | Padre (N:1) | Texto | Recomendada |  | 95 / 209 (45 %) | Vía barrier_v2.entity_branch_id → entity_branch → entity. |
| 30 | Sede de la entidad | `entity_branch.entity_branch_name` | Padre (N:1) | Texto | Recomendada |  | 95 / 209 (45 %) |  |
| 31 | Sector de la entidad | `entity.entity_sector` | Padre (N:1) | Lista (texto completo) · he = Salud · js = Justicia · pt = Protección · pm = Ministerio Público · os = Otros sectores | Opcional |  | 95 / 209 (45 %) |  |
| 32 | Departamento de la barrera | `barrier_v2.department_id + security.department.department_name` | Ubicación | Texto | Recomendada |  | 139 / 209 (67 %) | Confirmar si guarda id o código. |
| 33 | Municipio de la barrera | `barrier_v2.town_id + security.town.town_name` | Ubicación | Texto | Recomendada |  | 102 / 209 (49 %) |  |
| 34 | Enlace territorial vinculado | `barrier_v2.user_territory_link_id` | Principal | Texto | Opcional |  | 30 / 209 (14 %) |  |

**Bloque · Origen de la barrera** (2 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 35 | N.º del seguimiento donde se identificó | `follow_up_v2.sequence_number` | Padre (N:1) | Número | Recomendada |  | 200 / 209 (96 %) | Vía barrier_v2.follow_up_id. |
| 36 | Tipo de sesión psicosocial donde se identificó | `team_contact.session_type` | Padre (N:1) | Lista (texto completo) | Opcional |  | 17 / 209 (8,1 %) |  |

**Bloque · Seguimiento de la barrera (resumen de las visitas)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 37 | Seguimientos de la barrera (n) | count(`barrier_follow_up.id`) donde `barrier_follow_up.barrier_id` = `barrier_v2.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 38 | Fecha del último seguimiento | max(`barrier_follow_up.created_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — |  |
| 39 | ¿La barrera persiste? | `barrier_follow_up.persists` | Hija (1:N) | Sí / No | Esencial |  | — | Valor del último seguimiento. |
| 40 | ¿Se cerró la barrera? | `barrier_follow_up.closes_barrier` | Hija (1:N) | Sí / No | Esencial |  | — |  |
| 41 | Motivo de cierre | `barrier_follow_up.closure_reason` | Hija (1:N) | Lista (texto completo) · categoría barrier_close_reason (6) | Recomendada |  | 24 / 407 (5,9 %) |  |
| 42 | Última respuesta institucional | `barrier_follow_up.institutional_response` | Hija (1:N) | Lista (texto completo) · categoría barrier_response (3) | Recomendada |  | 207 / 407 (51 %) |  |
| 43 | Última gestión realizada | `barrier_follow_up.management_actions` | Hija (1:N) | Texto | Opcional |  | 366 / 407 (90 %) |  |
| 44 | Acciones registradas | `barrier_follow_up.actions` | Hija (1:N) | Texto | Opcional |  | 208 / 407 (51 %) |  |

**Bloque · Oficios y tareas (resumen)** (5 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 45 | Oficios emitidos (n) | count(`entity_letter.id`) donde `entity_letter.barrier_id` = `barrier_v2.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 46 | Estado del último oficio | `entity_letter.state` | Hija (1:N) | Lista (texto completo) | Recomendada |  | — |  |
| 47 | Oficios radicados (n) | count(`entity_letter.numero_radicado`) donde `entity_letter.barrier_id` = `barrier_v2.id` | Hija (1:N) | Número | Opcional |  | — |  |
| 48 | La entidad figura en la ruta del caso | `entity_case.id` donde `entity_case.case_id` = `barrier_v2.case_id` y `entity_case.entity_branch_id` = `barrier_v2.entity_branch_id` | Inferida (caso + sede) | Sí / No | Opcional |  | — |  |
| 49 | Tareas asociadas (n) | count(`case_task.id`) donde `case_task.barrier_id` = `barrier_v2.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |

**Pendientes relacionados**

- **PC-44** (Por defecto; DEF-16) — Decodificar las listas de códigos (barreras específicas y estructurales) requiere una tabla de etiquetas.
- **PC-45** (Por defecto; DEF-36) — Normalizar los estados de la barrera (En Gestion / OPEN / MANAGED).
- **PC-46** (Abierto; PEN-12) — Confirmar si department_id / city_id / town_id guardan ids o códigos DIVIPOLA.
- **PC-47** (Abierto; PEN-12) — Aclarar la relación entre barrier_v2.management_actions (texto) y el catálogo «Gestión de la barrera».
- **PF-13** (Abierto; PEN-11) — Ubicación de las barreras: ¿La ubicación de la barrera se corrige o se usa la del caso?

### 10.11 Descargable 11 · Entidades en la ruta

| Concepto | Valor |
| :--- | :--- |
| Entidad principal | `entity_case` |
| Cada fila es… | 1 fila por entidad (sede) vinculada a la ruta de un caso |
| Registros (16-dic-2026) | 128 |
| Fecha base del rango | `entity_case.created_at` · instante UTC: se convierten los límites a UTC-5 |
| Archivo | `entidades_ruta_AAAAMMDD_HHMMSS.csv` |
| Columnas | 42 (12 esenciales · 21 recomendadas · 9 opcionales) |
| Datos personales | 4 identificables · 0 sensibles |
| Filtros en la v1 | 5 (1 obligatorio · 4 recomendados); no publicados: 10 |

Entidades (sedes) vinculadas a la ruta de un caso (`entity_case`). Una fila por entidad (sede) vinculada a la ruta (DEF-35).

- 128 vínculos. Es la «ruta» institucional del caso: qué entidades están involucradas, qué se les pidió, qué obligaciones tienen y qué han respondido. Sus datos llegan desde las secciones de entidades del formulario de seguimiento V.4 y de los formularios psicosociales.
- 11 vínculos (9 %) apuntan a una sede que ya no existe (las 11 sedes están en la tabla de respaldo `entity_branch_respaldo_20261214`) y 30 de 128 tienen la ruta actualizada.
- Sin llave directa con oficios y barreras: la unión es por caso y sede (inferida) (PC-49).
- Las obligaciones (324) se cuentan en columnas; no son filas (DEF-35).

**Decisiones y valores por defecto que aplican:** DEC-02 · «Módulo» es el descargable; DEC-09 · Solo CSV; DEC-11 · Filtros que se publican; DEC-17 · Los archivos incluyen datos personales; DEF-31 · Contexto del caso en los descargables 5 a 11; DEF-35 · Unidad de la fila en Entidades en la ruta.

**Tablas relacionadas (primer grado)**

| Tabla | Relación con la entidad principal | Para qué se usa |
| :--- | :--- | :--- |
| `entity_case` | Principal | Entidad principal: define la fila del archivo |
| `victim_case` | Padre (N:1) | Contexto del caso |
| `entity_branch` | Padre (N:1) | Sede de la entidad (100 %) |
| `entity` | Padre (N:1) | Entidad, sector y plazo de respuesta |
| `security.town` | Ubicación | Municipio de la sede |
| `security.general_user_profile` | Persona / equipo | Quién registró la entidad |
| `entity_case_follow_up` | Hija (1:N) | Actualizaciones de la ruta (218) |
| `entity_case_obligation` | Hija (1:N) | Obligaciones de la entidad (324) |
| `entity_case_obligation_response` | Hija (1:N) | Respuestas de la entidad (36) |
| `entity_obligation` | Catálogo / enumerado | Catálogo de obligaciones por entidad (245) |
| `entity_letter` | Inferida (caso + sede) | Oficios (se une por caso y sede) |
| `barrier_v2` | Inferida (caso + sede) | Barreras con la entidad (se une por caso y sede) |
| `case_task` | Transversal (tareas / línea de tiempo) | Tareas |
| `security.department` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.city` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |
| `security.general_user` | Apoyo (no figura en el mapa de relaciones) | Aporta columnas pero no figura en el mapa de relaciones |

**Filtros de la v1 (5)**

- **D11-01 · Rango de fechas · fecha en que se vinculó la entidad** — Obligatorio · Fecha de creación (rango)
  - Control: Rango de fechas (desde – hasta).
  - Opciones o valores: Desde / Hasta (fechas)
  - Cómo se aplica: Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).
  - Campo fuente: `entity_case.created_at` · tipo de dato: timestamptz · instante (UTC)
  - Columna del archivo que se filtra: «Fecha en que se vinculó la entidad»
  - Cobertura (con dato / total): 128 / 128 (100 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: General
  - Observaciones: 128 vínculos entre el 30-jul-2026 y el 15-dic-2026.
- **D11-02 · Sector de la entidad** — Recomendado · Entidad y sector
  - Control: Selección múltiple.
  - Opciones o valores: js = Justicia (53) · he = Salud (26) · pt = Protección (24) · os = Otros sectores (12) · oc = Otro (código oc) (1) · ot = Otro (1) · (Sin dato: 11) (lista completa en el Apéndice A)
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `entity.entity_sector · entity_case.entity_branch_id` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Sector de la entidad»
  - Cobertura (con dato / total): 117 / 128 (91 %)
  - Existe hoy en la plataforma: Parcial: «Casos Entidad» (rol et) solo muestra los casos de la sede del usuario
  - Sensibilidad: General
  - Observaciones: 11 vínculos apuntan a una sede que ya no existe en la tabla de sedes (existen en la copia «entity_branch_respaldo_20261214»): quedan «sin entidad» hasta que se corrijan. Los códigos «oc» y «ot» no están en el catálogo del código.
- **D11-03 · Departamento → Municipio de la sede** — Recomendado · Ubicación
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `entity_branch.entity_branch_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento de la sede · Municipio de la sede»
  - Cobertura (con dato / total): 117 / 128 (91 %)
  - Existe hoy en la plataforma: No (nuevo)
  - Sensibilidad: Territorial
  - Observaciones: Las 11 filas con sede inexistente quedan sin ubicación.
- **D11-04 · Entidad** — Recomendado · Entidad y sector
  - Control: Lista con búsqueda.
  - Opciones o valores: 12 entidades con vínculos (51 en el catálogo); lista con búsqueda
  - Cómo se aplica: Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.
  - Campo fuente: `entity.entity_name · entity_case.entity_branch_id` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Entidad»
  - Cobertura (con dato / total): 117 / 128 (91 %)
  - Existe hoy en la plataforma: Parcial: «Casos Entidad» (rol et) solo muestra los casos de la sede del usuario
  - Sensibilidad: General
- **D11-12 · Departamento → Municipio del caso** — Recomendado · Contexto del caso
  - Control: Departamento → Municipio (en cascada).
  - Opciones o valores: Departamento (33) → Municipio (1.121 en el catálogo); lista con búsqueda
  - Cómo se aplica: El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).
  - Campo fuente: `victim_case.victim_case_victim_town_code → security.town.town_code · security.city.city_name · security.department.department_name` · tipo de dato: varchar · código
  - Columna del archivo que se filtra: «Departamento del caso · Municipio del caso»
  - Cobertura (con dato / total): 17.287 / 17.515 (99 %)
  - Existe hoy en la plataforma: Parcial: el departamento asignado al usuario ya limita las listas
  - Sensibilidad: Territorial
  - Observaciones: Se cruza con el caso (entity_case.case_id = victim_case.victim_case_i_code). Es el lugar de atención del caso; cobertura medida sobre todos los casos.

**Columnas del archivo (42)**

**Bloque · Identificación** (1 columna)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Código de caso | `entity_case.case_id` | Principal | Texto | Esencial |  | 127 / 127 (100 %) | Llave para cruzar con los descargables de Registro y Seguimiento. |

**Bloque · Contexto del caso (opcional · mismo bloque en todos los descargables)** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 2 | Estado del caso | `victim_case.victim_case_status` | Padre (N:1) | Lista (texto completo) · VICTIM_CASE_STATUS (ra = enrutado aprobado, cd = cerrado, bo = borrador…) | Recomendada |  | 17.500 / 17.501 (99,9 %) |  |
| 3 | Fecha de creación del caso | `victim_case.victim_case_creation_date` | Padre (N:1) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Opcional |  | 17.501 / 17.501 (100 %) |  |
| 4 | Departamento del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) | Departamento del municipio de atención del caso (coincide con 17.287 de 17.501 casos). |
| 5 | Municipio del caso | `victim_case.victim_case_victim_town_code + security.town.town_code + security.town.town_name + security.city.city_name + security.department.department_name` | Ubicación | Texto | Recomendada |  | 17.287 / 17.501 (99 %) |  |
| 6 | Equipo del caso | `victim_case.victim_case_team` | Padre (N:1) | Texto | Opcional |  | 3.135 / 17.501 (18 %) | Solo el 18 % de los casos tiene equipo. |
| 7 | Funcionario/a responsable del caso | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `victim_case.agent_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Opcional | Identificable | 3.164 / 17.501 (18 %) |  |
| 8 | Nombres y apellidos de la víctima | `victim_case.victim_case_victim_names + victim_case.victim_case_victim_last_names` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |
| 9 | Tipo y número de documento de la víctima | `victim_case.victim_case_victim_doc_type + victim_case.victim_case_victim_doc_number` | Padre (N:1) | Texto | Opcional | Identificable | — | Dato identificable: se entrega a los roles con acceso (ad y sv) por DEC-17. |

**Bloque · La entidad en la ruta** (16 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 10 | ID del registro | `entity_case.id` | Principal | Texto | Esencial |  | 127 / 127 (100 %) |  |
| 11 | Entidad | `entity.entity_name` | Padre (N:1) | Texto | Esencial |  | 127 / 127 (100 %) | Vía entity_case.entity_branch_id → entity_branch → entity. |
| 12 | Sede o dependencia | `entity_branch.entity_branch_name` | Padre (N:1) | Texto | Recomendada |  | 127 / 127 (100 %) |  |
| 13 | Sector de la entidad | `entity.entity_sector` | Padre (N:1) | Lista (texto completo) · he = Salud · js = Justicia · pt = Protección · pm = Ministerio Público · os = Otros sectores | Esencial |  | 127 / 127 (100 %) |  |
| 14 | Departamento de la sede | `entity_branch.entity_branch_town_code + security.town.town_code + security.city.city_name + security.department.department_name` | Ubicación | Texto | Esencial |  | 127 / 127 (100 %) |  |
| 15 | Municipio de la sede | `entity_branch.entity_branch_town_code + security.town.town_code + security.town.town_name` | Ubicación | Texto | Esencial |  | 127 / 127 (100 %) |  |
| 16 | Dirección de la sede | `entity_branch.entity_branch_address` | Padre (N:1) | Texto | Opcional |  | 127 / 127 (100 %) |  |
| 17 | Origen del dato de la sede | `entity_branch.entity_branch_source` | Padre (N:1) | Texto | Opcional |  | 127 / 127 (100 %) | Indica si la sede viene del catálogo base o fue creada por una usuaria. |
| 18 | Plazo de respuesta de la entidad (días) | `entity.entity_response_time` | Padre (N:1) | Número | Recomendada |  | 127 / 127 (100 %) |  |
| 19 | Objetivo de la gestión con la entidad | `entity_case.objetivo` | Principal | Texto | Esencial |  | 102 / 127 (80 %) |  |
| 20 | Solicitud a la entidad | `entity_case.solicitud` | Principal | Texto | Recomendada |  | 14 / 127 (11 %) |  |
| 21 | Radicado | `entity_case.radicado` | Principal | Texto | Esencial |  | 69 / 127 (54 %) |  |
| 22 | Última acción | `entity_case.last_action` | Principal | Texto | Esencial |  | 64 / 127 (50 %) |  |
| 23 | Fecha en que se vinculó la entidad | `entity_case.created_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Esencial |  | 127 / 127 (100 %) |  |
| 24 | Última actualización | `entity_case.updated_at` | Principal | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | 127 / 127 (100 %) |  |
| 25 | Registrada por | `security.general_user_profile.general_user_profile_names` + `security.general_user_profile.general_user_profile_last_names` (llave: `entity_case.created_by_id` = `security.general_user.general_user_i_code`; perfil vía `security.general_user.general_user_general_user_profile`) | Persona / equipo | Texto (nombre) | Recomendada | Identificable | 117 / 127 (92 %) |  |

**Bloque · Actualizaciones de la ruta (resumen)** (6 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 26 | Actualizaciones de la ruta (n) | count(`entity_case_follow_up.id`) donde `entity_case_follow_up.entity_case_id` = `entity_case.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 27 | Fecha de la última actualización | max(`entity_case_follow_up.created_at`) | Hija (1:N) | Fecha-hora (AAAA-MM-DD HH:MM:SS) | Recomendada |  | — |  |
| 28 | ¿La ruta se actualizó? | `entity_case_follow_up.ruta_actualizada` | Hija (1:N) | Sí / No | Recomendada |  | — | Valor de la última actualización. |
| 29 | Motivo de la última actualización | `entity_case_follow_up.motivo_actualizacion` | Hija (1:N) | Texto | Recomendada |  | 81 / 218 (37 %) |  |
| 30 | ¿Requiere nueva activación? | `entity_case_follow_up.requiere_nueva_activacion` | Hija (1:N) | Sí / No | Recomendada |  | — |  |
| 31 | Canales de activación | `entity_case_follow_up.canal_activacion` | Hija (1:N) | Lista múltiple (texto completo) · categoría activation_channel (3) | Recomendada |  | 35 / 218 (16 %) |  |

**Bloque · Obligaciones y respuestas de la entidad** (8 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 32 | Obligaciones (n) | count(`entity_case_obligation.id`) donde `entity_case_obligation.entity_case_id` = `entity_case.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 33 | Obligaciones pendientes (n) | count(`entity_case_obligation.id`) donde `entity_case_obligation.status` = pendiente | Hija (1:N) | Número | Esencial |  | — | 164 pendientes frente a 160 completadas. |
| 34 | Obligaciones completadas (n) | count(`entity_case_obligation.id`) donde `entity_case_obligation.status` = completada | Hija (1:N) | Número | Esencial |  | — |  |
| 35 | Listado de obligaciones | `entity_obligation.label + entity_case_obligation.custom_label` | Catálogo / enumerado | Texto (una por línea, con su estado) | Recomendada |  | — |  |
| 36 | Respuestas de la entidad (n) | count(`entity_case_obligation_response.id`) donde `entity_case_obligation_response.entity_case_id` = `entity_case.id` | Hija (1:N) | Número | Recomendada |  | — |  |
| 37 | Estado de la última respuesta | `entity_case_obligation_response.estado` | Hija (1:N) | Lista (texto completo) | Recomendada |  | — |  |
| 38 | Radicado de la última respuesta | `entity_case_obligation_response.radicado` | Hija (1:N) | Texto | Recomendada |  | 27 / 36 (75 %) |  |
| 39 | Ampliación de la respuesta | `entity_case_obligation_response.ampliacion` | Hija (1:N) | Texto | Opcional |  | 36 / 36 (100 %) |  |

**Bloque · Oficios, barreras y tareas con esta entidad (resumen)** (3 columnas)

| # | Encabezado | Fuente en la BD | Relación | Formato y decodificación | Prioridad | Dato personal | Llenado (15-dic) | Notas |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 40 | Oficios enviados a la entidad (n) | count(`entity_letter.id`) donde `entity_letter.case_id` = `entity_case.case_id` y `entity_letter.entity_branch_id` = `entity_case.entity_branch_id` | Inferida (caso + sede) | Número | Recomendada |  | — |  |
| 41 | Barreras con la entidad (n) | count(`barrier_v2.id`) donde `barrier_v2.case_id` = `entity_case.case_id` y `barrier_v2.entity_branch_id` = `entity_case.entity_branch_id` | Inferida (caso + sede) | Número | Recomendada |  | — |  |
| 42 | Tareas asociadas (n) | count(`case_task.id`) donde `case_task.entity_case_id` = `entity_case.id` | Transversal (tareas / línea de tiempo) | Número | Opcional |  | — |  |

**Pendientes relacionados**

- **PC-48** (Abierto; PEN-08) — Confirmar con el cliente que «Entidades en la ruta» = entity_case (hoy 127 registros) y no las repeticiones de entidades del formulario de seguimiento.
- **PC-49** (Abierto; PEN-12) — Sin llave directa con oficios y barreras: la unión es por caso y sede (inferida).
- **PC-50** (Por defecto; DEF-35) — Decidir si la unidad de la fila es la entidad o cada obligación (324).
- **PF-14** (Abierto; PEN-11) — Ubicación de oficios y sedes inexistentes: ¿Cómo se completan la ubicación de los oficios y las sedes que ya no existen?

## 11. Registro de decisiones

### 11.1 Decisiones tomadas

**Catálogo de descargables**

| ID | Tema | Decisión |
| :--- | :--- | :--- |
| CAT-01 | Catálogo | La v1 cubre 11 descargables definidos. El ítem 12 «Otros módulos» del documento del cliente sigue sin definición y queda fuera. |
| CAT-02 | Descargables agregados | A los descargables de la solicitud del cliente (Reporte, Registro Formulario 1, Registro Formulario 2 y Seguimiento) se sumaron, por decisión de producto: remisiones a psicosocial (5), remisiones a medidas de emergencia (6), notificaciones (7), formularios psicosociales (8), medidas de emergencia concretas (9), barreras (10) y entidades en la ruta (11). |
| CAT-03 | Formularios y medidas | Los formularios psicosociales son varios por cada remisión (cada sesión usa uno) y no existe un «formulario de medidas de emergencia»: lo que existe son medidas de emergencia concretas (descargable 9). Barreras y Entidades en la ruta son descargables propios. |
| CAT-04 | Entidad principal | La entidad principal de cada descargable (tabla que define la fila del archivo) fue propuesta a partir del esquema y del código, y validada por el responsable de producto. Tres quedan con confianza media por confirmar con el cliente: Notificaciones (7), Formularios psicosociales (8) y Entidades en la ruta (11). |

**Decisiones del responsable de producto sobre la funcionalidad**

| ID | Tema | Decisión | Consecuencias | Cierra | Sección |
| :--- | :--- | :--- | :--- | :--- | :--- |
| DEC-01 | Pantalla única y flujo | Una sola pantalla: la persona (1) elige el descargable, (2) ve y aplica los filtros, (3) confirma en una ventana emergente antes de que empiece el trabajo en segundo plano, (4) es redirigida a una URL única de progreso del trabajo y (5) descarga el archivo a su computador cuando esté listo. | Define el flujo completo de la funcionalidad. | — | §3 |
| DEC-02 | «Módulo» es el descargable | El filtro «Módulo» del documento del cliente es el descargable que se elige primero. Se descarga uno por vez. | Cada solicitud genera un solo archivo. El ítem 12 «Otros módulos» queda fuera (DEF-24). | PF-1 | §3, §10 |
| DEC-03 | Segundo plano y flujo de filas | El trabajo corre en el backend sin bloquear nada. Las filas se escriben en un archivo a medida que se consultan (flujo, o «streaming»), sin armar todo el archivo en memoria. No hay tope de 366 días ni de tamaño. | Se elimina el límite de los reportes consolidados actuales para esta funcionalidad. | PF-3 | §5 |
| DEC-04 | Trabajo persistente | Cada trabajo se guarda en una tabla de la base de datos. Su URL de progreso sobrevive al cambio de pestaña y a iniciar o cerrar sesión, porque el estado vive en el backend. | A diferencia de los reportes consolidados actuales, cuyos trabajos viven en memoria y se pierden al reiniciar. | — | §5 |
| DEC-05 | URL privada del solicitante | La URL de un trabajo solo puede abrirla la persona que solicitó la descarga. | La pertenencia se comprueba en el servidor al consultar el estado y al descargar (DEF-32). | — | §4 |
| DEC-06 | La tabla de trabajos es el registro de descargas | La misma tabla que guarda los trabajos sirve como registro de las descargas (la palabra «lock» del mensaje se leyó como «log»). | No hay una segunda tabla de auditoría. Contenido y conservación del registro: DEF-07. | PF-10 (en principio) | §6 |
| DEC-07 | Ubicación del archivo terminado | El archivo vive en el mismo lugar donde hoy se crean los archivos de descarga; no se mejora en esta fase. | Hallazgo: hoy ningún proceso escribe descargas en disco (el Excel se arma en memoria y se escribe directo en la respuesta). La v1 usa un directorio local del servidor que, si el despliegue es Render (como sugiere el Dockerfile), es efímero: las filas y las URLs sobreviven a un reinicio, los archivos no necesariamente (DEF-02). | — | §5 |
| DEC-08 | Vigencia de los archivos | Los archivos vencen a los 5 días. | Es un techo, no una garantía: el archivo puede desaparecer antes si el servidor se reinicia. La pantalla dice «disponible hasta 5 días». | — | §3, §5 |
| DEC-09 | Solo CSV | El único formato es CSV, con las filas escritas en flujo. No hay Excel ni ZIP. | Se aparta del documento del cliente, que pedía además Excel de una sola hoja. | — | §7 |
| DEC-10 | «Descargar todo» | La persona puede descargar los datos completos de un descargable específico (el que tiene elegido). | Se aparta del documento del cliente, donde «Descargar todo» entregaba todos los descargables: hay que comunicárselo (PEN-02). | PF-23 | §3 |
| DEC-11 | Filtros que se publican | En la v1 se publican los filtros obligatorios y los recomendados. | 69 filtros (12 obligatorios y 57 recomendados). Los 121 restantes (119 opcionales y 2 retirados) quedan para una fase posterior (Apéndice B). | — | §8, §10 |
| DEC-12 | Pestaña «Mis descargas» | Hay una pestaña «Mis descargas» con la lista de solicitudes de la persona, y desde ella se navega a la URL de cada solicitud. | Detalle de columnas y acciones en §3.3. | — | §3 |
| DEC-13 | Roles y alcance | En la v1 solo pueden descargar los roles `ad` y `sv`, con datos de todo el país. Las consultas reciben un parámetro de alcance para poder sumar después el rol `en` (Enlace Territorial), limitado a su departamento. | Los roles «coordinación» y «gestión del conocimiento» del documento del cliente no existen como roles (PEN-09). | PF-8 | §4 |
| DEC-14 | Registro F1 y F2 son descargables distintos | El Registro Formulario 1 y el Registro Formulario 2 son descargas diferentes. Sin importar el rango que escriba la persona, se entregan los casos que coinciden en el descargable elegido. No se aplican las ventanas de fechas del cliente. | Los 3.364 casos F1 anteriores al 5-nov-2024 y los 2 del límite del 4-mar-2026 quedan en el descargable 2. | PF-5 | §10.2, §10.3 |
| DEC-15 | Seguimiento V.4 en un solo archivo | El Seguimiento V.4 produce un solo archivo, con las preguntas directas de las secciones del formulario. Cada bloque repetido (entidades, barreras) se representa como una columna con la cantidad de entradas. | Salen de la v1: los archivos de detalle 4b (entidades) y 4c (barreras), las columnas de resumen en texto (entidades reportadas, ¿alguna barrera persiste?, ¿se cerró alguna barrera?) y los filtros «Sector de la entidad» y «Sector de la barrera». El descargable pasa de 72 a 69 columnas. | PC-24 | §10.4 |
| DEC-16 | Formularios psicosociales: un archivo por formulario | Cada sesión psicosocial usa uno de cuatro formularios distintos. Se genera un archivo por ID de formulario. | Como cada solicitud genera un solo CSV, el formulario se elige antes de generar (DEF-30). | PC-39 | §10.8 |
| DEC-18 | Sin «Ejecutar de nuevo» | Las acciones de cada solicitud son «Ver progreso» y «Descargar» (esta última solo si el archivo está listo). No hay «Ejecutar de nuevo»: si la persona necesita los datos otra vez, porque la descarga falló o el archivo expiró, hace una solicitud nueva desde «Descargas». | Sale de la v1 el endpoint de reintento (`POST /api/v1/descargas/:id/reintentar`). La solicitud nueva queda en otra fila y con otra URL, cuenta para el máximo de trabajos simultáneos (DEF-10) y el trabajo anterior se conserva en el registro. | — | §3.2, §3.3, §5.5 |
| DEC-17 | Los archivos incluyen datos personales | Los archivos descargados incluyen datos personales (identificables y sensibles) para los roles `ad` y `sv`. Cada trabajo queda marcado como «contiene datos personales» en el registro. | Las columnas que el libro de columnas dejaba «solo para roles autorizados» se entregan completas, porque los únicos roles con acceso son ad y sv. Se recomienda una validación jurídica del cliente (Ley 1581 de 2012), sin que bloquee el desarrollo (PEN-03). | PC-4, PC-6, PC-30 | §9 |
| DEC-19 | Aviso por correo al terminar | Cuando el archivo queda listo, el sistema envía un correo a la persona que lo pidió para avisarle que el archivo está completo, con el enlace a su página de progreso. Mientras el trabajo está en cola o en ejecución, la página de progreso dice a qué correo se enviará el aviso. | El trabajo guarda el correo de la cuenta al solicitar y la fecha del aviso (§5.1). El correo no adjunta el archivo ni lleva datos personales. Detalle y casos límite: DEF-37 y PEN-15. | — | §3, §5 |
| DEC-20 | Un solo recorrido para todos los descargables | Todos los descargables comparten el mismo recorrido: crear el trabajo en la base de datos, ejecutarlo en segundo plano, escribir el CSV en flujo, cerrar el trabajo y avisar por correo. Cada descargable aporta solo dos funciones propias: obtener sus datos aplicando los filtros y escribir esos datos en sus columnas. | Un descargable nuevo no obliga a tocar el recorrido. Qué es compartido y qué es propio está en §5.6, y el paso a paso en los flujos lógicos de la pantalla (`DocsMD/Screens/Descargas/`). | — | §5 |

### 11.2 Valores por defecto propuestos

Son propuestas de esta especificación que no recibieron objeción. Se consideran vigentes hasta que alguien las cambie.

| ID | Tema | Valor por defecto | Referencia |
| :--- | :--- | :--- | :--- |
| DEF-01 | Estados del trabajo | en cola → en ejecución → listo, fallido o expirado. | §5.2 |
| DEF-02 | Archivo ausente | Si el archivo ya no existe (limpieza de los 5 días o reinicio del servidor), el trabajo pasa a «Expirado» y la pantalla dice que el archivo ya no está disponible. La persona puede hacer una solicitud nueva desde «Descargas» (DEC-18). La fila del trabajo y su registro se conservan. | DEC-07, DEC-08, DEC-18 |
| DEF-03 | Trabajos interrumpidos | Al arrancar el servicio, los trabajos que estaban «en cola» o «en ejecución» pasan a «Fallido (interrumpido por reinicio)». | §5.2 |
| DEF-04 | Limpieza de archivos | Una tarea nueva borra los archivos vencidos (5 días) y marca el trabajo como expirado. Hoy no existe una tarea así: `src/config/tasks.json` tiene una sola tarea, deshabilitada. | DEC-08 |
| DEF-05 | Una sola instancia | Se supone una sola instancia del backend (el mapa en memoria del reporte consolidado actual ya lo exige). Con varias instancias, el archivo local no se vería desde todas. | PEN-07 |
| DEF-06 | Descargas repetidas | Mientras el archivo exista, la persona puede descargarlo varias veces. Se cuentan (cantidad, primera y última descarga). A diferencia del reporte consolidado actual, que borra el trabajo tras la primera descarga. | §6 |
| DEF-07 | Contenido y conservación del registro | El registro guarda: quién, cuándo, qué descargable, filtros elegidos, alcance, estado, filas, tamaño, error, descargas y la marca «contiene datos personales». Se conserva indefinidamente (los archivos sí vencen). | DEC-06, PF-10 |
| DEF-08 | Cómo se ejecuta | Una goroutine en el proceso de la API, con consultas cortas por páginas y llave de orden (paginación por llave), porque el pooler de conexiones agota las consultas largas (el servicio actual parte el rango en tramos de 2 meses «para evitar timeout del pooler»). Se descartó una única transacción larga. | DEC-03 |
| DEF-09 | Corte de los datos | Cada trabajo toma un instante de corte al iniciar: los registros creados después no entran. | §5.3 |
| DEF-10 | Límites de ejecución | Máximo 3 trabajos en progreso (en cola o en ejecución) por persona, como en el prototipo; la versión 1.1 de esta especificación decía 2. Un tope global de trabajos que se ejecutan a la vez, configurable: se propone 1, porque el grupo de conexiones a la base de datos del backend es de solo 2; los demás trabajos esperan «en cola». Tiempo máximo generoso por trabajo y sin cancelación en la v1. | §5.3, DEC-20 |
| DEF-11 | Rango por defecto y «Descargar todo» | La pantalla abre con el último mes. «Descargar todo» quita los filtros avanzados y el rango, pero respeta el alcance del rol (DEC-13) y las casillas de borradores y datos de prueba. Reemplaza la casilla «Todo el histórico» de la propuesta anterior. | PF-2, DEC-10 |
| DEF-12 | Ventana de confirmación | El pop-up muestra el resumen de filtros y el conteo de registros. Con 0 registros no se genera archivo y se avisa. Si el resultado es muy grande, se avisa que tardará. | PF-4 |
| DEF-13 | Borradores y datos de prueba | Por defecto no salen los casos F2 en estado «Borrador» (206) ni las remisiones a medidas de emergencia de prueba (17 con el equipo «seed-rme»). Una casilla permite incluirlos, también con «Descargar todo». | PF-7 |
| DEF-14 | Borrado lógico | Los registros con borrado lógico (`deleted_at`) nunca salen, sin opción de incluirlos. | Regla 11 |
| DEF-15 | Formato del CSV | UTF-8 con BOM, delimitador coma, comillas dobles, fechas en hora de Colombia `AAAA-MM-DD HH:MM:SS`, textos y no códigos, listas de selección múltiple en una celda separadas por «; ». Detalle en §7. | PC-2, PC-3, PC-27 |
| DEF-16 | Etiquetas en español | Una tabla de etiquetas (catálogo, código, texto) traduce los códigos al exportar. Los cerca de 20 códigos sin texto confirmado salen como «Otro (código xx)» hasta que el cliente confirme. | PF-11, PC-1, PC-22, PC-44 |
| DEF-17 | Encabezados | Son el «Nombre del campo» del diccionario del cliente, en el mismo orden, donde existe (descargables 1, 2 y 3). En los demás son una propuesta de esta especificación. | PC-23 |
| DEF-18 | Solo web | La v1 es solo web (Vue y plantillas Go); la app Flutter queda fuera. Los endpoints del reporte consolidado actual (`/api/v1/reportes/*`) quedan intactos. | §2.4 |
| DEF-19 | Fecha base del rango | Es la fecha de creación del registro principal de cada descargable; en Seguimiento V.4 es el envío del formulario y en Formularios psicosociales la creación de la sesión. La tabla está en §2.3. | PF-6, PC-5 |
| DEF-20 | Filtro de personas | El filtro estándar es el funcionario/a responsable (existe en el 98,7 % de los casos). El equipo del caso (18 %) queda como opcional y no se publica en la v1. | PF-18 |
| DEF-21 | Estados de la remisión a medidas de emergencia | Los 18 estados se agrupan por etapa manteniendo el detalle. | PF-27 |
| DEF-22 | Seguimiento: solo V.4 | El descargable 4 incluye solo el formulario «Seguimiento V.4». Quedan fuera los formularios anteriores (Formulario de Seguimiento 341 registros, Seguimiento Histórico 1.848 y KOBO 136). | PC-25 |
| DEF-23 | Otros formularios psicosociales | Entrevista de Caracterización, Registro de Caso y Cierre de caso no forman parte del descargable 8. | PC-38 |
| DEF-24 | Ítem 12 «Otros módulos» | Queda fuera de la v1. Candidatos con datos hoy: discapacidad_remision (6), men_team_remision (3), economic_stabilization (14), imminent_alert (5) y case_articulating_mechanism (38). | PF-1, PC-7 |
| DEF-25 | Columnas que se entregan | Se entregan todas las columnas propuestas (esenciales, recomendadas y opcionales). El cliente confirma cuáles opcionales se quitan. | PEN-06 |
| DEF-26 | Nombre del archivo | `<descargable>_<AAAAMMDD_HHMMSS>.csv`, con la fecha y hora de Colombia de la solicitud. Los nombres de cada descargable están en §2.3. | §7 |
| DEF-27 | Orden de las filas | Por la fecha base del descargable y, para desempatar, por el identificador de la fila. | §7 |
| DEF-28 | Pantallas y API (propuesta técnica) | Pantallas `/descargas`, `/descargas/mis-descargas` y `/descargas/:id`; API `GET /api/v1/descargas/catalogo`, `POST /api/v1/descargas/conteo`, `POST /api/v1/descargas`, `GET /api/v1/descargas`, `GET /api/v1/descargas/:id` y `GET /api/v1/descargas/:id/archivo`. La pantalla de progreso consulta el estado cada pocos segundos (el código actual no tiene SSE ni cola); las reglas de la consulta están en DEF-39. | §5.5 |
| DEF-29 | Permiso nuevo | Un permiso nuevo para las descargas, asignado en `PermissionsByRole` (`src/salvia/config/Menu.go`) a los roles `ad` y `sv`. | DEC-13 |
| DEF-30 | Descargable 8: una fila por sesión | Cada fila es una sesión psicosocial (`team_contact`) y hay un archivo por formulario (cuatro). El tipo de formulario es un selector obligatorio de selección única, porque cada solicitud genera un solo CSV. La fecha base es la creación de la sesión. Los 38 envíos del formulario «Cierre de proceso psicosocial» y los envíos sin sesión no se pueden ligar a un caso y quedan fuera (PEN-01). | PF-20, PC-37, DEC-16 |
| DEF-31 | Contexto del caso en los descargables 5 a 11 | Cada archivo trae el código de caso (llave para cruzar con Registro y Seguimiento). Estado, fecha de creación, departamento, municipio, equipo y funcionario/a responsable del caso, y nombres y documento de la víctima, van como columnas opcionales (se entregan por DEC-17). | PC-6 |
| DEF-32 | Acceso a la URL | Una persona distinta del solicitante recibe «no encontrado» (no se revela que el trabajo existe). Sin sesión iniciada, se pide ingresar y se vuelve a la misma URL. El rol se vuelve a comprobar al descargar. El reporte consolidado actual guarda el `UserID` del trabajo pero no lo compara en los endpoints de estado y descarga: no se replica. | DEC-05 |
| DEF-33 | Columnas sin fuente | Las 3 variables del diccionario del cliente que no existen en la BD (Canal de reporte, «¿Es usted la víctima?» y Consentimiento para gestión de caso y notificaciones) salen como columna vacía, para mantener el orden y los encabezados del diccionario. | PC-10, PC-14, PC-18 |
| DEF-34 | Una fila por remisión (descargables 5 y 6) | Un caso puede tener varias remisiones: los descargables 5 y 6 traen una fila por remisión, no por caso. En el 6, las medidas de emergencia se resumen en columnas (conteos) y su detalle sale en el descargable 9. | PC-32, PC-33 |
| DEF-35 | Unidad de la fila en Entidades en la ruta | Una fila por entidad (sede) vinculada a la ruta del caso; las obligaciones se cuentan en columnas. | PC-50 |
| DEF-36 | Normalización de valores | Los valores escritos de dos formas (realizado/realizada, agendada/programada, mi_salvia/misalvia, ACTIVE/abierto…) se unen en una sola opción al listar y al descargar; corregirlos en la BD queda como mejora aparte. | PF-16, PC-8, PC-28, PC-45 |
| DEF-37 | Aviso por correo: contenido y casos límite | Se envía solo cuando el trabajo termina en «listo» (no en «fallido» ni «expirado»), a un solo destinatario: el correo de la cuenta de la persona, que se guarda en el trabajo al solicitar (`notification_email`). El mensaje dice que el archivo está completo, el nombre del descargable, hasta cuándo está disponible y el enlace a `/descargas/:id`; no adjunta el archivo ni incluye filtros ni datos de las personas atendidas. Si el envío falla, el trabajo sigue «listo» (el archivo se descarga desde la pantalla) y el error queda en el trabajo. Si la cuenta no tiene correo, no se envía y la pantalla no muestra el aviso. Se reutiliza el envío de correo que ya existe en Salvia-KL (`utils.EMail`). | DEC-19, PEN-15 |
| DEF-38 | Validaciones de la solicitud en el servidor | El servidor repite las validaciones de la pantalla y no confía en ella: el descargable existe y el rol puede usarlo; el rango tiene «Desde» y «Hasta», «Desde» no es posterior a «Hasta» y ninguna fecha es posterior a hoy (hora de Colombia); en el descargable 8 el tipo de formulario es obligatorio y es uno de los cuatro; cada opción elegida pertenece a la lista de su filtro; las opciones ligadas a una casilla («Borrador» y «seed-rme») solo se aceptan con la casilla marcada. Con «Descargar todo» se ignoran el rango y los filtros avanzados. Un error de validación responde 400 con un mensaje por filtro, en español. | §3.1, DEF-11 |
| DEF-39 | Aviso de archivo grande y consulta del progreso | La ventana de confirmación avisa que el archivo es muy grande desde 10.000 registros esperados (umbral configurable). La página de progreso consulta el estado cada 3 segundos, una petición a la vez; se detiene al llegar a un estado final o ante un «no encontrado»; se pausa mientras la pestaña está oculta y consulta de inmediato al volver; si una consulta falla, espera 3, 6, 12, 24 y 30 segundos (y repite 30) y conserva los últimos datos mostrados; se cancela al salir de la página. Hay botones «Actualizar ahora» y «Reintentar ahora». | DEF-12, DEF-28 |

### 11.3 Cambios frente al documento del cliente

| Tema | Documento del cliente | Esta especificación | Decisión |
| :--- | :--- | :--- | :--- |
| Formatos | CSV UTF-8 con BOM (prioridad) y Excel de una sola hoja. | Solo CSV UTF-8 con BOM, escrito en flujo. | DEC-09 |
| «Descargar todo» | Entrega todos los descargables (Registro y Seguimiento en archivos distintos). | Entrega los datos completos de un descargable específico, el elegido. | DEC-10 |
| Filtros | «Módulo» y «Rango de fechas». | «Módulo» es el descargable que se elige. Además del rango, se publican los filtros recomendados. | DEC-02, DEC-11 |
| Ventanas del Registro | Registro F1 entre el 5-nov-2024 y el 3-mar-2026; Registro F2 desde el 4-mar-2026. | Sin ventanas: el rango del usuario manda y se entregan los casos del formulario del descargable elegido. | DEC-14 |
| Seguimiento | Variables del Seguimiento, con bloques repetidos. | Un solo archivo; los bloques repetidos son columnas con la cantidad de entradas. | DEC-15 |
| Tamaño | No limitar el tamaño. | Sin tope de días ni de tamaño; el archivo vence a los 5 días. | DEC-03, DEC-08 |
| Acceso | Supervisión, coordinación y gestión del conocimiento. | Roles `ad` y `sv`, todo el país; `en` queda previsto con un parámetro de alcance. | DEC-13 |
| Trazabilidad | Cada descarga queda registrada. | La tabla de trabajos es el registro, con la marca «contiene datos personales». | DEC-06, DEC-17 |
| Aviso al terminar | No lo menciona. | Cuando el archivo queda listo, se envía un aviso por correo a la persona que lo pidió. | DEC-19 |
| Fechas y respuestas | Hora de Colombia, AAAA-MM-DD HH:MM:SS y texto completo, nunca códigos. | Sin cambio. | — |

## 12. Pendientes, supuestos y riesgos

### 12.1 Pendientes

| ID | Tema | Qué falta | Mientras tanto | ¿Bloquea? | Responsable |
| :--- | :--- | :--- | :--- | :--- | :--- |
| PEN-01 | Descargable 8: filas y envíos huérfanos | Confirmar que cada fila es una sesión y que hay cuatro archivos (DEF-30). El formulario «Cierre de proceso psicosocial» (38 envíos) no tiene ninguna sesión y otros 87 envíos de los cuatro formularios tampoco: como `form_submission` no guarda caso ni remisión, no se pueden ligar a un caso. Además 66 de las 298 sesiones no tienen formulario y no salen en ningún archivo. | Se construye por sesión con cuatro archivos y los huérfanos quedan fuera. | Sí, solo el descargable 8; los otros 10 pueden construirse ya | Cliente y producto |
| PEN-02 | Comunicar los cambios al cliente | El documento del cliente pedía Excel además de CSV, «Descargar todo» con todos los descargables, ventanas de fechas para F1 y F2 y archivos de detalle. La v1 entrega solo CSV, «Descargar todo» por descargable, sin ventanas, V.4 en un solo archivo, un archivo por formulario psicosocial, archivos vigentes 5 días, con datos personales y con un aviso por correo al terminar. | Se avanza con las decisiones registradas. | No | Producto |
| PEN-03 | Validación jurídica de los datos personales | Confirmar con jurídica del cliente el tratamiento de datos personales y sensibles en los archivos (Ley 1581 de 2012; verificar el régimen aplicable si hubiera datos de niñas, niños y adolescentes), la finalidad, la autorización de los roles y el tiempo de vida del archivo. | Se avanza con DEC-17; la validación se recomienda antes de producción. | No (recomendada antes de producción) | Jurídica y cliente |
| PEN-04 | Etiquetas de catálogos | Texto en español de cerca de 20 códigos que no tienen etiqueta en el código fuente: Formulario 1 (identidad de género, orientación sexual, grupo étnico, ámbito de la violencia, relación con la persona agresora) y sector de la entidad (oc, ot) en los descargables 7 y 11. El catálogo trae además el error «convivivente». | Salen como «Otro (código xx)» (DEF-16). | No | Cliente |
| PEN-05 | Clasificar las preguntas psicosociales | Las 199 preguntas de los cuatro formularios psicosociales no están clasificadas como dato personal o sensible. | Cada archivo del descargable 8 queda marcado «contiene datos personales» por sus columnas identificables, y se recomienda tratarlo como sensible. | No | Cliente |
| PEN-06 | Columnas opcionales | Confirmar cuáles de las columnas opcionales se quitan de cada archivo. El primer candidato es el bloque de 31 indicadores 1/0 del Seguimiento V.4, que repite el contenido de las columnas 24 a 26 (factores protectores, de riesgo y de riesgo extremo). | Se entregan todas (DEF-25). | No | Cliente |
| PEN-07 | Una sola instancia y disco del servidor | Confirmar que el backend corre en una sola instancia y qué tan efímero es el directorio donde se escriben los archivos (el despliegue parece ser Render). | Una instancia y directorio local (DEF-05, DEC-07). | No para desarrollar; sí para desplegar | Equipo técnico |
| PEN-08 | Nombres «Notificaciones» y «Entidades en la ruta» | Confirmar que «Notificaciones» son los oficios a entidades (`entity_letter`) y que «Entidades en la ruta» es `entity_case` (127 registros) y no las repeticiones de entidades del formulario de seguimiento. | Se construyen con esas entidades (PC-34, PC-48). | No | Cliente |
| PEN-09 | Roles «coordinación» y «gestión del conocimiento» | El documento del cliente nombra estos roles, que no existen en la plataforma. Definir si se crean, si equivalen a `ad` o `sv`, o si siguen fuera. | Solo `ad` y `sv` (DEC-13). | No | Cliente y producto |
| PEN-10 | Índices por fecha base | Ninguna columna de fecha base tiene índice hoy. Se recomienda crear uno por descargable y comparar los límites del rango en vez de convertir la columna. | Crear los índices cuando se midan tiempos con más volumen. | No | Equipo técnico |
| PEN-11 | Calidad de datos | Fechas de nacimiento no válidas y edad inconsistente (PF-12), ubicación de barreras (PF-13), sedes inexistentes (PF-14), remisión con fecha del año 0001 (PF-15), valores escritos de dos formas (PF-16) y fecha de respuesta de oficios anterior a su creación (PF-17). | Se descarga el dato tal como está, con la normalización de DEF-36; la edad se calcula desde la fecha de nacimiento (propuesta del libro de filtros). | No | Equipo técnico |
| PEN-12 | Confirmaciones de columnas | El resto de los pendientes del libro de columnas (PC-10 a PC-50): variables sin fuente, tipos de dato, fechas que hoy no se capturan, uniones por inferencia. Estado de cada uno en el Apéndice G. Además, seis columnas de los diccionarios del cliente piden la fecha como `DD/MM/AAAA` y la regla general del cliente es `AAAA-MM-DD` (§7): hay que confirmar cuál prevalece. | Cada uno tiene una sugerencia en el libro de columnas. Mientras tanto, todas las fechas salen como `AAAA-MM-DD`. | No | Cliente y Kreivo |
| PEN-13 | Protección contra fórmulas en el CSV (recomendación nueva) | Las celdas de texto libre que empiezan por `=`, `+`, `-` o `@` pueden ejecutarse como fórmula al abrir el CSV en Excel. Recomendación: anteponer un apóstrofo solo a las columnas de texto libre (no a números ni fechas). Un teléfono que empieza por «+» se vería con apóstrofo. | No se aplica hasta decidir. | No | Producto y equipo técnico |
| PEN-14 | Consulta del registro de descargas | La v1 no incluye una pantalla de auditoría: el registro se consulta directamente en la base de datos. Definir si se necesita una pantalla y qué rol la vería. | Sin pantalla de auditoría en la v1. | No | Producto |
| PEN-15 | Servidor de correo y casos límite del aviso | Hoy el único correo que envía la plataforma es el de restablecer contraseña. Los datos de acceso al servidor de correo están escritos en el código (`src/security/config/Config.go`) y el cliente de correo no verifica el certificado TLS (`InsecureSkipVerify`). Hay que confirmar: (a) que las credenciales pasen a variables de entorno antes de usarlas para este aviso; (b) qué hacer si la cuenta no tiene correo o tiene varios; (c) si debe avisarse también cuando el trabajo falla; (d) el límite de envíos del servidor de correo. Riesgo relacionado: R-08. | Se reutiliza el envío existente; un solo destinatario (el primer correo de la cuenta); aviso solo cuando el trabajo queda «listo» (DEF-37). | No para desarrollar; sí para desplegar | Equipo técnico y producto |

### 12.2 Supuestos

- Una sola instancia del backend (DEF-05, PEN-07).
- El directorio local del servidor es efímero (el despliegue parece ser Render); los archivos pueden desaparecer antes de los 5 días.
- Las cifras de volumen y cobertura son de una medición (15 y 16-dic-2026) y la base sigue en uso.
- No se midió el tiempo real de generación de un archivo grande (por ejemplo, Registro F2 con 153 columnas para todo el histórico); el diseño por lotes cortos busca evitar los tiempos de espera del pooler.
- Los textos en español de los catálogos que hoy están en el código (`Enums.go`) son los que quiere el cliente, salvo los cerca de 20 códigos sin etiqueta (PEN-04).
- El cliente acepta los cambios frente a su documento (PEN-02).

### 12.3 Riesgos

| ID | Riesgo | Mitigación |
| :--- | :--- | :--- |
| R-01 | Archivos con datos personales en el disco del servidor durante 5 días, sin cifrar. | Permisos restringidos, nombre aleatorio, entrega solo por el endpoint autenticado y limpieza a los 5 días. Cifrado en reposo y almacenamiento externo con URL firmada quedan para una fase posterior (DEC-07). |
| R-02 | Disco efímero: un reinicio puede borrar archivos antes de los 5 días. | Estado «Expirado» con un mensaje claro (DEF-02); la persona puede hacer una solicitud nueva (DEC-18). La vigencia de 5 días es un techo. |
| R-03 | Varias instancias del backend: el archivo local no se vería desde todas. | Se supone una sola instancia (DEF-05, PEN-07). |
| R-04 | Consultas largas contra la base de datos por el pooler de conexiones. | Lotes cortos con paginación por llave; sin transacción única (DEF-08). |
| R-05 | Varias descargas grandes al mismo tiempo cargan la base y el servidor. | 3 trabajos en progreso por persona y un tope global de ejecuciones a la vez, configurable; se propone 1 porque el grupo de conexiones a la base es de 2 (DEF-10). |
| R-06 | Espacio de disco agotado por archivos grandes. | Sin límite definido en la v1; vigilar y definir un tope global de espacio. |
| R-07 | Las respuestas de los formularios V.4 y psicosociales viven en la tabla dinámica `answer`: filtrar y exportar por pregunta es lento. | Resolver por lotes y, si hace falta, precalcular las respuestas como columnas del archivo. |
| R-08 | Los datos de acceso al servidor de correo están escritos en el código y el cliente de correo no verifica el certificado TLS. | Pasar las credenciales a variables de entorno y verificar el certificado antes de enviar el aviso desde esta funcionalidad (PEN-15). Los valores no se copian en ningún documento. |

## Apéndice A. Valores de las listas de los filtros de la v1

Valor guardado, etiqueta que se muestra, cantidad de registros y porcentaje, medidos el 16-dic-2026. Solo las listas de los filtros que se publican en la v1. Para el filtro D8-02 se omiten las opciones «Cierre de proceso psicosocial» y «(Sin dato)», que quedan fuera de la v1 (PEN-01).

**D1-02 · Estado del reporte** (1 · Reporte)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| v | Válido | 1.247 | 35,5 % |
| i | Inválido | 2.269 | 64,5 % |

**D1-03 · ¿El reporte generó un caso?** (1 · Reporte)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| sí | Sí (el reporte generó un caso) | 147 | 4,2 % |
| no | No | 3.369 | 95,8 % |

**D1-04 · Tipo de reporte (quién reporta)** (1 · Reporte)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| report_type_v | Es la víctima (formulario v1) | 106 | 3,0 % |
| report_type_r | Reporta un hecho de otra persona (formulario v1) | 443 | 12,6 % |
| report_type_v2_victima | Víctima (formulario v2) | 9 | 0,3 % |
| report_type_v2_tercero | Tercera persona (formulario v2) | 3 | 0,1 % |
| report_type_v2_familiar | Familiar de víctima de feminicidio u homicidio (v2) | 3 | 0,1 % |
| report_type_v2_hombre | Hombre con posibilidad de ejercer violencia (v2) | 1 | 0,0 % |
| (sin Formulario 2) | Reporte sin Formulario 2 | 2.951 | 83,9 % |

**D2-04 · Rango de edad** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| 0-5 | 0 a 5 años | 31 | 0,2 % |
| 6-11 | 6 a 11 años | 6 | 0,0 % |
| 12-17 | 12 a 17 años | 42 | 0,3 % |
| 18-28 | 18 a 28 años | 3.662 | 25,8 % |
| 29-59 | 29 a 59 años | 8.695 | 61,4 % |
| 60+ | 60 años o más | 605 | 4,3 % |
| (no válida) | Fecha de nacimiento no válida (más de 110 años o posterior a la creación) | 1.127 | 8,0 % |

**D2-05 · Sexo** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| m | Hombre | 305 | 2,2 % |
| w | Mujer | 13.773 | 97,2 % |
| i | Intersexual | 7 | 0,0 % |
| (vacío) | Sin dato | 83 | 0,6 % |

**D2-09 · Nacionalidad** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| c | Colombiana | 13.674 | 96,5 % |
| f | Extranjera | 411 | 2,9 % |
| (vacío) | Sin dato | 83 | 0,6 % |

**D2-12 · Ocurrencia de los hechos (primera vez o recurrente)** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| r | Recurrente | 10.270 | 72,5 % |
| f | Primera vez | 3.898 | 27,5 % |

**D2-13 · Violencia experimentada** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| ph | Física | 6.468 | 45,7 % |
| ps | Psicológica | 5.842 | 41,2 % |
| sx | Sexual | 918 | 6,5 % |
| ot | Otras | 468 | 3,3 % |
| pm | Patrimonial o económica | 314 | 2,2 % |
| vc | Vicaria | 114 | 0,8 % |
| po | Política | 40 | 0,3 % |
| re | Reproductiva | 4 | 0,0 % |

**D2-15 · Relación con la persona agresora** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| pn | Pareja permanente/temporal | 5.870 | 41,4 % |
| ex | Expareja | 5.176 | 36,5 % |
| na | Ninguno | 503 | 3,6 % |
| ot | Otro | 476 | 3,4 % |
| fl | Familiar convivivente | 454 | 3,2 % |
| bf | Novio | 323 | 2,3 % |
| ng | Vecino | 313 | 2,2 % |
| fm | Familiar | 271 | 1,9 % |
| fn | Familiar no convivivente | 182 | 1,3 % |
| wp | Compañero de trabajo | 156 | 1,1 % |
| fr | Amigo | 138 | 1,0 % |
| fd | Familiar diferente a la pareja | 91 | 0,6 % |
| bs | Jefe | 79 | 0,6 % |
| pp | (código que no está en el catálogo del código) | 56 | 0,4 % |
| sp | Compañero de estudios | 35 | 0,2 % |
| pf | Amigo de la pareja | 28 | 0,2 % |
| tp | (código que no está en el catálogo del código) | 14 | 0,1 % |
| (vacío) | Sin dato | 3 | 0,0 % |

**D2-17 · Existe riesgo feminicida** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| y | Sí | 8.308 | 58,6 % |
| n | No | 5.860 | 41,4 % |

**D2-18 · ¿Está en riesgo inminente?** (2 · Registro · Formulario 1)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| y | Sí | 3.713 | 26,2 % |
| n | No | 5.426 | 38,3 % |
| (vacío) | Pregunta que no existía en el formulario anterior al 10-jul-2025 | 4.946 | 34,9 % |
| (nulo) | Sin dato | 83 | 0,6 % |

**D3-02 · Estado del caso** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| ra | Enrutado aprobado | 3.022 | 90,3 % |
| bo | Borrador | 206 | 6,2 % |
| cd | Cerrado | 93 | 2,8 % |
| in | Iniciado | 15 | 0,4 % |
| te | Terminado | 10 | 0,3 % |
| fc | Primer contacto | 0 | 0,0 % |
| r | Enrutado por aprobar | 0 | 0,0 % |
| ex | Vencido | 0 | 0,0 % |
| is | Con novedades | 0 | 0,0 % |
| iv | Inválido | 0 | 0,0 % |
| (vacío) | Sin estado | 1 | 0,0 % |

**D3-03 · Nivel de riesgo del tamizaje** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| 1 | Bajo | 503 | 15,0 % |
| 2 | Moderado | 782 | 23,4 % |
| 3 | Alto | 1.267 | 37,9 % |
| 4 | Extremo | 589 | 17,6 % |
| (vacío) | Sin nivel de riesgo (borradores) | 206 | 6,2 % |

**D3-07 · Rango de edad** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| 0-5 | 0 a 5 años | 19 | 0,6 % |
| 6-11 | 6 a 11 años | 2 | 0,1 % |
| 12-17 | 12 a 17 años | 1 | 0,0 % |
| 18-28 | 18 a 28 años | 947 | 28,3 % |
| 29-59 | 29 a 59 años | 2.076 | 62,0 % |
| 60+ | 60 años o más | 92 | 2,7 % |
| (no válida) | Fecha de nacimiento no válida (más de 110 años o posterior a la creación) | 210 | 6,3 % |

**D3-08 · Tipos de violencia** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| ps | Psicológica / emocional | 2.968 | 88,7 % |
| fi | Física | 1.948 | 58,2 % |
| po | Patrimonial o económica | 1.066 | 31,8 % |
| se | Sexual | 639 | 19,1 % |
| vi | Vicaria (a través de hijos/as u otras personas dependientes) | 548 | 16,4 % |
| pl | Política | 44 | 1,3 % |
| re | Reproductiva | 24 | 0,7 % |

**D3-09 · Ámbitos de la violencia** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| ic | Ámbito intrafamiliar (esposos y/o compañeros permanentes y/o parejas de hecho y/o familiares) Conviviente | 1.342 | 40,1 % |
| rn | Ámbito relacional (parejas, exparejas, otros/as) que NO conviven | 1.227 | 36,7 % |
| ad | Ámbito digital | 333 | 9,9 % |
| co | Ámbito comunitario y/o vecinal y/o organizativo | 218 | 6,5 % |
| al | Ámbito laboral | 128 | 3,8 % |
| ae | Ámbito educativo | 80 | 2,4 % |
| ac | Ámbito de conflicto armado | 34 | 1,0 % |
| ai | Ámbito institucional | 30 | 0,9 % |
| ap | Ámbito político | 22 | 0,7 % |
| ce | Ámbito cultural, entretenimiento y ocio | 15 | 0,4 % |
| as | Ámbito de la salud | 15 | 0,4 % |
| ri | Ámbito reclusión intramural | 5 | 0,1 % |
| de | Ámbito deportivo | 2 | 0,1 % |

**D3-12 · Frecuencia de la agresión** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| re | La agresión ha sido recurrente (más de 2 veces) | 2.608 | 77,9 % |
| pr | Es la primera vez que la agrede | 394 | 11,8 % |
| se | Es la segunda vez que la agrede | 137 | 4,1 % |
| (borrador) | Sin dato (valor por defecto «No» en borradores) | 208 | 6,2 % |

**D3-13 · Relación con la persona agresora** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| ex | Expareja o antigua pareja | 1.279 | 38,2 % |
| pi | Pareja íntima | 1.052 | 31,4 % |
| sr | Sin relación | 202 | 6,0 % |
| of | Otros familiares civiles o consanguíneos -Primo(a)- abuelo(a), tío(a), cuñado(a), suegro(a), madrastra, padrastro, etc.- | 115 | 3,4 % |
| ve | Vecino(a) | 97 | 2,9 % |
| am | Amigo(a) | 90 | 2,7 % |
| he | Hermano(a) | 52 | 1,6 % |
| co | Compañero(a) de trabajo | 50 | 1,5 % |
| su | Supervisor(a) / empleador(a) / jefe(a) | 44 | 1,3 % |
| ot | Otro | 43 | 1,3 % |
| pa | Padre | 30 | 0,9 % |
| ma | Madre | 20 | 0,6 % |
| af | Amigo de la familia | 17 | 0,5 % |
| ci | Coinquilino(a) / persona con quien comparte vivienda | 15 | 0,4 % |
| cl | Clientes | 14 | 0,4 % |
| ps | Proveedor(a) de servicios | 6 | 0,2 % |
| rp | Representante de la entidad contratante o de la interventoria en contextos de contratación tercerizada. | 6 | 0,2 % |
| ce | Compañero(a) de estudios | 6 | 0,2 % |
| pr | Profesor(a) / instructor(a) / coach | 4 | 0,1 % |
| en | Encargado del cuidado | 0 | 0,0 % |
| (borrador) | Sin dato (valor por defecto «No» en borradores) | 205 | 6,1 % |

**D3-15 · Población de especial protección** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| nn | Ninguno | 1.962 | 58,6 % |
| cf | Mujer cabeza de familia | 757 | 22,6 % |
| vc | Víctimas del conflicto armado | 361 | 10,8 % |
| mb | Mujer buscadora de víctimas de desaparición forzada | 72 | 2,2 % |
| ls | Líderes(as) sociales | 58 | 1,7 % |
| am | Adultas(os) mayores | 53 | 1,6 % |
| pd | Población desmovilizada y/o firmante del Acuerdo de Paz | 27 | 0,8 % |
| md | Migrantes deportados o expulsados de la República Bolivariana de Venezuela | 19 | 0,6 % |
| aj | Adolescentes y jóvenes en el Sistema de Responsabilidad Penal | 11 | 0,3 % |
| ph | Población habitante de calle | 7 | 0,2 % |
| mc | Migrantes colombianos repatriados | 5 | 0,1 % |
| pl | Población privada de la libertad | 3 | 0,1 % |
| np | Niñas, niños, adolescentes y jóvenes en proceso de restablecimiento de derechos | 2 | 0,1 % |
| nd | Niñas, niños, adolescentes y jóvenes desvinculados del conflicto armado | 1 | 0,0 % |
| vd | Voluntarias(os) acreditados(as) de la Defensa Civil, la Cruz Roja y el Cuerpo de Bomberos | 1 | 0,0 % |
| vf | Veteranas(os) de la Fuerza Pública | 1 | 0,0 % |
| pp | Personas del programa de protección a testigos | 0 | 0,0 % |

**D3-20 · Nacionalidad** (3 · Registro · Formulario 2)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| co | Colombiana | 2.941 | 87,9 % |
| ex | Extranjera | 201 | 6,0 % |
| ap | Apátrida (personas sin nacionalidad) | 1 | 0,0 % |
| (borrador) | Sin dato (valor por defecto «No» en borradores) | 204 | 6,1 % |

**D4-02 · Estado del seguimiento** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| REALIZADO | Realizado | 120 | 69,0 % |
| VENCIDO | Vencido | 23 | 13,2 % |
| PENDIENTE | Pendiente | 20 | 11,5 % |
| NO_COMPLETADO | No completado | 10 | 5,7 % |
| REPROGRAMADO | Reprogramado | 1 | 0,6 % |

**D4-05 · Equipo de seguimiento** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| SIN_EQUIPO | Sin equipo | 143 | 82,2 % |
| Riesgo alto | Riesgo alto | 19 | 10,9 % |
| Riesgo bajo | Riesgo bajo | 11 | 6,3 % |
| Hombres | Hombres | 0 | 0,0 % |
| (vacío) | Sin dato | 1 | 0,6 % |

**D4-06 · Nivel de riesgo del seguimiento** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| SIN_EVALUAR | Sin evaluar | 150 | 86,2 % |
| BAJO | Bajo | 2 | 1,1 % |
| MODERADO | Moderado | 0 | 0,0 % |
| ALTO | Alto | 9 | 5,2 % |
| EXTREMO | Extremo | 13 | 7,5 % |

**D4-13 · ¿Hubo nuevos hechos de violencia desde el último seguimiento?** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| true | Sí | 38 | 21,8 % |
| false | No | 109 | 62,6 % |
| (sin respuesta) | Pregunta sin responder en el envío | 27 | 15,5 % |

**D4-14 · ¿Hay necesidades que requieren remisión a los equipos?** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| true | Sí | 67 | 38,5 % |
| false | No | 62 | 35,6 % |
| (sin respuesta) | Pregunta sin responder en el envío | 45 | 25,9 % |

**D4-15 · Equipos a los que remite** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| medidas | Medidas de Emergencia | 48 | 27,6 % |
| psico | Atención psicosocial | 17 | 9,8 % |
| estabilizacion | Estabilización | 10 | 5,7 % |
| osignh | Psicosocial Personas OSIGNH | 3 | 1,7 % |
| discapacidad | Equipo Discapacidad | 1 | 0,6 % |
| hombres | Atención Hombres | 1 | 0,6 % |
| (sin respuesta) | Pregunta sin responder en el envío | 108 | 62,1 % |

**D4-17 · ¿Se concluye el ciclo de atención?** (4 · Seguimiento V.4)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| true | Sí (se concluye el ciclo) | 6 | 3,4 % |
| false | No | 121 | 69,5 % |
| (sin respuesta) | Pregunta sin responder en el envío | 47 | 27,0 % |

**D5-02 · Tipo de remisión** (5 · Remisiones a Psicosocial)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| derivacion | Derivación | 64 | 94,1 % |
| osignh | OSIGNH | 3 | 4,4 % |
| psicosocial | Psicosocial | 1 | 1,5 % |

**D5-03 · Estado de la remisión** (5 · Remisiones a Psicosocial)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| abierto | Abierto | 12 | 17,6 % |
| en_gestion | En gestión | 31 | 45,6 % |
| en_devolucion | En devolución | 4 | 5,9 % |
| cerrado | Cerrado | 16 | 23,5 % |
| ACTIVE | ACTIVE (valor heredado; no está en la lista de la pantalla) | 5 | 7,4 % |

**D5-04 · Equipo que remite** (5 · Remisiones a Psicosocial)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| Riesgo bajo | Riesgo bajo | 12 | 17,6 % |
| Riesgo alto | Riesgo alto | 9 | 13,2 % |
| Supervisor | Supervisor | 6 | 8,8 % |
| SIN_EQUIPO | Sin equipo | 6 | 8,8 % |
| (vacío) | Sin dato | 35 | 51,5 % |

**D6-02 · Estado de la remisión** (6 · Remisiones a Medidas de emergencia)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| pendiente_de_revision | Pendiente de revisión | 30 | 32,6 % |
| riesgo_inminente_por_decidir_via | Riesgo inminente: por decidir vía | 14 | 15,2 % |
| asignada | Asignada | 12 | 13,0 % |
| en_seguimiento | En seguimiento | 9 | 9,8 % |
| descartada | Descartada | 4 | 4,3 % |
| por_asignar | Por asignar | 3 | 3,3 % |
| cerrada_por_no_contacto | Cerrada por no contacto | 3 | 3,3 % |
| por_cotizar | Por cotizar | 3 | 3,3 % |
| aprobadas | Aprobadas | 3 | 3,3 % |
| riesgo_inminente_por_entregar_medida | Riesgo inminente: por entregar medida | 2 | 2,2 % |
| devuelta_para_justificacion | Devuelta para justificación | 2 | 2,2 % |
| riesgo_inminente_por_escalar_cruz_roja | Riesgo inminente: por escalar a Cruz Roja | 1 | 1,1 % |
| devuelta_a_seguimiento | Devuelta a seguimiento | 1 | 1,1 % |
| por_aprobar_cotizaciones | Por aprobar cotizaciones | 1 | 1,1 % |
| en_gestion_documental | En gestión documental | 1 | 1,1 % |
| caracterizado | Caracterizado | 1 | 1,1 % |
| por_revisar_trazabilidad | Por revisar trazabilidad | 1 | 1,1 % |
| riesgo_inminente_por_confirmar_seguridad | Riesgo inminente: por confirmar seguridad | 1 | 1,1 % |

**D6-03 · Urgencia** (6 · Remisiones a Medidas de emergencia)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| normal | Normal | 63 | 68,5 % |
| riesgo_inminente | Riesgo inminente | 29 | 31,5 % |

**D6-06 · Equipo que remite** (6 · Remisiones a Medidas de emergencia)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| Riesgo bajo | Riesgo bajo | 45 | 48,9 % |
| Riesgo alto | Riesgo alto | 11 | 12,0 % |
| SIN_EQUIPO | Sin equipo | 1 | 1,1 % |
| seed-rme | seed-rme (parece dato de prueba) | 17 | 18,5 % |
| (vacío) | Sin dato | 18 | 19,6 % |

**D7-02 · Estado del oficio** (7 · Notificaciones)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| por_proyectar | Por proyectar | 141 | 60,0 % |
| para_revisar | Para revisar | 46 | 19,6 % |
| en_correccion | En corrección | 16 | 6,8 % |
| aprobacion_juridica | Aprobación jurídica | 9 | 3,8 % |
| para_radicar | Para radicar | 0 | 0,0 % |
| radicado | Radicado | 5 | 2,1 % |
| respondido | Respondido | 18 | 7,7 % |

**D7-04 · Sector de la entidad** (7 · Notificaciones)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| js | Justicia | 76 | 32,3 % |
| he | Salud | 36 | 15,3 % |
| pt | Protección | 30 | 12,8 % |
| os | Otros sectores | 2 | 0,9 % |
| ot | Otro | 2 | 0,9 % |
| (sin entidad) | El oficio no tiene entidad asociada | 89 | 37,9 % |

**D8-02 · Tipo de formulario (define el archivo)** (8 · Formularios psicosociales)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| Primer Contacto Psicosocial | Primer Contacto Psicosocial | 107 | 35,9 % |
| Primera Atención Psicosocial | Primera Atención Psicosocial | 42 | 14,1 % |
| Atención Psicosocial | Atención Psicosocial | 40 | 13,4 % |
| Cierre Psicosocial | Cierre Psicosocial | 43 | 14,4 % |
| (sin formulario) | Sesión sin formulario diligenciado | 66 | 22,1 % |

**D8-03 · Tipo de sesión** (8 · Formularios psicosociales)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| PRIMER_CONTACTO | Primer contacto | 76 | 25,5 % |
| PRIMERA_ATENCION | Primera atención | 38 | 12,8 % |
| ATENCION_PSICOSOCIAL | Atención psicosocial | 36 | 12,1 % |
| CIERRE | Cierre | 41 | 13,8 % |
| PRIMER_CONTACTO_CON_ATENCION | Primer contacto con atención | 28 | 9,4 % |
| CONTACTO_SIN_ATENCION | Contacto sin atención | 12 | 4,0 % |
| CIERRE_NO_CONSENTIMIENTO | Cierre por no consentimiento | 1 | 0,3 % |
| (vacío) | Sin tipo de sesión | 66 | 22,1 % |

**D8-04 · Estado de la sesión** (8 · Formularios psicosociales)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| agendada | Agendada | 81 | 27,2 % |
| programada | Programada | 12 | 4,0 % |
| en_proceso | En proceso | 23 | 7,7 % |
| realizado | Realizada | 67 | 22,5 % |
| realizada | Realizada (escritura distinta) | 1 | 0,3 % |
| cancelada | Cancelada | 13 | 4,4 % |
| (vacío) | Sin estado | 101 | 33,9 % |

**D9-02 · Tipo de medida** (9 · Medidas de emergencia concretas)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| alojamiento | Alojamiento | 71 | 35,0 % |
| transporte | Transporte | 65 | 32,0 % |
| alimentacion | Alimentación | 29 | 14,3 % |
| vestuario | Vestuario | 20 | 9,9 % |
| apoyo_psico | Apoyo psicosocial | 8 | 3,9 % |
| otras | Otras medidas de emergencia | 4 | 2,0 % |
| casa_acogida | Casa de acogida | 2 | 1,0 % |
| aseo | Aseo | 1 | 0,5 % |
| boton_panico | Botón de pánico | 1 | 0,5 % |
| medida_proteccion | Medida de protección | 1 | 0,5 % |
| reubicacion | Reubicación | 1 | 0,5 % |

**D9-03 · Estado de la medida** (9 · Medidas de emergencia concretas)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| ACTIVE | Activa | 168 | 82,8 % |
| ENTREGADA | Entregada | 29 | 14,3 % |
| CLOSED | Cerrada | 6 | 3,0 % |

**D9-04 · ¿Es de riesgo inminente?** (9 · Medidas de emergencia concretas)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| sí | Sí | 50 | 24,6 % |
| no | No | 153 | 75,4 % |

**D10-02 · Sector de la barrera** (10 · Barreras)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| justicia | Justicia | 84 | 40,2 % |
| proteccion | Protección | 58 | 27,8 % |
| salud | Salud | 57 | 27,3 % |
| otras_instituciones | Otras instituciones | 6 | 2,9 % |
| transversales | Transversales | 3 | 1,4 % |
| barrera_transversal | Barrera transversal | 1 | 0,5 % |

**D10-03 · Estado de la barrera** (10 · Barreras)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| OPEN | Abierta | 34 | 16,3 % |
| En Gestion | En gestión | 150 | 71,8 % |
| MANAGED | Gestionada / articulada | 25 | 12,0 % |

**D11-02 · Sector de la entidad** (11 · Entidades en la ruta)

| Valor guardado | Etiqueta | Registros | % |
| :--- | :--- | ---: | ---: |
| js | Justicia | 53 | 41,4 % |
| he | Salud | 26 | 20,3 % |
| pt | Protección | 24 | 18,8 % |
| os | Otros sectores | 12 | 9,4 % |
| oc | Otro (código oc) | 1 | 0,8 % |
| ot | Otro | 1 | 0,8 % |
| (sin entidad) | Sin entidad asociada | 11 | 8,6 % |

## Apéndice B. Filtros que no se publican en la v1

Son los 119 filtros opcionales y los 2 filtros recomendados que se retiraron por la decisión DEC-15 (D4-23 y D4-26). Quedan para una fase posterior. Los filtros sensibles (diez) y el de códigos de caso o de reporte están entre los opcionales; las reglas 16 y 17 dicen cómo tratarlos si se publican.

**1 · Reporte** (3 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D1-05 | Versión del formulario de reporte | Selección única | Tipo o clase | General | Opcional |  |
| D1-06 | Departamento → Municipio del reporte | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional |  |
| D1-07 | Código(s) de reporte | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**2 · Registro · Formulario 1** (14 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D2-03 | Departamento → Municipio de ocurrencia | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional |  |
| D2-06 | Identidad de género | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D2-07 | Orientación sexual | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D2-08 | Grupo étnico | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D2-10 | Discapacidad | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D2-11 | Procedencia (urbana o rural) | Selección única | Características de la víctima | General | Opcional |  |
| D2-14 | Ámbito de la violencia | Selección múltiple | Hechos de violencia y persona agresora | General | Opcional |  |
| D2-16 | Persona agresora conocida o desconocida | Selección única | Hechos de violencia y persona agresora | General | Opcional |  |
| D2-19 | ¿Ha recibido amenazas de muerte o de daño grave? | Sí / No / Todos | Riesgo y urgencia | General | Opcional |  |
| D2-20 | ¿La persona agresora tiene acceso a armas? | Sí / No / Todos | Riesgo y urgencia | General | Opcional |  |
| D2-21 | ¿Reportó antes la situación? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D2-23 | Funcionario/a responsable del caso | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D2-24 | Equipo del caso | Selección múltiple | Equipo y personas que atienden | General | Opcional |  |
| D2-25 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**3 · Registro · Formulario 2** (18 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D3-05 | Departamento → Municipio de residencia actual | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional |  |
| D3-10 | Escenario de la violencia | Selección múltiple | Hechos de violencia y persona agresora | General | Opcional |  |
| D3-11 | Zona del hecho | Selección múltiple | Ubicación | General | Opcional |  |
| D3-14 | Número de personas agresoras | Selección múltiple | Hechos de violencia y persona agresora | General | Opcional |  |
| D3-16 | Pertenencia étnica | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D3-17 | Identidad de género | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D3-18 | Orientación sexual | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D3-19 | Sexo asignado al nacer | Selección múltiple | Características de la víctima | General | Opcional |  |
| D3-21 | Condición migratoria | Selección múltiple | Características de la víctima | Sensible | Opcional |  |
| D3-22 | Nivel educativo | Selección múltiple | Características de la víctima | General | Opcional |  |
| D3-23 | Estrato socioeconómico | Selección múltiple | Características de la víctima | General | Opcional |  |
| D3-24 | Persona con discapacidad | Sí / No / Todos | Características de la víctima | Sensible | Opcional |  |
| D3-25 | Estado de gestación | Sí / No / Todos | Características de la víctima | Sensible | Opcional |  |
| D3-26 | ¿Reportó antes a una autoridad? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D3-27 | Acciones del plan de atención | Selección múltiple | Indicadores Sí / No | General | Opcional |  |
| D3-28 | Equipo del caso | Selección múltiple | Equipo y personas que atienden | General | Opcional |  |
| D3-29 | Funcionario/a responsable del caso | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D3-30 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**4 · Seguimiento V.4** (19 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D4-03 | Rango de fechas · fecha programada | Rango de fechas (desde – hasta) | Otras fechas (hechos, programada, realización…) | General | Opcional |  |
| D4-04 | Rango de fechas · fecha de realización | Rango de fechas (desde – hasta) | Otras fechas (hechos, programada, realización…) | General | Opcional |  |
| D4-07 | N.º de seguimiento del caso | Rango numérico (mín – máx) | Tipo o clase | General | Opcional |  |
| D4-08 | Funcionario/a que realizó el seguimiento | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D4-09 | Departamento → Municipio del caso | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional |  |
| D4-10 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |
| D4-11 | ¿Tiene barreras activas vinculadas? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D4-12 | ¿Quién brindó la información? | Selección única | Respuestas clave del formulario | General | Opcional |  |
| D4-16 | ¿La remisión a medidas de emergencia es de riesgo inminente? | Sí / No / Todos | Respuestas clave del formulario | General | Opcional |  |
| D4-18 | ¿Ha puesto en conocimiento de alguna entidad los hechos? | Sí / No / Todos | Respuestas clave del formulario | General | Opcional |  |
| D4-19 | ¿Se identificó una barrera nueva? | Sí / No / Todos | Respuestas clave del formulario | General | Opcional |  |
| D4-20 | Factores de riesgo presentes | Selección múltiple | Respuestas clave del formulario | General | Opcional |  |
| D4-21 | Factores protectores presentes | Selección múltiple | Respuestas clave del formulario | General | Opcional |  |
| D4-22 | Equipo al que se reasigna el caso | Selección única | Respuestas clave del formulario | General | Opcional |  |
| D4-23 | Sector de la entidad | Selección múltiple | Entidad y sector | General | Retirado (DEC-15) |  |
| D4-24 | Departamento → Municipio de la entidad | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional | Dependía de los archivos 4b y 4c, retirados (DEC-15). |
| D4-25 | Entidad | Lista con búsqueda | Entidad y sector | General | Opcional | Dependía de los archivos 4b y 4c, retirados (DEC-15). |
| D4-26 | Sector de la barrera | Selección múltiple | Entidad y sector | General | Retirado (DEC-15) |  |
| D4-27 | Tipo de registro (nueva o con seguimiento) | Selección única | Tipo o clase | General | Opcional | Dependía de los archivos 4b y 4c, retirados (DEC-15). |

**5 · Remisiones a Psicosocial** (10 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D5-05 | ¿Ya se hizo el primer contacto? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D5-06 | ¿Ya se hizo la primera atención? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D5-07 | N.º de sesiones | Rango numérico (mín – máx) | Indicadores Sí / No | General | Opcional |  |
| D5-08 | Profesional psicosocial asignado/a | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D5-09 | Dupla asignada | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D5-10 | Funcionario/a que remite | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D5-11 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D5-13 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D5-14 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D5-15 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**6 · Remisiones a Medidas de emergencia** (9 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D6-04 | Resultado de la revisión | Selección múltiple | Estado | General | Opcional |  |
| D6-05 | Funcionario/a asignado/a | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D6-07 | Tipo de medida solicitada | Selección múltiple | Tipo o clase | General | Opcional |  |
| D6-08 | Rango de fechas · fecha de la remisión | Rango de fechas (desde – hasta) | Otras fechas (hechos, programada, realización…) | General | Opcional |  |
| D6-09 | ¿Tiene formulario de caracterización? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D6-10 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D6-12 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D6-13 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D6-14 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**7 · Notificaciones** (10 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D7-03 | Prioridad | Selección única | Riesgo y urgencia | General | Opcional |  |
| D7-06 | Departamento → Municipio de la entidad | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional |  |
| D7-07 | Sector de la barrera | Selección múltiple | Tipo o clase | General | Opcional |  |
| D7-08 | ¿La entidad respondió? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D7-09 | ¿Tiene número de radicado? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D7-10 | Funcionario/a que gestiona | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D7-11 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D7-13 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D7-14 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D7-15 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**8 · Formularios psicosociales** (9 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D8-05 | ¿Sesión completada? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D8-06 | Profesional que atendió | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D8-07 | Dupla | Lista con búsqueda | Equipo y personas que atienden | General | Opcional |  |
| D8-08 | Rango de fechas · fecha programada | Rango de fechas (desde – hasta) | Otras fechas (hechos, programada, realización…) | General | Opcional |  |
| D8-09 | Rango de fechas · fecha de realización | Rango de fechas (desde – hasta) | Otras fechas (hechos, programada, realización…) | General | Opcional |  |
| D8-10 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D8-12 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D8-13 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D8-14 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**9 · Medidas de emergencia concretas** (6 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D9-05 | Estado de la cotización | Selección múltiple | Estado | General | Opcional |  |
| D9-06 | ¿Tiene remisión de origen? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D9-07 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D9-09 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D9-10 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D9-11 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**10 · Barreras** (13 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D10-04 | ¿Enlace territorial activado? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D10-05 | Departamento → Municipio de la barrera | Departamento → Municipio (en cascada) | Ubicación | Territorial | Opcional |  |
| D10-06 | Tipos de barreras estructurales | Selección múltiple | Tipo o clase | General | Opcional |  |
| D10-07 | Entidad | Lista con búsqueda | Entidad y sector | General | Opcional |  |
| D10-08 | ¿La barrera persiste? (último seguimiento) | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D10-09 | ¿Se cerró la barrera? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D10-10 | Motivo de cierre | Selección múltiple | Estado | General | Opcional |  |
| D10-11 | Última respuesta institucional | Selección múltiple | Estado | General | Opcional |  |
| D10-12 | Rango de fechas · fecha en que se presentó la barrera | Rango de fechas (desde – hasta) | Otras fechas (hechos, programada, realización…) | General | Opcional |  |
| D10-13 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D10-15 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D10-16 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D10-17 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

**11 · Entidades en la ruta** (10 filtros)

| ID | Filtro | Control | Familia | Sensibilidad | Estado | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| D11-05 | ¿La ruta se actualizó? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D11-06 | ¿Requiere nueva activación? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D11-07 | Canal de activación | Selección múltiple | Tipo o clase | General | Opcional |  |
| D11-08 | Obligaciones de la entidad | Selección múltiple | Estado | General | Opcional |  |
| D11-09 | ¿La entidad respondió? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D11-10 | ¿Tiene radicado? | Sí / No / Todos | Indicadores Sí / No | General | Opcional |  |
| D11-11 | Estado del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D11-13 | Equipo del caso | Selección múltiple | Contexto del caso | General | Opcional |  |
| D11-14 | Funcionario/a responsable del caso | Lista con búsqueda | Contexto del caso | General | Opcional |  |
| D11-15 | Código(s) de caso | Lista con búsqueda | Búsqueda por código | Identificador | Opcional |  |

## Apéndice C. Filtros no recomendados

Candidatos que se analizaron y se descartaron, con el motivo y la alternativa propuesta.

| # | Descargable | Filtro candidato | Fuente | Motivo | Evidencia | Alternativa |
| ---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | 1 Reporte | Nombre, documento, teléfono o correo de quien reporta o de la víctima | `victim_contact.victim_contact_names · victim_contact.victim_contact_last_names` | Dato personal identificable: para filtrar habría que enviarlo en la petición y mostrarlo en pantalla. | 3.384 de 3.516 reportes tienen nombre. | Filtro «Código(s) de reporte» (solo por POST). |
| 2 | 1 Reporte | Funcionario/a que gestiona el reporte | `victim_contact.victim_contact_agent_id` | Casi sin datos. | Solo 13 de 3.516 reportes (0,4 %). | Ninguna hasta que se registre quién gestiona el reporte. |
| 3 | 1 Reporte | Equipo del reporte | `victim_contact.victim_contact_team` | La columna está vacía. | 0 de 3.516 reportes. | — |
| 4 | 1 Reporte | Motivo de cierre del reporte | `victim_contact.victim_contact_close_reason` | Casi sin datos. | 5 de 3.516 reportes. | Filtro «Estado del reporte». |
| 5 | 1 Reporte | Rol de quien reporta | `victim_contact.victim_contact_reporter_role` | Casi sin datos. | 2 de 3.516 reportes. | Filtro «Tipo de reporte (quién reporta)». |
| 6 | 1 Reporte | «¿Recibirá llamada?» y «¿tiene rol de cuidado?» | `victim_contact_form2.victim_contact_form2_will_receive_call · victim_contact_form2.victim_contact_form2_has_care_role` | Cobertura incompleta incluso dentro del Formulario 2. | 118 y 449 de 565 reportes del Formulario 2. | — |
| 7 | 1 Reporte | Canal de reporte | (sin fuente en la BD) | El diccionario del cliente lo pide, pero la plataforma no lo guarda. | Sin columna en la base de datos. | Filtro «Versión del formulario de reporte» mientras no se registre el canal. |
| 8 | 2 Registro F1 | Edad (columna de edad del Formulario 1) | `victim_case_form1.victim_case_form1_age` | No es confiable. | Difiere de la edad calculada con la fecha de nacimiento en 4.313 de 14.168 casos y vale 0 en unos 3.400. | Filtro «Rango de edad», calculado con la fecha de nacimiento. |
| 9 | 2 Registro F1 | Estado del caso | `victim_case.victim_case_status` | No discrimina. | 14.167 de 14.168 casos del Formulario 1 están en «Enrutado aprobado». | En el descargable 3 sí se ofrece (206 borradores); en los descargables 5 a 11 va como filtro de contexto. |
| 10 | 2 Registro F1 · 3 Registro F2 | Nombres, documento, teléfono, correo, dirección y coordenadas de la víctima o de la persona agresora | `victim_case_form1.victim_case_form1_victim_phone · victim_case_form1.victim_case_form1_victim_e_mail · victim_case_form1.victim_case_form1_victim_address` | Datos personales identificables. | Presentes en todos los casos del Formulario 1 (14.168). | Filtros «Código(s) de caso» (solo por POST). |
| 11 | 2 Registro F1 · 3 Registro F2 | Descripción de los hechos y otros textos libres | `victim_case_form1.victim_case_form1_facts_description · victim_case_form2.victim_case_form2_facts_description` | No se puede listar, puede contener datos personales y no hay búsqueda de texto. | 14.168 casos F1 y 3.144 F2 tienen texto. | — |
| 12 | 2 Registro F1 · 3 Registro F2 | Ocupación y estado civil | `victim_case_form1.victim_case_form1_victim_occupation · victim_case_form1.victim_case_form1_victim_marital_status` | Gran parte de las respuestas son «otra» con texto libre, lo que dispersa los valores. | Texto libre «otra ocupación» en 9.748 de 14.168 casos F1 y «otro estado civil» en 2.943. | Se descargan como columna; sin filtro. |
| 13 | 2 Registro F1 · 3 Registro F2 | Preguntas individuales del tamizaje (cerca de 40 preguntas Sí / No) | `victim_case_form2.victim_case_form2_victim_health_to_blackmail · victim_case_form2.victim_case_form2_partner_threatened_damage_members` | Ofrecer cerca de 40 filtros haría inmanejable la pantalla. | Cerca de 40 preguntas Sí / No en el tamizaje; las columnas de la fuente son dos ejemplos. | Filtro «Nivel de riesgo del tamizaje» (Formulario 2) y los indicadores de riesgo del Formulario 1. |
| 14 | 2 Registro F1 · 3 Registro F2 | Código del reporte de origen | `victim_case.victim_case_victim_contact` | Casi sin datos y es un identificador. | Solo 160 de 17.515 casos tienen reporte de origen. | Filtro «¿El reporte generó un caso?» del descargable 1. |
| 15 | 4 Seguimiento V4 | Seguimiento prioritario | `follow_up_v2.is_priority` | Siempre es falso. | Falso en todos los seguimientos (9.438). | — |
| 16 | 4 Seguimiento V4 | Supervisor del seguimiento | `follow_up_v2.supervisor_id` | Casi sin datos. | Solo 1 de 9.438 seguimientos tiene supervisor (los demás están vacíos). | — |
| 17 | 4 Seguimiento V4 | Respuestas abiertas (texto) del formulario V.4 y comentarios | `answer.value` | No se pueden listar valores libres. | Texto libre. | — |
| 18 | 4 Seguimiento V4 | Preguntas dentro de los bloques repetibles de entidades y barreras | `repeater_group.id` | Se repiten hasta 12 veces por envío: un filtro por pregunta no tiene sentido. | Hasta 12 repeticiones por envío. | Los filtros del sector de la entidad, de la entidad y del sector de la barrera, que dependían de los archivos de detalle 4b y 4c y salieron de la v1 (DEC-15). |
| 19 | 5 Rem. Psicosocial | Preferencia de horario | `psychosocial_support.schedule_preference` | Texto libre y casi sin datos. | 4 de 68 remisiones. | — |
| 20 | 5 Rem. Psicosocial | Notas y criterios de la remisión | `psychosocial_support.notes · psychosocial_support.referral_criteria` | Texto libre. | 9 y 10 de 68 remisiones. | — |
| 21 | 5 Rem. Psicosocial | Fecha agendada de la primera sesión | `psychosocial_support.scheduled_at` | Casi sin datos. | 8 de 68 remisiones. | En el descargable 8, filtro «Rango de fechas · fecha programada». |
| 22 | 5 Rem. Psicosocial | Proveedor del servicio | `psychosocial_support.provider` | La columna está vacía. | 0 de 68 remisiones. | — |
| 23 | 6 Rem. Med. Emergencia | Motivo de la remisión, concepto de la revisión y comentario de asignación | `emergency_measure_referral.reason · emergency_measure_referral.review_concept · emergency_measure_referral.assignment_comment` | Texto libre. | 17, 22 y 5 de 92 remisiones. | — |
| 24 | 6 Rem. Med. Emergencia | Motivo de rechazo | `emergency_measure_referral.rejection_reason` | La columna está vacía. | 0 de 92 remisiones. | Filtro «Estado de la remisión» (incluye «Descartada»). |
| 25 | 7 Notificaciones | Número de radicado (búsqueda exacta) | `entity_letter.numero_radicado` | Casi sin datos y es un identificador de trámite. | 22 de 235 oficios. | Filtro «¿Tiene número de radicado?». |
| 26 | 7 Notificaciones | Fecha de respuesta (rango) | `entity_letter.response_date` | Casi sin datos y con fechas inconsistentes. | 18 oficios con respuesta; en 11 la fecha es anterior a la creación del oficio. | Filtro «¿La entidad respondió?». |
| 27 | 7 Notificaciones | Asunto, correos y enlace al documento | `entity_letter.subject · entity_letter.asunto_radicado · entity_letter.correo_entidad · entity_letter.url_kofax` | Texto libre o datos de contacto. | 92, 22, 22 y 88 de 235 oficios. | — |
| 28 | 8 Form. psicosociales | Equipo de la sesión | `team_contact.team` | Casi sin datos. | 25 de 298 sesiones. | Filtros «Profesional que atendió» y «Dupla». |
| 29 | 8 Form. psicosociales | Resumen y observaciones de la sesión | `team_contact.summary · team_contact.observations` | Texto libre. | 5 y 47 de 298 sesiones. | — |
| 30 | 8 Form. psicosociales | Preguntas individuales de los 5 formularios | `answer.value` | Más de 100 preguntas: no caben como filtros. | Más de 100 preguntas en 5 formularios. | Filtro «Tipo de formulario»; las preguntas salen como columnas. |
| 31 | 9 Medidas emergencia | Avance (%) | `emergency_measure.progress_percent` | Casi no se usa. | 191 de 203 medidas están en 0, 2 entre 1 y 99 y 10 en 100. | Filtro «Estado de la medida». |
| 32 | 9 Medidas emergencia | Fecha de emisión, vencimiento y autoridad que la emite | `emergency_measure.issued_at · emergency_measure.expires_at · emergency_measure.issuing_authority` | Las columnas están vacías. | 0 de 203 medidas. | — |
| 33 | 9 Medidas emergencia | Valor cotizado | `emergency_measure.quoted_value` | Casi sin datos. | 14 de 203 medidas. | Filtro «Estado de la cotización». |
| 34 | 10 Barreras | Barreras específicas e instituciones específicas (listas) | `barrier_v2.specific_barriers · barrier_v2.specific_institutions` | Listas con muchísimos valores distintos. | 182 y 106 de 209 barreras. | Filtros «Tipos de barreras estructurales» y «Entidad». |
| 35 | 10 Barreras | Descripción, acciones de gestión y otra barrera (texto libre) | `barrier_v2.description · barrier_v2.management_actions · barrier_v2.other_barrier_desc` | Texto libre. | 205, 204 y 37 de 209 barreras. | — |
| 36 | 10 Barreras | Competencias | `barrier_v2.competences` | La columna está vacía. | 0 de 209 barreras. | — |
| 37 | 11 Entidades ruta | Objetivo, solicitud y última acción | `entity_case.objetivo · entity_case.solicitud · entity_case.last_action` | Texto libre. | 103, 14 y 64 de 128 vínculos. | — |
| 38 | 11 Entidades ruta | Número de radicado (búsqueda exacta) | `entity_case.radicado` | Es un identificador de trámite escrito a mano. | 70 de 128 vínculos. | Filtro «¿Tiene radicado?». |
| 39 | 11 Entidades ruta | Motivo de la actualización de la ruta | `entity_case_follow_up.motivo_actualizacion` | Texto libre. | 81 de 218 actualizaciones. | Filtros «¿La ruta se actualizó?» y «¿Requiere nueva activación?». |

## Apéndice D. Columnas excluidas

Columnas de las tablas de origen que no se incluyen en los archivos, con el motivo (llaves técnicas, auditoría interna, borrado lógico y columnas sin datos).

| Descargable | Tabla.columna | Motivo |
| :--- | :--- | :--- |
| 1 · Reporte | `victim_contact.victim_contact_agent_id` | Solo 13 reportes con dato (0,4 %). |
| 1 · Reporte | `victim_contact.victim_contact_close_reason` | Solo 5 reportes con dato; el cierre del reporte casi no se usa. |
| 1 · Reporte | `victim_contact.victim_contact_radicado` | Solo 7 reportes con dato. |
| 1 · Reporte | `victim_contact.victim_contact_reporter_role` | Solo 2 reportes con dato. |
| 1 · Reporte | `victim_contact.victim_contact_latitude` | Siempre se llena (valor por defecto); no aporta información del reporte. |
| 1 · Reporte | `victim_contact.victim_contact_longitude` | Siempre se llena (valor por defecto); no aporta información del reporte. |
| 1 · Reporte | `victim_contact.victim_contact_team` | Sin datos: 0 de 3.516 registros (la columna existe pero hoy no se llena). |
| 1 · Reporte | `victim_contact_form1.victim_contact_form1_general_user` | Sin datos: 0 de 2.951 registros (la columna existe pero hoy no se llena). |
| 1 · Reporte | `victim_contact_attempt.victim_contact_attempt_deleted_at` | Sin datos: 0 de 29 registros (la columna existe pero hoy no se llena). |
| 2 · Registro Formulario 1 | `victim_case.victim_case_new_user_credentials` | Credenciales de usuario generadas: nunca se descargan. |
| 2 · Registro Formulario 1 | `victim_case.victim_case_v3_draft_data` | Borrador técnico del registro v3 (JSON). |
| 2 · Registro Formulario 1 | `victim_case.victim_case_v3_answered_keys` | Control técnico del registro v3. |
| 2 · Registro Formulario 1 | `victim_case.victim_case_form_submission_id` | Llave técnica interna. |
| 2 · Registro Formulario 1 | `victim_case.victim_case_owner_description` | Texto técnico del dueño del caso. |
| 2 · Registro Formulario 1 | `victim_case.victim_case_approved_by` | Identificador interno del aprobador (no es del diccionario). |
| 2 · Registro Formulario 1 | `case_owner.attention_line_id` | Sin datos: 0 de 456 registros (la columna existe pero hoy no se llena). |
| 2 · Registro Formulario 1 | `victim_contact.victim_contact_team` | Sin datos: 0 de 3.516 registros (la columna existe pero hoy no se llena). |
| 3 · Registro Formulario 2 | `victim_case.victim_case_new_user_credentials` | Credenciales generadas: nunca se descargan. |
| 3 · Registro Formulario 2 | `victim_case.victim_case_v3_draft_data` | Borrador técnico (JSON). |
| 3 · Registro Formulario 2 | `victim_case.victim_case_form_submission_id` | Llave técnica interna. |
| 3 · Registro Formulario 2 | `victim_case_form2.victim_case_form2_tzv3_p1` | Preguntas p1-p24 y np1-np24 del tamizaje v3 (48 columnas): solo 6 casos con dato. |
| 3 · Registro Formulario 2 | `victim_case_form2.victim_case_form2_facts_department` | Redundante: el departamento se deduce del código de municipio (solo 6 casos con dato propio). |
| 3 · Registro Formulario 2 | `victim_case_form2.victim_case_form2_residence_department` | Redundante: el departamento se deduce del código de municipio. |
| 3 · Registro Formulario 2 | `case_owner.attention_line_id` | Sin datos: 0 de 456 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `follow_up_v2.reassignment_reason` | Sin datos (0 %). |
| 4 · Seguimiento V4 | `follow_up_v2.supervisor_id` | Sin datos (0 %). |
| 4 · Seguimiento V4 | `follow_up_v2.kobo_metadata` | JSON técnico de la migración desde KOBO. |
| 4 · Seguimiento V4 | `answer.question_snapshot` | Copia técnica de la pregunta. |
| 4 · Seguimiento V4 | `psychosocial_support.provider` | Sin datos: 0 de 66 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `emergency_measure_referral.rejection_reason` | Sin datos: 0 de 89 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `emergency_measure.issued_at` | Sin datos: 0 de 198 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `emergency_measure.expires_at` | Sin datos: 0 de 198 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `emergency_measure.issuing_authority` | Sin datos: 0 de 198 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `barrier_v2.competences` | Sin datos: 0 de 209 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `discapacidad_remision.notes` | Sin datos: 0 de 6 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `men_team_remision.notes` | Sin datos: 0 de 3 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `men_team_remision.provider` | Sin datos: 0 de 3 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `men_team_remision.scheduled_at` | Sin datos: 0 de 3 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `economic_stabilization.notes` | Sin datos: 0 de 14 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `economic_stabilization.benefit` | Sin datos: 0 de 14 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `economic_stabilization.end_date` | Sin datos: 0 de 14 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `economic_stabilization.start_date` | Sin datos: 0 de 14 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `economic_stabilization.institution` | Sin datos: 0 de 14 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 4 · Seguimiento V4 | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 5 · Remisiones a Psicosocial | `psychosocial_support.provider` | Sin datos (0 %): la remisión no registra proveedor. |
| 5 · Remisiones a Psicosocial | `psychosocial_support.deleted_at` | Campo técnico (borrado lógico): solo se usa para filtrar. |
| 5 · Remisiones a Psicosocial | `follow_up_v2.reassignment_reason` | Sin datos: 0 de 9.425 registros (la columna existe pero hoy no se llena). |
| 5 · Remisiones a Psicosocial | `contact_attempts.team` | Sin datos: 0 de 204 registros (la columna existe pero hoy no se llena). |
| 5 · Remisiones a Psicosocial | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 5 · Remisiones a Psicosocial | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 6 · Remisiones a Medidas de emergencia | `emergency_measure_referral.rejection_reason` | Sin datos (0 %). |
| 6 · Remisiones a Medidas de emergencia | `emergency_measure_referral.deleted_at` | Campo técnico (borrado lógico). |
| 6 · Remisiones a Medidas de emergencia | `follow_up_v2.reassignment_reason` | Sin datos: 0 de 9.425 registros (la columna existe pero hoy no se llena). |
| 6 · Remisiones a Medidas de emergencia | `emergency_measure.issued_at` | Sin datos: 0 de 198 registros (la columna existe pero hoy no se llena). |
| 6 · Remisiones a Medidas de emergencia | `emergency_measure.expires_at` | Sin datos: 0 de 198 registros (la columna existe pero hoy no se llena). |
| 6 · Remisiones a Medidas de emergencia | `emergency_measure.issuing_authority` | Sin datos: 0 de 198 registros (la columna existe pero hoy no se llena). |
| 6 · Remisiones a Medidas de emergencia | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 6 · Remisiones a Medidas de emergencia | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 7 · Notificaciones | `entity_letter.nivel` | Sin datos (0 %). |
| 7 · Notificaciones | `entity_letter.notification_user_id` | Usuarios que reciben el aviso interno del flujo (campo técnico). |
| 7 · Notificaciones | `entity_letter.notification_user_id_review` | Usuarios que reciben el aviso interno del flujo (campo técnico). |
| 7 · Notificaciones | `entity_letter.notification_user_id_radicado` | Usuarios que reciben el aviso interno del flujo (campo técnico). |
| 7 · Notificaciones | `entity_letter.notification_user_id_response` | Usuarios que reciben el aviso interno del flujo (campo técnico). |
| 7 · Notificaciones | `barrier_v2.competences` | Sin datos: 0 de 209 registros (la columna existe pero hoy no se llena). |
| 7 · Notificaciones | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 7 · Notificaciones | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 7 · Notificaciones | `case_timeline_event.emergency_measure_id` | Sin datos: 0 de 6.839 registros (la columna existe pero hoy no se llena). |
| 7 · Notificaciones | `case_timeline_event.economic_stabilization_id` | Sin datos: 0 de 6.839 registros (la columna existe pero hoy no se llena). |
| 8 · Formularios psicosociales | `team_contact.deleted_at` | Campo técnico (borrado lógico). |
| 8 · Formularios psicosociales | `team_contact.form_submission_id` | Llave técnica: se reemplaza por la fecha de diligenciamiento. |
| 8 · Formularios psicosociales | `psychosocial_support.provider` | Sin datos: 0 de 66 registros (la columna existe pero hoy no se llena). |
| 8 · Formularios psicosociales | `barrier_v2.competences` | Sin datos: 0 de 209 registros (la columna existe pero hoy no se llena). |
| 9 · Medidas de emergencia concretas | `emergency_measure.issuing_authority` | Sin datos (0 %): la plataforma no registra la autoridad que emite. |
| 9 · Medidas de emergencia concretas | `emergency_measure.issued_at` | Sin datos (0 %): fecha de emisión sin uso. |
| 9 · Medidas de emergencia concretas | `emergency_measure.expires_at` | Sin datos (0 %): fecha de vencimiento sin uso. |
| 9 · Medidas de emergencia concretas | `emergency_measure.deleted_at` | Campo técnico (borrado lógico). |
| 9 · Medidas de emergencia concretas | `emergency_measure_referral.rejection_reason` | Sin datos: 0 de 89 registros (la columna existe pero hoy no se llena). |
| 9 · Medidas de emergencia concretas | `follow_up_v2.reassignment_reason` | Sin datos: 0 de 9.425 registros (la columna existe pero hoy no se llena). |
| 9 · Medidas de emergencia concretas | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 9 · Medidas de emergencia concretas | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 9 · Medidas de emergencia concretas | `case_timeline_event.emergency_measure_id` | Sin datos: 0 de 6.839 registros (la columna existe pero hoy no se llena). |
| 9 · Medidas de emergencia concretas | `case_timeline_event.economic_stabilization_id` | Sin datos: 0 de 6.839 registros (la columna existe pero hoy no se llena). |
| 10 · Barreras | `barrier_v2.competences` | Sin datos (0 %). |
| 10 · Barreras | `barrier_v2.deleted_at` | Campo técnico (borrado lógico). |
| 10 · Barreras | `follow_up_v2.reassignment_reason` | Sin datos: 0 de 9.425 registros (la columna existe pero hoy no se llena). |
| 10 · Barreras | `entity_letter.nivel` | Sin datos: 0 de 235 registros (la columna existe pero hoy no se llena). |
| 10 · Barreras | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 10 · Barreras | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 11 · Entidades en la ruta | `entity_case.deleted_at` | Campo técnico (borrado lógico). |
| 11 · Entidades en la ruta | `entity_obligation.description` | Sin datos (0 %). |
| 11 · Entidades en la ruta | `entity_letter.nivel` | Sin datos: 0 de 235 registros (la columna existe pero hoy no se llena). |
| 11 · Entidades en la ruta | `barrier_v2.competences` | Sin datos: 0 de 209 registros (la columna existe pero hoy no se llena). |
| 11 · Entidades en la ruta | `case_task.emergency_measure_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |
| 11 · Entidades en la ruta | `case_task.economic_stabilization_id` | Sin datos: 0 de 985 registros (la columna existe pero hoy no se llena). |

**Retiradas por decisión de producto (DEC-15).** Del Seguimiento V.4: «Entidades reportadas (resumen)», «¿Alguna barrera persiste?» y «¿Se cerró alguna barrera?». Además se retiran los archivos de detalle 4b (entidades del seguimiento, 27 columnas) y 4c (barreras del seguimiento, 27 columnas). Se omiten 2 filas de columnas excluidas que pertenecían a esos dos archivos.

## Apéndice E. Decodificaciones verificadas en el código

Textos verificados en `Enums.go` y `Locale.go` de Salvia-KL. Son la base de la tabla de etiquetas (DEF-16).

| Catálogo | Valores |
| :--- | :--- |
| VICTIM_CASE_STATUS (estado del caso) | fc = primer contacto · r = enrutado por aprobar · ra = enrutado aprobado · c = completado · ex = vencido · is = con novedades · cd = cerrado · iv = inválido · bo = borrador · in = iniciado (Registro V3) · te = terminado (Registro V3) |
| YES_NO_NA (Sí / No / No Aplica) | y = Sí · n = No · a = No Aplica |
| OCCURRENCE (ocurrencia de los hechos) | f = Primera vez · r = Recurrente |
| RISK_LEVEL (nivel de riesgo) | h = Alto · m = Medio · l = Bajo |
| VICTIM_CONTACT_STATUS (estado del reporte) | v = Válido · i = Inválido |
| CASE_OWNER_STATUS (estado del responsable del caso) | a = Activo · i = Inactivo |
| FOLLOW_UP_STATUS (estado del seguimiento) | p = En progreso · d = Realizado |
| VICTIM_CASE_VICTIM_DEPENDENTS (personas a cargo) | m = Madre · f = Padre · s = Hermanos · n = Ninguna · o = Otro ¿Cuál? |
| entity.entity_sector (sector de la entidad) | he = Salud · js = Justicia · pt = Protección · pm = Ministerio Público · os = Otros sectores |
| Catálogos del Formulario 2 | victim_case_form2_enums guarda nombres técnicos (por ejemplo «…_po_ia»), no el texto en español: el texto está en el backend y hay que llevarlo a una tabla de etiquetas. |

## Apéndice F. Hallazgos de calidad de datos

Cifras del 15 y 16-dic-2026. No bloquean la v1: los archivos entregan el dato tal como está, con la normalización de DEF-36 (PEN-11).

- **Equipo y responsable del caso.** El equipo del caso tiene dato en 3.141 de 17.515 casos (18 %; F1 9 %, F2 57 %). El funcionario/a responsable activo existe en 17.281 (98,7 %). El estado del caso es «Enrutado aprobado» en el 98 %.
- **Fechas de nacimiento y edad.** Formulario 1: 1.127 casos (8 %) con fecha de nacimiento no válida y 4.313 donde la columna de edad no coincide con la calculada. Formulario 2: 210 no válidas y 19 casos de 0 a 5 años que pueden ser fechas por defecto.
- **Cargas masivas.** 4.868 seguimientos tienen fecha de creación 2-jun-2026.
- **Borradores y pruebas.** 206 casos del Formulario 2 están en «Borrador»; 17 remisiones a medidas de emergencia tienen el equipo «seed-rme».
- **Reportes.** Solo 147 de 3.516 reportes (4 %) generaron un caso. El canal del reporte no tiene fuente; el funcionario/a está en 13 reportes y el equipo en 0.
- **Remisión a psicosocial.** 1 de 68 remisiones tiene fecha de creación del año 0001. 20 no tienen profesional y 35 no tienen equipo.
- **Valores escritos de dos formas.** Estado de la sesión: realizado/realizada (67 y 1) y agendada/programada (81 y 12). Canal de activación: mi_salvia/misalvia (10 y 2). Estado de la remisión a psicosocial: ACTIVE (5, heredado). Estado de la barrera: OPEN, En Gestion y MANAGED.
- **Barreras.** El departamento falta en 70 de 209 y el municipio en 107; a veces se guarda un código DIVIPOLA y a veces un identificador interno. 98 de 209 (47 %) no tienen seguimientos.
- **Oficios y sedes.** Solo 94 de 235 oficios tienen ubicación de la entidad; 89 (38 %) no tienen entidad asociada. 18 tienen respuesta y en 11 la fecha de respuesta es anterior a la creación del oficio. 11 de 128 vínculos de entidad (9 %) y 2 barreras apuntan a una sede que ya no existe; las 11 sedes están en la tabla de respaldo `entity_branch_respaldo_20261214`.
- **Medidas de emergencia.** El avance (%) está en 0 en 191 de 203 medidas. Las fechas de emisión y de vencimiento y la autoridad están vacías en todas.
- **Catálogos.** El catálogo trae el error «convivivente». Cerca de 20 códigos no tienen etiqueta en el código fuente (PEN-04).
- **Formularios psicosociales.** 125 envíos no tienen sesión (medición del 18-dic) y solo 17 barreras y 23 actualizaciones de ruta tienen sesión de origen.

## Apéndice G. Pendientes de los libros de trabajo y su estado actual

Los libros de filtros y de columnas traían 27 (PF) y 50 (PC) pendientes. Aquí está el estado de cada uno después de las decisiones de este documento. **Cerrado:** lo cierra una decisión (DEC). **Por defecto:** vale un valor por defecto (DEF). **Abierto:** sigue pendiente (PEN). **No aplica en v1:** depende de algo que no se publica.

**Pendientes de filtros (PF)**

| ID | Alcance | Tema | Pregunta o decisión | Estado | Referencia | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| PF-1 | Todos | Significado de «Módulo» | ¿«Módulo» es el descargable (1 a 11) o un módulo funcional de la plataforma? | Cerrado | DEC-02 | Módulo = descargable, uno por vez. |
| PF-2 | Todos | Rango por defecto y «Todo el histórico» | ¿Con qué rango abre la pantalla y existe «Todo el histórico»? | Por defecto | DEF-11 | Último mes por defecto; «Descargar todo» reemplaza la casilla «Todo el histórico». |
| PF-3 | Todos | Tope de días y tamaño | ¿Se elimina el tope de 366 días de los reportes consolidados? | Cerrado | DEC-03 | Sin tope; segundo plano con trabajos en la BD. |
| PF-4 | Todos | Vista previa y resultado vacío | ¿Se muestra el conteo antes de descargar y qué pasa si es 0? | Por defecto | DEF-12 | Conteo previo; con 0 no se genera archivo. |
| PF-5 | 2 · 3 | Ventanas del Registro F1 y F2 | ¿La ventana del cliente (5-nov-2024 → 3-mar-2026) recorta los casos anteriores? | Cerrado | DEC-14 | El rango del usuario manda; sin ventanas. |
| PF-6 | 4 · 5 · 6 · 8 | Fecha base de cada descargable | ¿Qué fecha usa el rango en cada descargable? | Por defecto | DEF-19 | Fechas propuestas en la hoja Resumen. |
| PF-7 | 2 · 3 · 6 | Borradores y datos de prueba | ¿Se excluyen por defecto los borradores y los datos de prueba? | Por defecto | DEF-13 | Excluir por defecto con casilla para incluir. |
| PF-8 | Todos | Roles y alcance territorial | ¿Qué roles descargan y con qué alcance territorial? | Cerrado | DEC-13 | ad y sv, todo el país; parámetro de alcance para sumar `en`. |
| PF-9 | 2 · 3 | Filtros sensibles | ¿Quién puede usar los filtros de identidad de género, orientación sexual, grupo étnico, discapacidad, condición migratoria y gestación? | No aplica en v1 | DEC-11 | Los filtros sensibles son opcionales y no se publican. |
| PF-10 | Todos | Contenido y retención del registro de descargas | ¿Qué se guarda de cada descarga y por cuánto tiempo? | Cerrado | DEC-06, DEF-07 | La tabla de trabajos es el registro. |
| PF-11 | 2 · 3 | Etiquetas de catálogos por confirmar | ¿Cuál es el texto de los códigos que no tienen etiqueta en el código fuente? | Abierto | DEF-16, PEN-04 | Mientras tanto salen como «Otro (código xx)». |
| PF-12 | 2 · 3 | Fechas de nacimiento y edad | ¿Se corrigen las fechas de nacimiento no válidas y la columna de edad? | Abierto | PEN-11 | No bloquea; propuesta: calcular la edad desde la fecha de nacimiento. |
| PF-13 | 10 | Ubicación de las barreras | ¿La ubicación de la barrera se corrige o se usa la del caso? | Abierto | PEN-11 | No bloquea; el filtro territorial de barreras usa el del caso. |
| PF-14 | 7 · 10 · 11 | Ubicación de oficios y sedes inexistentes | ¿Cómo se completan la ubicación de los oficios y las sedes que ya no existen? | Abierto | PEN-11 | No bloquea. |
| PF-15 | 5 | Remisión con fecha errónea | ¿Se corrige la remisión a psicosocial con fecha de creación del año 0001? | Abierto | PEN-11 | No bloquea. |
| PF-16 | 5 · 8 · 10 · 11 | Valores escritos de dos formas | ¿Se unifican los valores duplicados o heredados? | Por defecto | DEF-36 | Se unifica al listar y al descargar; corregir la BD queda aparte. |
| PF-17 | 7 | Fecha de respuesta de los oficios | ¿Se corrige la fecha de respuesta anterior a la creación del oficio? | No aplica en v1 | PEN-11 | La fecha de respuesta es un filtro opcional. |
| PF-18 | 2 · 3 · 5 a 11 | Equipo del caso o funcionario/a responsable | ¿Cuál es el filtro de personas que se ofrece como estándar? | Por defecto | DEF-20 | Funcionario/a responsable visible; equipo opcional. |
| PF-19 | 4 | Preguntas del Seguimiento V.4 que son filtro | ¿Cuáles de las 11 preguntas propuestas del formulario V.4 se convierten en filtro? | Cerrado | DEC-11 | Se publican los 4 filtros de preguntas V.4 marcados «Recomendado». |
| PF-20 | 8 | Sesión o envío como fila del descargable 8 | ¿Cada fila es una sesión o un envío de formulario? | Por defecto | DEF-30 | Una fila por sesión (corrige la recomendación anterior). Confirmar en PEN-01. |
| PF-21 | Todos | Búsqueda por lista de códigos | ¿Se necesita buscar por códigos de caso o de reporte? | No aplica en v1 | DEC-11 | La búsqueda por códigos es un filtro opcional. |
| PF-22 | Todos | Índices por fecha base | ¿Se crean índices por la fecha base de cada descargable? | Abierto | PEN-10 | Recomendado crear índices; no bloquea. |
| PF-23 | Todos | Alcance de «Descargar todo» | ¿Qué filtros aplica «Descargar todo»? | Cerrado | DEC-10 | Descarga completa de un descargable específico. |
| PF-24 | 1 | Filtros del Reporte sin datos | ¿El cliente necesita filtrar por canal del reporte, funcionario/a o equipo del reporte? | Por defecto | Apéndice C | No se ofrecen filtros sin datos del Reporte (canal, funcionario/a, equipo del reporte). |
| PF-25 | 10 | Seguimiento de la barrera | ¿«Persiste», «se cerró» y «última respuesta» se evalúan con el último seguimiento o con cualquiera? | No aplica en v1 | DEC-11 | Los filtros de seguimiento de la barrera son opcionales. |
| PF-26 | 11 | Actualizaciones de la ruta | ¿«Ruta actualizada» y «nueva activación» se evalúan con alguna actualización o con la última? | No aplica en v1 | DEC-11 | Los filtros de actualizaciones de la ruta son opcionales. |
| PF-27 | 6 | Estados de la remisión a medidas de emergencia | ¿Se agrupan los 18 estados en pocos grupos? | Por defecto | DEF-21 | Agrupar por etapa manteniendo el detalle. |

**Pendientes de columnas (PC)**

| ID | Alcance | Tema | Pendiente o decisión | Sugerencia del libro | Estado | Referencia | Nota |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| PC-1 | Todos los descargables | Etiquetas de los catálogos | Los catálogos guardan códigos o nombres técnicos; el texto en español está en el código del backend. El cliente pide texto completo, nunca códigos. | Crear una tabla de etiquetas (catálogo, código, texto) y usarla al exportar. | Por defecto | DEF-16 | Tabla de etiquetas. |
| PC-2 | Todos los descargables | Separador de las listas de selección múltiple | El cliente no lo definió. | Usar «; » (punto y coma con espacio), que no choca con la coma del CSV. | Por defecto | DEF-15 | Separador «; ». |
| PC-3 | Todos los descargables | Zona horaria | Hay columnas timestamp (sin zona) y timestamptz mezcladas; el cliente exige hora de Colombia (UTC-5). | Convertir todas las fechas-hora a America/Bogotá al exportar. | Por defecto | DEF-15 | Todas las fechas-hora a America/Bogota. |
| PC-4 | Todos los descargables | Visibilidad de datos personales por rol | Acceden supervisión, coordinación y gestión del conocimiento. Falta decidir si todos ven nombres, documentos, teléfonos y datos sensibles. | Las columnas «Identificable» y «Sensible» salen solo con permiso específico; sin él se descarga solo el código de caso. | Cerrado | DEC-17 | Los datos personales salen para ad y sv. |
| PC-5 | Todos los descargables | Fecha que usa el filtro de rango | El cliente pide filtrar por rango de fechas, pero no dice cuál fecha (creación del caso, del seguimiento, de la remisión…). | Usar la fecha de creación del registro principal de cada descargable. | Por defecto | DEF-19 | Fecha de creación del registro principal. |
| PC-6 | Todos los descargables | Contexto del caso en los descargables 5 a 11 | ¿Se incluyen nombres y documento de la víctima o solo el código de caso? | Solo código de caso + estado y ubicación; nombres y documento únicamente para roles autorizados. | Cerrado | DEC-17, DEF-31 | Nombres y documento de la víctima salen como opcionales. |
| PC-7 | Todos los descargables | Descargable 12 «Otros módulos» | El cliente aún no lo define. | Candidatos con datos hoy: discapacidad_remision (6), men_team_remision (3), economic_stabilization (14), imminent_alert (5), case_articulating_mechanism (38). | Por defecto | DEF-24 | Fuera de la v1. |
| PC-8 | Todos los descargables | Estados y valores mezclados | Varias tablas mezclan español e inglés o mayúsculas y minúsculas (p. ej. ACTIVE / abierto, OPEN / En Gestion). | Normalizar el texto en la descarga y, más adelante, en la BD. | Por defecto | DEF-36 | Normalizar el texto al descargar. |
| PC-9 | Todos los descargables | Fechas guardadas como texto | Algunas fechas están en columnas de texto (p. ej. barrier_v2.barrier_date). | Convertirlas a fecha al exportar. | Por defecto | DEF-15 | Convertir a fecha al exportar. |
| PC-10 | 1 · Reporte |  | Canal de reporte: no existe en la BD. |  | Por defecto | DEF-33 | Sale como columna vacía; el cliente decide si se agrega el campo. |
| PC-11 | 1 · Reporte |  | Autorización de datos personales: solo 16 reportes v2 ampliados la guardan. |  | Abierto | PEN-12 |  |
| PC-12 | 1 · Reporte |  | «Usted es una persona»: existe la columna y su catálogo, pero 0 de 565 reportes tienen dato. |  | Abierto | PEN-12 |  |
| PC-13 | 1 · Reporte |  | Fecha y Resultado de la gestión: hoy solo se pueden derivar de 29 intentos de contacto; falta un lugar donde la operadora los registre. |  | Abierto | PEN-12 |  |
| PC-14 | 2 · Registro Formulario 1 |  | «¿Es usted la víctima?»: no hay columna en el caso. |  | Por defecto | DEF-33 | Sale como columna vacía. |
| PC-15 | 2 · Registro Formulario 1 |  | «Personas a cargo» y «Ocurrencia de los hechos»: el diccionario y la BD no coinciden en el tipo de dato. |  | Abierto | PEN-12 |  |
| PC-16 | 2 · Registro Formulario 1 |  | Estado del caso: decidir si borradores (bo), iniciados (in) y terminados (te) salen en la descarga. |  | Abierto | PEN-12 | Los borradores del F2 siguen DEF-13; falta decidir el resto de estados del F1. |
| PC-17 | 2 · Registro Formulario 1 |  | Las 6 preguntas nuevas del tamizaje guardan «a»: en el código es «No aplica» (YES_NO_NA); confirmar con Kreivo. |  | Abierto | PEN-12 |  |
| PC-18 | 3 · Registro Formulario 2 |  | Autorización, Tipo de contacto y Consentimiento: no existen como columnas del caso. |  | Por defecto | DEF-33 | Consentimiento sale como columna vacía. |
| PC-19 | 3 · Registro Formulario 2 |  | Filas 86, 90 y 66 del diccionario: mapeo a columna por validar con Kreivo. |  | Abierto | PEN-12 |  |
| PC-20 | 3 · Registro Formulario 2 |  | La fila 22 repite el documento de la fila 14. |  | Abierto | PEN-12 |  |
| PC-21 | 3 · Registro Formulario 2 |  | Ponderación del tamizaje: confirmar la regla pareja / no pareja. |  | Abierto | PEN-12 |  |
| PC-22 | 3 · Registro Formulario 2 |  | Etiquetas de catálogo: hace falta una tabla de etiquetas en español. |  | Por defecto | DEF-16 | Tabla de etiquetas en español. |
| PC-23 | 4 · Seguimiento V4 |  | Falta el diccionario de Seguimiento del cliente (estaba en un enlace de OneDrive no adjunto): los encabezados son una propuesta. |  | Abierto | PEN-12 | Encabezados del V.4 son propuesta. |
| PC-24 | 4 · Seguimiento V4 |  | Bloques repetidos: decidir entre resumen + archivos 4b/4c o columnas numeradas (hasta 12 repeticiones por envío). |  | Cerrado | DEC-15 | Columnas con el número de entradas; sin 4b ni 4c. |
| PC-25 | 4 · Seguimiento V4 |  | Alcance: ¿solo V.4 o también los formularios anteriores (Formulario de Seguimiento 341, Histórico 1.848, KOBO 136)? |  | Por defecto | DEF-22 | Solo formulario V.4. |
| PC-26 | 4 · Seguimiento V4 |  | El V.4 de la BD no tiene todos los bloques de la especificación. |  | Abierto | PEN-12 |  |
| PC-27 | 4 · Seguimiento V4 |  | Separador de las listas múltiples (3 factores, equipos, elementos psicosociales). |  | Por defecto | DEF-15 | Separador «; ». |
| PC-28 | 5 · Remisiones a Psicosocial |  | Normalizar tipos y estados («ACTIVE» / «abierto»). |  | Por defecto | DEF-36 |  |
| PC-29 | 5 · Remisiones a Psicosocial |  | ¿«derivacion» es el tipo estándar y «osignh» / «psicosocial» son excepciones? |  | Abierto | PEN-12 |  |
| PC-30 | 5 · Remisiones a Psicosocial |  | Decidir si la remisión incluye la identificación de la persona o solo el código de caso. |  | Cerrado | DEC-17 | La remisión incluye la identificación de la persona. |
| PC-31 | 6 · Remisiones a Medidas de emergencia |  | Catálogo de los 14 estados de la remisión (falta etiqueta en español). |  | Por defecto | DEF-16, DEF-21 | Etiquetas por la tabla de etiquetas; estados agrupados por etapa. |
| PC-32 | 6 · Remisiones a Medidas de emergencia |  | ¿Las medidas se descargan en columnas resumen (aquí) o solo en el descargable 9? |  | Por defecto | DEF-34 | Resumen en el 6 y detalle en el 9. |
| PC-33 | 6 · Remisiones a Medidas de emergencia |  | Un caso puede tener varias remisiones: confirmar que se quiere una fila por remisión y no por caso. |  | Por defecto | DEF-34 | Una fila por remisión. |
| PC-34 | 7 · Notificaciones |  | Confirmar con el cliente que «Notificaciones» = oficios a entidades (entity_letter). |  | Abierto | PEN-08 |  |
| PC-35 | 7 · Notificaciones |  | La fecha de radicación no se guarda: ¿se infiere del historial o se agrega el campo? |  | Abierto | PEN-12 |  |
| PC-36 | 7 · Notificaciones |  | Confirmar si department_id / city_id / town_id guardan ids o códigos DIVIPOLA. |  | Abierto | PEN-12 |  |
| PC-37 | 8 · Formularios psicosociales |  | Hay 125 envíos de formularios psicosociales sin sesión (team_contact) asociada (verificado el 16-dic-2026: 357 envíos, 232 con sesión): decidir si el descargable parte del envío (recomendado) o de la sesión. |  | Por defecto | DEF-30, PEN-01 | Una fila por sesión (corrige la recomendación anterior). |
| PC-38 | 8 · Formularios psicosociales |  | Confirmar si los formularios «Entrevista de Caracterización» (24), «Registro de Caso» (8) y «Cierre de caso» (3) forman parte de este descargable. |  | Por defecto | DEF-23 | Fuera del descargable 8. |
| PC-39 | 8 · Formularios psicosociales |  | Un archivo por formulario (propuesto) o un solo archivo con todas las preguntas (muchas columnas vacías). |  | Cerrado | DEC-16 | Un archivo por ID de formulario. |
| PC-40 | 8 · Formularios psicosociales |  | Verificar que las barreras y entidades diligenciadas dentro de los formularios psicosociales quedan en barrier_v2 y entity_case: solo 17 barreras y 23 actualizaciones de ruta tienen sesión de origen. |  | Abierto | PEN-12 |  |
| PC-41 | 9 · Medidas de emergencia concretas |  | Fecha de emisión, vencimiento y autoridad: ¿el cliente las espera? Hoy no se capturan. |  | Abierto | PEN-12 | Las columnas existen y hoy salen vacías. |
| PC-42 | 9 · Medidas de emergencia concretas |  | Valor cotizado: solo 14 de 198 medidas lo tienen. |  | Abierto | PEN-12 |  |
| PC-43 | 9 · Medidas de emergencia concretas |  | Definir cuál es la «fecha de entrega» de la medida (evento «otorgada» o estado ENTREGADA). |  | Abierto | PEN-12 |  |
| PC-44 | 10 · Barreras |  | Decodificar las listas de códigos (barreras específicas y estructurales) requiere una tabla de etiquetas. |  | Por defecto | DEF-16 | Tabla de etiquetas. |
| PC-45 | 10 · Barreras |  | Normalizar los estados de la barrera (En Gestion / OPEN / MANAGED). |  | Por defecto | DEF-36 |  |
| PC-46 | 10 · Barreras |  | Confirmar si department_id / city_id / town_id guardan ids o códigos DIVIPOLA. |  | Abierto | PEN-12 |  |
| PC-47 | 10 · Barreras |  | Aclarar la relación entre barrier_v2.management_actions (texto) y el catálogo «Gestión de la barrera». |  | Abierto | PEN-12 |  |
| PC-48 | 11 · Entidades en la ruta |  | Confirmar con el cliente que «Entidades en la ruta» = entity_case (hoy 127 registros) y no las repeticiones de entidades del formulario de seguimiento. |  | Abierto | PEN-08 |  |
| PC-49 | 11 · Entidades en la ruta |  | Sin llave directa con oficios y barreras: la unión es por caso y sede (inferida). |  | Abierto | PEN-12 |  |
| PC-50 | 11 · Entidades en la ruta |  | Decidir si la unidad de la fila es la entidad o cada obligación (324). |  | Por defecto | DEF-35 | Una fila por entidad (sede). |

**Resumen.** Pendientes de filtros (27): 7 cerrados, 9 con valor por defecto, 6 abiertos, 5 que no aplican en la v1. Pendientes de columnas (50): 5 cerrados, 22 con valor por defecto, 23 abiertos.

## Apéndice H. Hechos verificados en el código y la infraestructura

Lectura del repositorio Salvia-KL y de la estructura de la base de datos (solo conteos y estructura; no se leyeron datos personales).

- Backend en Go 1.22 con gin y gorm/pgx; web en Vue 3 y plantillas Go; app móvil en Flutter (fuera de alcance).
- Reportes consolidados existentes: `POST /api/v1/reportes/iniciar`, `GET /api/v1/reportes/estado/:jobId` y `GET /api/v1/reportes/descargar/:jobId` (`src/salvia/controller/report_async_controller.go`).
- Esos trabajos viven en un mapa en memoria; el identificador es `<UserICode>_<UnixNano>`; el trabajo guarda `UserID` pero los endpoints de estado y descarga no lo comparan con quien consulta; el rango máximo es 366 días; la descarga es de un solo uso (el trabajo se borra tras la primera); los trabajos de más de 30 minutos se limpian cada 10 minutos.
- El Excel se arma en memoria (excelize) y se escribe directo en la respuesta HTTP. Ningún código escribe descargas en disco: solo `cmd/backup` y `cmd/decrypt` crean archivos.
- Dockerfile sobre alpine, `WORKDIR /app`, sin `USER` ni `VOLUME`, con `ENV PORT=10000` y el comentario «Render usa uno dinámico»: el despliegue parece ser Render, con disco efímero.
- No hay librería de almacenamiento de objetos, cola de trabajos ni SSE. Las sesiones de usuario viven en memoria (`commonSessions`).
- `src/config/tasks.json` tiene una sola tarea, deshabilitada.
- `PermissionsByRole` (`src/salvia/config/Menu.go`): `report_followups_consolidated` y `report_contacts_consolidated` están asignados a los roles `sv` y `ad`.
- El servicio de reporte consolidado `GenerateConsolidatedFollowUpsReport(ctx, FollowUpsReportRange)` solo recibe un rango de fechas (sin alcance de usuario) y parte las consultas en tramos de 2 meses «para evitar timeout del pooler».
- El rol `en` (Enlace Territorial) usa `AssignedDepartmentID` para limitar las listas de casos.
- Zona horaria: el backend usa America/Bogota. Un `timestamp` sin zona guarda la hora local de Colombia; en un `timestamptz` se convierten los límites del rango a UTC-5.
- `salvia.form_submission` solo tiene `id`, `form_id`, `created_at`, `updated_at` y `deleted_at`: no guarda caso ni remisión. Lo referencian `answer`, `repeater_entry`, `team_contact.form_submission_id`, `follow_up_v2.form_submission_id`, `victim_case.victim_case_form_submission_id` y `emergency_measure_referral.characterization_submission_id`. Un envío psicosocial solo se liga a un caso a través de una sesión (`team_contact.case_id`).
- El grupo de conexiones a la base de datos está limitado a 2 (`SetMaxOpenConns(2)` y `SetMaxIdleConns(2)` en `src/internal/db/gorm_connection.go`) y usa el protocolo simple de pgx contra el pooler de Supabase: las consultas de un trabajo deben ser cortas y no pueden ser muchas a la vez.
- Envío de correo existente: `utils.EMail` (`src/common/utils/EMailManager.go`) envía por SMTP sobre TLS con `InsecureSkipVerify: true`. Hoy solo lo usa el restablecimiento de contraseña (`ResetPasswordController`), con el remitente y el nombre que definen las constantes `EMAIL_SERVER_FROM_USER` y `EMAIL_SERVER_FROM_NAME` y los datos del servidor definidos como constantes en `src/security/config/Config.go` (PEN-15). El enlace del correo se arma con `security_config.ResolveAppDomain(host)`.
- La sesión (`utils.GetCommonSession`) trae `UserICode`, `CurrentRole` y `Emails` (la lista de correos de la cuenta). El identificador de usuario es `security.general_user.general_user_i_code` (`varchar(36)`) y el correo vive en `security.email.e_mail_data`, ligado al perfil del usuario. No existe hoy ninguna tabla de trabajos, descargas o colas: el nombre `download_job` está libre (verificado el 21-dic-2026).
- Tareas programadas: `src/config/tasks.json` (nombre, id, tipo `interval`, `daily` o `weekly`, hora, minuto, día y `enabled`) se carga con `utils.Load(taskFuncs)` en `src/main.go`, donde `taskFuncs` asigna una función a cada id.
- Migraciones: archivos SQL manuales en `migrationsProd/` con nombre `AAAAMMDD_descripcion.sql` y una tabla de estado (desarrollo y producción) en su README.
- Capas del código nuevo: repositorio GORM (`src/internal/repository`), servicio (`src/salvia/service`) y controlador (`src/salvia/controller`), conectados en `src/main.go`.
- Fechas base, verificadas en la estructura de la base el 21-dic-2026: `victim_contact_creation_date` y `victim_case_creation_date` son `timestamp` sin zona y `NOT NULL`; `created_at` de las otras ocho tablas principales (`follow_up_v2`, `psychosocial_support`, `emergency_measure_referral`, `entity_letter`, `team_contact`, `emergency_measure`, `barrier_v2` y `entity_case`) y de `form_submission` es `timestamptz`, admite nulos y no tiene valor por defecto. Hoy solo 1 envío de formulario tiene `created_at` vacío.
- Borrado lógico, verificado el 21-dic-2026: `victim_contact` y `victim_case` no tienen columna `deleted_at`; las otras ocho tablas principales y `form_submission` sí.
- Llaves entre las tablas del Reporte, verificadas el 21-dic-2026: las extensiones se ligan por el id numérico (`victim_contact_form1.victim_contact_form1_victim_contact`, `victim_contact_form2.victim_contact_form2_victim_contact` y `victim_contact_form2_v2.victim_contact_form2_v2_victim_contact_form2`, que apunta a la fila de `victim_contact_form2`), pero `victim_contact_attempt.victim_contact_attempt_victim_contact` es de texto y guarda el código `victim_contact_i_code`: los 29 intentos registrados coinciden por código y ninguno por id.
- `security.general_user.general_user_i_code` tiene restricción UNIQUE, así que la tabla de trabajos puede referenciarlo con una llave foránea. La base consultada es PostgreSQL 17.6, donde `gen_random_uuid()` viene incluida.
- Arranque y apagado en `src/main.go`: la hora local del proceso se fija en America/Bogota (y el DSN de GORM usa `TimeZone=America/Bogota`); `go utils.Load(taskFuncs)` se llama antes de crear la conexión GORM; el apagado ordenado ya existe (`srv.Shutdown` con 10 s y después el cierre del grupo de GORM y del grupo legacy).
- Planificador de tareas (`src/common/utils/TaskScheduler.go`): una entrada de tipo `interval` usa `interval_seconds`; la función se busca en `taskFuncs` por el campo `id`; el archivo `tasks.json` va incrustado en el binario, así que cambiarlo exige reconstruir el servicio; cada disparo lanza una goroutine nueva aunque la anterior siga corriendo.

## Apéndice I. Preguntas de bloques repetibles de los formularios psicosociales

Estas preguntas no se aplanan: cada formulario trae una columna con la cantidad de entradas (barreras, actualizaciones de ruta y obligaciones). Su detalle sale en los descargables 10 y 11.

**Primer Contacto Psicosocial** (22 preguntas)

| Sección | Pregunta | Tipo de respuesta |
| :--- | :--- | :--- |
| Seguimiento a Barreras | ¿Persiste la barrera? | Sí / No |
| Seguimiento a Barreras | ¿Hubo respuesta institucional? | Selección única |
| Seguimiento a Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Barreras | Actuaciones realizadas y descripción de la gestión realizada con relación a las barreras | Texto |
| Seguimiento a Barreras | ¿Se realiza cierre de la barrera? | Sí / No |
| Seguimiento a Barreras | Motivo del cierre | Selección única |
| Identificación de Barreras | Sector de la barrera | Lista desplegable |
| Identificación de Barreras | Barreras identificadas en Salud | Selección múltiple |
| Identificación de Barreras | Otra barrera en Salud ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Justicia | Selección múltiple |
| Identificación de Barreras | Otra barrera en Justicia ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Protección | Selección múltiple |
| Identificación de Barreras | Otra barrera en Protección ¿cuál? | Texto |
| Identificación de Barreras | Entidad a la que se asignará la barrera | Lista desplegable |
| Identificación de Barreras | Barreras institucionales y de talento humano | Selección múltiple |
| Identificación de Barreras | Barreras económicas y socioeconómicas | Selección múltiple |
| Identificación de Barreras | Barreras territoriales y geográficas | Selección múltiple |
| Identificación de Barreras | Barreras por ausencia de enfoque diferencial | Selección múltiple |
| Identificación de Barreras | Fecha en la que se presentó la barrera (aproximada) | Fecha |
| Identificación de Barreras | Funcionario/a o dependencia donde se presentó la barrera | Texto |
| Identificación de Barreras | Descripción de la barrera | Texto |
| Identificación de Barreras | Gestión de la barrera | Selección múltiple |

**Primera Atención Psicosocial** (46 preguntas)

| Sección | Pregunta | Tipo de respuesta |
| :--- | :--- | :--- |
| Seguimiento a Barreras | ¿Persiste la barrera? | Sí / No |
| Seguimiento a Barreras | ¿Hubo respuesta institucional? | Selección única |
| Seguimiento a Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Barreras | Actuaciones realizadas y descripción de la gestión realizada con relación a las barreras | Texto |
| Seguimiento a Barreras | ¿Se realiza cierre de la barrera? | Sí / No |
| Seguimiento a Barreras | Motivo del cierre | Selección única |
| Identificación de Barreras | Sector de la barrera | Lista desplegable |
| Identificación de Barreras | Barreras identificadas en Salud | Selección múltiple |
| Identificación de Barreras | Otra barrera en Salud ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Justicia | Selección múltiple |
| Identificación de Barreras | Otra barrera en Justicia ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Protección | Selección múltiple |
| Identificación de Barreras | Otra barrera en Protección ¿cuál? | Texto |
| Identificación de Barreras | Entidad a la que se asignará la barrera | Lista desplegable |
| Identificación de Barreras | Barreras institucionales y de talento humano | Selección múltiple |
| Identificación de Barreras | Barreras económicas y socioeconómicas | Selección múltiple |
| Identificación de Barreras | Barreras territoriales y geográficas | Selección múltiple |
| Identificación de Barreras | Barreras por ausencia de enfoque diferencial | Selección múltiple |
| Identificación de Barreras | Fecha en la que se presentó la barrera (aproximada) | Fecha |
| Identificación de Barreras | Funcionario/a o dependencia donde se presentó la barrera | Texto |
| Identificación de Barreras | Descripción de la barrera | Texto |
| Identificación de Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Entidades | ¿La Ruta se actualizó? | Sí / No |
| Seguimiento a Entidades | Por qué se actualizó la Ruta | Texto |
| Seguimiento a Entidades | ¿Se requiere nueva activación? | Sí / No |
| Seguimiento a Entidades | Canal de activación | Selección múltiple |
| Identificación de Entidades | Sector de la entidad | Lista desplegable |
| Identificación de Entidades | Sector de la entidad | Lista desplegable |
| Identificación de Entidades | Departamento | Lista desplegable |
| Identificación de Entidades | Departamento | Lista desplegable |
| Identificación de Entidades | Ciudad | Lista desplegable |
| Identificación de Entidades | Ciudad | Lista desplegable |
| Identificación de Entidades | Municipio | Lista desplegable |
| Identificación de Entidades | Municipio | Lista desplegable |
| Identificación de Entidades | Entidad | Lista desplegable |
| Identificación de Entidades | Entidad | Lista desplegable |
| Identificación de Entidades | ¿Cuenta con un N° de radicado, NUNC, MP, etc.? | Texto |
| Identificación de Entidades | Checklist entidad pendientes | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem pendiente del checklist entidad | Texto |
| Identificación de Entidades | Fecha de reporte | Fecha |
| Identificación de Entidades | Canal de activación | Selección múltiple |
| Identificación de Entidades | Checklist entidad completadas | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem completado del checklist entidad | Texto |
| Identificación de Entidades | Checklist entidad pendientes | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem pendiente del checklist entidad | Texto |
| Identificación de Entidades | Otra información asociada a la Ruta | Texto |

**Atención Psicosocial** (46 preguntas)

| Sección | Pregunta | Tipo de respuesta |
| :--- | :--- | :--- |
| Seguimiento a Barreras | ¿Persiste la barrera? | Sí / No |
| Seguimiento a Barreras | ¿Hubo respuesta institucional? | Selección única |
| Seguimiento a Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Barreras | Actuaciones realizadas y descripción de la gestión realizada con relación a las barreras | Texto |
| Seguimiento a Barreras | ¿Se realiza cierre de la barrera? | Sí / No |
| Seguimiento a Barreras | Motivo del cierre | Selección única |
| Identificación de Barreras | Sector de la barrera | Lista desplegable |
| Identificación de Barreras | Barreras identificadas en Salud | Selección múltiple |
| Identificación de Barreras | Otra barrera en Salud ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Justicia | Selección múltiple |
| Identificación de Barreras | Otra barrera en Justicia ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Protección | Selección múltiple |
| Identificación de Barreras | Otra barrera en Protección ¿cuál? | Texto |
| Identificación de Barreras | Entidad a la que se asignará la barrera | Lista desplegable |
| Identificación de Barreras | Barreras institucionales y de talento humano | Selección múltiple |
| Identificación de Barreras | Barreras económicas y socioeconómicas | Selección múltiple |
| Identificación de Barreras | Barreras territoriales y geográficas | Selección múltiple |
| Identificación de Barreras | Barreras por ausencia de enfoque diferencial | Selección múltiple |
| Identificación de Barreras | Fecha en la que se presentó la barrera (aproximada) | Fecha |
| Identificación de Barreras | Funcionario/a o dependencia donde se presentó la barrera | Texto |
| Identificación de Barreras | Descripción de la barrera | Texto |
| Identificación de Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Entidades | ¿La Ruta se actualizó? | Sí / No |
| Seguimiento a Entidades | Por qué se actualizó la Ruta | Texto |
| Seguimiento a Entidades | ¿Se requiere nueva activación? | Sí / No |
| Seguimiento a Entidades | Canal de activación | Selección múltiple |
| Identificación de Entidades | Sector de la entidad | Lista desplegable |
| Identificación de Entidades | Sector de la entidad | Lista desplegable |
| Identificación de Entidades | Departamento | Lista desplegable |
| Identificación de Entidades | Departamento | Lista desplegable |
| Identificación de Entidades | Ciudad | Lista desplegable |
| Identificación de Entidades | Ciudad | Lista desplegable |
| Identificación de Entidades | Municipio | Lista desplegable |
| Identificación de Entidades | Municipio | Lista desplegable |
| Identificación de Entidades | Entidad | Lista desplegable |
| Identificación de Entidades | Entidad | Lista desplegable |
| Identificación de Entidades | ¿Cuenta con un N° de radicado, NUNC, MP, etc.? | Texto |
| Identificación de Entidades | Checklist entidad pendientes | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem pendiente del checklist entidad | Texto |
| Identificación de Entidades | Fecha de reporte | Fecha |
| Identificación de Entidades | Canal de activación | Selección múltiple |
| Identificación de Entidades | Checklist entidad completadas | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem completado del checklist entidad | Texto |
| Identificación de Entidades | Checklist entidad pendientes | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem pendiente del checklist entidad | Texto |
| Identificación de Entidades | Otra información asociada a la Ruta | Texto |

**Cierre Psicosocial** (46 preguntas)

| Sección | Pregunta | Tipo de respuesta |
| :--- | :--- | :--- |
| Seguimiento a Barreras | ¿Persiste la barrera? | Sí / No |
| Seguimiento a Barreras | ¿Hubo respuesta institucional? | Selección única |
| Seguimiento a Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Barreras | Actuaciones realizadas y descripción de la gestión realizada con relación a las barreras | Texto |
| Seguimiento a Barreras | ¿Se realiza cierre de la barrera? | Sí / No |
| Seguimiento a Barreras | Motivo del cierre | Selección única |
| Identificación de Barreras | Sector de la barrera | Lista desplegable |
| Identificación de Barreras | Barreras identificadas en Salud | Selección múltiple |
| Identificación de Barreras | Otra barrera en Salud ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Justicia | Selección múltiple |
| Identificación de Barreras | Otra barrera en Justicia ¿cuál? | Texto |
| Identificación de Barreras | Barreras identificadas en Protección | Selección múltiple |
| Identificación de Barreras | Otra barrera en Protección ¿cuál? | Texto |
| Identificación de Barreras | Entidad a la que se asignará la barrera | Lista desplegable |
| Identificación de Barreras | Barreras institucionales y de talento humano | Selección múltiple |
| Identificación de Barreras | Barreras económicas y socioeconómicas | Selección múltiple |
| Identificación de Barreras | Barreras territoriales y geográficas | Selección múltiple |
| Identificación de Barreras | Barreras por ausencia de enfoque diferencial | Selección múltiple |
| Identificación de Barreras | Fecha en la que se presentó la barrera (aproximada) | Fecha |
| Identificación de Barreras | Funcionario/a o dependencia donde se presentó la barrera | Texto |
| Identificación de Barreras | Descripción de la barrera | Texto |
| Identificación de Barreras | Gestión de la barrera | Selección múltiple |
| Seguimiento a Entidades | ¿La Ruta se actualizó? | Sí / No |
| Seguimiento a Entidades | Por qué se actualizó la Ruta | Texto |
| Seguimiento a Entidades | ¿Se requiere nueva activación? | Sí / No |
| Seguimiento a Entidades | Canal de activación | Selección múltiple |
| Identificación de Entidades | Sector de la entidad | Lista desplegable |
| Identificación de Entidades | Sector de la entidad | Lista desplegable |
| Identificación de Entidades | Departamento | Lista desplegable |
| Identificación de Entidades | Departamento | Lista desplegable |
| Identificación de Entidades | Ciudad | Lista desplegable |
| Identificación de Entidades | Ciudad | Lista desplegable |
| Identificación de Entidades | Municipio | Lista desplegable |
| Identificación de Entidades | Municipio | Lista desplegable |
| Identificación de Entidades | Entidad | Lista desplegable |
| Identificación de Entidades | Entidad | Lista desplegable |
| Identificación de Entidades | ¿Cuenta con un N° de radicado, NUNC, MP, etc.? | Texto |
| Identificación de Entidades | Checklist entidad pendientes | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem pendiente del checklist entidad | Texto |
| Identificación de Entidades | Fecha de reporte | Fecha |
| Identificación de Entidades | Canal de activación | Selección múltiple |
| Identificación de Entidades | Checklist entidad completadas | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem completado del checklist entidad | Texto |
| Identificación de Entidades | Checklist entidad pendientes | Selección múltiple |
| Identificación de Entidades | Describe el otro ítem pendiente del checklist entidad | Texto |
| Identificación de Entidades | Otra información asociada a la Ruta | Texto |

El formulario «Cierre de proceso psicosocial» (8 preguntas) y sus 38 envíos quedan fuera de la v1 (PEN-01).
