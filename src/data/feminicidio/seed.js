// Datos de EJEMPLO (ficticios) del módulo de feminicidio.
// No usa datos reales: nombres, documentos, teléfonos y relatos son inventados para el prototipo.
// Se arman aplicando las mismas acciones que usan las pantallas (`aplicar`), con fechas relativas a hoy,
// así la línea de tiempo de cada caso es coherente con lo que haría un usuario real.

import { aplicar, VERSION_STORE } from "./store.js";
import { PERSONAS_FEM } from "./personas.js";
import { SECCIONES, seccionPorId, opcionesDe, campoVisible, camposDeSeccion, sumarDias } from "./logica.js";

const ANIO = new Date().getFullYear();
const HOY = new Date().toISOString().slice(0, 10);

/** Fecha y hora local de hace `n` días. */
const T = (n, hora = "10:00") => {
  const f = sumarDias(HOY, -n);
  return new Date(`${f}T${hora}:00`).toISOString();
};
const D = (n) => sumarDias(HOY, -n);

const quien = (rol, i = 0) => ({ ...PERSONAS_FEM[rol][i], rol });
const AI = quien("agente_integral", 0);
const AI2 = quien("agente_integral", 1);
const SV = quien("supervision", 0);
const AF1 = quien("agente_familiares", 0);
const AF2 = quien("agente_familiares", 1);
const AF3 = quien("agente_familiares", 2);

/* ───────────────────────── Relleno de secciones del registro ───────────────────────── */

const MALAS = /^(No sabe|No informa|Otr[ao]|Prefiero|Ninguna|No aplica|Sin |No se )/i;
const primeraBuena = (ops) => ops.find((o) => !MALAS.test(o)) ?? ops[0];

function porDefecto(c, vals, baseDia) {
  const ops = opcionesDe(c, vals);
  switch (c.tipo) {
    case "single":
    case "dropdown": return primeraBuena(ops);
    case "multiple": return [primeraBuena(ops.filter((o) => !(c.exclusivas || []).includes(o)))];
    case "date": return D(baseDia);
    case "time": return "21:30";
    case "number": return 1;
    default: return c.largo ? "Información registrada durante la llamada con la familia." : "Registrado en la llamada";
  }
}

/** Llena los obligatorios visibles con valores razonables; `over` fija los que importan. */
function completarCampos(campos, over, inicial = {}, baseDia = 40) {
  const vals = { ...inicial };
  for (const c of campos) {
    if (c.tipo === "auto" || c.tipo === "info") continue;
    if (Object.prototype.hasOwnProperty.call(over, c.id)) { vals[c.id] = over[c.id]; continue; }
    if (!campoVisible(c, vals)) continue;
    if (vals[c.id] !== undefined && vals[c.id] !== "") continue;
    if (c.requerido) vals[c.id] = porDefecto(c, vals, baseDia);
  }
  // Un override que quedó oculto por una condición se descarta
  for (const c of campos) if (vals[c.id] !== undefined && !campoVisible(c, vals)) delete vals[c.id];
  return vals;
}

function seccionCompleta(estado, casoId, secId, over = {}, itemsOver = [], baseDia = 40) {
  const caso = estado.casos.find((c) => c.id === casoId);
  const sec = seccionPorId(secId);
  const inicial = { ...caso.registro.valores };
  const valores = completarCampos(camposDeSeccion(sec), over, inicial, baseDia);
  let bloques;
  if (sec.bloque) {
    const previos = caso.registro.bloques[secId] || [];
    bloques = itemsOver.map((o, i) => completarCampos(sec.bloque.campos, o, previos[i] || {}, baseDia));
  }
  return { valores, bloques };
}

/* ───────────────────────── Acciones con fecha ───────────────────────── */

function paso(estado, accion) {
  return aplicar(estado, { anio: ANIO, ...accion });
}

function guardar(estado, casoId, persona, secId, ts, { over = {}, items = [], completa = true, baseDia = 40 } = {}) {
  const { valores, bloques } = seccionCompleta(estado, casoId, secId, over, items, baseDia);
  return paso(estado, { tipo: "guardarSeccion", casoId, secId, valores, bloques: bloques || [], completa, persona, ts });
}

const ultimoCaso = (estado) => estado.casos[0];

/* ───────────────────────── Aperturas de ejemplo ───────────────────────── */

const apertura = (o) => ({
  ap_fecha_recepcion: o.recep,
  ap_tipo_documento: "Cédula de Ciudadanía",
  ap_contacto_horario: "Tarde",
  ap_entidades: ["Ninguna"],
  ...o.v,
});

const REPORTE = (o) => ({
  rp_canal: o.canal,
  rp_reporta_nombre: o.reporta,
  rp_victima_nombre: o.nombre,
  rp_victima_documento: o.doc,
  rp_fecha_hecho: o.fecha,
  rp_departamento: o.dep,
  rp_municipio: o.mun,
  rp_descripcion: o.desc,
  rp_ninos: o.ninos || "No sabe",
  rp_riesgo: o.riesgo || "No sabe",
  ...(o.extra || {}),
});

