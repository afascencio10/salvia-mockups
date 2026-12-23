// Formularios de entrada del módulo (N-02): el REPORTE y la APERTURA del caso (registro del Agente Integral).
//
// ⚠ DEDUCCIÓN. La documentación solo dice que el reporte avisa a SALVIA de un posible caso y que el Agente Integral
// «diligencia un formulario con datos mínimos iniciales» (especificación §1.2.1), sin listar las preguntas. Aquí se
// definió un conjunto mínimo razonable; se puede ajustar sin tocar las pantallas.

import { SECCIONES_REGISTRO } from "./registroSchema.js";

const campoDelRegistro = (id) => {
  for (const s of SECCIONES_REGISTRO) {
    const lista = s.campos || [...(s.previos || []), ...s.bloque.campos];
    const c = lista.find((x) => x.id === id);
    if (c) return c;
  }
  throw new Error(`No existe el campo ${id} en el registro`);
};

const TIPOS_DOCUMENTO = campoDelRegistro("m1_2_tipo_documento").opciones;
const PARENTESCOS = campoDelRegistro("m1_1_parentesco").opciones;
const ENTIDADES = campoDelRegistro("m0_1_entidades").opciones;

export const CANALES_REPORTE = [
  "Línea 155",
  "Enlace territorial",
  "Entidad (Fiscalía, Policía, Comisaría u otra)",
  "Medios de comunicación o redes sociales",
  "Familiar o persona cercana",
  "Detección directa del equipo SALVIA",
];

const SI_NO_NS = ["Sí", "No", "No sabe"];

/* ───────────────────────── Reporte de un posible caso ───────────────────────── */

export const GRUPOS_REPORTE = [
  {
    id: "rep_origen",
    titulo: "¿Cómo llegó la información?",
    campos: [
      { id: "rp_canal", label: "Canal por el que se recibe el reporte", tipo: "single", requerido: true, opciones: CANALES_REPORTE },
      { id: "rp_reporta_nombre", label: "Nombre de quien reporta", tipo: "text", requerido: false },
      { id: "rp_reporta_entidad", label: "Entidad u organización de quien reporta", tipo: "text", requerido: false,
        condicional: { campo: "rp_canal", en: ["Enlace territorial", "Entidad (Fiscalía, Policía, Comisaría u otra)"] } },
      { id: "rp_reporta_contacto", label: "Teléfono o correo de quien reporta", tipo: "text", requerido: false,
        ayuda: "Sirve para pedir ampliación de la información, no para contactar a la familia." },
    ],
  },
  {
    id: "rep_hecho",
    titulo: "Lo que se sabe del hecho",
    campos: [
      { id: "rp_victima_nombre", label: "Nombre de la mujer víctima (si se conoce)", tipo: "text", requerido: false },
      { id: "rp_victima_documento", label: "Número de documento de la víctima (si se conoce)", tipo: "text", requerido: false },
      { id: "rp_fecha_hecho", label: "Fecha del hecho (aproximada si no se sabe)", tipo: "date", requerido: true },
      { id: "rp_departamento", label: "Departamento donde ocurrió", tipo: "dropdown", requerido: true, catalogo: "departamentos" },
      { id: "rp_municipio", label: "Municipio donde ocurrió", tipo: "dropdown", requerido: true, catalogo: "municipios", depende: "rp_departamento" },
      { id: "rp_descripcion", label: "¿Qué se sabe de lo ocurrido?", tipo: "text", largo: true, requerido: true,
        ayuda: "Resuma con las palabras de quien reporta. No hace falta completar todo: el registro lo hace el Agente Integral." },
    ],
  },
  {
    id: "rep_alertas",
    titulo: "Alertas para priorizar",
    campos: [
      { id: "rp_ninos", label: "¿Hay niñas, niños o adolescentes que quedaron sin cuidado de su madre?", tipo: "single", requerido: true, opciones: SI_NO_NS },
      { id: "rp_riesgo", label: "¿La familia o las personas cercanas enfrentan un riesgo inmediato?", tipo: "single", requerido: true, opciones: SI_NO_NS },
      { id: "rp_observaciones", label: "Otra información útil", tipo: "text", largo: true, requerido: false },
    ],
  },
];

export const CAMPOS_REPORTE = GRUPOS_REPORTE.flatMap((g) => g.campos);

/* ───────────────────────── Apertura del caso (datos mínimos) ───────────────────────── */

