export const SECCIONES_SESION = [
  // ── 1. Información de la sesión ──────────────────────────────────────────
  {
    id: "info_sesion",
    titulo: "Información de la sesión",
    descripcion: "Datos básicos sobre cómo se realizó la sesión",
    campos: [
      {
        id: "fecha_sesion",
        tipo: "date",
        label: "Fecha de la sesión",
        requerido: true,
      },
      {
        id: "duracion",
        tipo: "single",
        label: "Duración aproximada",
        opciones: ["Menos de 30 min", "30–45 min", "45–60 min", "60–90 min", "Más de 90 min"],
        requerido: true,
      },
      {
        id: "modalidad",
        tipo: "single",
        label: "Modalidad",
        opciones: ["Telefónica", "Presencial", "Virtual (videollamada)"],
        requerido: true,
      },
      {
        id: "respondiente",
        tipo: "single",
        label: "¿Con quién se realizó la sesión?",
        opciones: [
          "Directamente con la paciente",
          "Contacto indirecto — familiar o persona conocida",
        ],
        requerido: true,
      },
    ],
  },

  // ── 2. Conductas suicidas ────────────────────────────────────────────────
  {
    id: "conductas_suicidas",
    titulo: "Conductas suicidas",
    descripcion: "Identificación y registro de conductas suicidas durante la sesión",
    campos: [
      {
        id: "hay_conductas_suicidas",
        tipo: "boolean",
        label: "¿Se identificaron conductas suicidas durante esta sesión?",
        requerido: true,
      },
      {
        id: "tipo_conducta_suicida",
        tipo: "multiple",
        label: "Tipo de conducta identificada",
        opciones: [
          "Ideación suicida pasiva",
          "Ideación suicida activa con plan",
          "Intento de suicidio reciente",
          "Autolesión sin intención suicida",
          "Amenaza de suicidio",
        ],
        requerido: true,
        condicional: { campo: "hay_conductas_suicidas", valor: true },
      },
      {
        id: "descripcion_conducta_suicida",
        tipo: "text",
        label: "Descripción de la conducta suicida",
        placeholder: "Describa el contexto, factores desencadenantes y nivel de riesgo observado…",
        multiline: true,
        requerido: true,
        condicional: { campo: "hay_conductas_suicidas", valor: true },
      },
      {
        id: "activo_protocolo_crisis",
        tipo: "boolean",
        label: "¿Se activó protocolo de intervención en crisis?",
        requerido: true,
        condicional: { campo: "hay_conductas_suicidas", valor: true },
      },
      {
        id: "acciones_protocolo",
        tipo: "text",
        label: "Acciones tomadas en el protocolo de crisis",
        multiline: true,
        requerido: true,
        condicional: { campo: "activo_protocolo_crisis", valor: true },
      },
    ],
  },

  // ── 3. Nuevos hechos de violencia ────────────────────────────────────────
  {
    id: "hechos_violencia",
    titulo: "Hechos de violencia",
    descripcion: "Registro de nuevos hechos de violencia desde la última sesión",
    campos: [
      {
        id: "nuevos_hechos",
        tipo: "boolean",
        label: "¿Se presentaron nuevos hechos de violencia desde la última sesión?",
        requerido: true,
      },
      {
        id: "tipos_violencia",
        tipo: "multiple",
        label: "Tipos de violencia reportados",
        opciones: [
          "Física",
          "Psicológica / emocional",
          "Sexual",
          "Económica / patrimonial",
          "Feminicida",
        ],
        requerido: true,
        condicional: { campo: "nuevos_hechos", valor: true },
      },
      {
        id: "descripcion_hechos",
        tipo: "text",
        label: "Descripción de los hechos (Tiempo / Modo / Lugar)",
        multiline: true,
        requerido: true,
        condicional: { campo: "nuevos_hechos", valor: true },
      },
      {
        id: "agresor_activo",
        tipo: "boolean",
        label: "¿El agresor sigue activo o en contacto con la paciente?",
        requerido: true,
        condicional: { campo: "nuevos_hechos", valor: true },
      },
    ],
  },

  // ── 4. Riesgo inminente ──────────────────────────────────────────────────
  {
    id: "riesgo_inminente",
    titulo: "Riesgo inminente",
    descripcion: "Evaluación del nivel de riesgo actual de la paciente",
    campos: [
      {
        id: "hay_riesgo_inminente",
        tipo: "boolean",
        label: "¿Se identificó riesgo inminente para la integridad o vida de la paciente?",
        requerido: true,
      },
      {
        id: "descripcion_riesgo",
        tipo: "text",
        label: "Descripción del riesgo inminente",
        placeholder: "Señales de alerta identificadas, contexto, factores agravantes…",
        multiline: true,
        requerido: true,
        condicional: { campo: "hay_riesgo_inminente", valor: true },
      },
      {
        id: "acciones_riesgo",
        tipo: "multiple",
        label: "Acciones tomadas ante el riesgo inminente",
        opciones: [
          "Coordinación con equipo Medidas de Emergencia",
          "Notificación a supervisora",
          "Alerta a Policía / autoridades",
          "Plan de seguridad acordado con la paciente",
          "Derivación urgente a salud mental",
          "Otra acción",
        ],
        requerido: true,
        condicional: { campo: "hay_riesgo_inminente", valor: true },
      },
    ],
  },

  // ── 5. Notas de la sesión (privado) ─────────────────────────────────────
  {
    id: "notas_sesion",
    titulo: "Notas de la sesión",
    descripcion: "Información clínica — solo visible para el equipo psicosocial",
    privado: true,
    campos: [
      {
        id: "comentarios_sesion",
        tipo: "text",
        label: "Comentarios y observaciones clínicas",
        placeholder: "Resumen de la sesión, estado emocional de la paciente, temáticas abordadas…",
        multiline: true,
        requerido: true,
      },
      {
        id: "avances_identificados",
        tipo: "text",
        label: "Avances identificados",
        placeholder: "Recursos, fortalezas y cambios positivos observados en la paciente…",
        multiline: true,
        requerido: false,
      },
      {
        id: "proximos_pasos",
        tipo: "text",
        label: "Próximos pasos y plan para la siguiente sesión",
        placeholder: "Objetivos terapéuticos, tareas acordadas, temas a retomar…",
        multiline: true,
        requerido: false,
      },
    ],
  },

  // ── 6. Cierre de remisión ────────────────────────────────────────────────
  {
    id: "cierre_remision",
    titulo: "Cierre de remisión",
    descripcion: "Determina si la remisión continúa activa o se cierra al final de esta sesión",
    campos: [
      {
        id: "cerrar_remision",
        tipo: "boolean",
        label: "¿Desea cerrar la remisión al finalizar esta sesión?",
        requerido: true,
      },
      {
        id: "motivo_cierre",
        tipo: "single",
        label: "Motivo del cierre",
        opciones: [
          "Proceso de atención psicosocial completado (≥ 4 sesiones)",
          "La paciente recibe atención psicológica por otro lado",
          "La paciente no desea continuar el proceso",
          "No fue posible establecer contacto efectivo (ciclos 3×3 agotados)",
          "Otro motivo",
        ],
        requerido: true,
        condicional: { campo: "cerrar_remision", valor: true },
      },
      {
        id: "observaciones_cierre",
        tipo: "text",
        label: "Observaciones del cierre",
        placeholder: "Información relevante para el cierre del proceso…",
        multiline: true,
        requerido: false,
        condicional: { campo: "cerrar_remision", valor: true },
      },
    ],
  },
];