const CASOS = {
  A: {
    ds: 61, nombre: "Martha Lucía Rincón Pardo", doc: "43875210", dep: "Antioquia", mun: "Medellín", canal: "Línea 155",
    desc: "La Policía informó a la Línea 155 sobre el asesinato de una mujer en su vivienda en la comuna 13. La investigación apunta a su expareja. Dejó dos hijos menores que quedaron al cuidado de una tía.",
    contacto: ["Gloria Rincón Pardo", "Hermana", "3105550142"], ninos: "Sí", riesgo: "No",
  },
  K: {
    ds: 55, nombre: "Claudia Marcela Peña Barrera", doc: "59310477", dep: "Nariño", mun: "Pasto", canal: "Entidad (Fiscalía, Policía, Comisaría u otra)",
    desc: "La Fiscalía remitió el caso de una mujer asesinada en la zona rural de Pasto. La familia es extensa y tiene una hija mayor de edad que asumió la vocería.",
    contacto: ["Natalia Peña Barrera", "Hija", "3175550188"], ninos: "No", riesgo: "No",
  },
  B: {
    ds: 40, nombre: "Yurany Andrea Mosquera Ibarra", doc: "1144092365", dep: "Valle del Cauca", mun: "Cali", canal: "Enlace territorial",
    desc: "El enlace territorial de Cali reportó el asesinato de una mujer joven en su barrio. Una hija de seis años quedó con su abuela materna.",
    contacto: ["Luz Dary Ibarra", "Madre", "3205550117"], ninos: "Sí", riesgo: "No",
  },
  J: {
    ds: 33, nombre: "Mónica Patricia Arévalo Sierra", doc: "65742819", dep: "Tolima", mun: "Ibagué", canal: "Línea 155",
    desc: "Llegó un aviso por la Línea 155 sobre una mujer asesinada en Ibagué. La persona de contacto es su hermano.",
    contacto: ["Fabio Arévalo Sierra", "Hermano", "3115550163"], ninos: "No sabe", riesgo: "No",
  },
  C: {
    ds: 21, nombre: "Rosa Elena Cuéllar Muñoz", doc: "36286140", dep: "Huila", mun: "Neiva", canal: "Línea 155",
    desc: "Su hija llamó a la Línea 155 para contar que su madre fue asesinada por su pareja. Pide orientación porque no sabe qué trámites debe hacer.",
    contacto: ["Karen Tatiana Cuéllar", "Hija", "3125550129"], ninos: "Sí", riesgo: "Sí", riesgoDetalle: "La familia teme por su seguridad porque el presunto agresor conoce su domicilio.",
  },
  I: {
    ds: 12, nombre: "Gloria Inés Salazar Mejía", doc: "42158903", dep: "Risaralda", mun: "Pereira", canal: "Familiar o persona cercana",
    desc: "Una vecina avisó que una mujer fue asesinada en Pereira. Hay una hija adolescente.",
    contacto: ["Marta Mejía", "Vecina/o", ""], ninos: "Sí", riesgo: "No sabe",
  },
  D: {
    ds: 9, nombre: "Diana Carolina Lozano Pineda", doc: "52998143", dep: "Bogotá D.C.", mun: "Bogotá D.C.", canal: "Línea 155",
    desc: "Una amiga cercana contó a la Línea 155 que Diana Carolina fue asesinada por su pareja en su apartamento. Tenía un hijo adolescente.",
    contacto: ["Andrea Pineda", "Hermana", "3015550174"], ninos: "Sí", riesgo: "No",
  },
  E: {
    ds: 6, nombre: "Luz Marina Becerra Ochoa", doc: "32771265", dep: "Atlántico", mun: "Barranquilla", canal: "Medios de comunicación o redes sociales",
    desc: "Un medio local publicó el asesinato de una mujer en Barranquilla. El equipo de SALVIA ubicó a su madre como contacto.",
    contacto: ["Rosario Ochoa", "Madre", "3045550156"], ninos: "No sabe", riesgo: "No",
  },
  F: {
    ds: 5, nombre: "Paola Andrea Quintero Gil", doc: "1088245631", dep: "Risaralda", mun: "Dosquebradas", canal: "Enlace territorial",
    desc: "El enlace territorial avisó del asesinato de una mujer en Dosquebradas. Su expareja sigue en libertad y su familia fue amenazada.",
    contacto: ["Jhon Fredy Quintero", "Hermano", "3135550198"], ninos: "Sí", riesgo: "Sí", riesgoDetalle: "Amenazas a la familia por parte del presunto agresor, que sigue en libertad.",
  },
  G: {
    ds: 3, nombre: "Sandra Milena Ortiz Rueda", doc: "60338721", dep: "Norte de Santander", mun: "Cúcuta", canal: "Entidad (Fiscalía, Policía, Comisaría u otra)",
    desc: "La Comisaría de Familia de Cúcuta informó el asesinato de una mujer a manos de su pareja. Hay dos hijos pequeños bajo cuidado de la abuela.",
    contacto: ["Teresa Rueda", "Madre", "3165550121"], ninos: "Sí", riesgo: "No",
  },
  H: {
    ds: 2, nombre: "Sandra Ortiz Rueda", doc: "60338721", dep: "Norte de Santander", mun: "Cúcuta", canal: "Familiar o persona cercana",
    desc: "Un familiar llamó para pedir apoyo tras el asesinato de Sandra Ortiz en Cúcuta. No sabe si el caso ya fue reportado por alguna entidad.",
    contacto: ["Pedro Ortiz Rueda", "Hermano", "3175550133"], ninos: "No sabe", riesgo: "No sabe",
  },
};

function abrir(estado, clave, { ai = AI } = {}) {
  const c = CASOS[clave];
  const ts = T(c.ds, "09:20");
  estado = paso(estado, {
    tipo: "reportar", persona: ai, ts,
    valores: REPORTE({
      canal: c.canal, reporta: c.canal === "Línea 155" ? "Operadora Línea 155" : undefined, nombre: c.nombre, doc: c.doc,
      fecha: D(c.ds + 4), dep: c.dep, mun: c.mun, desc: c.desc, ninos: c.ninos, riesgo: c.riesgo,
    }),
  });
  const reporteId = estado.reportes[0].id;
  estado = paso(estado, {
    tipo: "abrirCaso", reporteId, persona: ai, ts: T(c.ds, "14:05"),
    valores: apertura({
      recep: D(c.ds),
      v: {
        ap_canal: c.canal, ap_nombres: c.nombre, ap_numero_documento: c.doc, ap_fecha_hecho: D(c.ds + 4),
        ap_departamento: c.dep, ap_municipio: c.mun,
        ap_contacto_nombre: c.contacto[0], ap_contacto_parentesco: c.contacto[1], ap_contacto_telefono: c.contacto[2],
        ap_descripcion: c.desc, ap_ninos: c.ninos, ap_riesgo: c.riesgo,
        ...(c.riesgo === "Sí" ? { ap_riesgo_detalle: c.riesgoDetalle } : {}),
      },
    }),
  });
  return estado;
}

const validar = (e, id, dsAtras, hora = "10:10", comentario = "") => paso(e, { tipo: "validarCaso", casoId: id, persona: SV, ts: T(dsAtras, hora), comentario });
const asignar = (e, id, agente, dsAtras, hora = "10:25", comentario = "") => paso(e, { tipo: "asignarCaso", casoIds: [id], agente, persona: SV, ts: T(dsAtras, hora), comentario });
const llamar = (e, id, persona, dsAtras, hora, extra = {}) => paso(e, { tipo: "iniciarLlamada", casoId: id, persona, ts: T(dsAtras, hora), canal: "Llamada telefónica", interlocutor: "", resultado: "efectiva", ...extra });
const programar = (e, id, persona, dsAtras, hora, datos) => paso(e, { tipo: "programarContacto", casoId: id, persona, ts: T(dsAtras, hora), canal: "Llamada telefónica", ...datos });
const cancelarContacto = (e, id, persona, dsAtras, hora, contactoId, motivo) => paso(e, { tipo: "cancelarContacto", casoId: id, persona, ts: T(dsAtras, hora), contactoId, motivo });
const colgar = (e, id, persona, dsAtras, hora, resumen = "") => paso(e, { tipo: "finalizarLlamada", casoId: id, persona, ts: T(dsAtras, hora), resumen });

/* ───────────────────────── Seguimientos ───────────────────────── */

const RUTA = {
  s2_salud: "Sí", s2_salud_entidades: ["IPS", "EPS"],
  s2_justicia: "Sí", s2_justicia_entidades: ["Fiscalía General de la Nación", "Comisaría de Familia"],
  s2_proteccion: "Sí", s2_proteccion_entidades: ["ICBF"],
  s2_educacion: "Sí", s2_educacion_entidades: ["Colegio/Escuela"],
  s2_ministerio_publico: "No",
  s2_entidad_territorial: "Sí", s2_entidad_territorial_entidades: ["Alcaldía", "Secretaría de la Mujer/Género u oficina afín"],
  s2_sociedad_civil: "No",
  s2_complementarias: "Sí", s2_complementarias_entidades: ["Unidad para las Víctimas (UARIV)"],
  s2_otra: "No",
};