export const GRUPOS_APERTURA = [
  {
    id: "ap_origen",
    titulo: "Origen del caso",
    campos: [
      { id: "ap_canal", label: "Canal por el que llegó el caso", tipo: "single", requerido: true, opciones: CANALES_REPORTE },
      { id: "ap_fecha_recepcion", label: "Fecha de recepción de la información", tipo: "date", requerido: true },
    ],
  },
  {
    id: "ap_victima",
    titulo: "La mujer víctima de feminicidio",
    campos: [
      { id: "ap_nombres", label: "Nombres y apellidos de la víctima", tipo: "text", requerido: true },
      { id: "ap_tipo_documento", label: "Tipo de documento", tipo: "single", requerido: true, opciones: TIPOS_DOCUMENTO },
      { id: "ap_numero_documento", label: "Número de documento", tipo: "text", requerido: true,
        ayuda: "Identifica el caso en SALVIA. Se revisa si ya existe otro caso con este documento." },
      { id: "ap_fecha_hecho", label: "Fecha del hecho", tipo: "date", requerido: true },
      { id: "ap_departamento", label: "Departamento donde ocurrió", tipo: "dropdown", requerido: true, catalogo: "departamentos" },
      { id: "ap_municipio", label: "Municipio donde ocurrió", tipo: "dropdown", requerido: true, catalogo: "municipios", depende: "ap_departamento" },
    ],
  },
  {
    id: "ap_contacto",
    titulo: "Contacto de la familia",
    campos: [
      { id: "ap_contacto_nombre", label: "Nombre de la persona de contacto", tipo: "text", requerido: true },
      { id: "ap_contacto_parentesco", label: "Parentesco o vínculo con la víctima", tipo: "dropdown", requerido: true, opciones: PARENTESCOS },
      { id: "ap_contacto_telefono", label: "Teléfono de contacto", tipo: "text", requerido: true },
      { id: "ap_contacto_telefono2", label: "Segundo teléfono (si existe)", tipo: "text", requerido: false },
      { id: "ap_contacto_horario", label: "Mejor momento para llamar", tipo: "single", requerido: false, opciones: ["Mañana", "Tarde", "Noche", "Cualquier momento"] },
    ],
  },
  {
    id: "ap_hechos",
    titulo: "Hechos y alertas",
    campos: [
      { id: "ap_descripcion", label: "Descripción breve de los hechos", tipo: "text", largo: true, requerido: true },
      { id: "ap_ninos", label: "¿Hay niñas, niños o adolescentes que quedaron a cargo de la familia?", tipo: "single", requerido: true, opciones: SI_NO_NS },
      { id: "ap_riesgo", label: "¿La familia enfrenta un riesgo inmediato?", tipo: "single", requerido: true, opciones: SI_NO_NS },
      { id: "ap_riesgo_detalle", label: "Describa el riesgo", tipo: "text", largo: true, requerido: true,
        condicional: { campo: "ap_riesgo", igual: "Sí" } },
      { id: "ap_entidades", label: "Entidades que ya tienen conocimiento del caso", tipo: "multiple", requerido: false, opciones: ENTIDADES,
        exclusivas: ["Ninguna"] },
      { id: "ap_observaciones", label: "Observaciones del Agente Integral", tipo: "text", largo: true, requerido: false },
    ],
  },
];

export const CAMPOS_APERTURA = GRUPOS_APERTURA.flatMap((g) => g.campos);

/** Datos mínimos que revisa la supervisión antes de asignar (N-07). Cada ítem se evalúa solo con lo que hay en la apertura. */
export const CRITERIOS_VALIDACION = [
  { id: "documento", etiqueta: "Documento de la víctima registrado", ok: (v) => !!v.ap_numero_documento && String(v.ap_numero_documento).replace(/\D/g, "").length >= 5 },
  { id: "fecha", etiqueta: "Fecha del hecho válida (no es futura)", ok: (v) => !!v.ap_fecha_hecho && v.ap_fecha_hecho <= new Date().toISOString().slice(0, 10) },
  { id: "lugar", etiqueta: "Departamento y municipio del hecho", ok: (v) => !!v.ap_departamento && !!v.ap_municipio },
  { id: "contacto", etiqueta: "Persona y teléfono de contacto de la familia", ok: (v) => !!v.ap_contacto_nombre && String(v.ap_contacto_telefono || "").replace(/\D/g, "").length >= 7 },
  { id: "descripcion", etiqueta: "Descripción de los hechos suficiente (40 caracteres o más)", ok: (v) => (v.ap_descripcion || "").trim().length >= 40 },
  { id: "alertas", etiqueta: "Alertas de riesgo y de niñas, niños y adolescentes respondidas", ok: (v) => !!v.ap_riesgo && !!v.ap_ninos },
];

export const MOTIVOS_DESCARTE = [
  "Duplicado de un caso o reporte existente",
  "No corresponde a un feminicidio (otra forma de violencia)",
  "Información insuficiente y no se pudo ampliar",
  "Otro motivo",
];
