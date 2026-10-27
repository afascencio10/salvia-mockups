// Esquema del nuevo flujo "Registro SALVIA" — réplica del prototipo descrito en
// MockUps Andres/Mockup_Reportes_Registro (1).html (PASO 7 en adelante: Cabezote
// de búsqueda → Formulario de Ingreso Registro por módulos → Cierre → Expediente).
//
// Ajustado según "MockUps Andres/Observaciones y ajustes al MockUp de registro
// 2.0.pdf" (ver notas con número de observación citado en cada cambio).
//
// Archivo independiente de formRegistroCasoSchema.js (el "Registro de Caso"
// existente no se toca) — se reutilizan FieldRenderer/RepeaterField/AutocompleteField
// y el patrón de catálogos, pero con los 7 módulos y la separación
// Registro (víctima) / Caso (hecho) que sí modela el mockup.

// ── Estados (Observación #1: "Acuerdo con los estados usados en el MockUp") ──
// Borrador → Iniciado → Terminado → Cerrado. "Terminado" se alcanza al
// presionar "Finalizar registro y enrutar a Seguimiento" (RegistroSalvia.jsx);
// "Cerrado" queda fuera de alcance de este prototipo (ocurre en Seguimiento).
export const ESTADOS_CASO = ["Nuevo", "Borrador", "Iniciado", "Terminado", "Cerrado"];

// ── Catálogos representativos (subconjunto — no exhaustivos como en el mockup real) ──

export const DEPARTAMENTOS_REGISTRO = [
  "San Salvador", "Santa Ana", "Sonsonate", "San Miguel", "Usulután",
  "La Libertad", "Chalatenango", "Cuscatlán", "La Paz", "Cabañas",
];

export const MUNICIPIOS_POR_DEPARTAMENTO_REGISTRO = {
  "San Salvador": ["San Salvador Centro", "Soyapango", "Mejicanos", "Apopa"],
  "Santa Ana": ["Santa Ana Norte", "Chalchuapa", "Metapán"],
  "Sonsonate": ["Sonsonate Centro", "Izalco", "Acajutla"],
  "San Miguel": ["San Miguel Centro", "Chinameca"],
  "Usulután": ["Usulután Centro", "Jiquilisco"],
  "La Libertad": ["Santa Tecla", "Antiguo Cuscatlán", "Zaragoza"],
  "Chalatenango": ["Chalatenango Centro"],
  "Cuscatlán": ["Cojutepeque"],
  "La Paz": ["Zacatecoluca"],
  "Cabañas": ["Sensuntepeque"],
};

const ZONA_OPCIONES = ["Urbana", "Rural", "Rural dispersa"];

const TIPOS_DOCUMENTO = [
  "Cédula de Ciudadanía", "Cédula de Extranjería", "Tarjeta de Identidad",
  "Registro Civil de Nacimiento", "Pasaporte", "Permiso Especial de Permanencia (PEP)",
  "Sin documento", "Otro",
];

// Observación #14: condicionalidad de Nacionalidad según el Tipo de documento.
// Se usa en FormularioRegistro.jsx para auto-sugerir Nacionalidad al elegir
// el tipo de documento (editable después, no es un bloqueo duro).
export const TIPOS_DOCUMENTO_COLOMBIANOS = ["Cédula de Ciudadanía", "Tarjeta de Identidad", "Registro Civil de Nacimiento"];
export const TIPOS_DOCUMENTO_EXTRANJEROS = ["Cédula de Extranjería", "Pasaporte", "Permiso Especial de Permanencia (PEP)"];

