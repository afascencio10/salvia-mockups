# Diccionario de campos de los formularios

> Generado a partir de los esquemas del prototipo (`src/data/feminicidio/entradaSchema.js`, `registroSchema.js`, `seguimientoSchema.js`).
> Es la lista de **qué se guarda en cada formulario**; cómo se guarda (columnas o JSON) está en los otros documentos de esta carpeta.
> Las listas de opciones de cada pregunta cerrada se conservan en la definición versionada del formulario (`formulario_version.definicion`), no en tablas propias: aquí solo se indica cuántas opciones tiene cada una.

**Tipos de pregunta**: `single` = una opción · `multiple` = varias opciones (se guarda como lista) · `dropdown` = lista desplegable o catálogo · `text` = texto (`largo` si es un área de texto) · `date` / `time` / `number` · `auto` = lo calcula el sistema y no se guarda.

## 1. Reporte de un posible caso (`reporte`)

Formulario corto con el que se avisa a SALVIA. Se guarda en **columnas** de la tabla `reporte`.

### ¿Cómo llegó la información?

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `rp_canal` | Canal por el que se recibe el reporte | single | Sí | 6 |  |
| `rp_reporta_nombre` | Nombre de quien reporta | text |  |  |  |
| `rp_reporta_entidad` | Entidad u organización de quien reporta | text |  |  | `rp_canal` ∈ {«Enlace territorial», «Entidad (Fiscalía, Policía, Comisaría u otra)»} |
| `rp_reporta_contacto` | Teléfono o correo de quien reporta | text |  |  |  |

### Lo que se sabe del hecho

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `rp_victima_nombre` | Nombre de la mujer víctima (si se conoce) | text |  |  |  |
| `rp_victima_documento` | Número de documento de la víctima (si se conoce) | text |  |  |  |
| `rp_fecha_hecho` | Fecha del hecho (aproximada si no se sabe) | date | Sí |  |  |
| `rp_departamento` | Departamento donde ocurrió | dropdown | Sí | catálogo: departamentos |  |
| `rp_municipio` | Municipio donde ocurrió | dropdown | Sí | catálogo: municipios |  |
| `rp_descripcion` | ¿Qué se sabe de lo ocurrido? | text | Sí |  |  |

### Alertas para priorizar

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `rp_ninos` | ¿Hay niñas, niños o adolescentes que quedaron sin cuidado de su madre? | single | Sí | 3 |  |
| `rp_riesgo` | ¿La familia o las personas cercanas enfrentan un riesgo inmediato? | single | Sí | 3 |  |
| `rp_observaciones` | Otra información útil | text |  |  |  |

## 2. Apertura del caso (`caso_apertura`)

Datos mínimos que diligencia el Agente Integral y que revisa la supervisión. Se guarda en **columnas** de la tabla `caso_apertura`.

### Origen del caso

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `ap_canal` | Canal por el que llegó el caso | single | Sí | 6 |  |
| `ap_fecha_recepcion` | Fecha de recepción de la información | date | Sí |  |  |

### La mujer víctima de feminicidio

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `ap_nombres` | Nombres y apellidos de la víctima | text | Sí |  |  |
| `ap_tipo_documento` | Tipo de documento | single | Sí | 10 |  |
| `ap_numero_documento` | Número de documento | text | Sí |  |  |
| `ap_fecha_hecho` | Fecha del hecho | date | Sí |  |  |
| `ap_departamento` | Departamento donde ocurrió | dropdown | Sí | catálogo: departamentos |  |
| `ap_municipio` | Municipio donde ocurrió | dropdown | Sí | catálogo: municipios |  |

### Contacto de la familia

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `ap_contacto_nombre` | Nombre de la persona de contacto | text | Sí |  |  |
| `ap_contacto_parentesco` | Parentesco o vínculo con la víctima | dropdown | Sí | 18 |  |
| `ap_contacto_telefono` | Teléfono de contacto | text | Sí |  |  |
| `ap_contacto_telefono2` | Segundo teléfono (si existe) | text |  |  |  |
| `ap_contacto_horario` | Mejor momento para llamar | single |  | 4 |  |

### Hechos y alertas

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `ap_descripcion` | Descripción breve de los hechos | text | Sí |  |  |
| `ap_ninos` | ¿Hay niñas, niños o adolescentes que quedaron a cargo de la familia? | single | Sí | 3 |  |
| `ap_riesgo` | ¿La familia enfrenta un riesgo inmediato? | single | Sí | 3 |  |
| `ap_riesgo_detalle` | Describa el riesgo | text | Sí |  | `ap_riesgo` = «Sí» |
| `ap_entidades` | Entidades que ya tienen conocimiento del caso | multiple |  | 16 |  |
| `ap_observaciones` | Observaciones del Agente Integral | text |  |  |  |

## 3. Registro del caso (13 secciones · `registro_seccion` y `registro_bloque_item`)

Se guarda **por sección**. Las secciones **1.1**, **3** y **4.2** tienen además un bloque que se repite (una fila por persona).

### 0.1 · Datos previos al contacto y acciones institucionales adelantadas