const SIN_RUTA = { s2_salud: "No", s2_justicia: "Sí", s2_justicia_entidades: ["Fiscalía General de la Nación"], s2_proteccion: "No", s2_educacion: "No", s2_ministerio_publico: "No", s2_entidad_territorial: "No", s2_sociedad_civil: "No", s2_complementarias: "No", s2_otra: "No" };

function seguir(e, id, persona, dsAtras, hora, { valores = {}, bloques = {} }) {
  return paso(e, {
    tipo: "guardarSeguimiento", casoId: id, persona, ts: T(dsAtras, hora), cerrar: true,
    valores, bloques: { s3_barreras: [], s4_me: [], ...bloques },
  });
}

/* ───────────────────────── Valores de los casos con registro avanzado ───────────────────────── */

const OVER_A = {
  m0_1_tipo_documento: "Cédula de Ciudadanía", m0_1_numero_documento: "43875210", m0_1_canal: "Llamada a la Línea 155",
  m0_1_entidades: ["Fiscalía General de la Nación", "Comisaría de Familia"],
  m0_1_nombre_ubicacion_entidad: "Fiscalía Seccional de Medellín y Comisaría de Familia de la comuna 13",
  m0_1_informacion_complementaria_suministrada: "La Fiscalía abrió la noticia criminal; la Comisaría activó medidas de protección para los menores.",
  m0_1_nombre_enlace_funcionaria: "Luisa Fernanda Giraldo", m0_1_cargo_enlace_funcionaria: "Comisaria de Familia",
  m0_1_numero_contacto: "6045550100", m0_1_acciones_han_adelantado: "Se abrió la investigación penal y se dictaron medidas de protección a favor de los menores.",
  m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "Sí", m0_2_vocero: "Sí", m0_2_vocero_unico: "Sí",
};

const SEC_A = {
  m1_2: {
    m1_2_nombres: "Martha Lucía Rincón Pardo", m1_2_fecha_nacimiento: "1989-04-17", m1_2_fecha_hecho: D(65),
    m1_2_identidad_genero: "Mujer", m1_2_nacionalidad: "Colombiana", m1_2_grupo_etnico: "No se autoreconocía", m1_2_ocupacion: "Comercio/ventas",
    m1_2_estado_civil: "Soltera", m1_2_ultimo_nivel_educativo: "Bachillerato", m1_2_conformacion_familiar: ["Mononuclear"],
    m1_2_principal_proveedora_economica: "Sí, era la única proveedora", m1_2_discapacidad: "No",
  },
  m2_1: {
    m2_1_descripcion: "Fue asesinada en su vivienda en la comuna 13 de Medellín. La Policía señala como presunto responsable a su expareja. Sus dos hijos estaban en casa de una tía.",
    m2_1_hijos_presenciaron: "No", m2_1_otros_presenciaron: "No", m2_1_departamento: "Antioquia", m2_1_municipio: "Medellín",
    m2_1_franja_horaria_aproximada: "Noche", m2_1_zona_donde_ocurrio: "Cabecera municipal", m2_1_escenario_donde_ocurrieron: "Vivienda",
    m2_1_tipo_registro: "Feminicidio", m2_1_denuncia_previa: "Sí", m2_1_entidad_denuncia: "Comisaría de familia",
  },
  m2_2: { m2_2_relacion_presunto_feminicida_victima: "Expareja", m2_2_identificado: "Sí", m2_2_nombre_completo_identificado: "Presunto agresor identificado por la Fiscalía", m2_2_cuantas_personas_estan_involucradas: "1" },
  m2_3: { m2_3_nunc: "Sí", m2_3_numero_noticia_criminal: "050016099166202600123", m2_3_estado_proceso_judicial: "Indagación en curso", m2_3_representante: "No" },
  m3_total: { m3_total: 2 },
  m4_1: {
    m4_1_situacion_ingresos_hogar: "Ingresos inestables/irregulares", m4_1_hogar_quedo_sin_principal: "Sí", m4_1_actos_funerarios: "Sí",
    m4_1_traslado: "No", m4_1_necesidades: ["Alimentación", "Acompañamiento psicosocial"], m4_1_estaria_interesada_gestione_representacion: "Sí",
  },
  m4_1_1: { m4_1_1_disposicion: "Sí", m4_1_1_acuerdo: "Sí", m4_1_1_familia_llego_idea_definida: "Parcialmente" },
};

const HUERFANOS_A = [
  { m3_nombre: "Valentina Rincón", m3_tipo_documento_identificacion: "Tarjeta de Identidad", m3_numero_documento: "1020345678", m3_identidad_genero: "Mujer", m3_fecha_nacimiento: "2016-08-02", m3_grupo_etnico: "No se autoreconocía", m3_quien_asume_cuidado: "Tía", m3_tramite_custodia: "Sí (especificar tipo de trámite)", m3_tipo_tramite_custodia: "Medida de protección provisional ante la Comisaría de Familia", m3_quien_cuenta_custodia: "Tía", m3_discapacidad: "No", m3_regimen: "Subsidiado", m3_eps_afiliacion: "Savia Salud", m3_nivel_educativo_escolaridad: "Primaria incompleta", m3_pension: "Sí (especificar estado del trámite)", m3_especifique_estado_tramite: "En trámite ante Colpensiones", m3_relacion_presunto_feminicida: "Padrastro" },
  { m3_nombre: "Santiago Rincón", m3_tipo_documento_identificacion: "Registro Civil de Nacimiento", m3_numero_documento: "1020987654", m3_identidad_genero: "Hombre", m3_fecha_nacimiento: "2019-11-23", m3_grupo_etnico: "No se autoreconocía", m3_quien_asume_cuidado: "Tía", m3_tramite_custodia: "Sí (especificar tipo de trámite)", m3_tipo_tramite_custodia: "Medida de protección provisional ante la Comisaría de Familia", m3_quien_cuenta_custodia: "Tía", m3_discapacidad: "No", m3_regimen: "Subsidiado", m3_eps_afiliacion: "Savia Salud", m3_nivel_educativo_escolaridad: "Preescolar", m3_pension: "Sí (especificar estado del trámite)", m3_especifique_estado_tramite: "En trámite ante Colpensiones", m3_relacion_presunto_feminicida: "Padrastro" },
];

const OTROS_5 = {
  m5_1_resumen: "La familia es extensa y está unida alrededor de la hermana de la víctima, que asumió el cuidado de los dos menores. Las prioridades son la protección y la custodia de los niños, el apoyo funerario y el acompañamiento psicosocial.",
  m5_2_plan: "1) Verificar la entrega de las medidas de emergencia (alimentación y apoyo funerario). 2) Acompañar la definición de custodia con la Comisaría. 3) Activar la ruta de salud mental para los menores. 4) Explorar una acción simbólica con la familia.",
  m5_2_profesional: "Daniela Herrera · Profesional psicosocial",
};