const PARENTESCO_CONTACTO = ["Madre", "Padre", "Hermano/a", "Hijo/a", "Pareja", "Amigo/a", "Vecino/a", "Otro"];
const IDENTIDAD_GENERO_OPCIONES = ["Mujer cisgénero", "Hombre cisgénero", "Mujer trans", "Hombre trans", "No binario", "Otra"];
const ORIENTACION_SEXUAL_OPCIONES = ["Heterosexual", "Homosexual", "Bisexual", "Otra", "Prefiere no responder"];
const SEXO_ASIGNADO_OPCIONES = ["Femenino", "Masculino", "Intersexual"];
const NACIONALIDAD_OPCIONES = ["Colombiana", "Extranjera"];
const ESTADO_CIVIL_OPCIONES = ["Soltera", "Casada", "Unión libre", "Separada", "Divorciada", "Viuda"];
const NIVEL_EDUCATIVO_OPCIONES = ["Ninguno", "Primaria", "Secundaria", "Técnico o tecnólogo", "Universitario", "Posgrado"];
const OCUPACION_OPCIONES = ["Empleada", "Independiente", "Estudiante", "Ama de casa", "Desempleada", "Otra"];
const POBLACION_PROTEGIDA_OPCIONES = ["Niñez y adolescencia", "Persona mayor", "Persona con discapacidad", "Población LGBTIQ+", "Persona migrante", "Ninguna"];
const GRUPO_ETNICO_OPCIONES = ["Indígena", "Afrodescendiente", "Raizal", "Palenquera", "Rrom o gitana", "No se auto reconoce / no informa"];
const LEY_1996_OPCIONES = ["Designación de apoyos", "Directivas anticipadas", "Acuerdo de apoyo", "Ninguno"];
const GENERACION_INGRESOS_OPCIONES = ["Empleo formal", "Empleo informal", "Negocio propio", "Apoyo familiar", "Ninguno", "No informa"];
const TENENCIA_VIVIENDA_OPCIONES = ["Propia", "Arrendada", "Familiar", "Albergue o refugio", "Situación de calle", "No informa"];
const ESTRATO_OPCIONES = ["1", "2", "3", "4", "5", "6", "No informa / No sabe"];
const PERSONAS_A_CARGO_OPCIONES = ["Hijos/as menores de edad", "Hijos/as mayores de edad", "Persona con discapacidad", "Persona mayor", "Animales de compañía", "Ninguna"];

const ESCENARIO_VIOLENCIA_OPCIONES = ["Vivienda de la víctima", "Vivienda del agresor", "Vía pública", "Lugar de trabajo", "Medio digital o virtual", "Otro"];
const TIPO_VIOLENCIA_OPCIONES = ["Física", "Psicológica", "Sexual", "Económica o patrimonial", "Simbólica", "Digital o virtual"];
// Observación #18 (síntesis, sección C): subtipos por tipo de violencia —
// mismo patrón de opcionesDinamicas ya usado en formRegistroCasoSchema.js.
const SUBTIPOS_VIOLENCIA_POR_TIPO = {
  "Física": ["Golpes o agresión directa", "Lesiones con objeto o arma", "Privación de la libertad física"],
  "Psicológica": ["Humillaciones o insultos", "Amenazas", "Control y aislamiento"],
  "Sexual": ["Acceso carnal violento", "Acoso sexual", "Explotación sexual"],
  "Económica o patrimonial": ["Control de bienes o ingresos", "Daño o destrucción de bienes"],
  "Simbólica": ["Estereotipos y mensajes discriminatorios"],
  "Digital o virtual": ["Acoso por redes sociales", "Difusión no consentida de contenido íntimo"],
};
const AMBITO_VIOLENCIA_OPCIONES = ["Familiar", "De pareja", "Laboral", "Educativo", "Comunitario", "Digital"];
const RECURRENCIA_OPCIONES = ["Primera vez", "Ocasional", "Frecuente", "Constante o diaria"];

const RELACION_AGRESOR_OPCIONES = ["Pareja", "Expareja", "Familiar", "Conocido", "Compañero de trabajo o jefe", "Vecino", "Desconocido", "Otro"];
const NUM_AGRESORES_OPCIONES = ["Uno", "Dos", "Tres o más", "No identificado"];
const PROXIMIDAD_AGRESOR_OPCIONES = ["Convive con la víctima", "No convive, contacto frecuente", "Sin contacto actual", "Desconocida"];
const IDENTIDAD_GENERO_AGRESOR_OPCIONES = ["Hombre cisgénero", "Mujer cisgénero", "No binario", "No sabe / No aplica"];
const OCUPACION_AGRESOR_OPCIONES = ["Empleado", "Independiente", "Desempleado", "Estudiante", "Otro", "No conoce o no informa"];

const PLAN_ACCION_OPCIONES = ["Orientación", "Enrutamiento", "Activación de ruta", "Medidas de emergencia", "Acompañamiento psicosocial", "Estabilización socioeconómica"];
const PROCESOS_REMISION_OPCIONES = ["Medidas de emergencia", "Psicosocial", "Estabilización económica", "Atención Especializada (Hombres y Familiares)"];