`seccion_id` = `m0_1` · módulo 0

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m0_1_numero_caso` | Número de caso y fecha de apertura del registro | auto |  |  |  |
| `m0_1_tipo_documento` | Tipo de documento de identificación | single | Sí | 10 |  |
| `m0_1_numero_documento` | Número de documento de identificación | text | Sí |  |  |
| `m0_1_canal` | ¿Cómo llega el caso a la Línea 155? | single | Sí | 6 |  |
| `m0_1_selecciono_otra_especifique` | Si seleccionó 'Otra': especifique la fuente de activación | text |  |  | `m0_1_canal` = «Otra (especifique)» |
| `m0_1_entidades` | Entidad(es) que han suministrado información preliminar sobre el caso | multiple | Sí | 16 |  |
| `m0_1_nombre_ubicacion_entidad` | Nombre y ubicación de la(s) entidad(es) que suministraron la información | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |
| `m0_1_informacion_complementaria_suministrada` | Información complementaria suministrada por la(s) entidad(es) | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |
| `m0_1_nombre_enlace_funcionaria` | Nombre completo de la persona enlace o funcionaria/o responsable del caso | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |
| `m0_1_cargo_enlace_funcionaria` | Cargo de la persona enlace o funcionaria/o responsable del caso | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |
| `m0_1_numero_contacto` | Número de contacto | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |
| `m0_1_correo_electronico` | Correo electrónico | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |
| `m0_1_acciones_han_adelantado` | ¿Qué acciones se han adelantado por parte de estas entidades? | text |  |  | `m0_1_entidades` incluye algo distinto de «Ninguna» |

### 0.2 · Consentimiento informado y construcción de confianza

`seccion_id` = `m0_2` · módulo 0

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m0_2_leyo_consentimiento` | Registro de si se leyó el consentimiento informado | single | Sí | 2 |  |
| `m0_2_autoriza` | ¿Autoriza el registro del caso y el tratamiento de la información en SALVIA, para fines de atención, seguimien | single | Sí | 2 |  |
| `m0_2_limitaciones` | Si respondió 'No': ¿qué información autoriza registrar o qué limitación manifiesta? | text |  |  | `m0_2_autoriza` = «No» |
| `m0_2_vocero` | ¿Está dispuesto(a) a asumir el rol de vocero(a) de la familia de la mujer víctima de feminicidio durante este  | single | Sí | 2 | `m0_2_autoriza` = «Sí» |
| `m0_2_vocero_unico` | Si respondió 'Sí': ¿Prefiere tener una sola vocería para el diálogo en este proceso? | single | Sí | 2 | `m0_2_autoriza` = «Sí» Y `m0_2_vocero` = «Sí» |

### 1.1 · Datos de familiar vocero/a

`seccion_id` = `m1_1` · módulo 1 · bloque repetible (máx. 2)

**Campos de cada Familiar vocero/a del bloque** (una fila en `registro_bloque_item`):

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m1_1_nombres` | Nombres y apellidos de la persona que se registra | text | Sí |  |  |
| `m1_1_nombre_identifica_prefiere` | Nombre con el que se identifica o prefiere que le llamen | text |  |  |  |
| `m1_1_pronombres_usas` | ¿Qué pronombres usas? | single |  | 7 |  |
| `m1_1_telefono` | Teléfono de contacto principal | text | Sí |  |  |
| `m1_1_segundo_numero_contacto` | Segundo número de contacto (si existe) | text |  |  |  |
| `m1_1_parentesco` | Parentesco o vínculo con la víctima (incluye familia elegida) | single | Sí | 18 |  |
| `m1_1_tipo_documento_identificacion` | Tipo de documento de identificación | single | Sí | 10 |  |
| `m1_1_numero_documento_identificacion` | Número de documento de identificación | text |  |  |  |
| `m1_1_discapacidad` | ¿Se reconoce como persona con discapacidad? | single |  | 3 |  |
| `m1_1_tipo_discapacidad` | Tipo de discapacidad (si aplica) | multiple |  | 7 | `m1_1_discapacidad` = «Sí» |
| `m1_1_requiere_algun_ajuste` | ¿Requiere algún ajuste razonable en el marco de la atención? | multiple |  | 8 |  |
| `m1_1_otra_lengua` | ¿Habla una lengua distinta al español? | single |  | 2 |  |
| `m1_1_lengua_idioma` | ¿Cuál es su lengua/idioma? | text |  |  | `m1_1_otra_lengua` = «Sí» |
| `m1_1_requiere_interprete_idioma` | ¿Requiere intérprete de idioma? | single |  | 2 | `m1_1_otra_lengua` = «Sí» |
| `m1_1_disponibilidad_recontacto` | Disponibilidad para recontacto | single |  | 6 |  |
| `m1_1_medio_preferido_contacto` | Medio preferido para el contacto a distancia | single | Sí | 3 |  |
| `m1_1_departamento` | Departamento de residencia actual del contacto | dropdown | Sí | catálogo: departamentos |  |
| `m1_1_municipio` | Municipio de residencia actual del contacto | dropdown | Sí | catálogo: municipios |  |

### 1.2 · Identificación de la mujer víctima de feminicidio

`seccion_id` = `m1_2` · módulo 1

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m1_2_nombres` | Nombres y apellidos de la mujer víctima de feminicidio | text | Sí |  |  |
| `m1_2_nombre_identificaba_diferente` | Nombre con el que se identificaba (si era diferente al legal) | text |  |  |  |
| `m1_2_tipo_documento` | Tipo de documento de identificación | single | Sí | 10 |  |
| `m1_2_numero_documento` | Número de documento de identificación | text |  |  |  |
| `m1_2_fecha_nacimiento` | Fecha de nacimiento | date |  |  |  |
| `m1_2_fecha_hecho` | Fecha de ocurrencia de los hechos | date |  |  |  |
| `m1_2_edad_hecho` | Edad al momento del hecho | auto |  |  |  |
| `m1_2_no_edad_exacta` | Si no se conoce la edad exacta: rango de edad | single |  | 8 | `m1_2_fecha_nacimiento` vacío |
| `m1_2_identidad_genero` | Identidad de género | single | Sí | 5 |  |
| `m1_2_orientacion_sexual` | Orientación sexual | single |  | 5 |  |
| `m1_2_grupo_etnico` | Grupo étnico | single |  | 5 |  |
| `m1_2_indigena_pueblo_pertenecia` | Si es indígena: ¿a qué pueblo pertenecía? | dropdown |  | catálogo: pueblosIndigenas | `m1_2_grupo_etnico` = «Indígena (especificar pueblo)» |
| `m1_2_nacionalidad` | Nacionalidad | single | Sí | 4 |  |
| `m1_2_especifique_pais_nacionalidad` | Especifique el país de nacionalidad | text |  |  | `m1_2_nacionalidad` = «Extranjera (especifique país)» |
| `m1_2_extranjera_condicion_migratoria` | Si es extranjera: condición migratoria | single |  | 9 | `m1_2_nacionalidad` ∈ {«Extranjera (especifique país)», «Apátrida»} |
| `m1_2_victima_conflicto_armado` | ¿Era víctima del conflicto armado reconocida ante la Unidad para las Víctimas? | single |  | 3 |  |
| `m1_2_perfil_exposicion_publica` | ¿Tenía un perfil de exposición pública? | single |  | 8 |  |
| `m1_2_reconocia_campesina` | ¿Se reconocía como persona campesina? | single |  | 3 |  |
| `m1_2_discapacidad` | ¿Era una persona con discapacidad? | single |  | 3 |  |
| `m1_2_tipo_discapacidad` | Tipo de discapacidad (si aplica) | multiple |  | 7 | `m1_2_discapacidad` = «Sí» |
| `m1_2_estado_civil` | Estado civil | single |  | 6 |  |
| `m1_2_ultimo_nivel_educativo` | Último nivel educativo finalizado | single |  | 11 |  |
| `m1_2_ocupacion` | Ocupación / actividad principal | single |  | 14 |  |
| `m1_2_selecciona_otra` | Si selecciona “Otra” ¿Cuál? | text |  |  | `m1_2_ocupacion` = «Otra» |
| `m1_2_conformacion_familiar` | Conformación Familiar | multiple | Sí | 10 |  |
| `m1_2_principal_proveedora_economica` | ¿Era la principal proveedora económica del hogar? | single | Sí | 5 |  |
| `m1_2_pertenecia_alguna_poblacion` | Pertenecía a alguna población de especial protección constitucional | single |  | 8 |  |
| `m1_2_victima_estaba_registrada` | ¿La víctima ya estaba registrada previamente en SALVIA? | auto |  | 2 |  |

