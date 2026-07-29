import { DEPARTAMENTOS_SV } from "./entidadesData";
import { CIUDADES_POR_DEPARTAMENTO, MUNICIPIOS_POR_CIUDAD } from "./geoData";

// ── Catálogos / enums (valores representativos — no vienen de un dump real de
// victim_case_form2_enums, se completaron con opciones plausibles para el prototipo) ──

const ZONA_OPCIONES = ["Urbana", "Rural", "Rural dispersa"];

const TIPOS_DOCUMENTO_OPCIONES = [
  "Cédula de Ciudadanía", "Cédula de Extranjería", "Tarjeta de Identidad",
  "Registro Civil de Nacimiento", "Pasaporte", "Permiso Especial de Permanencia (PEP)",
  "Permiso por Protección Temporal (PPT)", "NUIP", "Salvoconducto",
  "Carné Diplomático", "Documento de identidad extranjero", "Sin documento", "Otro",
];

const AJUSTES_VBG_OPCIONES = [
  "Intérprete de lengua de señas", "Formato de lectura fácil", "Braille o macrotipo",
  "Acompañamiento psicosocial permanente", "Adecuación física del espacio", "Ninguno",
];

const PARENTESCO_CONTACTO_OPCIONES = ["Madre", "Padre", "Hermano/a", "Hijo/a", "Pareja", "Amigo/a", "Vecino/a", "Otro"];

const ESCENARIO_VIOLENCIA_OPCIONES = [
  "Vivienda de la víctima", "Vivienda del agresor", "Vía pública", "Lugar de trabajo",
  "Centro educativo", "Establecimiento comercial", "Medio digital o virtual", "Otro",
];

const TIPO_VIOLENCIA_OPCIONES = ["Física", "Psicológica", "Sexual", "Económica o patrimonial", "Simbólica", "Digital o virtual"];

// Subtipos por tipo de violencia — la pregunta "Subtipo" depende de un campo `multiple`,
// por eso FieldRenderer necesita unir opciones de todos los tipos seleccionados.
const SUBTIPOS_VIOLENCIA_POR_TIPO = {
  "Física": ["Golpes o agresión directa", "Lesiones con objeto o arma", "Privación de la libertad física"],
  "Psicológica": ["Humillaciones o insultos", "Amenazas", "Control y aislamiento"],
  "Sexual": ["Acceso carnal violento", "Acoso sexual", "Explotación sexual"],
  "Económica o patrimonial": ["Control de bienes o ingresos", "Daño o destrucción de bienes", "Negación de recursos básicos"],
  "Simbólica": ["Estereotipos y mensajes discriminatorios", "Naturalización de la subordinación"],
  "Digital o virtual": ["Acoso por redes sociales", "Difusión no consentida de contenido íntimo", "Suplantación de identidad"],
};

const AMBITO_VIOLENCIA_OPCIONES = ["Familiar", "De pareja", "Laboral", "Educativo", "Comunitario", "Institucional", "Digital"];
const SECTOR_LABORAL_OPCIONES = ["Sector público", "Sector privado", "Economía informal", "Trabajo doméstico", "Sector agropecuario", "Otro"];
const A_QUIEN_DENUNCIO_OPCIONES = ["Policía", "Fiscalía", "Comisaría de Familia", "ICBF", "Personería", "Línea de emergencia", "Otro"];
const RECURRENCIA_OPCIONES = ["Primera vez", "Ocasional", "Frecuente", "Constante o diaria"];

const NUM_AGRESORES_OPCIONES = ["Uno", "Dos", "Tres o más", "No identificado"];
const PROXIMIDAD_AGRESOR_OPCIONES = ["Convive con la víctima", "No convive, contacto frecuente", "Sin contacto actual", "Desconocida"];
const RELACION_AGRESOR_OPCIONES = ["Pareja", "Expareja", "Familiar", "Conocido", "Compañero de trabajo o jefe", "Vecino", "Desconocido", "Otro"];
const IDENTIDAD_GENERO_AGRESOR_OPCIONES = ["Hombre cisgénero", "Mujer cisgénero", "Hombre trans", "Mujer trans", "No binario", "No sabe / No aplica"];
const TIPO_DOC_AGRESOR_OPCIONES = ["Cédula de Ciudadanía", "Cédula de Extranjería", "Pasaporte", "Tarjeta de Identidad", "No identificado"];