// ── Módulos — mismo agrupamiento del mockup (R2, líneas 2186-2194) ──
// grupo 1 = "Datos y Registro de la víctima" (entidad: Registro)
// grupo 2 = "Datos del Caso de violencia" (entidad: Caso)
// secuencial: true → bloqueado (🔒) hasta que la tríada víctima-hecho-agresor esté completa
export const MODULOS_REGISTRO = [
  { id: "CI", grupo: 1, grupoLabel: "Datos y Registro de la víctima", letra: "a", label: "Contacto e identificación", entidad: "Registro" },
  { id: "DP", grupo: 1, grupoLabel: "Datos y Registro de la víctima", letra: "b", label: "Datos personales", entidad: "Registro" },
  { id: "CA", grupo: 1, grupoLabel: "Datos y Registro de la víctima", letra: "c", label: "Contacto de apoyo", entidad: "Registro" },
  { id: "HV", grupo: 2, grupoLabel: "Datos del Caso de violencia", letra: "a", label: "Hechos de violencia", entidad: "Caso" },
  { id: "AG", grupo: 2, grupoLabel: "Datos del Caso de violencia", letra: "b", label: "Características del agresor", entidad: "Caso" },
  { id: "TZ", grupo: 2, grupoLabel: "Datos del Caso de violencia", letra: "c", label: "Tamizaje de riesgo", entidad: "Caso", secuencial: true },
  { id: "GS", grupo: 2, grupoLabel: "Datos del Caso de violencia", letra: "d", label: "Gestión Salvia", entidad: "Caso", secuencial: true },
];

export const MODULOS_VICTIMA = ["CI", "DP", "CA"]; // viven en el Registro, no en el Caso
export const MODULOS_TRIADA = ["CI", "DP", "HV", "AG"]; // deben estar C1-completos para desbloquear TZ/GS

// ── Campos por módulo ──
// req: 'C1' obligatoria 1er contacto · 'C2' obligatoria máx. 2º contacto · 'D' deseable
// (mismo vocabulario que REQ_LABEL del mockup, línea 2198)
//
// Todos los campos agregados por las observaciones del PDF quedan en C2 o D —
// ninguno sube a C1 — para no endurecer el requisito de tríada completa que
// ya estaba calibrado (Observación #6: mantener el criterio de obligatoriedad
// del excel, no inventar uno nuevo).