### 2.1 · Hechos del caso

`seccion_id` = `m2_1` · módulo 2

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m2_1_descripcion` | Descripción breve de los hechos ocurridos | text | Sí |  |  |
| `m2_1_hijos_presenciaron` | ¿Hijas e hijos presenciaron el feminicidio? | single | Sí | 3 |  |
| `m2_1_otros_presenciaron` | ¿Otros familiares presenciaron el feminicidio? | single | Sí | 3 |  |
| `m2_1_selecciono_familiares_circunstancias` | Si seleccionó "Sí", qué familiares y en qué circunstancias | text | Sí |  | `m2_1_otros_presenciaron` = «Sí» |
| `m2_1_fecha_hecho` | Fecha en que ocurrieron los hechos | auto |  |  |  |
| `m2_1_hora_ocurrieron_hechos` | Hora en que ocurrieron los hechos (si se conoce) | time |  |  |  |
| `m2_1_franja_horaria_aproximada` | Franja horaria aproximada | single |  | 5 |  |
| `m2_1_departamento` | Departamento donde ocurrieron los hechos | dropdown | Sí | catálogo: departamentos |  |
| `m2_1_municipio` | Municipio donde ocurrieron los hechos | dropdown | Sí | catálogo: municipios |  |
| `m2_1_zona_donde_ocurrio` | Zona donde ocurrió el hecho | single | Sí | 3 |  |
| `m2_1_escenario_donde_ocurrieron` | Escenario donde ocurrieron los hechos | single | Sí | 13 |  |
| `m2_1_direccion_referencia_lugar` | Dirección o referencia del lugar (si se conoce) | text |  |  |  |
| `m2_1_tipo_registro` | Tipo de registro del caso | single | Sí | 4 |  |
| `m2_1_denuncia_previa` | ¿Existía alguna denuncia previa por hechos de violencia contra la víctima antes del feminicidio? | single | Sí | 3 |  |
| `m2_1_entidad_denuncia` | ¿Ante qué entidad fue presentada dicha denuncia? | single | Sí | 3 | `m2_1_denuncia_previa` = «Sí» |
| `m2_1_indique_nombre_entidad` | Indique el nombre completo de la entidad ante la cual se interpuso la denuncia | text | Sí |  | `m2_1_entidad_denuncia` = «Otra» |

### 2.2 · Datos del presunto feminicida

`seccion_id` = `m2_2` · módulo 2

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m2_2_relacion_presunto_feminicida` | Relación del presunto feminicida con la víctima (si se conoce) | single | Sí | 7 |  |
| `m2_2_identificado` | ¿El presunto feminicida está identificado? | single | Sí | 3 |  |
| `m2_2_nombre_identificado` | Nombre completo (si está identificado) | text |  |  | `m2_2_identificado` = «Sí» |
| `m2_2_tipo_documento_identificado` | Tipo de documento (si está identificado) | single |  | 4 | `m2_2_identificado` = «Sí» |
| `m2_2_numero_documento_identificado` | Número de documento (si está identificado) | text |  |  | `m2_2_identificado` = «Sí» |
| `m2_2_cuantas_involucradas_comision` | ¿Cuántas personas están involucradas en la comisión del hecho? | single |  | 5 |  |
| `m2_2_identidad_genero_percibida` | Identidad de género percibida del presunto feminicida | single |  | 6 |  |
| `m2_2_ocupacion` | Ocupación del presunto feminicida (si se conoce) | single |  | 7 |  |
| `m2_2_selecciona_otra` | Si selecciona “Otra” ¿Cuál? | text | Sí |  | `m2_2_ocupacion` = «Otra» |
| `m2_2_encuentra_proceso_judicializacion` | ¿La persona se encuentra en proceso de judicialización? | single |  | 3 |  |
| `m2_2_fue_capturada` | ¿La persona fue capturada? | single |  | 3 |  |

