// ─────────────────────────────────────────────────────────────────────────────
// PRIMER CONTACTO
// ─────────────────────────────────────────────────────────────────────────────
const SCHEMA_PRIMER_CONTACTO = [
  {
    id: "datos_generales",
    titulo: "Datos generales",
    campos: [
      {
        id: "tipo_atencion",
        tipo: "single",
        label: "¿La atención es individual o en dupla?",
        opciones: ["Individual", "Dupla"],
        requerido: true,
      },
      {
        id: "numero_dupla",
        tipo: "single",
        label: "Seleccionar número de dupla",
        opciones: ["Dupla 1", "Dupla 2", "Dupla 3", "Dupla 4"],
        requerido: true,
        condicional: { campo: "tipo_atencion", valor: "Dupla" },
      },
      {
        id: "llamada_efectiva",
        tipo: "boolean",
        label: "¿La llamada fue efectiva?",
        requerido: true,
      },
      {
        id: "observaciones_no_efectiva",
        tipo: "text",
        label: "Observaciones",
        placeholder: "Describe por qué no fue posible establecer el contacto…",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: false },
      },
    ],
  },
  {
    id: "seguridad",
    titulo: "Seguridad",
    campos: [
      {
        id: "lugar_seguro",
        tipo: "boolean",
        label: "¿Se encuentra en un lugar seguro?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "riesgo_inminente",
        tipo: "boolean",
        label: "¿Se encuentra en riesgo inminente?",
        requerido: true,
        condicional: { campo: "lugar_seguro", valor: false },
      },
      {
        id: "acciones_riesgo_inminente",
        tipo: "text",
        label: "Describa las acciones realizadas ante la situación de riesgo inminente",
        multiline: true,
        requerido: true,
        condicional: { campo: "riesgo_inminente", valor: true },
      },
    ],
  },
  {
    id: "voluntariedad",
    titulo: "Voluntariedad y orientación",
    campos: [
      {
        id: "voluntariedad_atencion",
        tipo: "boolean",
        label: "¿Hay voluntariedad para la atención?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "plan_orientacion",
        tipo: "multiple",
        label: "Plan de orientación",
        opciones: [
          "Enrutamiento",
          "Activación de ruta",
          "Seguimiento",
          "Medidas de emergencia",
          "Plan de estabilización",
        ],
        requerido: false,
        condicional: { campo: "voluntariedad_atencion", valor: true },
      },
      {
        id: "compromisos",
        tipo: "text",
        label: "Compromisos",
        multiline: true,
        requerido: true,
        condicional: { campo: "voluntariedad_atencion", valor: true },
      },
      {
        id: "fecha_proxima_atencion",
        tipo: "date",
        label: "Fecha próxima atención",
        requerido: true,
        condicional: { campo: "voluntariedad_atencion", valor: true },
      },
      {
        id: "observaciones",
        tipo: "text",
        label: "Observaciones",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// PRIMERA ATENCIÓN
// ─────────────────────────────────────────────────────────────────────────────
const TEXTO_CONSENTIMIENTO = `CONSENTIMIENTO/DESISTIMIENTO INFORMADO PARA LA ATENCIÓN PSICOSOCIAL EN LA LÍNEA 155

Por medio de este documento se establecen los términos de confidencialidad, los riesgos, las excepciones de esta y los derechos de la persona usuaria durante las conversaciones que se sostengan en el marco de la atención psicosocial telefónica de la Línea 155 SALVIA.

1) Es un espacio individual gratuito que tiene como objetivo propiciar una reflexión sobre las violencias que enfrentan las mujeres y personas no binarias, en donde se pueda reconocer e identificar el impacto emocional y relacional que tienen estas.
2) Durante el proceso de atención pueden surgir momentos o temas que despierten emociones intensas, entre estos tristeza o malestar físico.
3) No se hará con el objetivo de diagnosticarle alguna afectación en su salud emocional.
4) Se entenderá que sólo usted conoce completamente su propia situación, la profesional psicosocial le acompañará para definir estrategias que favorezcan una vida libre de violencias.
5) Durante las sesiones se realizarán preguntas que nos permitan identificar sus necesidades.
6) Se realizará un máximo de cuatro sesiones de atención psicosocial telefónica de una hora c/u.
7) La información que brinde se usará para hacer seguimiento a su proceso, mejorar la atención para Ud y otras mujeres.
8) De acuerdo con la Ley 1090 de 2006 y Ley 53 de 1977, la información recolectada durante los espacios de atención psicosocial podrá ser compartida en casos de proceso judicial o riesgo inminente para la integridad de usted o de otra persona.

¿Manifiesta que ha entendido la información que se le ha comunicado y acepta participar en el proceso de atención psicosocial?`;

const SCHEMA_PRIMERA_ATENCION = [
  {
    id: "datos_generales",
    titulo: "Datos generales",
    campos: [
      {
        id: "tipo_atencion",
        tipo: "single",
        label: "¿La atención es individual o en dupla?",
        opciones: ["Individual", "Dupla"],
        requerido: true,
      },
      {
        id: "numero_dupla",
        tipo: "single",
        label: "Seleccionar número de dupla",
        opciones: ["Dupla 1", "Dupla 2", "Dupla 3", "Dupla 4"],
        requerido: true,
        condicional: { campo: "tipo_atencion", valor: "Dupla" },
      },
      {
        id: "llamada_efectiva",
        tipo: "boolean",
        label: "¿La llamada fue efectiva?",
        requerido: true,
      },
      {
        id: "observaciones_no_efectiva",
        tipo: "text",
        label: "Observaciones",
        placeholder: "Describe por qué no fue posible establecer el contacto…",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: false },
      },
    ],
  },
  {
    id: "seguridad_ajustes",
    titulo: "Seguridad y ajustes",
    campos: [
      {
        id: "lugar_seguro",
        tipo: "boolean",
        label: "¿Se encuentra en un lugar seguro?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "riesgo_inminente",
        tipo: "boolean",
        label: "¿Se encuentra en riesgo inminente?",
        requerido: true,
        condicional: { campo: "lugar_seguro", valor: false },
      },
      {
        id: "acciones_riesgo_inminente",
        tipo: "text",
        label: "Describa las acciones realizadas ante la situación de riesgo inminente",
        multiline: true,
        requerido: true,
        condicional: { campo: "riesgo_inminente", valor: true },
      },
      {
        id: "ajuste_razonable",
        tipo: "boolean",
        label: "¿Requiere de algún ajuste razonable en el marco de la atención a su caso de VBG y/o VpP?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "requiere_interprete",
        tipo: "boolean",
        label: "¿Requiere intérprete de idiomas y/o traducción en otra lengua distinta al español?",
        requerido: true,
        condicional: { campo: "ajuste_razonable", valor: true },
      },
    ],
  },
  {
    id: "consentimiento",
    titulo: "Consentimiento informado",
    privado: true,
    campos: [
      {
        id: "texto_consentimiento",
        tipo: "info",
        label: TEXTO_CONSENTIMIENTO,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "consentimiento_acepta",
        tipo: "boolean",
        label: "¿Manifiesta que ha entendido la información y acepta participar en el proceso de atención psicosocial?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "consentimiento_persona_apoyo",
        tipo: "boolean",
        label: "Confirmación consentimiento persona de apoyo: ¿acepta los términos de confidencialidad y reserva descritos en este documento?",
        requerido: true,
        condicional: { campo: "requiere_interprete", valor: true },
      },
      {
        id: "consentimiento_contacto_posterior",
        tipo: "boolean",
        label: "¿La persona da su consentimiento para ser contactada de manera posterior con el fin de evaluar la calidad del servicio?",
        requerido: true,
        condicional: { campo: "consentimiento_acepta", valor: true },
      },
    ],
  },
  {
    id: "conducta_y_contenido",
    titulo: "Conducta suicida y contenido",
    privado: true,
    campos: [
      {
        id: "conducta_suicida",
        tipo: "boolean",
        label: "¿Ingresa por conducta suicida asociada a VBG o VpP?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "tipo_conducta_suicida",
        tipo: "single",
        label: "Tipo de conducta suicida",
        opciones: ["Ideación", "Amenaza", "Intento"],
        requerido: false,
        condicional: { campo: "conducta_suicida", valor: true },
      },
      {
        id: "nuevos_hechos",
        tipo: "boolean",
        label: "¿Se reportan nuevos hechos de violencia?",
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "descripcion_nuevos_hechos",
        tipo: "text",
        label: "Descripción de los nuevos hechos",
        multiline: true,
        requerido: false,
        condicional: { campo: "nuevos_hechos", valor: true },
      },
      {
        id: "contenido_atencion",
        tipo: "text",
        label: "Contenido de la atención",
        multiline: true,
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
    ],
  },
  {
    id: "plan_compromisos",
    titulo: "Plan y compromisos",
    campos: [
      {
        id: "plan_orientacion",
        tipo: "multiple",
        label: "Plan de orientación",
        opciones: [
          "Enrutamiento",
          "Activación de ruta",
          "Seguimiento",
          "Medidas de emergencia",
          "Plan de estabilización",
        ],
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "plan_trabajo",
        tipo: "text",
        label: "Plan de trabajo y recomendaciones",
        multiline: true,
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "compromisos",
        tipo: "text",
        label: "Compromisos",
        multiline: true,
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "fecha_proxima_atencion",
        tipo: "date",
        label: "Fecha próxima atención",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "observaciones",
        tipo: "text",
        label: "Observaciones",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// SEGUIMIENTO
// ─────────────────────────────────────────────────────────────────────────────
const SCHEMA_SEGUIMIENTO = [
  {
    id: "llamada_seguridad",
    titulo: "Llamada y seguridad",
    campos: [
      {
        id: "llamada_efectiva",
        tipo: "boolean",
        label: "¿La llamada fue efectiva?",
        requerido: true,
      },
      {
        id: "observaciones_no_efectiva",
        tipo: "text",
        label: "Observaciones",
        placeholder: "Describe por qué no fue posible establecer el contacto…",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: false },
      },
      {
        id: "lugar_seguro",
        tipo: "boolean",
        label: "¿Se encuentra en un lugar seguro?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "riesgo_inminente",
        tipo: "boolean",
        label: "¿Se encuentra en riesgo inminente?",
        requerido: true,
        condicional: { campo: "lugar_seguro", valor: false },
      },
      {
        id: "acciones_riesgo_inminente",
        tipo: "text",
        label: "Describa las acciones realizadas ante la situación de riesgo inminente",
        multiline: true,
        requerido: true,
        condicional: { campo: "riesgo_inminente", valor: true },
      },
    ],
  },
  {
    id: "contenido",
    titulo: "Contenido de la atención",
    privado: true,
    campos: [
      {
        id: "nuevos_hechos",
        tipo: "boolean",
        label: "¿Se reportan nuevos hechos de violencia?",
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "descripcion_nuevos_hechos",
        tipo: "text",
        label: "Descripción de los nuevos hechos",
        multiline: true,
        requerido: false,
        condicional: { campo: "nuevos_hechos", valor: true },
      },
      {
        id: "contenido_atencion",
        tipo: "text",
        label: "Contenido de la atención",
        multiline: true,
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
    ],
  },
  {
    id: "plan_compromisos",
    titulo: "Plan y compromisos",
    campos: [
      {
        id: "plan_orientacion",
        tipo: "multiple",
        label: "Plan de orientación",
        opciones: [
          "Enrutamiento",
          "Activación de ruta",
          "Seguimiento",
          "Medidas de emergencia",
          "Plan de estabilización",
        ],
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "compromisos",
        tipo: "text",
        label: "Compromisos",
        multiline: true,
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "fecha_proxima_atencion",
        tipo: "date",
        label: "Fecha próxima atención",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "observaciones",
        tipo: "text",
        label: "Observaciones",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
    ],
  },
  {
    id: "cierre_opcional",
    titulo: "¿Deseas cerrar el caso?",
    campos: [
      {
        id: "cerrar_remision",
        tipo: "boolean",
        label: "¿Deseas concluir el ciclo de acompañamiento psicosocial con esta sesión?",
        requerido: false,
      },
      {
        id: "motivo_cierre",
        tipo: "single",
        label: "Motivo de conclusión",
        opciones: [
          "Cumplimiento de objetivos",
          "Cumplimiento esquema",
          "No consentimiento",
          "Imposibilidad del contacto (3×3)",
          "Desistimiento del proceso",
        ],
        requerido: true,
        condicional: { campo: "cerrar_remision", valor: true },
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// CIERRE
// ─────────────────────────────────────────────────────────────────────────────
const SCHEMA_CIERRE = [
  {
    id: "datos_cierre",
    titulo: "Datos del cierre",
    campos: [
      {
        id: "llamada_efectiva",
        tipo: "boolean",
        label: "¿La llamada fue efectiva?",
        requerido: true,
      },
      {
        id: "lugar_seguro",
        tipo: "boolean",
        label: "¿Se encuentra en un lugar seguro?",
        requerido: true,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "riesgo_inminente",
        tipo: "boolean",
        label: "¿Se encuentra en riesgo inminente?",
        requerido: true,
        condicional: { campo: "lugar_seguro", valor: false },
      },
      {
        id: "acciones_riesgo_inminente",
        tipo: "text",
        label: "Describa las acciones realizadas ante la situación de riesgo inminente",
        multiline: true,
        requerido: true,
        condicional: { campo: "riesgo_inminente", valor: true },
      },
      {
        id: "motivo_cierre",
        tipo: "single",
        label: "Motivo de cierre",
        opciones: [
          "Cumplimiento de objetivos",
          "Cumplimiento esquema",
          "No consentimiento",
          "Imposibilidad del contacto (3×3)",
          "Desistimiento del proceso",
        ],
        requerido: true,
      },
    ],
  },
  {
    id: "contenido_cierre",
    titulo: "Contenido del cierre",
    privado: true,
    campos: [
      {
        id: "contenido_atencion",
        tipo: "text",
        label: "Contenido de la atención",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "plan_orientacion",
        tipo: "multiple",
        label: "Plan de orientación",
        opciones: [
          "Enrutamiento",
          "Activación de ruta",
          "Seguimiento",
          "Medidas de emergencia",
          "Plan de estabilización",
        ],
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
      {
        id: "temas_trabajados",
        tipo: "text",
        label: "Temas trabajados durante la atención",
        multiline: true,
        requerido: false,
        condicional: { campo: "llamada_efectiva", valor: true },
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────────────────────
export const SCHEMAS_POR_TIPO = {
  "Primer contacto":  SCHEMA_PRIMER_CONTACTO,
  "Primera atención": SCHEMA_PRIMERA_ATENCION,
  "Seguimiento":      SCHEMA_SEGUIMIENTO,
  "Cierre":           SCHEMA_CIERRE,
};

// Fallback para compatibilidad con código existente
export const SECCIONES_SESION = SCHEMA_PRIMERA_ATENCION;