export const CAMPOS_POR_MODULO = {
  CI: [
    { id: "nombres", tipo: "text", label: "Nombres", req: "C1", soloLetras: true },
    { id: "apellidos", tipo: "text", label: "Apellidos", req: "C1", soloLetras: true },
    { id: "nombre_identitario", tipo: "text", label: "Nombre identitario (si aplica)", req: "D", soloLetras: true },
    { id: "tipo_documento", tipo: "dropdown", label: "Tipo de documento", opciones: TIPOS_DOCUMENTO, req: "C1" },
    { id: "numero_documento", tipo: "text", label: "Número de documento", req: "C1" },
    { id: "telefono", tipo: "text", label: "Teléfono de contacto", req: "C1" },
    { id: "departamento_residencia", tipo: "dropdown", label: "Departamento de residencia", opciones: DEPARTAMENTOS_REGISTRO, req: "C1" },
    { id: "municipio_residencia", tipo: "dropdown", label: "Municipio de residencia", req: "C1", opcionesDinamicas: { campoDependiente: "departamento_residencia", mapa: MUNICIPIOS_POR_DEPARTAMENTO_REGISTRO } },
    { id: "direccion_residencia", tipo: "text", label: "Dirección de residencia", req: "C2" },
  ],
  DP: [
    { id: "fecha_nacimiento", tipo: "date", label: "Fecha de nacimiento", req: "C1" },
    { id: "identidad_genero", tipo: "dropdown", label: "Identidad de género", opciones: IDENTIDAD_GENERO_OPCIONES, req: "C1" },
    { id: "orientacion_sexual", tipo: "dropdown", label: "Orientación sexual", opciones: ORIENTACION_SEXUAL_OPCIONES, req: "C2" },
    { id: "sexo_asignado_nacer", tipo: "dropdown", label: "Sexo asignado al nacer", opciones: SEXO_ASIGNADO_OPCIONES, req: "C1" },
    { id: "nacionalidad", tipo: "dropdown", label: "Nacionalidad", opciones: NACIONALIDAD_OPCIONES, req: "C1" },
    // Observación #12: correo opcional de la víctima.
    { id: "correo_victima", tipo: "text", label: "Correo electrónico de la víctima (opcional)", req: "D" },
    // Observación #7: Ley 1996 de 2019 solo si se reconoce discapacidad.
    { id: "tiene_discapacidad", tipo: "boolean", label: "¿Se reconoce como persona con discapacidad?", req: "C2" },
    { id: "ley_1996", tipo: "multiple", label: "Ley 1996 de 2019 — apoyos para la toma de decisiones", opciones: LEY_1996_OPCIONES, req: "D", condicional: { campo: "tiene_discapacidad", valor: true } },
    { id: "requiere_interprete", tipo: "boolean", label: "¿Requiere intérprete de idiomas?", req: "D" },
    { id: "grupo_etnico", tipo: "dropdown", label: "Grupo étnico", opciones: GRUPO_ETNICO_OPCIONES, req: "C2" },
    { id: "reconocimiento_campesina", tipo: "boolean", label: "¿Se reconoce como persona campesina?", req: "D" },
    { id: "estado_civil", tipo: "dropdown", label: "Estado civil", opciones: ESTADO_CIVIL_OPCIONES, req: "C2" },
    { id: "ultimo_nivel_educativo", tipo: "dropdown", label: "Último nivel educativo", opciones: NIVEL_EDUCATIVO_OPCIONES, req: "D" },
    { id: "ocupacion", tipo: "dropdown", label: "Ocupación", opciones: OCUPACION_OPCIONES, req: "D" },
    { id: "forma_generacion_ingresos", tipo: "dropdown", label: "Forma de generación de ingresos", opciones: GENERACION_INGRESOS_OPCIONES, req: "D" },
    { id: "tenencia_vivienda", tipo: "dropdown", label: "Forma de tenencia de la vivienda", opciones: TENENCIA_VIVIENDA_OPCIONES, req: "D" },
    { id: "estrato_vivienda", tipo: "dropdown", label: "Estrato de la vivienda", opciones: ESTRATO_OPCIONES, req: "D" },
    { id: "personas_a_cargo", tipo: "multiple", label: "Personas (o animales) a cargo", opciones: PERSONAS_A_CARGO_OPCIONES, req: "D" },
    { id: "poblacion_protegida", tipo: "multiple", label: "Población especialmente protegida", opciones: POBLACION_PROTEGIDA_OPCIONES, req: "C2" },
    // Observación #8: estado de gestación solo si sexo asignado al nacer = Femenino
    // (cubre Mujer cis, Hombre trans y No binaria con sexo asignado femenino).
    { id: "actualmente_embarazada", tipo: "boolean", label: "¿Está actualmente en embarazo?", req: "C2", condicional: { campo: "sexo_asignado_nacer", valor: "Femenino" } },
  ],
  CA: [
    { id: "contacto_nombres", tipo: "text", label: "Nombres del contacto de apoyo", req: "D", soloLetras: true },
    { id: "contacto_telefono", tipo: "text", label: "Teléfono del contacto de apoyo", req: "D" },
    { id: "contacto_parentesco", tipo: "dropdown", label: "Parentesco del contacto de apoyo", opciones: PARENTESCO_CONTACTO, req: "D" },
  ],
  HV: [
    { id: "relato_hechos", tipo: "text", multiline: true, label: "Relato de los hechos", req: "C1" },
    { id: "fecha_hechos", tipo: "date", label: "Fecha de los hechos", req: "C1" },
    { id: "hora_hechos", tipo: "text", label: "Hora aproximada de los hechos", req: "C2", placeholder: "Ej: 19:30" },
    { id: "departamento_hechos", tipo: "dropdown", label: "Departamento de los hechos", opciones: DEPARTAMENTOS_REGISTRO, req: "C1" },
    { id: "municipio_hechos", tipo: "dropdown", label: "Municipio de los hechos", req: "C1", opcionesDinamicas: { campoDependiente: "departamento_hechos", mapa: MUNICIPIOS_POR_DEPARTAMENTO_REGISTRO } },
    { id: "zona_hechos", tipo: "dropdown", label: "Zona de los hechos", opciones: ZONA_OPCIONES, req: "C2" },
    { id: "escenario_violencia", tipo: "dropdown", label: "Escenario de la violencia", opciones: ESCENARIO_VIOLENCIA_OPCIONES, req: "C1" },
    { id: "tipo_violencia", tipo: "multiple", label: "Tipo de violencia experimentada", opciones: TIPO_VIOLENCIA_OPCIONES, req: "C1" },
    // "hayTipoViolenciaSeleccionado" es un flag sintético que FormularioRegistro.jsx
    // agrega a todosValores (mismo patrón que hasSelectedViolenceTypes en
    // formRegistroCasoSchema.js) — FieldRenderer solo soporta igualdad o
    // operador "incluye", no "¿el array tiene al menos un elemento?".
    { id: "subtipo_violencia", tipo: "multiple", label: "Subtipo de violencia experimentada", req: "C2", condicional: { campo: "hayTipoViolenciaSeleccionado", valor: true }, opcionesDinamicas: { campoDependiente: "tipo_violencia", mapa: SUBTIPOS_VIOLENCIA_POR_TIPO } },
    { id: "ambito_violencia", tipo: "multiple", label: "Ámbito de la violencia", opciones: AMBITO_VIOLENCIA_OPCIONES, req: "C1" },
    { id: "motivada_genero", tipo: "boolean", label: "¿La violencia fue motivada por razones de género?", req: "C1" },
    { id: "denuncio_previamente", tipo: "boolean", label: "¿Denunció previamente?", req: "C2" },
    { id: "recurrencia_agresion", tipo: "dropdown", label: "Recurrencia de la agresión (¿cuántas veces ha ocurrido?)", opciones: RECURRENCIA_OPCIONES, req: "C2" },
  ],
  AG: [
    { id: "relacion_agresor", tipo: "dropdown", label: "Relación con el presunto agresor", opciones: RELACION_AGRESOR_OPCIONES, req: "C1" },
    { id: "numero_agresores", tipo: "dropdown", label: "Número de agresores", opciones: NUM_AGRESORES_OPCIONES, req: "C1" },
    { id: "proximidad_agresor", tipo: "dropdown", label: "Proximidad con el agresor principal (¿la conoce y convive?)", opciones: PROXIMIDAD_AGRESOR_OPCIONES, req: "C1" },
    { id: "identidad_genero_agresor", tipo: "dropdown", label: "Identidad de género del agresor", opciones: IDENTIDAD_GENERO_AGRESOR_OPCIONES, req: "C2" },
    { id: "nombres_agresor", tipo: "text", label: "Nombres del agresor (si se conoce)", req: "D", soloLetras: true },
    { id: "ocupacion_agresor", tipo: "dropdown", label: "Ocupación del agresor", opciones: OCUPACION_AGRESOR_OPCIONES, req: "D" },
    { id: "telefono_agresor", tipo: "text", label: "Teléfono del agresor (si se conoce)", req: "D" },
  ],
  // TZ se arma dinámicamente con CAMPOS_TAMIZAJE_COMUNES/PAREJA/NO_PAREJA, ver abajo.
  TZ: [],
  GS: [
    { id: "plan_accion", tipo: "multiple", label: "Plan de acción acordado con la víctima", opciones: PLAN_ACCION_OPCIONES, req: "C1" },
    { id: "requiere_remision", tipo: "boolean", label: "¿Requiere remisión a un proceso especializado?", req: "C1" },
    { id: "procesos_remision", tipo: "multiple", label: "Procesos de remisión", opciones: PROCESOS_REMISION_OPCIONES, req: "C1", condicional: { campo: "requiere_remision", valor: true } },
    { id: "explicacion_gestion", tipo: "text", multiline: true, label: "Explicación de la gestión SALVIA brindada", req: "C2" },
  ],
};