const LEY_1996_OPCIONES = ["Designación de apoyos", "Directivas anticipadas", "Acuerdo de apoyo", "Ninguno"];
const NACIONALIDAD_OPCIONES = ["Colombiana", "Extranjera"];
const NACIONALIDAD_ESPECIFICA_OPCIONES = ["Venezolana", "Ecuatoriana", "Haitiana", "Otra"];
const CONDICION_MIGRATORIA_OPCIONES = ["Regular", "Irregular", "Permiso de Protección Temporal (PPT)", "Refugiada o solicitante de asilo", "No sabe"];
const IDENTIDAD_GENERO_OPCIONES = ["Mujer cisgénero", "Hombre cisgénero", "Mujer trans", "Hombre trans", "No binario", "Otra"];
const ORIENTACION_SEXUAL_OPCIONES = ["Heterosexual", "Homosexual", "Bisexual", "Otra", "Prefiere no responder"];
const SEXO_ASIGNADO_OPCIONES = ["Femenino", "Masculino", "Intersexual"];
const POBLACION_PROTEGIDA_OPCIONES = ["Niñez y adolescencia", "Persona mayor", "Persona con discapacidad", "Población LGBTIQ+", "Persona migrante", "Ninguna"];
const AFILIACION_ETNICA_OPCIONES = ["Indígena", "Afrodescendiente", "Raizal", "Palenquera", "Rrom o gitana", "Ninguna"];
const PUEBLO_INDIGENA_OPCIONES = ["Wayuu", "Nasa", "Emberá", "Pastos", "Otro"];
const ESTADO_CIVIL_OPCIONES = ["Soltera", "Casada", "Unión libre", "Separada", "Divorciada", "Viuda"];
const NIVEL_EDUCATIVO_OPCIONES = ["Ninguno", "Primaria", "Secundaria", "Técnico o tecnólogo", "Universitario", "Posgrado"];
const OCUPACION_OPCIONES = ["Empleada", "Independiente", "Estudiante", "Ama de casa", "Desempleada", "Otra"];
const GENERACION_INGRESOS_OPCIONES = ["Empleo", "Actividad sexual paga", "Negocio propio", "Apoyo familiar", "Ninguno"];
const MODALIDAD_ASP_OPCIONES = ["Presencial", "Virtual", "Ambas"];
const RELACION_LABORAL_OPCIONES = ["Formal (con contrato)", "Informal", "Temporal", "Por prestación de servicios"];
const RAZON_ASP_OPCIONES = ["Necesidad económica", "Falta de oportunidades laborales", "Sostenimiento de personas a cargo", "Otra"];
const TENENCIA_VIVIENDA_OPCIONES = ["Propia", "Arrendada", "Familiar", "Albergue o refugio", "Situación de calle"];
const ESTRATO_OPCIONES = ["1", "2", "3", "4", "5", "6", "No aplica"];
const PERSONAS_A_CARGO_OPCIONES = ["Hijos/as menores de edad", "Hijos/as mayores de edad", "Persona con discapacidad", "Persona mayor", "Ninguna"];
const PLAN_ACCION_OPCIONES = ["Orientación", "Enrutamiento", "Activación de ruta", "Medidas de emergencia", "Acompañamiento psicosocial", "Estabilización socioeconómica"];

const ESCALA_DIFICULTAD_OPCIONES = ["Sin dificultad", "Alguna dificultad", "Mucha dificultad", "No puede hacerlo"];

// ── Helpers de construcción (evitan repetir 41 objetos casi idénticos) ──

const geoDependiente = (campoDependiente, mapa) => ({ opcionesDinamicas: { campoDependiente, mapa } });

function camposDificultad() {
  const items = [
    ["dificultad_oir", "Dificultad para oír"],
    ["dificultad_hablar", "Dificultad para hablar"],
    ["dificultad_ver", "Dificultad para ver"],
    ["dificultad_mover", "Dificultad para moverse o caminar"],
    ["dificultad_tomar", "Dificultad para tomar objetos"],
    ["dificultad_entender", "Dificultad para entender o aprender"],
    ["dificultad_comer", "Dificultad para comer"],
    ["dificultad_interactuar", "Dificultad para relacionarse con otros"],
    ["dificultad_cotidianas", "Dificultad para actividades cotidianas"],
  ];
  return items.map(([id, label]) => ({
    id, tipo: "single", label, opciones: ESCALA_DIFICULTAD_OPCIONES, requerido: true,
    condicional: { campo: "tiene_dificultad_fisica", valor: true },
  }));
}