/* Seguimientos del caso A */
const BARRERA_JUSTICIA = (estado, gestion) => ({
  _id: "bar-1", sector: "Justicia", barreras: ["Falta de impulso procesal", "Falta de comunicación con la Fiscalía"], institucion: "Fiscalía General de la Nación",
  departamento: "Antioquia", municipio: "Medellín", tipos: ["Demoras en la atención", "Falta de información y orientación"], fecha: D(40),
  funcionario: "Fiscalía Seccional de Medellín · Unidad de vida",
  descripcion: "La familia no recibe información sobre los avances de la investigación ni logra comunicarse con el fiscal asignado.",
  gestion, estado,
});
const BARRERA_SALUD = (estado, gestion) => ({
  _id: "bar-2", sector: "Salud", barreras: ["Demoras en la asignación de citas o continuidad de tratamientos"], institucion: "EPS",
  departamento: "Antioquia", municipio: "Medellín", tipos: ["Demoras en la atención"], fecha: D(38),
  funcionario: "EPS de los menores · Oficina de atención al usuario",
  descripcion: "La cita de psicología de los menores se asignó con dos meses de espera.",
  gestion, estado,
});
const ME_FUNERARIO = { _id: "me-1", medida: ["Apoyo para servicio exequial y funerario"], fecha_otorgamiento: D(52), estado: "Finalizada", entregada: "Sí", fecha_entrega: D(50), respondio_necesidad: "Sí", observaciones: "Se cubrieron los gastos del servicio funerario." };
const ME_ALIMENTOS = (estado, entregada, fecha, resp) => ({ _id: "me-2", medida: ["Apoyo para la alimentación"], fecha_otorgamiento: D(33), estado, entregada, ...(fecha ? { fecha_entrega: fecha, respondio_necesidad: resp } : {}), observaciones: "Bono de mercado mensual por el operador (Cruz Roja)." });

/* ───────────────────────── Armado del estado ───────────────────────── */