// ── Tamizaje de riesgo ──
// Simplificado respecto al mockup real (que usa 4 instrumentos F-P/F-N/H-P/H-N con
// bifurcación OSIGD) — se reutiliza la misma lógica de 2 ramas (pareja / no pareja)
// y 4 niveles ya usada en FormRegistroCaso.jsx para mantener consistencia dentro
// del prototipo, con un banco de preguntas más corto para este mockup de apoyo.
//
// Observación #5: el criterio OSIGD que decide el instrumento en el mockup real
// se suprime como criterio definitorio — no aplica aquí porque esta versión
// simplificada nunca lo usó (solo rama por pareja/no pareja).

function campo(id, label) {
  return { id, tipo: "boolean", label, req: "C1" };
}

export const CAMPOS_TAMIZAJE_COMUNES = [
  campo("tz_incremento_violencia", "¿La violencia física ha aumentado en frecuencia o gravedad?"),
  campo("tz_uso_arma", "¿El agresor ha usado o amenazado con usar un arma?"),
  campo("tz_amenaza_muerte", "¿El agresor la ha amenazado de muerte a ella o a su familia?"),
  campo("tz_capaz_matar", "¿Considera que el agresor es capaz de matarla?"),
  campo("tz_ideacion_autolesion", "¿La víctima ha manifestado pensamientos de hacerse daño a sí misma?"),
];