// Preguntas de Tamizaje — texto reconstruido a partir de los nombres de campo del
// backend (registro-caso-interface.md no publica el texto exacto de la pregunta).
function camposTamizajeComunes() {
  const items = [
    ["tz_incremento_violencia", "¿La violencia física ha aumentado en frecuencia o gravedad en el último tiempo?"],
    ["tz_uso_arma", "¿El agresor ha usado o amenazado con usar un arma contra la víctima?"],
    ["tz_amenaza_muerte", "¿El agresor la ha amenazado de muerte a ella o a su familia?"],
    ["tz_persigue_vigila", "¿El agresor la persigue, la vigila o destruye sus pertenencias?"],
    ["tz_capaz_matar", "¿Considera que el agresor es capaz de matarla?"],
    ["tz_acceso_armas", "¿El agresor tiene acceso a armas de fuego o armas blancas?"],
  ];
  return items.map(([id, label]) => ({ id, tipo: "boolean", label, requerido: true }));
}

function camposTamizajePareja() {
  const items = [
    ["tz_p_desempleado", "¿El agresor (pareja o expareja) se encuentra desempleado?"],
    ["tz_p_otras_denuncias", "¿Existen otras denuncias previas contra el agresor?"],
    ["tz_p_antecedentes_penales", "¿El agresor tiene antecedentes penales?"],
    ["tz_p_dejo_buscar_ayuda", "¿La víctima ha dejado de buscar ayuda por miedo o presión del agresor?"],
    ["tz_p_forzo_sexo", "¿El agresor la ha forzado a tener relaciones sexuales?"],
    ["tz_p_intento_ahorcar", "¿El agresor ha intentado ahorcarla o asfixiarla?"],
    ["tz_p_consume_drogas", "¿El agresor consume sustancias psicoactivas?"],
    ["tz_p_alcoholico", "¿El agresor tiene problemas de consumo de alcohol?"],
    ["tz_p_controla", "¿El agresor controla las actividades diarias de la víctima?"],
    ["tz_p_golpeo_vulnerabilidad", "¿El agresor la ha golpeado estando embarazada o en situación de vulnerabilidad?"],
    ["tz_p_chantaje_salud", "¿El agresor usa la salud o el bienestar de la víctima para chantajearla?"],
    ["tz_p_amenaza_suicidio", "¿El agresor ha amenazado con suicidarse?"],
    ["tz_p_amenaza_danar_familia", "¿El agresor ha amenazado con hacer daño a otros miembros de la familia?"],
    ["tz_p_pensamientos_autolesion", "¿La víctima ha manifestado pensamientos de hacerse daño a sí misma?"],
    ["tz_p_limita_redes_apoyo", "¿El agresor limita el contacto de la víctima con redes de apoyo (familia, amigos)?"],
    ["tz_p_amenaza_revelar_orientacion", "¿El agresor ha amenazado con revelar su orientación sexual o identidad de género sin su consentimiento?"],
    ["tz_p_convive_agresor", "¿La víctima todavía convive con el agresor?"],
    ["tz_p_celos_extremos", "¿El agresor manifiesta celos extremos o posesivos?"],
  ];
  return items.map(([id, label]) => ({
    id, tipo: "boolean", label, requerido: true, condicional: { campo: "wasPartner", valor: true },
  }));
}

