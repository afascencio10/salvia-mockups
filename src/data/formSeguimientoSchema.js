const PROFESIONALES = [
  "Ana María Mojica Quiroz",
  "Andres Eduardo Barbosa Deaquiz",
  "Andres Felipe Suarez Cabra",
  "Azul Escarlata Montes",
  "Cristian Alexander Rodriguez Alarcon",
  "Daniel Esteban Acosta Rodríguez",
  "Daniel Martinez",
  "Dayan Vargas Sánchez",
  "José Felipe Calixto",
  "Luz Virginia Gomez Morales",
  "Tatiana Geraldine Montalván Caicedo",
];

const ENTIDADES_POR_SECTOR = {
  "Salud": [
    "EPS",
    "Hospital / Clínica",
    "Centro de Salud",
    "IPS",
    "Secretaría de Salud",
  ],
  "Justicia": [
    "Fiscalía General de la Nación",
    "Juzgado",
    "Comisaría de Familia",
    "Policía Nacional",
    "Defensoría del Pueblo",
  ],
  "Protección": [
    "ICBF",
    "Comisaría de Familia",
    "Personería Municipal",
    "Policía Nacional",
    "Alcaldía Municipal",
  ],
};

const BARRERAS_POR_SECTOR = {
  "Salud": [
    "No Aplica",
    "Atención en salud no centrada en cosmovisiones y prácticas culturales propias",
    "Demoras en asignación de citas y continuidad de tratamientos",
    "Dificultades de aseguramiento o afiliación en salud",
    "Exigencia indebida para realizar procedimientos a persona con discapacidad",
    "Falla en la calidad del servicio de urgencias",
    "Falta de activación de protocolos para ataque con agentes químicos",
    "Falta de activación de protocolos para violencia sexual",
    "Negación en los servicios de urgencias",
    "Negación o imposición de procedimiento a personas con diversidad sexual",
    "Negativa en el acceso a la Interrupción Voluntaria del Embarazo (IVE)",
    "Otras barreras en salud",
  ],
  "Justicia": [
    "No Aplica",
    "Ausencia de representación judicial",
    "Cargas probatorias injustificadas o excesivas",
    "Demoras y dificultades en la valoración medicolegal",
    "Dilación en la recepción",
    "Falta de celeridad en la investigación",
    "Falta de entrega de información y documentación",
    "Falta de protección en la divulgación de información confidencial del proceso de denuncia",
    "Formalismo excesivo",
    "Incumplimiento de órdenes judiciales",
    "Medidas preventivas de libertad que ponen en riesgo la vida de la mujer y su núcleo familiar",
    "Negativa para recibir la denuncia",
    "Otras barreras en justicia",
    "Riesgo de vencimiento de términos",
    "Tipificación errónea del delito",
    "Traslado inadecuado del caso",
    "Vacíos legales y definiciones restrictivas",
  ],
  "Protección": [
    "No Aplica",
    "Demora o ausencia en la activación de medidas de atención integral",
    "Demoras en la emisión de medidas de protección urgentes",
    "Dilación para obtener la medida de protección definitiva",
    "Divulgación de información confidencial del proceso de denuncia",
    "Exigencia de confrontación directa con el agresor",
    "Fallas en la valoración del riesgo",
    "Falta de seguimiento institucional a las órdenes de protección",
    "Incumplimiento de medidas de protección sin consecuencias",
    "Medidas de protección ineficaces",
    "Otras barreras en protección",
    "Problemas en la notificación y recolección de datos",
  ],
};