export function crearDatosEjemplo() {
  let e = { version: VERSION_STORE, reportes: [], casos: [], seq: { reporte: 0, caso: 0 }, persona: { rol: "supervision", id: "sv-1" } };

  /* A · rico: en seguimiento, 4 seguimientos, barreras, ME y acción simbólica */
  e = abrir(e, "A");
  const A = ultimoCaso(e).id;
  e = validar(e, A, 60, "10:05", "Datos mínimos completos. Sin duplicados.");
  e = asignar(e, A, AF1, 60, "10:20");
  e = llamar(e, A, AF1, 59, "09:40", { interlocutor: "Gloria Rincón Pardo" });
  e = guardar(e, A, AF1, "m0_1", T(59, "09:48"), { over: OVER_A });
  e = guardar(e, A, AF1, "m0_2", T(59, "09:58"), { over: OVER_A });
  e = guardar(e, A, AF1, "m1_1", T(59, "10:12"), { items: [{ m1_1_nombres: "Gloria Rincón Pardo", m1_1_telefono: "3105550142", m1_1_parentesco: "Hermana", m1_1_tipo_documento_identificacion: "Cédula de Ciudadanía", m1_1_numero_documento_identificacion: "43901877", m1_1_departamento: "Antioquia", m1_1_municipio: "Medellín", m1_1_medio_preferido_contacto_distancia: "Llamada telefónica" }] });
  e = colgar(e, A, AF1, 59, "10:25", "Primera llamada: consentimiento otorgado y vocería definida.");
  e = llamar(e, A, AF1, 52, "15:00", { interlocutor: "Gloria Rincón Pardo" });
  e = guardar(e, A, AF1, "m1_2", T(52, "15:20"), { over: SEC_A.m1_2 });
  e = guardar(e, A, AF1, "m2_1", T(52, "15:40"), { over: SEC_A.m2_1 });
  e = guardar(e, A, AF1, "m2_2", T(52, "15:50"), { over: SEC_A.m2_2, completa: false });
  e = colgar(e, A, AF1, 52, "16:05");
  e = llamar(e, A, AF1, 45, "10:00", { interlocutor: "Gloria Rincón Pardo" });
  e = guardar(e, A, AF1, "m2_2", T(45, "10:10"), { over: SEC_A.m2_2 });
  e = guardar(e, A, AF1, "m2_3", T(45, "10:18"), { over: SEC_A.m2_3 });
  e = guardar(e, A, AF1, "m3", T(45, "10:35"), { over: SEC_A.m3_total, items: HUERFANOS_A });
  e = seguir(e, A, AF1, 45, "10:50", {
    valores: {
      s1_general_1: "La familia está agotada pero se apoya en la hermana. Piden orientación sobre los trámites.",
      s1_general_2: "Todavía no saben quién es el fiscal del caso.",
      s1_huerfanos_1: "Los niños están tranquilos con su tía; la niña pregunta mucho por su mamá.",
      s1_huerfanos_3: "La custodia provisional la tiene la tía por medida de la Comisaría.",
      ...RUTA, s3_hay_barreras: "No", s4_hay_me: "No",
      s6_actuaciones: ["Contacto con la familia"], s6_observaciones: "Se explicó la ruta y se acordó una nueva llamada.", s6_proximo: D(31), s6_profesional: "Daniela Herrera · Profesional psicosocial", s7_concluye: "No",
    },
  });
  e = colgar(e, A, AF1, 45, "11:00");
  e = llamar(e, A, AF1, 38, "14:00", { interlocutor: "Gloria Rincón Pardo" });
  e = guardar(e, A, AF1, "m4_1", T(38, "14:15"), { over: SEC_A.m4_1 });
  e = guardar(e, A, AF1, "m4_1_1", T(38, "14:25"), { over: SEC_A.m4_1_1 });
  e = guardar(e, A, AF1, "m4_2", T(38, "14:35"), { over: { m4_2_total: 0 }, items: [] });
  e = seguir(e, A, AF1, 38, "14:50", {
    valores: {
      s1_general_1: "Más tranquilos. La hermana pide ayuda con los gastos de alimentación.",
      s1_general_3: "Quieren apoyo para gestionar la cita de psicología de los niños.",
      s1_huerfanos_2: "La cita de salud mental no se ha concretado.",
      ...RUTA, s3_hay_barreras: "Sí", s4_hay_me: "Sí",
      s6_actuaciones: ["Contacto con la familia", "Verificación de entrega de las medidas de emergencia"], s6_observaciones: "Se registraron dos barreras y la medida funeraria ya entregada.", s6_proximo: D(24), s6_profesional: "Daniela Herrera · Profesional psicosocial", s7_concluye: "No",
    },
    bloques: {
      s3_barreras: [BARRERA_JUSTICIA("En gestión", ["Seguimiento a la entidad", "Articulación interinstitucional"]), BARRERA_SALUD("En gestión", ["Orientación a la familia"])],
      s4_me: [ME_FUNERARIO],
    },
  });
  e = colgar(e, A, AF1, 38, "15:05", "Se registraron barreras y medidas de emergencia.");
  e = llamar(e, A, AF1, 31, "11:00", { interlocutor: "Gloria Rincón Pardo" });
  e = guardar(e, A, AF1, "m5_1", T(31, "11:15"), { over: OTROS_5 });
  e = guardar(e, A, AF1, "m5_2", T(31, "11:30"), { over: OTROS_5 });
  e = seguir(e, A, AF1, 31, "11:45", {
    valores: {
      s1_general_1: "Mejor ánimo. La hermana volvió a trabajar medio tiempo.",
      s1_huerfanos_1: "Valentina empezó a dormir mejor; Santiago sigue inquieto.",
      s1_me_1: "El apoyo funerario cubrió lo necesario. Falta el apoyo de alimentación.",
      s1_me_3: "Sí, desean explorar el acto simbólico.",
      ...RUTA, s3_hay_barreras: "Sí", s4_hay_me: "Sí",
      s5_as_1: D(31), s5_as_3: "Daniela Herrera · Profesional psicosocial", s5_as_4: D(31), s5_as_5: "Primera conversación sobre el acto simbólico.",
      s5_1_1: "Sí", s5_1_3: "No", s5_1_5: "Apertura o curiosidad", s5_1_6: "Idea preliminar, por construir", s5_1_7: "La hermana, los dos niños y dos amigas de Martha Lucía.",
      s5_1_8: "Sí", s5_1_9: "Los niños participarían con dibujos y una carta.", s5_1_10: "No", s5_1_12: "No",
      s5_2_1: "Sí", s5_2_2: "Sí, otorga consentimiento", s5_2_3: "La hermana consultó con la familia antes de aceptar.",
      s6_actuaciones: ["Contacto con la familia", "Verificación de entrega de las medidas de emergencia"], s6_observaciones: "Se abrió la acción simbólica (Momento I).", s6_proximo: D(12), s6_profesional: "Daniela Herrera · Profesional psicosocial", s7_concluye: "No",
    },
    bloques: {
      s3_barreras: [BARRERA_JUSTICIA("En gestión", ["Seguimiento a la entidad", "Articulación interinstitucional", "Escalamiento a organismo de control"]), BARRERA_SALUD("En gestión", ["Orientación a la familia", "Articulación interinstitucional"])],
      s4_me: [ME_FUNERARIO, ME_ALIMENTOS("En proceso de implementación", "Parcialmente", D(25), "Parcialmente")],
    },
  });
  e = colgar(e, A, AF1, 31, "12:00", "Registro inicial completo. Se abre la acción simbólica.");
  e = llamar(e, A, AF1, 12, "10:30", { interlocutor: "Gloria Rincón Pardo" });
  e = seguir(e, A, AF1, 12, "10:55", {
    valores: {
      s1_general_1: "La familia está más estable; la fecha del aniversario se acerca y les preocupa.",
      s1_general_2: "La Fiscalía respondió por escrito a la solicitud.",
      s1_huerfanos_2: "La cita de salud mental se concretó para el próximo mes.",
      s1_me_1: "La medida de alimentación llegó completa.",
      s1_me_2: "No hay necesidades básicas pendientes.",
      ...RUTA, s2_ministerio_publico: "Sí", s2_ministerio_publico_entidades: ["Personería Municipal"], s3_hay_barreras: "Sí", s4_hay_me: "Sí",
      s5_as_1: D(31), s5_as_3: "Daniela Herrera · Profesional psicosocial", s5_as_4: D(31), s5_as_5: "Primera conversación sobre el acto simbólico.", s5_as_6: D(12), s5_as_7: "Se definió la modalidad con la familia.",
      s5_1_1: "Sí", s5_1_3: "No", s5_1_5: "Apertura o curiosidad", s5_1_6: "Sí, idea definida", s5_1_7: "La hermana, los dos niños y dos amigas de Martha Lucía.",
      s5_1_8: "Sí", s5_1_9: "Los niños participarían con dibujos y una carta.", s5_1_10: "No", s5_1_12: "No",
      s5_2_1: "Sí", s5_2_2: "Sí, otorga consentimiento", s5_2_3: "La hermana consultó con la familia antes de aceptar.",
      s5_3_1: "Parcialmente", s5_3_2: "Como una mujer trabajadora, alegre, que cantaba rancheras mientras cocinaba.", s5_3_3: "Una canción de Rocío Dúrcal y el jardín de la casa de la tía.", s5_3_4: "Sí", s5_3_5: "Dos amigas leerán un mensaje.", s5_3_6: "No", s5_3_8: "Velas, flores, papel y colores para los niños.",
      s5_4_1: "Actos íntimos y de acompañamiento", s5_4_2: "Ritual íntimo en el hogar", s5_4_3: "Se acordaron medidas de autocuidado emocional",
      s5_5_1: "Ninguno identificado", s5_5_2: "No", s5_5_5: "Viable, sin ajustes",
      s6_actuaciones: ["Contacto con la familia", "Verificación de entrega de las medidas de emergencia", "Articulación con entidad territorial"], s6_observaciones: "Se cerró la barrera de salud. Acción simbólica: modalidad definida, falta la remisión al operador.", s6_proximo: sumarDias(HOY, 3), s6_profesional: "Daniela Herrera · Profesional psicosocial", s7_concluye: "No",
    },
    bloques: {
      s3_barreras: [BARRERA_JUSTICIA("En gestión", ["Seguimiento a la entidad", "Articulación interinstitucional", "Escalamiento a organismo de control"]), BARRERA_SALUD("Superada", ["Orientación a la familia", "Articulación interinstitucional"])],
      s4_me: [ME_FUNERARIO, ME_ALIMENTOS("Implementada", "Sí", D(14), "Sí")],
    },
  });
  e = colgar(e, A, AF1, 12, "11:10", "Se cerró la barrera de salud y se definió la modalidad de la acción simbólica.");

  /* K · ciclo concluido (cumplimiento del plan) */
  e = abrir(e, "K");
  const K = ultimoCaso(e).id;
  e = validar(e, K, 54, "09:30");
  e = asignar(e, K, AF2, 54, "09:45");
  e = llamar(e, K, AF2, 52, "10:00", { interlocutor: "Natalia Peña Barrera" });
  e = guardar(e, K, AF2, "m0_1", T(52, "10:10"), { baseDia: 58, over: { m0_1_canal: "Remisión institucional – Sector público", m0_1_entidades: ["Fiscalía General de la Nación"], m0_1_nombre_ubicacion_entidad: "Fiscalía Local de Pasto", m0_1_informacion_complementaria_suministrada: "Remisión del caso por parte de la Fiscalía.", m0_1_nombre_enlace_funcionaria: "Carlos Mora", m0_1_cargo_enlace_funcionaria: "Fiscal local", m0_1_numero_contacto: "6025550177", m0_1_acciones_han_adelantado: "Apertura de la investigación." } });
  e = guardar(e, K, AF2, "m0_2", T(52, "10:20"), { over: { m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "Sí", m0_2_vocero: "Sí", m0_2_vocero_unico: "Sí" } });
  e = guardar(e, K, AF2, "m1_1", T(52, "10:30"), { items: [{ m1_1_nombres: "Natalia Peña Barrera", m1_1_telefono: "3175550188", m1_1_parentesco: "Hija", m1_1_tipo_documento_identificacion: "Cédula de Ciudadanía", m1_1_departamento: "Nariño", m1_1_municipio: "Pasto", m1_1_medio_preferido_contacto_distancia: "Llamada telefónica" }] });
  e = guardar(e, K, AF2, "m1_2", T(52, "10:45"), { over: { m1_2_nombres: "Claudia Marcela Peña Barrera", m1_2_fecha_nacimiento: "1972-02-09", m1_2_fecha_hecho: D(59), m1_2_ocupacion: "Agro/rural", m1_2_identidad_genero: "Mujer", m1_2_nacionalidad: "Colombiana", m1_2_conformacion_familiar: ["Extensa o ampliada"], m1_2_principal_proveedora_economica: "Sí, era la principal proveedora" } });
  e = colgar(e, K, AF2, 52, "11:00");
  e = llamar(e, K, AF2, 44, "15:00", { interlocutor: "Natalia Peña Barrera" });
  e = guardar(e, K, AF2, "m2_1", T(44, "15:10"), { over: { m2_1_descripcion: "Fue asesinada en una vereda cercana a Pasto. La Fiscalía investiga el caso y la familia cuenta con apoyo de una abogada.", m2_1_hijos_presenciaron: "No", m2_1_otros_presenciaron: "No", m2_1_departamento: "Nariño", m2_1_municipio: "Pasto", m2_1_zona_donde_ocurrio: "Zona rural dispersa", m2_1_escenario_donde_ocurrieron: "Zona rural", m2_1_denuncia_previa: "No" } });
  e = guardar(e, K, AF2, "m2_2", T(44, "15:20"), { over: { m2_2_identificado: "No" } });
  e = guardar(e, K, AF2, "m2_3", T(44, "15:30"), { over: { m2_3_nunc: "Sí", m2_3_numero_noticia_criminal: "520016099165202600456", m2_3_representante: "Sí", m2_3_cuenta_representacion_tipo_apoderado: "Particular" } });
  e = guardar(e, K, AF2, "m3", T(44, "15:40"), { over: { m3_total: 0 }, items: [] });
  e = guardar(e, K, AF2, "m4_1", T(44, "15:50"), { over: { m4_1_traslado: "No", m4_1_necesidades: ["Apoyo jurídico"], m4_1_actos_funerarios: "Sí", m4_1_estaria_interesada_gestione_representacion: "No" } });
  e = guardar(e, K, AF2, "m4_1_1", T(44, "15:55"), { over: { m4_1_1_disposicion: "No" } });
  e = guardar(e, K, AF2, "m4_2", T(44, "16:00"), { over: { m4_2_total: 0 }, items: [] });
  e = guardar(e, K, AF2, "m5_1", T(44, "16:10"), { over: { m5_1_resumen: "Familia con red de apoyo sólida y representación judicial. No hay huérfanas/os ni personas dependientes. Necesidad principal: orientación y seguimiento al proceso." } });
  e = guardar(e, K, AF2, "m5_2", T(44, "16:15"), { over: { m5_2_plan: "Orientación sobre la ruta de justicia y seguimiento al proceso por dos contactos.", m5_2_profesional: "Julián Cárdenas · Profesional jurídico" } });
  e = colgar(e, K, AF2, 44, "16:25", "Registro inicial completo.");
  e = llamar(e, K, AF2, 30, "11:00", { interlocutor: "Natalia Peña Barrera" });
  e = seguir(e, K, AF2, 30, "11:20", { valores: { s1_general_1: "La familia está tranquila y con apoyo de la abogada.", ...SIN_RUTA, s3_hay_barreras: "No", s4_hay_me: "No", s6_actuaciones: ["Contacto con la familia"], s6_observaciones: "Se orientó sobre la ruta de justicia.", s6_proximo: D(16), s6_profesional: "Julián Cárdenas · Profesional jurídico", s7_concluye: "No" } });
  e = colgar(e, K, AF2, 30, "11:30");
  e = llamar(e, K, AF2, 16, "11:00", { interlocutor: "Natalia Peña Barrera" });
  e = seguir(e, K, AF2, 16, "11:25", { valores: { s1_general_1: "No necesitan más apoyo por ahora.", ...SIN_RUTA, s3_hay_barreras: "No", s4_hay_me: "No", s6_actuaciones: ["Contacto con la familia", "Cierre del seguimiento"], s6_observaciones: "Se cumplió el plan de atención.", s6_proximo: D(0), s6_profesional: "Julián Cárdenas · Profesional jurídico", s7_concluye: "Sí", s7_motivo: "Cumplimiento del plan de atención", s7_descripcion: "Se cumplió el plan de atención definido. La familia cuenta con representación judicial y conoce las rutas de contacto con SALVIA si necesita retomar el acompañamiento.", s7_acciones_inst: "Sí", s7_acciones: ["Orientación y enrutamiento"] } });
  e = colgar(e, K, AF2, 16, "11:40", "Ciclo de atención concluido.");

  /* B · en seguimiento, con huérfana y seguimiento vencido */
  e = abrir(e, "B");
  const B = ultimoCaso(e).id;
  e = validar(e, B, 39, "09:00");
  e = asignar(e, B, AF2, 39, "09:15");
  e = llamar(e, B, AF2, 37, "09:00", { interlocutor: "Luz Dary Ibarra" });
  e = guardar(e, B, AF2, "m0_1", T(37, "09:10"), { over: { m0_1_canal: "Llamada a la Línea 155", m0_1_entidades: ["Ninguna"] } });
  e = guardar(e, B, AF2, "m0_2", T(37, "09:20"), { over: { m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "Sí", m0_2_vocero: "Sí", m0_2_vocero_unico: "Sí" } });
  e = guardar(e, B, AF2, "m1_1", T(37, "09:35"), { items: [{ m1_1_nombres: "Luz Dary Ibarra", m1_1_telefono: "3205550117", m1_1_parentesco: "Madre", m1_1_tipo_documento_identificacion: "Cédula de Ciudadanía", m1_1_departamento: "Valle del Cauca", m1_1_municipio: "Cali", m1_1_medio_preferido_contacto_distancia: "Llamada telefónica" }] });
  e = guardar(e, B, AF2, "m1_2", T(37, "09:50"), { over: { m1_2_nombres: "Yurany Andrea Mosquera Ibarra", m1_2_fecha_nacimiento: "1996-06-28", m1_2_fecha_hecho: D(44), m1_2_identidad_genero: "Mujer", m1_2_grupo_etnico: "Afrocolombiana/Negra/Palenquera/Raizal", m1_2_nacionalidad: "Colombiana", m1_2_ocupacion: "Trabajo doméstico remunerado", m1_2_conformacion_familiar: ["Extensa o ampliada"], m1_2_principal_proveedora_economica: "Sí, era la única proveedora" } });
  e = colgar(e, B, AF2, 37, "10:05");
  e = llamar(e, B, AF2, 30, "10:00", { interlocutor: "Luz Dary Ibarra" });
  e = guardar(e, B, AF2, "m2_1", T(30, "10:10"), { over: { m2_1_descripcion: "Fue asesinada cerca de su vivienda en el oriente de Cali. La familia asegura que ya había denunciado amenazas de su expareja.", m2_1_hijos_presenciaron: "No", m2_1_otros_presenciaron: "No", m2_1_departamento: "Valle del Cauca", m2_1_municipio: "Cali", m2_1_denuncia_previa: "Sí", m2_1_entidad_denuncia: "Comisaría de familia", m2_1_escenario_donde_ocurrieron: "Vía pública" } });
  e = guardar(e, B, AF2, "m2_2", T(30, "10:20"), { over: { m2_2_relacion_presunto_feminicida_victima: "Expareja", m2_2_identificado: "Sí", m2_2_nombre_completo_identificado: "Presunto agresor identificado", m2_2_cuantas_personas_estan_involucradas: "1" } });
  e = guardar(e, B, AF2, "m2_3", T(30, "10:30"), { over: { m2_3_nunc: "No", m2_3_representante: "No" } });
  e = guardar(e, B, AF2, "m3", T(30, "10:45"), { over: { m3_total: 1 }, items: [{ m3_nombre: "Isabella Mosquera", m3_tipo_documento_identificacion: "Registro Civil de Nacimiento", m3_numero_documento: "1118456789", m3_identidad_genero: "Mujer", m3_fecha_nacimiento: "2020-03-14", m3_grupo_etnico: "Afrocolombiana/Negra/Palenquera/Raizal", m3_quien_asume_cuidado: "Abuela", m3_tramite_custodia: "No", m3_quien_cuenta_custodia: "Abuela", m3_discapacidad: "No", m3_regimen: "Subsidiado", m3_eps_afiliacion: "Emssanar", m3_nivel_educativo_escolaridad: "Preescolar", m3_pension: "No aplica", m3_relacion_presunto_feminicida: "Padre" }] });
  e = programar(e, B, AF2, 30, "10:58", { fecha: D(26), hora: "09:00", motivo: "Preguntar si ya hay noticia criminal y cómo está la niña." });
  e = colgar(e, B, AF2, 30, "11:00");
  e = cancelarContacto(e, B, AF2, 27, "08:30", `${B}-C01`, "La familia pidió que se llamara más adelante, cuando pasara el trámite del funeral.");
  e = llamar(e, B, AF2, 24, "14:00", { interlocutor: "Luz Dary Ibarra" });
  e = guardar(e, B, AF2, "m4_1", T(24, "14:10"), { over: { m4_1_traslado: "No", m4_1_necesidades: ["Alimentación", "Apoyo jurídico"], m4_1_actos_funerarios: "Sí", m4_1_estaria_interesada_gestione_representacion: "Sí" } });
  e = guardar(e, B, AF2, "m4_1_1", T(24, "14:15"), { over: { m4_1_1_disposicion: "No" } });
  e = guardar(e, B, AF2, "m4_2", T(24, "14:20"), { over: { m4_2_total: 0 }, items: [] });
  e = guardar(e, B, AF2, "m5_1", T(24, "14:30"), { over: { m5_1_resumen: "La abuela asume el cuidado de la niña. Hay denuncia previa por amenazas sin medida de protección efectiva. Prioridad: representación jurídica y apoyo de alimentación." } });
  e = guardar(e, B, AF2, "m5_2", T(24, "14:40"), { over: { m5_2_plan: "Gestionar representación de víctimas y la medida de alimentación. Verificar la ruta de protección de la niña.", m5_2_profesional: "Julián Cárdenas · Profesional jurídico" } });
  e = seguir(e, B, AF2, 24, "14:55", {
    valores: {
      s1_general_1: "La abuela está muy afectada. Pide ayuda para encontrar un abogado.",
      s1_huerfanos_1: "Isabella está con su abuela y empezó a asistir a un jardín.",
      ...RUTA, s2_justicia_entidades: ["Comisaría de Familia", "Fiscalía General de la Nación"], s3_hay_barreras: "No", s4_hay_me: "No",
      s6_actuaciones: ["Contacto con la familia", "Gestión administrativa"], s6_observaciones: "Se inició la gestión de representación de víctimas.", s6_proximo: D(5), s6_profesional: "Julián Cárdenas · Profesional jurídico", s7_concluye: "No",
    },
  });
  e = programar(e, B, AF2, 24, "15:05", { fecha: D(5), hora: "10:00", motivo: "Confirmar si se logró la representación de víctimas y revisar la medida de alimentación." });
  e = colgar(e, B, AF2, 24, "15:10", "Registro inicial completo.");

  /* J · cerrado sin consentimiento */
  e = abrir(e, "J");
  const J = ultimoCaso(e).id;
  e = validar(e, J, 32, "09:00");
  e = asignar(e, J, AF3, 32, "09:10");
  e = llamar(e, J, AF3, 31, "10:30", { interlocutor: "Fabio Arévalo Sierra" });
  e = guardar(e, J, AF3, "m0_1", T(31, "10:40"), { over: { m0_1_canal: "Llamada a la Línea 155", m0_1_entidades: ["Ninguna"] } });
  e = guardar(e, J, AF3, "m0_2", T(31, "10:50"), { over: { m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "No", m0_2_limitaciones: "La familia prefiere no registrar información por ahora y pide que no se les vuelva a llamar." } });
  e = colgar(e, J, AF3, 31, "10:55", "La familia no autorizó el registro.");

  /* C · en atención: registro 5 de 13 y un seguimiento ya hecho (van en paralelo), dos intentos previos fallidos */
  e = abrir(e, "C");
  const C = ultimoCaso(e).id;
  e = validar(e, C, 20, "09:30");
  e = asignar(e, C, AF3, 20, "09:40");
  e = llamar(e, C, AF3, 19, "10:00", { resultado: "no_contesta", interlocutor: "Karen Tatiana Cuéllar" });
  e = llamar(e, C, AF3, 18, "16:30", { resultado: "ocupado", interlocutor: "Karen Tatiana Cuéllar", notas: "Línea ocupada en dos intentos." });
  e = llamar(e, C, AF3, 17, "09:15", { interlocutor: "Karen Tatiana Cuéllar" });
  e = guardar(e, C, AF3, "m0_1", T(17, "09:25"), { over: { m0_1_canal: "Llamada a la Línea 155", m0_1_entidades: ["Policía Nacional"], m0_1_nombre_ubicacion_entidad: "Estación de Policía de Neiva", m0_1_informacion_complementaria_suministrada: "Informó del hecho a la Línea 155.", m0_1_nombre_enlace_funcionaria: "Patrullero de turno", m0_1_cargo_enlace_funcionaria: "Policía Nacional", m0_1_numero_contacto: "6085550145", m0_1_acciones_han_adelantado: "Verificación del lugar de los hechos y remisión del caso." } });
  e = guardar(e, C, AF3, "m0_2", T(17, "09:35"), { over: { m0_2_leyo_consentimiento: "Sí", m0_2_autoriza: "Sí", m0_2_vocero: "Sí", m0_2_vocero_unico: "No" } });
  e = guardar(e, C, AF3, "m1_1", T(17, "09:50"), { items: [{ m1_1_nombres: "Karen Tatiana Cuéllar", m1_1_telefono: "3125550129", m1_1_parentesco: "Hija", m1_1_tipo_documento_identificacion: "Cédula de Ciudadanía", m1_1_departamento: "Huila", m1_1_municipio: "Neiva", m1_1_medio_preferido_contacto_distancia: "Llamada telefónica" }] });
  e = guardar(e, C, AF3, "m1_2", T(17, "10:05"), { over: { m1_2_nombres: "Rosa Elena Cuéllar Muñoz", m1_2_fecha_nacimiento: "1968-10-05", m1_2_fecha_hecho: D(25), m1_2_identidad_genero: "Mujer", m1_2_nacionalidad: "Colombiana", m1_2_conformacion_familiar: ["Nuclear"], m1_2_principal_proveedora_economica: "Aportaba parcialmente" } });
  e = programar(e, C, AF3, 17, "10:15", { fecha: D(10), hora: "15:00", motivo: "Retomar el registro (sección 2) y preguntar si la Fiscalía ya abrió la investigación." });
  e = colgar(e, C, AF3, 17, "10:20");
  e = llamar(e, C, AF3, 10, "15:00", { interlocutor: "Karen Tatiana Cuéllar" });
  e = guardar(e, C, AF3, "m2_1", T(10, "15:10"), { over: { m2_1_descripcion: "Fue asesinada en su vivienda en Neiva. La familia señala a su pareja como responsable. Hay temor porque conoce el domicilio.", m2_1_hijos_presenciaron: "No", m2_1_otros_presenciaron: "No", m2_1_departamento: "Huila", m2_1_municipio: "Neiva", m2_1_denuncia_previa: "No" } });
  e = guardar(e, C, AF3, "m2_2", T(10, "15:25"), { over: { m2_2_relacion_presunto_feminicida_victima: "Pareja", m2_2_identificado: "Sí" }, completa: false });
  // N-08: en la misma llamada ya se registra el primer seguimiento; el registro sigue en paralelo (5 de 13 secciones).
  e = seguir(e, C, AF3, 10, "15:35", {
    valores: {
      s1_general_1: "La hija está asustada porque el presunto agresor conoce el domicilio y duerme poco.",
      s1_general_2: "No tiene claro si la Fiscalía ya abrió la investigación.",
      ...SIN_RUTA, s3_hay_barreras: "No", s4_hay_me: "No",
      s6_actuaciones: ["Contacto con la familia"], s6_observaciones: "Primer seguimiento hecho en la misma llamada en que se avanzó el registro (secciones 2.1 y 2.2).",
      s6_proximo: D(-5), s6_profesional: "Julián Cárdenas · Profesional jurídico", s7_concluye: "No",
    },
  });
  e = programar(e, C, AF3, 10, "15:38", { fecha: D(-5), hora: "10:00", motivo: "Completar los datos del presunto feminicida (2.2) y hacer el segundo seguimiento." });
  e = colgar(e, C, AF3, 10, "15:40", "Quedó pendiente completar los datos del presunto feminicida.");

  /* I · devuelto al Agente Integral */
  e = abrir(e, "I", { ai: AI2 });
  const I = ultimoCaso(e).id;
  e = paso(e, { tipo: "devolverCaso", casoId: I, persona: SV, ts: T(11, "11:00"), comentario: "Falta un teléfono de contacto de la familia y no hay certeza de la fecha del hecho. Confirmar con la vecina que avisó o con la Policía." });

  /* D · asignado, un intento sin éxito */
  e = abrir(e, "D");
  const Dd = ultimoCaso(e).id;
  e = validar(e, Dd, 8, "09:00");
  e = asignar(e, Dd, AF1, 8, "09:10", "Caso en Bogotá: menor carga del equipo.");
  e = llamar(e, Dd, AF1, 1, "15:00", { resultado: "no_contesta", interlocutor: "Andrea Pineda" });

  /* E y F · validados, por asignar */
  e = abrir(e, "E");
  e = validar(e, ultimoCaso(e).id, 5, "08:50");
  e = abrir(e, "F");
  e = validar(e, ultimoCaso(e).id, 4, "08:40", "Prioridad alta: hay riesgo inmediato para la familia.");

  /* G y H · pendientes de validación (mismo documento: posible duplicado) */
  e = abrir(e, "G");
  e = abrir(e, "H", { ai: AI2 });

  /* Reportes por registrar y uno descartado */
  e = paso(e, { tipo: "reportar", persona: AI, ts: T(1, "08:15"), valores: REPORTE({ canal: "Enlace territorial", reporta: "Enlace territorial de Magdalena", nombre: "Mujer sin identificar", fecha: D(2), dep: "Magdalena", mun: "Santa Marta", desc: "El enlace avisó de un posible feminicidio en Santa Marta. Aún no hay datos de la familia.", ninos: "No sabe", riesgo: "Sí" }) });
  e = paso(e, { tipo: "reportar", persona: AI, ts: T(0, "07:50"), valores: REPORTE({ canal: "Línea 155", reporta: "Operadora Línea 155", nombre: "Ángela María Vargas Pardo", doc: "46375120", fecha: D(1), dep: "Boyacá", mun: "Tunja", desc: "Una vecina llamó a la Línea 155 sobre el asesinato de una mujer en Tunja.", ninos: "Sí", riesgo: "No" }) });
  e = paso(e, { tipo: "reportar", persona: AI2, ts: T(0, "09:05"), valores: REPORTE({ canal: "Medios de comunicación o redes sociales", nombre: "Sandra Milena Ortiz", doc: "60338721", fecha: D(7), dep: "Norte de Santander", mun: "Cúcuta", desc: "Una nota de prensa habla de un caso en Cúcuta que podría ser el mismo que ya tiene SALVIA.", ninos: "No sabe", riesgo: "No sabe" }) });
  e = paso(e, { tipo: "reportar", persona: AI, ts: T(6, "11:20"), valores: REPORTE({ canal: "Familiar o persona cercana", nombre: "Mujer sin identificar", fecha: D(10), dep: "Cundinamarca", mun: "Soacha", desc: "Una persona llamó por una muerte violenta de una mujer, pero después aclaró que fue un accidente de tránsito.", ninos: "No", riesgo: "No" }) });
  const rep = e.reportes[0];
  e = paso(e, { tipo: "descartarReporte", reporteId: rep.id, persona: AI, ts: T(5, "09:00"), motivo: "No corresponde a un feminicidio (otra forma de violencia)", detalle: "Quien llamó aclaró que fue un accidente de tránsito." });

  // Notas de ejemplo en el caso A para ver ese tipo de evento
  e = paso(e, { tipo: "agregarNota", casoId: A, persona: AF1, ts: T(3, "16:00"), texto: "Pendiente: confirmar con el operador la fecha de entrega del segundo mercado y coordinar la remisión de la acción simbólica." });

  e.persona = { rol: "supervision", id: "sv-1" };
  return e;
}