function camposTamizajeNoPareja() {
  const items = [
    ["tz_np_aprovecho_vulnerabilidad", "¿El agresor se ha aprovechado de una condición de vulnerabilidad física de la víctima?"],
    ["tz_np_desempleado", "¿El agresor se encuentra desempleado?"],
    ["tz_np_antecedentes_penales", "¿El agresor tiene antecedentes penales?"],
    ["tz_np_acoso_sexual", "¿El agresor ha acosado sexualmente a la víctima?"],
    ["tz_np_acoso_reiterado", "¿El acoso ha ocurrido de forma reiterada?"],
    ["tz_np_motivada_genero", "¿La violencia está motivada por razones de género?"],
    ["tz_np_consume_drogas", "¿El agresor consume sustancias psicoactivas?"],
    ["tz_np_alcoholico", "¿El agresor tiene problemas de consumo de alcohol?"],
    ["tz_np_controla", "¿El agresor ejerce control sobre las actividades de la víctima?"],
    ["tz_np_amenaza_danar", "¿El agresor ha amenazado con hacer daño a la víctima o a su familia?"],
    ["tz_np_pensamientos_autolesion", "¿La víctima ha manifestado pensamientos de hacerse daño a sí misma?"],
    ["tz_np_espacios_comunes", "¿El agresor comparte espacios comunes con la víctima (trabajo, estudio, barrio)?"],
    ["tz_np_jerarquia", "¿El agresor tiene una posición de jerarquía o poder sobre la víctima?"],
    ["tz_np_uso_autoridad", "¿El agresor ha usado su posición de autoridad para intimidar a la víctima?"],
  ];
  return items.map(([id, label]) => ({
    id, tipo: "boolean", label, requerido: true, condicional: { campo: "wasPartner", valor: false },
  }));
}

// IDs de las 38 preguntas booleanas del Tamizaje — usado por FormRegistroCaso para
// calcular el puntaje según la rama activa (pareja vs no-pareja).
export const TAMIZAJE_IDS_COMUNES = camposTamizajeComunes().map((c) => c.id);
export const TAMIZAJE_IDS_PAREJA = camposTamizajePareja().map((c) => c.id);
export const TAMIZAJE_IDS_NO_PAREJA = camposTamizajeNoPareja().map((c) => c.id);