### 2.3 · Proceso judicial

`seccion_id` = `m2_3` · módulo 2

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m2_3_nunc` | ¿Existe número único de noticia criminal (NUNC)? | single |  | 3 |  |
| `m2_3_numero_noticia_criminal` | Número de noticia criminal (si existe) | text |  |  | `m2_3_nunc` = «Sí» |
| `m2_3_documento_defuncion_disponible` | ¿Qué documento de defunción está disponible? | single |  | 5 |  |
| `m2_3_estado_proceso_judicial` | Estado del proceso judicial (si se conoce) | single |  | 9 |  |
| `m2_3_representante` | ¿La familia cuenta con representante de víctimas? | single |  | 2 |  |
| `m2_3_cuenta_representacion_tipo` | Si cuenta con representación: tipo de apoderado/a | single | Sí | 3 | `m2_3_representante` = «Sí» |

### 3 · Huérfanas y huérfanos por feminicidio

`seccion_id` = `m3` · módulo 3 · bloque repetible (sin tope)

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m3_total` | Número total de huérfanos y huérfanas por feminicidio | number | Sí |  |  |

**Campos de cada Huérfana/o del bloque** (una fila en `registro_bloque_item`):

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m3_nombre` | Nombre completo | text | Sí |  |  |
| `m3_tipo_documento_identificacion` | Tipo de documento de identificación | single |  | 13 |  |
| `m3_numero_documento` | Número de documento | text |  |  |  |
| `m3_identidad_genero` | Identidad de género | single | Sí | 7 |  |
| `m3_fecha_nacimiento` | Fecha de nacimiento | date | Sí |  |  |
| `m3_edad_hecho` | Edad al momento del hecho | auto |  |  |  |
| `m3_grupo_etnico` | Grupo étnico | single |  | 5 |  |
| `m3_indigena_pueblo_pertenece` | Si es indígena: ¿a qué pueblo pertenece? | dropdown |  | catálogo: pueblosIndigenas | `m3_grupo_etnico` = «Indígena (especificar pueblo)» |
| `m3_quien_asume_cuidado` | ¿Quién asume el cuidado actual de las y los menores de edad? (para menores de 18 años o mayores dependientes) | single | Sí | 19 |  |
| `m3_tramite_custodia` | ¿Se ha adelantado algún trámite legal de custodia después del feminicidio? | single |  | 3 |  |
| `m3_tipo_tramite_custodia` | Tipo de trámite de custodia | text | Sí |  | `m3_tramite_custodia` = «Sí (especificar tipo de trámite)» |
| `m3_quien_cuenta_custodia` | ¿Quién cuenta con la custodia legal o definitiva (Sentencia Judicial)? | single | Sí | 18 |  |
| `m3_discapacidad` | ¿Presenta alguna discapacidad? | single |  | 3 |  |
| `m3_tipo_discapacidad` | Tipo de discapacidad (si aplica) | multiple |  | 9 | `m3_discapacidad` = «Sí» |
| `m3_regimen` | Régimen de afiliación al sistema de salud | single |  | 5 |  |
| `m3_eps_afiliacion` | EPS de afiliación (si aplica) | text |  |  | `m3_regimen` ∈ {«Contributivo», «Subsidiado», «Régimen especial o de excepción»} |
| `m3_nivel_educativo_escolaridad` | Nivel educativo / escolaridad actual | single |  | 11 |  |
| `m3_desescolarizacion_debe_hecho` | ¿La desescolarización (si aplica) se debe al hecho del feminicidio? | single |  | 3 |  |
| `m3_nombre_institucion_educativa` | Nombre de la institución educativa | text |  |  |  |
| `m3_clasificacion_sisben` | Clasificación Sisbén (si se conoce) | single |  | 6 |  |
| `m3_pension` | ¿Es beneficiario/a de pensión de sobreviviente? | single |  | 3 |  |
| `m3_especifique_razon_no` | Especifique la razón por la que no es beneficiario/a | text |  |  | `m3_pension` = «No (especificar razón)» |
| `m3_especifique_estado_tramite` | Especifique el estado del trámite de la pensión | text |  |  | `m3_pension` = «Sí (especificar estado del trámite)» |
| `m3_relacion_presunto_feminicida` | Relación del presunto feminicida con el huérfano o la huérfana por feminicidio | single |  | 7 |  |

### 4.1 · Medidas de emergencia

`seccion_id` = `m4_1` · módulo 4

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m4_1_fecha_remision_medidas` | Fecha de remisión de las medidas de emergencia | date |  |  |  |
| `m4_1_situacion_ingresos_hogar` | Situación de ingresos del hogar en este momento | single | Sí | 5 |  |
| `m4_1_hogar_quedo_sin` | ¿El hogar quedó sin su principal proveedora económica? | single | Sí | 4 |  |
| `m4_1_actos_funerarios` | ¿Ya se llevaron a cabo los actos funerarios? | single | Sí | 2 |  |
| `m4_1_auxilio_funerario` | Si NO se han realizado: ¿cuenta con auxilio funerario / póliza funeraria de otra fuente? | single |  | 3 | `m4_1_actos_funerarios` = «No» |
| `m4_1_especificar_fuente_poliza` | Especificar fuente de póliza funeraria | text | Sí |  | `m4_1_auxilio_funerario` = «Sí (especificar fuente)» |
| `m4_1_traslado` | Requiere traslado del cuerpo al interior del país | single | Sí | 2 |  |
| `m4_1_trayecto_requerido_traslado` | Trayecto requerido para el traslado del cuerpo (ciudad y departamento de origen -- ciudad y departamento de de | text | Sí |  | `m4_1_traslado` = «Sí» |
| `m4_1_hogar_cuenta_vivienda` | ¿El hogar cuenta con vivienda estable actualmente? | single | Sí | 7 |  |
| `m4_1_hogar_tiene_acceso` | ¿El hogar tiene acceso a alimentación en este momento? | single | Sí | 4 |  |
| `m4_1_necesidades` | ¿Qué necesidades urgentes identifica el hogar en este momento? (múltiple) | multiple | Sí | 8 |  |
| `m4_1_otra_necesidad_urgente` | Otra necesidad urgente (especifique) | text |  |  | `m4_1_necesidades` incluye «Otra (especifique)» |
| `m4_1_estaria_interesada_gestione` | ¿Estaría interesada(o) en que se gestione representación de víctimas? | single |  | 2 |  |

### 4.1.1 · Acción simbólica (valoración inicial y consentimiento)

`seccion_id` = `m4_1_1` · módulo 4

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m4_1_1_disposicion` | ¿Se verificó la disposición emocional de la familia antes de introducir el tema de las acciones simbólicas? | single |  | 3 |  |
| `m4_1_1_acuerdo` | ¿Estaría de acuerdo con la realización de un acto simbólico de dignificación en memoria de la víctima? | single | Sí | 2 | `m4_1_1_disposicion` = «Sí» |
| `m4_1_1_familia_llego_idea` | ¿La familia llegó a una idea definida en esta llamada? | single | Sí | 3 | `m4_1_1_disposicion` = «Sí» |
| `m4_1_1_observaciones_adicionales_caso` | Observaciones adicionales del caso (campo libre para el equipo EAIF) | text |  |  | `m4_1_1_disposicion` = «Sí» |

### 4.2 · Personas dependientes no huérfanas

`seccion_id` = `m4_2` · módulo 4 · bloque repetible (sin tope)

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m4_2_total` | Número total de personas dependientes (No huérfanas) | number | Sí |  |  |

**Campos de cada Persona dependiente del bloque** (una fila en `registro_bloque_item`):

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m4_2_nombre` | Nombre completo | text | Sí |  |  |
| `m4_2_tipo_documento_identificacion` | Tipo de documento de identificación | single |  | 10 |  |
| `m4_2_numero_documento` | Número de documento | text |  |  |  |
| `m4_2_fecha_nacimiento_edad` | Fecha de nacimiento / Edad | date | Sí |  |  |
| `m4_2_identidad_genero` | Identidad de género | single |  | 6 |  |
| `m4_2_parentesco_vinculo_victima` | Parentesco o vínculo con la víctima (incluye familia elegida) | single | Sí | 16 |  |
| `m4_2_reconoce_discapacidad` | ¿Se reconoce como persona con discapacidad? | single |  | 3 |  |
| `m4_2_tipo_discapacidad` | Tipo de discapacidad (si aplica) | multiple |  | 9 | `m4_2_reconoce_discapacidad` = «Sí» |

### 5.1 · Resumen y análisis profesional

`seccion_id` = `m5_1` · módulo 5

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m5_1_resumen` | Resumen de los hallazgos posterior al registro | text | Sí |  |  |

### 5.2 · Plan de acción general

`seccion_id` = `m5_2` · módulo 5

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `m5_2_plan` | Plan de acción: Registro de las medidas de emergencias que se gestionarán, al igual que incorporación de los s | text | Sí |  |  |
| `m5_2_profesional` | Nombre y cargo de la profesional que realiza el proceso de registro y acompañamiento incial del caso | dropdown | Sí | catálogo: equipoEAIF |  |

## 4. Seguimiento (7 módulos · `seguimiento`, `seguimiento_barrera`, `seguimiento_medida_emergencia`)

Se diligencia en cada contacto. Los módulos 3 y 4 son bloques repetibles (barreras y medidas de emergencia) y se guardan en tablas propias.

### Módulo 1 · Preguntas orientadoras del seguimiento

`modulo_id` = `seg_m1`

**Preguntas orientadoras generales**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s1_general_1` | ¿Cómo se ha sentido su familia en este tiempo, y hay algo puntual en lo que podamos apoyarles hoy? | text |  |  |  |
| `s1_general_2` | ¿Han podido avanzar en la ruta de justicia? ¿Hace falta algún trámite específico? | text |  |  |  |
| `s1_general_3` | ¿Hay alguna gestión concreta en la que podamos acompañarles esta semana? | text |  |  |  |

**Preguntas orientadoras para huérfanas y huérfanos** · visible solo si el caso tiene huérfanas/os (sección 3 con `m3_total` > 0 o con ítems)

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s1_huerfanos_1` | ¿Cómo están el niño, la niña o el/la adolescente en este momento, en términos generales? | text |  |  |  |
| `s1_huerfanos_2` | ¿La ruta de salud o educación que se activó ha podido concretarse? ¿Falta algún trámite? | text |  |  |  |
| `s1_huerfanos_3` | ¿Se ha definido la custodia de las/los menores de edad y a través de qué entidad? ¿a quién le fue otorgada la  | text |  |  |  |

**Preguntas orientadoras para medidas de emergencia (ME)** · visible solo si el caso tiene al menos una medida de emergencia registrada

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s1_me_1` | ¿La medida de emergencia que recibió ha cubierto lo que su familia necesitaba? | text |  |  |  |
| `s1_me_2` | ¿Hay alguna necesidad básica que siga pendiente en este momento? | text |  |  |  |
| `s1_me_3` | ¿Desean que sigamos acompañándoles con el acto simbólico o alguna otra gestión puntual? | text |  |  |  |

### Módulo 2 · Ruta de atención institucional y redes de apoyo

`modulo_id` = `seg_m2`

**Sector salud**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_salud` | Sector salud | single | Sí | 2 |  |
| `s2_salud_entidades` | Entidad de salud | multiple | Sí | 7 | `s2_salud` = «Sí» |

**Sector justicia**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_justicia` | Sector justicia | single | Sí | 2 |  |
| `s2_justicia_entidades` | Entidad de justicia | multiple | Sí | 14 | `s2_justicia` = «Sí» |

**Sector protección**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_proteccion` | Sector protección | single | Sí | 2 |  |
| `s2_proteccion_entidades` | Entidad de protección | multiple | Sí | 10 | `s2_proteccion` = «Sí» |

**Sector educación**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_educacion` | Sector educación | single | Sí | 2 |  |
| `s2_educacion_entidades` | Entidad de educación | multiple | Sí | 9 | `s2_educacion` = «Sí» |

**Ministerio Público**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_ministerio_publico` | Ministerio Público | single | Sí | 2 |  |
| `s2_ministerio_publico_entidades` | Entidad del Ministerio Público | multiple | Sí | 4 | `s2_ministerio_publico` = «Sí» |

**Entidad territorial**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_entidad_territorial` | Sector o entidad territorial | single | Sí | 2 |  |
| `s2_entidad_territorial_entidades` | Entidad territorial | multiple | Sí | 8 | `s2_entidad_territorial` = «Sí» |

**Sociedad civil**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_sociedad_civil` | Organización de la sociedad civil, comunitaria o internacional | single | Sí | 2 |  |
| `s2_sociedad_civil_entidades` | Tipo de organización | multiple | Sí | 4 | `s2_sociedad_civil` = «Sí» |

**Entidades complementarias**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_complementarias` | Entidades clave con acciones complementarias y/o especializadas frente a la respuesta en casos de feminicidio | single | Sí | 2 |  |
| `s2_complementarias_entidades` | Entidad especializada | multiple | Sí | 9 | `s2_complementarias` = «Sí» |

**Otras instituciones**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s2_otra` | ¿Acudió a otra institución interna (empleador/a) o externa no listada? | single |  | 2 |  |
| `s2_otra_nombre` | Nombre de la institución | text |  |  | `s2_otra` = «Sí» |

### Módulo 3 · Barreras institucionales en la ruta de atención

`modulo_id` = `seg_m3`

**Barreras identificadas**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s3_hay_barreras` | ¿Se identificaron barreras institucionales que hayan afectado el acceso a derechos, medidas o servicios? | single | Sí | 2 |  |

**Registro de barreras** · visible solo si `s3_hay_barreras` = «Sí»

Bloque repetible `s3_barreras` (mínimo 1; una fila por ítem):

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `sector` | Sector donde se presenta la barrera | single | Sí | 9 |  |
| `barreras` | Barreras identificadas en el sector | multiple | Sí | 0 | `sector` ≠ «Otros» |
| `institucion` | Institución donde se presentó la barrera | single | Sí | 0 | `sector` ≠ «Otros» |
| `institucion_otra` | Institución donde se presentó la barrera | text |  |  | `sector` = «Otros» |
| `departamento` | Departamento donde se presentó la barrera | dropdown | Sí | catálogo: departamentos |  |
| `municipio` | Municipio donde se presentó la barrera | dropdown | Sí | catálogo: municipios |  |
| `tipos` | Tipo de barrera institucional | multiple | Sí | 24 |  |
| `fecha` | Fecha en que se presentó la barrera | date | Sí |  |  |
| `funcionario` | Funcionario(a), dependencia o entidad donde ocurrió | text |  |  |  |
| `descripcion` | Descripción de la barrera | text | Sí |  |  |
| `gestion` | Gestión realizada frente a la barrera | multiple | Sí | 9 |  |
| `gestion_otra` | Otra gestión (especifique) | text |  |  | `gestion` incluye «Otra gestión (especifique)» |
| `estado` | Estado de la barrera | single | Sí | 4 |  |

### Módulo 4 · Seguimiento a medidas de emergencia (ME)

`modulo_id` = `seg_m4`

**Medidas de emergencia otorgadas**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s4_hay_me` | ¿Se otorgaron medidas de emergencia a la familia o personas dependientes de la víctima de feminicidio? | single | Sí | 2 |  |

**Registro de medidas de emergencia** · visible solo si `s4_hay_me` = «Sí»

Bloque repetible `s4_me` (mínimo 1; una fila por ítem):

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `medida` | Medida de emergencia otorgada | multiple | Sí | 7 |  |
| `medida_otra` | Otra medida definida (especifique) | text |  |  | `medida` incluye «Otra medida definida (especifique)» |
| `fecha_otorgamiento` | Fecha de otorgamiento de la medida | date | Sí |  |  |
| `estado` | Estado de la medida | single | Sí | 5 |  |
| `entregada` | ¿La medida fue efectivamente entregada? | single | Sí | 3 |  |
| `fecha_entrega` | Fecha de entrega o implementación de la medida | date | Sí |  | `entregada` ∈ {«Sí», «Parcialmente»} |
| `respondio_necesidad` | ¿La medida respondió a la necesidad identificada? | single | Sí | 3 | `entregada` ∈ {«Sí», «Parcialmente»} |
| `observaciones` | Observaciones sobre la implementación de la medida | text |  |  |  |

### Módulo 5 · Acción simbólica de dignificación

`modulo_id` = `seg_m5`

**Alistamiento · Datos generales del caso y responsable** · momento: Alistamiento

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_as_1` | Fecha de diligenciamiento | date | Sí |  |  |
| `s5_as_2` | No. ID del caso (Cruz Roja) | text |  |  |  |
| `s5_as_3` | Profesional encargado/a de acompañar la acción simbólica | dropdown | Sí | catálogo: equipoEAIF |  |
| `s5_as_4` | Fecha de llamada 1 | date |  |  |  |
| `s5_as_5` | Observaciones de llamada 1 | text |  |  |  |
| `s5_as_6` | Fecha de llamada 2 | date |  |  |  |
| `s5_as_7` | Observaciones de llamada 2 | text |  |  |  |
| `s5_as_8` | Fecha de llamada 3 | date |  |  |  |
| `s5_as_9` | Observaciones de llamada 3 | text |  |  |  |

**5.1 · Contacto de seguimiento y análisis contextual** · momento: Momento I. Sembrar la memoria

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_1_1` | ¿Se verificó la disposición emocional de la familia antes de introducir el tema? | single | Sí | 2 |  |
| `s5_1_2` | Se identificaron necesidades inmediatas a atender para este caso. Describa | text |  |  |  |
| `s5_1_3` | Se requiere oficiar a alguna entidad en el marco de dicha necesidad | single |  | 2 |  |
| `s5_1_4` | Si la respuesta es sí, especifique | text |  |  | `s5_1_3` = «Sí» |
| `s5_1_5` | Reacción de la familia al plantear la posibilidad de una acción simbólica | single | Sí | 3 |  |
| `s5_1_6` | ¿La familia llegó a una idea definida en esta llamada? | single | Sí | 3 |  |
| `s5_1_7` | ¿Quiénes podrían participar de esta acción? | text | Sí |  |  |
| `s5_1_8` | ¿Participan niñas, niños o adolescentes del núcleo familiar? | single | Sí | 2 |  |
| `s5_1_9` | Si la respuesta es sí, describa | text |  |  | `s5_1_8` = «Sí» |
| `s5_1_10` | ¿Participan personas con discapacidad? | single | Sí | 2 |  |
| `s5_1_11` | Si la respuesta es sí, describa, ¿requieren un ajuste razonable? | text |  |  | `s5_1_10` = «Sí» |
| `s5_1_12` | ¿Se identificaron señales de riesgo (violencia intrafamiliar activa, aislamiento extremo, crisis emocional agu | single | Sí | 2 |  |
| `s5_1_13` | Si se identificó riesgo: ruta institucional activada | single | Sí | 4 | `s5_1_12` = «Sí» |
| `s5_1_13_otra` | Especifique la ruta activada | text |  |  | `s5_1_13` = «Otra (especifique)» |

**5.2 · Orientación y consentimiento informado** · momento: Momento I. Sembrar la memoria

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_2_1` | ¿Se le ha brindado una orientación informada completa a la familia (propósito reparador, alcance real, privaci | single | Sí | 3 |  |
| `s5_2_2` | ¿Como familiar otorga su consentimiento informado para avanzar con la gestión? | single | Sí | 3 |  |
| `s5_2_3` | Observaciones | text |  |  |  |

**5.3 · Exploración de intereses y significados** · momento: Momento II. Cuidar y hacer crecer

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_3_1` | ¿Cómo familia ya habían pensado en algo para honrar a su ser querido? | single | Sí | 3 |  |
| `s5_3_2` | ¿Cómo les gustaría recordar o que se recordara a (NOMBRE DE LA VÍCTIMA)? | text | Sí |  |  |
| `s5_3_3` | ¿Hay un lugar, actividad, canción, fecha u objeto significativo para ella o para ustedes como familia? | text |  |  |  |
| `s5_3_4` | ¿Desean que en este apoyo de acción simbólica participen otras personas? | single | Sí | 2 |  |
| `s5_3_5` | ¿Cómo les gustaría que participen otras personas? | text |  |  | `s5_3_4` = «Sí» |
| `s5_3_6` | ¿En la familia se reconocen con pertenencia a algún grupo étnico? | single |  | 3 |  |
| `s5_3_7` | Si la respuesta es afirmativa: elementos culturales a incluir | text |  |  | `s5_3_6` = «Sí» |
| `s5_3_8` | ¿Qué materiales imaginan necesarios? | text |  |  |  |

**5.4 · Construcción participativa y modalidad del acto** · momento: Momento II. Cuidar y hacer crecer

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_4_1` | Categoría de modalidad seleccionada | single | Sí | 5 |  |
| `s5_4_1_otra` | Especifique la modalidad mixta o distinta | text |  |  | `s5_4_1` = «Modalidad mixta o distinta (especifique)» |
| `s5_4_2` | Tipo específico dentro de la categoría seleccionada | single | Sí | 0 | `s5_4_1` con valor |
| `s5_4_3` | ¿Se acordaron medidas de autocuidado emocional y seguridad durante el acto? | single | Sí | 4 |  |

**5.5 · Revisión ética e institucional previa** · momento: Momento II. Cuidar y hacer crecer

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_5_1` | ¿Se identificaron riesgos de seguridad, exposición, estigmatización o revictimización? | single | Sí | 3 |  |
| `s5_5_2` | ¿Cuenta con mecanismos de protección institucional en el marco de la acción simbólica? (UNP, Fiscalía, Policía | single | Sí | 2 |  |
| `s5_5_3` | Si la respuesta es sí ¿Cuáles? | text |  |  | `s5_5_2` = «Sí» |
| `s5_5_4` | ¿Qué acciones pueden tomarse para disminuir los riesgos? | text | Sí |  | `s5_5_1` ≠ «Ninguno identificado» |
| `s5_5_5` | Concepto final de viabilidad de la persona profesional | single | Sí | 3 |  |
| `s5_5_5_detalle` | Especifique los ajustes o el motivo | text |  |  | `s5_5_5` ∈ {«Viable, con ajustes (especifique)», «No viable en este momento (especifique motivo)»} |
| `s5_5_6` | Observaciones | text |  |  |  |

**5.6 · Remisión al Operador (Cruz Roja)** · momento: Momento III. Florecer y cosechar

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_6_1` | ¿Se remitió el caso al Operador de las Medidas de Emergencia (Cruz Roja Colombiana)? | single | Sí | 2 |  |
| `s5_6_2` | Fecha de envío de la remisión al Operador | date | Sí |  | `s5_6_1` = «Sí» |
| `s5_6_3` | No. ID del caso (Cruz Roja) | text |  |  | `s5_6_1` = «Sí» |

**5.7 · Articulación interinstitucional** · momento: Momento III. Florecer y cosechar

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_7_1` | ¿La familia aprobó las piezas gráficas elaboradas, si se hicieron? | single | Sí | 5 |  |
| `s5_7_2` | ¿Se informó al enlace territorial sobre la realización de la acción simbólica? | single | Sí | 2 |  |
| `s5_7_3` | Estado del trámite de avisos o permisos, si la acción los requiere | single | Sí | 4 |  |
| `s5_7_4` | Observaciones | text |  |  |  |

**5.8 · Implementación del acto** · momento: Momento III. Florecer y cosechar

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_8_1` | ¿Se confirmó la realización efectiva del acto simbólico? | single | Sí | 4 |  |
| `s5_8_1_detalle` | Especifique las modificaciones, el motivo o la nueva fecha | text |  |  | `s5_8_1` ∈ {«Se realizó con modificaciones (especifique)», «No se realizó (especifique motivo)», «Aplazado (indique nueva fecha)»} |
| `s5_8_2` | Fecha real de realización del acto | date | Sí |  | `s5_8_1` ∈ {«Se realizó según lo previsto», «Se realizó con modificaciones (especifique)»} |

**5.9 · Cierre y seguimiento posterior** · momento: Momento III. Florecer y cosechar

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s5_9_1` | Fecha del seguimiento posterior al acto simbólico | date | Sí |  |  |
| `s5_9_2` | Observaciones de seguimiento | text |  |  |  |
| `s5_9_3` | ¿Se identificaron indicadores de riesgo psicosocial o afectaciones significativas en salud mental? | single | Sí | 2 |  |
| `s5_9_4` | Si se identificó riesgo: ruta o entidad a la que se remitió | text | Sí |  | `s5_9_3` = «Sí» |
| `s5_9_5` | Estado final de la gestión de la acción simbólica | single | Sí | 5 |  |
| `s5_9_6` | Observaciones adicionales sobre el proceso y la experiencia de la familia | text |  |  |  |

### Módulo 6 · Seguimiento del Equipo para el Abordaje Integral del Feminicidio (EAIF)

`modulo_id` = `seg_m6`

**Seguimiento del Equipo EAIF**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s6_actuaciones` | Seguimiento realizado por el Equipo para el Abordaje Integral del Feminicidio | multiple | Sí | 9 |  |
| `s6_observaciones` | Observaciones del seguimiento | text |  |  |  |
| `s6_proximo` | Fecha programada del próximo seguimiento | date | Sí |  |  |
| `s6_profesional` | Nombre y cargo de la o el profesional que realiza el seguimiento | dropdown | Sí | catálogo: equipoEAIF |  |

### Módulo 7 · Cierre: conclusión del ciclo de atención

`modulo_id` = `seg_m7`

**Conclusión del ciclo de atención**

| Campo | Pregunta | Tipo | Oblig. | Opciones | Visible solo si |
|---|---|---|:-:|---|---|
| `s7_concluye` | ¿Realiza conclusión del ciclo de atención? | single | Sí | 2 |  |
| `s7_motivo` | Motivo de la conclusión del ciclo de atención | single | Sí | 5 | `s7_concluye` = «Sí» |
| `s7_motivo_otro` | Especifique el motivo | text |  |  | `s7_motivo` = «Otro ¿cuál?» |
| `s7_descripcion` | Describa de manera clara y sustentada las razones que justifican la conclusión del ciclo de atención, con base | text | Sí |  | `s7_concluye` = «Sí» |
| `s7_acciones_inst` | ¿Realizó acciones institucionales a partir de la conclusión del ciclo de atención? | single |  | 2 | `s7_concluye` = «Sí» |
| `s7_acciones` | Si respondió "Sí": acciones realizadas | multiple | Sí | 5 | `s7_acciones_inst` = «Sí» |

## Resumen de cantidades

- Reporte: 13 preguntas.
- Apertura: 19 preguntas.
- Registro del caso: 146 preguntas guardables (sin contar las calculadas), en 13 secciones.
- Seguimiento: 121 preguntas guardables, en 7 módulos.