// Observación #15: las preguntas de rama (pareja / no pareja) solo se
// despliegan cuando al menos una de las 5 comunes se respondió "Sí" — se
// condicionan a los flags sintéticos tamizajeParejaAbierto/NoParejaAbierto
// que FormularioRegistro.jsx calcula (esPareja AND algunaComunAfirmativa).
export const CAMPOS_TAMIZAJE_PAREJA = [
  { ...campo("tz_p_convive", "¿La víctima todavía convive con el agresor?"), condicional: { campo: "tamizajeParejaAbierto", valor: true } },
  { ...campo("tz_p_controla", "¿El agresor controla las actividades diarias de la víctima?"), condicional: { campo: "tamizajeParejaAbierto", valor: true } },
  { ...campo("tz_p_forzo_sexo", "¿El agresor la ha forzado a tener relaciones sexuales?"), condicional: { campo: "tamizajeParejaAbierto", valor: true } },
  { ...campo("tz_p_intento_ahorcar", "¿El agresor ha intentado ahorcarla o asfixiarla?"), condicional: { campo: "tamizajeParejaAbierto", valor: true } },
  // Observación #4: separados en dos preguntas (antes era una sola combinada).
  { ...campo("tz_p_consumo_alcohol", "¿El agresor tiene consumo problemático de alcohol?"), condicional: { campo: "tamizajeParejaAbierto", valor: true } },
  { ...campo("tz_p_consumo_sustancias", "¿El agresor consume sustancias psicoactivas?"), condicional: { campo: "tamizajeParejaAbierto", valor: true } },
];

export const CAMPOS_TAMIZAJE_NO_PAREJA = [
  { ...campo("tz_np_acoso_reiterado", "¿El acoso o la violencia ha ocurrido de forma reiterada?"), condicional: { campo: "tamizajeNoParejaAbierto", valor: true } },
  { ...campo("tz_np_jerarquia", "¿El agresor tiene una posición de jerarquía o poder sobre la víctima?"), condicional: { campo: "tamizajeNoParejaAbierto", valor: true } },
  { ...campo("tz_np_espacios_comunes", "¿El agresor comparte espacios comunes con la víctima (trabajo, estudio, barrio)?"), condicional: { campo: "tamizajeNoParejaAbierto", valor: true } },
  { ...campo("tz_np_antecedentes", "¿El agresor tiene antecedentes penales o denuncias previas?"), condicional: { campo: "tamizajeNoParejaAbierto", valor: true } },
];

export const TAMIZAJE_IDS_COMUNES = CAMPOS_TAMIZAJE_COMUNES.map((c) => c.id);
export const TAMIZAJE_IDS_PAREJA = CAMPOS_TAMIZAJE_PAREJA.map((c) => c.id);
export const TAMIZAJE_IDS_NO_PAREJA = CAMPOS_TAMIZAJE_NO_PAREJA.map((c) => c.id);

export const NIVEL_RIESGO_LABELS = { 1: "Bajo", 2: "Medio", 3: "Alto", 4: "Crítico" };

// Umbrales — mismo patrón que calcularNivelRiesgo en FormRegistroCaso.jsx.
// Observación #3: "se mantienen los rangos pendientes de ajustes finales" —
// no se recalibran aquí, quedan provisionales.
export function calcularNivelRiesgoRegistro(score, esPareja) {
  const umbrales = esPareja
    ? [[2, 1], [4, 2], [6, 3], [Infinity, 4]]
    : [[1, 1], [3, 2], [5, 3], [Infinity, 4]];
  return umbrales.find(([max]) => score <= max)[1];
}

export const REQ_LABEL = { C1: "Obligatoria · 1er contacto", C2: "Obligatoria · máx. 2º contacto", D: "Deseable" };

// Procesos de remisión disponibles — Observación #9: "pendiente remitir los
// criterios para cada proceso especializado" — se deja la lista de procesos
// visible pero sin reglas de activación automática por criterio todavía.
export { PROCESOS_REMISION_OPCIONES };