export const SECCIONES_REGISTRO_CASO = [
  // ── 1. Datos de la Víctima ───────────────────────────────────────────────
  {
    id: "datos_victima",
    titulo: "Datos de la Víctima",
    descripcion: "Identificación, residencia y accesibilidad de la víctima",
    campos: [
      { id: "nombres", tipo: "text", label: "Nombres", requerido: true },
      { id: "apellidos", tipo: "text", label: "Apellidos", requerido: true },
      { id: "nombre_identitario", tipo: "text", label: "Nombre identitario", requerido: false },
      { id: "telefono", tipo: "number", label: "Teléfono", requerido: true },
      { id: "tipo_documento", tipo: "dropdown", label: "Tipo de documento", opciones: TIPOS_DOCUMENTO_OPCIONES, requerido: true },
      { id: "numero_documento", tipo: "text", label: "Número de documento", requerido: true },
      { id: "zona_residencia", tipo: "dropdown", label: "Zona de residencia", opciones: ZONA_OPCIONES, requerido: true },
      { id: "departamento_residencia", tipo: "dropdown", label: "Departamento de residencia", opciones: DEPARTAMENTOS_SV, requerido: true },
      { id: "ciudad_residencia", tipo: "dropdown", label: "Ciudad de residencia", requerido: true, ...geoDependiente("departamento_residencia", CIUDADES_POR_DEPARTAMENTO) },
      { id: "municipio_residencia", tipo: "dropdown", label: "Municipio de residencia", requerido: true, ...geoDependiente("ciudad_residencia", MUNICIPIOS_POR_CIUDAD) },
      { id: "direccion_residencia", tipo: "text", label: "Dirección de residencia", requerido: true },
      { id: "info_accesibilidad", tipo: "info", label: "Accesibilidad", descripcion: "Ajustes necesarios para garantizar el acceso de la víctima al proceso de atención" },
      { id: "tiene_discapacidad", tipo: "boolean", label: "¿Tiene alguna discapacidad?", requerido: true },
      { id: "ajustes_razonables_vbg", tipo: "multiple", label: "Ajustes razonables VBG", opciones: AJUSTES_VBG_OPCIONES, requerido: true, condicional: { campo: "tiene_discapacidad", valor: true } },
      { id: "requiere_interprete", tipo: "boolean", label: "¿Requiere intérprete de idioma?", requerido: true },
      { id: "idioma_interprete", tipo: "text", label: "¿Cuál idioma?", requerido: false, condicional: { campo: "requiere_interprete", valor: true } },
    ],
  },

  // ── 2. Contacto de Apoyo ─────────────────────────────────────────────────
  {
    id: "contacto_apoyo",
    titulo: "Contacto de Apoyo",
    descripcion: "Persona de apoyo o confianza de la víctima",
    campos: [
      { id: "contacto_nombres", tipo: "text", label: "Nombres del contacto de apoyo", requerido: false },
      { id: "contacto_telefono", tipo: "number", label: "Teléfono del contacto de apoyo", requerido: false },
      { id: "contacto_correo", tipo: "text", label: "Correo del contacto de apoyo", requerido: false },
      { id: "contacto_parentesco", tipo: "dropdown", label: "Parentesco del contacto de apoyo", opciones: PARENTESCO_CONTACTO_OPCIONES, requerido: false },
    ],
  },

  // ── 3. Hechos ─────────────────────────────────────────────────────────────
  {
    id: "hechos",
    titulo: "Hechos",
    descripcion: "Relato, ubicación y clasificación de los hechos de violencia",
    campos: [
      { id: "relato_hechos", tipo: "text", label: "Relato de los hechos", multiline: true, requerido: true },
      { id: "fecha_hechos", tipo: "date", label: "Fecha de los hechos", requerido: true },
      { id: "hora_hechos", tipo: "datetime", label: "Hora de inicio de los hechos", requerido: true },
      { id: "zona_hechos", tipo: "dropdown", label: "Zona de los hechos", opciones: ZONA_OPCIONES, requerido: true },
      { id: "departamento_hechos", tipo: "dropdown", label: "Departamento de los hechos", opciones: DEPARTAMENTOS_SV, requerido: true },
      { id: "ciudad_hechos", tipo: "dropdown", label: "Ciudad de los hechos", requerido: true, ...geoDependiente("departamento_hechos", CIUDADES_POR_DEPARTAMENTO) },
      { id: "municipio_hechos", tipo: "dropdown", label: "Municipio de los hechos", requerido: true, ...geoDependiente("ciudad_hechos", MUNICIPIOS_POR_CIUDAD) },
      { id: "direccion_hechos", tipo: "text", label: "Dirección de los hechos", requerido: true },
      { id: "escenario_violencia", tipo: "dropdown", label: "Escenario de la violencia", opciones: ESCENARIO_VIOLENCIA_OPCIONES, requerido: true },
      { id: "tipo_violencia", tipo: "multiple", label: "Tipo de violencia experimentada", opciones: TIPO_VIOLENCIA_OPCIONES, requerido: true },
      { id: "subtipo_violencia", tipo: "multiple", label: "Subtipo de violencia experimentada", requerido: true, condicional: { campo: "hasSelectedViolenceTypes", valor: true }, ...geoDependiente("tipo_violencia", SUBTIPOS_VIOLENCIA_POR_TIPO) },
      { id: "ambito_violencia", tipo: "multiple", label: "Ámbito de la violencia", opciones: AMBITO_VIOLENCIA_OPCIONES, requerido: true },
      { id: "sector_laboral_ocurrencia", tipo: "dropdown", label: "Sector laboral de ocurrencia", opciones: SECTOR_LABORAL_OPCIONES, requerido: true, condicional: { campo: "hasWorkplaceScope", valor: true } },
      { id: "motivada_genero", tipo: "boolean", label: "¿La violencia fue motivada por género?", requerido: true },
      { id: "denuncio_previamente", tipo: "boolean", label: "¿Denunció previamente?", requerido: true },
      { id: "a_quien_denuncio", tipo: "multiple", label: "¿A quién denunció?", opciones: A_QUIEN_DENUNCIO_OPCIONES, requerido: true, condicional: { campo: "denuncio_previamente", valor: true } },
      { id: "atencion_apropiada", tipo: "boolean", label: "¿La atención recibida fue apropiada?", requerido: true, condicional: { campo: "denuncio_previamente", valor: true } },
      { id: "recurrencia_agresion", tipo: "dropdown", label: "Recurrencia de la agresión", opciones: RECURRENCIA_OPCIONES, requerido: true },
    ],
  },

  // ── 4. Agresor ────────────────────────────────────────────────────────────
  {
    id: "agresor",
    titulo: "Agresor",
    descripcion: "Datos e identificación del presunto agresor",
    campos: [
      { id: "numero_agresores", tipo: "dropdown", label: "Número de agresores", opciones: NUM_AGRESORES_OPCIONES, requerido: true },
      { id: "proximidad_agresor", tipo: "dropdown", label: "Proximidad con el agresor principal", opciones: PROXIMIDAD_AGRESOR_OPCIONES, requerido: true },
      { id: "relacion_agresor", tipo: "dropdown", label: "Relación con el presunto agresor", opciones: RELACION_AGRESOR_OPCIONES, requerido: true },
      // Réplica intencional del comportamiento real documentado: este campo se puebla
      // con el mismo catálogo de "relación con el agresor" (ver form-registro-caso-v2-data.md, nota G-12).
      { id: "ocupacion_agresor", tipo: "dropdown", label: "Ocupación del agresor", opciones: RELACION_AGRESOR_OPCIONES, requerido: true },
      { id: "depende_economicamente", tipo: "boolean", label: "¿Depende económicamente del agresor?", requerido: true, condicional: { campo: "partnerKnown", valor: true } },
      { id: "identidad_genero_agresor", tipo: "dropdown", label: "Identidad de género del agresor", opciones: IDENTIDAD_GENERO_AGRESOR_OPCIONES, requerido: true },
      { id: "nombres_agresor", tipo: "text", label: "Nombres del agresor", requerido: false },
      { id: "tipo_documento_agresor", tipo: "dropdown", label: "Tipo de documento del agresor", opciones: TIPO_DOC_AGRESOR_OPCIONES, requerido: false },
      { id: "numero_documento_agresor", tipo: "text", label: "Número de documento del agresor", requerido: false },
      { id: "direccion_agresor", tipo: "text", label: "Dirección del agresor", requerido: false },
      { id: "telefono_agresor", tipo: "number", label: "Teléfono del agresor", requerido: false },
    ],
  },

  // ── 5. Tamizaje ───────────────────────────────────────────────────────────
  {
    id: "tamizaje",
    titulo: "Tamizaje",
    descripcion: "Batería de preguntas para calcular el nivel de riesgo",
    campos: [
      ...camposTamizajeComunes(),
      ...camposTamizajePareja(),
      ...camposTamizajeNoPareja(),
      // Renderizado especial en FormRegistroCaso (usa el puntaje calculado en vivo).
      { id: "banner_riesgo", tipo: "info", label: "Nivel de riesgo", condicional: { campo: "hasRisk", valor: true } },
    ],
  },

  // ── 6. Datos Personales ──────────────────────────────────────────────────
  {
    id: "datos_personales",
    titulo: "Datos Personales",
    descripcion: "Discapacidad, nacionalidad, identidad y condición socioeconómica",
    campos: [
      { id: "fecha_nacimiento", tipo: "date", label: "Fecha de nacimiento", requerido: true },
      { id: "tiene_dificultad_fisica", tipo: "boolean", label: "¿Tiene dificultades físicas, mentales o sensoriales?", requerido: true },
      ...camposDificultad(),
      { id: "ley_1996", tipo: "multiple", label: "Ley 1996 — apoyos para la toma de decisiones", opciones: LEY_1996_OPCIONES, requerido: true, condicional: { campo: "tiene_dificultad_fisica", valor: true } },
      { id: "nacionalidad", tipo: "dropdown", label: "Nacionalidad", opciones: NACIONALIDAD_OPCIONES, requerido: true },
      { id: "nacionalidad_especifica", tipo: "dropdown", label: "Nacionalidad específica", opciones: NACIONALIDAD_ESPECIFICA_OPCIONES, requerido: false, condicional: { campo: "nacionalidad", valor: "Extranjera" } },
      { id: "condicion_migratoria", tipo: "dropdown", label: "Condición migratoria", opciones: CONDICION_MIGRATORIA_OPCIONES, requerido: false, condicional: { campo: "nacionalidad", valor: "Extranjera" } },
      { id: "identidad_genero", tipo: "dropdown", label: "Identidad de género", opciones: IDENTIDAD_GENERO_OPCIONES, requerido: true },
      { id: "orientacion_sexual", tipo: "dropdown", label: "Orientación sexual", opciones: ORIENTACION_SEXUAL_OPCIONES, requerido: true },
      { id: "sexo_asignado_nacer", tipo: "dropdown", label: "Sexo asignado al nacer", opciones: SEXO_ASIGNADO_OPCIONES, requerido: true },
      { id: "poblacion_protegida", tipo: "multiple", label: "Población especialmente protegida", opciones: POBLACION_PROTEGIDA_OPCIONES, requerido: true },
      { id: "afiliacion_etnica", tipo: "dropdown", label: "Afiliación étnica", opciones: AFILIACION_ETNICA_OPCIONES, requerido: true },
      { id: "pueblo_indigena", tipo: "dropdown", label: "Pueblo indígena", opciones: PUEBLO_INDIGENA_OPCIONES, requerido: false, condicional: { campo: "afiliacion_etnica", valor: "Indígena" } },
      { id: "reconocimiento_campesina", tipo: "boolean", label: "¿Reconocimiento como campesina?", requerido: true },
      { id: "estado_civil", tipo: "dropdown", label: "Estado civil", opciones: ESTADO_CIVIL_OPCIONES, requerido: true },
      { id: "ultimo_nivel_educativo", tipo: "dropdown", label: "Último nivel educativo", opciones: NIVEL_EDUCATIVO_OPCIONES, requerido: true },
      { id: "ocupacion", tipo: "dropdown", label: "Ocupación", opciones: OCUPACION_OPCIONES, requerido: true },
      { id: "forma_generacion_ingresos", tipo: "dropdown", label: "Forma de generación de ingresos", opciones: GENERACION_INGRESOS_OPCIONES, requerido: true },
      { id: "modalidad_asp", tipo: "multiple", label: "Modalidad de actividad sexual pagada (ASP)", opciones: MODALIDAD_ASP_OPCIONES, requerido: false, condicional: { campo: "forma_generacion_ingresos", valor: "Actividad sexual paga" } },
      { id: "relacion_laboral", tipo: "dropdown", label: "Relación laboral", opciones: RELACION_LABORAL_OPCIONES, requerido: false, condicional: { campo: "forma_generacion_ingresos", valor: "Empleo" } },
      { id: "inicio_aproximado_asp", tipo: "text", label: "Inicio aproximado de la actividad (ASP)", requerido: false, condicional: { campo: "forma_generacion_ingresos", valor: "Actividad sexual paga" } },
      { id: "razon_asp", tipo: "multiple", label: "Razón de la actividad (ASP)", opciones: RAZON_ASP_OPCIONES, requerido: false, condicional: { campo: "forma_generacion_ingresos", valor: "Actividad sexual paga" } },
      { id: "tenencia_vivienda", tipo: "dropdown", label: "Forma de tenencia de la vivienda", opciones: TENENCIA_VIVIENDA_OPCIONES, requerido: true },
      { id: "estrato_vivienda", tipo: "dropdown", label: "Estrato de la vivienda", opciones: ESTRATO_OPCIONES, requerido: true },
      { id: "personas_a_cargo", tipo: "multiple", label: "Personas a cargo", opciones: PERSONAS_A_CARGO_OPCIONES, requerido: true },
      { id: "actualmente_embarazada", tipo: "boolean", label: "¿Está actualmente en embarazo?", requerido: true },
    ],
  },

  // ── 7. Plan de Acción ─────────────────────────────────────────────────────
  {
    id: "plan_accion",
    titulo: "Plan de Acción",
    descripcion: "Acciones acordadas con la víctima",
    campos: [
      { id: "plan_accion", tipo: "multiple", label: "Plan de acción", opciones: PLAN_ACCION_OPCIONES, requerido: true },
      { id: "explicacion_gestion_salvia", tipo: "text", label: "Explicación de la gestión Salvia", multiline: true, requerido: true },
    ],
  },

  // ── 8. Denuncia Fácil ─────────────────────────────────────────────────────
  {
    id: "denuncia_facil",
    titulo: "Denuncia Fácil",
    descripcion: "Habilitación del canal de denuncia fácil",
    campos: [
      { id: "permite_denuncia_facil", tipo: "boolean", label: "¿Permite el uso del canal de Denuncia Fácil?", requerido: true },
    ],
  },

  // ── 9. Lugar de Atención ──────────────────────────────────────────────────
  {
    id: "lugar_atencion",
    titulo: "Lugar de Atención",
    descripcion: "Municipio donde se brinda la atención",
    campos: [
      { id: "departamento_atencion", tipo: "dropdown", label: "Departamento de atención", opciones: DEPARTAMENTOS_SV, requerido: true },
      { id: "ciudad_atencion", tipo: "dropdown", label: "Ciudad de atención", requerido: true, ...geoDependiente("departamento_atencion", CIUDADES_POR_DEPARTAMENTO) },
      { id: "municipio_atencion", tipo: "dropdown", label: "Municipio de atención", requerido: true, ...geoDependiente("ciudad_atencion", MUNICIPIOS_POR_CIUDAD) },
    ],
  },
];