export const SECCIONES_FORM = [
  // ── 1. Inicio de Seguimiento ─────────────────────────────────────────────
  {
    id: "inicio_seguimiento",
    titulo: "Inicio de Seguimiento",
    descripcion: "Información básica sobre cómo se realizó el seguimiento",
    campos: [
      {
        id: "nivel_riesgo_registro",
        tipo: "single",
        label: "¿Cuál fue el nivel de riesgo identificado en el registro?",
        opciones: ["Extremo", "Alto", "Moderado", "Bajo", "Sin Riesgo"],
        requerido: true,
      },
      {
        id: "equipo_atencion",
        tipo: "single",
        label: "Equipo que realiza la atención",
        opciones: ["Agente Integral", "Riesgo de Feminicidio", "Seguimiento General", "Notificación Salvia", "Psicosocial", "Masculinidades"],
        requerido: true,
      },
      {
        id: "nombre_profesional",
        tipo: "dropdown",
        label: "Nombre del profesional que realiza la atención",
        opciones: PROFESIONALES,
        requerido: true,
      },
      {
        id: "efectividad_llamada",
        tipo: "single",
        label: "Efectividad de la llamada",
        opciones: [
          "Llamada Efectiva - Se logra comunicación",
          "Llamada NO efectiva - NO hay comunicación",
        ],
        requerido: true,
      },
      {
        id: "numero_seguimiento",
        tipo: "single",
        label: "¿Qué número de seguimiento está registrando?",
        opciones: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
        requerido: true,
      },
    ],
  },

  // ── 2. Valoración del Riesgo ─────────────────────────────────────────────
  {
    id: "valoracion_riesgo",
    titulo: "Valoración del Riesgo",
    descripcion: "Evaluación de nuevos hechos y respondiente del seguimiento",
    campos: [
      {
        id: "respondiente",
        tipo: "single",
        label: "Respondiente del seguimiento",
        opciones: [
          "Contacto con la víctima",
          "Contacto indirecto - Familiar o persona conocida",
          "Contacto Con Institución",
        ],
        requerido: true,
      },
      {
        id: "nuevos_hechos_violencia",
        tipo: "boolean",
        label: "¿Se han presentado nuevos hechos de violencia desde el último seguimiento?",
        requerido: true,
      },
      {
        id: "descripcion_hechos_violencia",
        tipo: "text",
        label: "Descripción de nuevos hechos de violencia (Tiempo/Modo/Lugar)",
        multiline: true,
        requerido: true,
        condicional: { campo: "nuevos_hechos_violencia", valor: true },
      },
    ],
  },

  // ── 3. Seguimiento de Caso ───────────────────────────────────────────────
  {
    id: "seguimiento_caso",
    titulo: "Seguimiento de Caso",
    descripcion: "Gestión realizada y variaciones identificadas en el caso",
    campos: [
      {
        id: "info_psicosocial",
        tipo: "text",
        label: "Información psicosocial: información de contexto del caso relevante para el seguimiento que haya identificado",
        multiline: true,
        requerido: true,
      },
      {
        id: "gestion_realizada",
        tipo: "text",
        label: "Gestión realizada en el seguimiento: acciones realizadas sobre la ruta, a nivel psicosocial, medidas de emergencia, entre otros",
        multiline: true,
        requerido: true,
      },
      {
        id: "variacion_riesgo",
        tipo: "boolean",
        label: "¿Hubo variación en el nivel de riesgo desde el último seguimiento?",
        requerido: true,
      },
      {
        id: "descripcion_variacion_riesgo",
        tipo: "text",
        label: "Describa la variación del riesgo",
        placeholder: "Registrar si el riesgo aumentó o disminuyó, señales de alerta, cambios en el contexto o en la respuesta institucional que influyeron.",
        multiline: true,
        requerido: true,
        condicional: { campo: "variacion_riesgo", valor: true },
      },
      {
        id: "necesidades_derivacion",
        tipo: "boolean",
        label: "Durante la atención se han generado necesidades inmediatas que requieran derivación a los equipos Salvia",
        requerido: true,
      },
      {
        id: "equipos_derivacion",
        tipo: "multiple",
        label: "¿Cuáles equipos?",
        opciones: ["Medidas de Emergencia", "Atención Psicosocial", "Estabilización"],
        requerido: true,
        condicional: { campo: "necesidades_derivacion", valor: true },
      },
      {
        id: "medidas_emergencia",
        tipo: "multiple",
        label: "¿Cuáles medidas de emergencia?",
        opciones: ["Alojamiento", "Transporte", "Alimentación", "Vestuario", "Apoyo psicosocial", "Otras ME"],
        requerido: true,
        condicional: { campo: "equipos_derivacion", operador: "incluye", valor: "Medidas de Emergencia" },
      },
      {
        id: "ajuste_plan_accion",
        tipo: "text",
        label: "Si se realizó el ajuste del plan de acción, describa o explique el ajuste",
        placeholder: "Si NO realizó ajuste escriba \"N/A\"",
        multiline: true,
        requerido: true,
      },
    ],
  },

  // ── 4. Seguimiento a Barreras Activas ───────────────────────────────────
  {
    id: "seguimiento_barreras",
    titulo: "Seguimiento a Barreras Activas",
    descripcion: "Actualización del estado de las barreras identificadas en seguimientos anteriores",
    campos: [
      {
        id: "barreras_activas_list",
        tipo: "repeater",
        label: "Barreras",
        botonAgregar: "+ Agregar barrera activa",
        campos: [
          {
            id: "novedades_barrera",
            tipo: "text",
            label: "Describir las novedades de la barrera",
            multiline: true,
            requerido: true,
          },
          {
            id: "alerta_barrera",
            tipo: "boolean",
            label: "¿Se genera Alerta por Barrera?",
            requerido: true,
          },
          {
            id: "gestion_seguimiento",
            tipo: "single",
            label: "Gestión que se hace a la barrera",
            opciones: [
              "Guiar a la víctima para que gestione la barrera",
              "Llamada a entidad que presentó la barrera",
              "Oficio a entidad que presentó la barrera",
            ],
            requerido: true,
          },
          {
            id: "acciones_alerta",
            tipo: "multiple",
            label: "Acciones adicionales por alerta",
            opciones: [
              "Activar Enlace Territorial",
              "Oficio a Mecanismo Articulador",
            ],
            requerido: true,
            condicional: { campo: "alerta_barrera", valor: true },
          },
          {
            id: "cierre_barrera",
            tipo: "boolean",
            label: "¿Se cierra la barrera?",
            requerido: true,
          },
        ],
      },
    ],
  },

  // ── 5. Identificación de Barreras ────────────────────────────────────────
  {
    id: "identificacion_barreras",
    titulo: "Identificación de Barreras",
    descripcion: "Registro de barreras institucionales identificadas durante el seguimiento",
    campos: [
      {
        id: "barreras_list",
        tipo: "repeater",
        label: "Barreras",
        botonAgregar: "+ Agregar barrera",
        campos: [
          {
            id: "sector",
            tipo: "dropdown",
            label: "Sector de la barrera",
            opciones: ["Salud", "Justicia", "Protección"],
            requerido: true,
          },
          {
            id: "entidad",
            tipo: "dropdown",
            label: "Entidad que presentó la barrera",
            requerido: true,
            opcionesDinamicas: {
              campoDependiente: "sector",
              mapa: ENTIDADES_POR_SECTOR,
            },
          },
          {
            id: "barreras_sector",
            tipo: "multiple",
            label: "Barreras identificadas en este sector",
            requerido: true,
            opcionesDinamicas: {
              campoDependiente: "sector",
              mapa: BARRERAS_POR_SECTOR,
            },
          },
          {
            id: "gestion_barrera",
            tipo: "single",
            label: "Gestión que se hace a la barrera",
            opciones: [
              "Guiar a la víctima para que gestione la barrera",
              "Llamada a entidad que presentó la barrera",
              "Oficio a entidad que presentó la barrera",
            ],
            requerido: true,
          },
        ],
      },
    ],
  },

  // ── 5. Empalme de Seguimiento ────────────────────────────────────────────
  {
    id: "empalme_seguimiento",
    titulo: "Empalme de Seguimiento",
    descripcion: "Registro de empalme y riesgo inminente",
    campos: [
      {
        id: "realiza_empalme",
        tipo: "boolean",
        label: "Se realiza empalme del seguimiento",
        requerido: true,
      },
      {
        id: "riesgo_inminente",
        tipo: "single",
        label: "¿Este seguimiento es de riesgo inminente?",
        opciones: [
          "No",
          "Sí. Pero NO tiene registro y requiere seguimiento en 4 horas",
          "Sí. Pero NO tiene registro y requiere seguimiento en 8 horas",
          "Sí. Se hizo registro y requiere seguimiento en 4 horas",
          "Sí. Se hizo registro y requiere seguimiento en 8 horas",
        ],
        requerido: true,
        condicional: { campo: "realiza_empalme", valor: true },
      },
      {
        id: "fecha_hora_accion",
        tipo: "datetime",
        label: "Fecha y hora de la acción a realizar",
        requerido: true,
        condicional: { campo: "realiza_empalme", valor: true },
      },
      {
        id: "equipo_empalme",
        tipo: "single",
        label: "Equipo que realiza la atención",
        opciones: ["Riesgo de Feminicidio", "Seguimiento General", "Agente Integral"],
        requerido: true,
        condicional: { campo: "realiza_empalme", valor: true },
      },
      {
        id: "profesional_empalme",
        tipo: "dropdown",
        label: "Nombre del profesional para empalme",
        opciones: PROFESIONALES,
        requerido: true,
        condicional: { campo: "realiza_empalme", valor: true },
      },
    ],
  },
];
