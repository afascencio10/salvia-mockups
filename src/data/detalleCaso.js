import { casos } from "./casos";

const valoresMockSeg1 = {
  fecha_realizacion: "2026-03-05T10:00",
  contacto_logrado: true,
  medio_contacto: "Llamada telefónica",
  estado_victima: "Estable",
  nivel_riesgo_percibido: "Alto",
  duracion_minutos: "25",
  observaciones_generales: "Víctima reporta situación estable. Se refuerzan medidas de seguridad en el domicilio.",
  tiene_barreras: false,
  barreras_list: [],
  requiere_derivacion: false,
  equipos_derivacion: [],
  notas_derivacion: "",
  nivel_riesgo_actualizado: "Alto",
  proximo_seguimiento: "2026-03-12",
  recomienda_cierre: false,
  motivo_cierre: "",
  observaciones_finales: "Continuar seguimiento semanal.",
};

const valoresMockSeg2 = {
  fecha_realizacion: "2026-03-12T10:00",
  contacto_logrado: true,
  medio_contacto: "Llamada telefónica",
  estado_victima: "En riesgo",
  nivel_riesgo_percibido: "Alto",
  duracion_minutos: "40",
  observaciones_generales: "Se detecta aumento de tensión en el hogar. La víctima reporta episodios de amenaza verbal recientes.",
  tiene_barreras: true,
  barreras_list: [
    { entidad: "Policía", descripcion: "Se negaron a tomar la denuncia alegando que no había evidencia física.", estado_barrera: "Articulando" },
  ],
  requiere_derivacion: true,
  equipos_derivacion: ["Psicosocial"],
  notas_derivacion: "Requiere atención psicológica urgente por aumento de estrés postraumático.",
  nivel_riesgo_actualizado: "Alto",
  proximo_seguimiento: "2026-03-19",
  recomienda_cierre: false,
  motivo_cierre: "",
  observaciones_finales: "Se remite a psicosocial. Monitorear evolución.",
};

export const detallesPorCaso = {
  "SAL-001": {
    derivaciones: {
      medidasEmergencia: [
        { id: 1, descripcion: "Orden de alejamiento solicitada", fecha: "2026-03-02", estado: "Activo" },
        { id: 2, descripcion: "Traslado a casa de acogida", fecha: "2026-03-10", estado: "En proceso" },
      ],
      psicosocial: [
        { id: 1, descripcion: "Sesión de atención psicológica inicial", fecha: "2026-03-05", estado: "Completado" },
        { id: 2, descripcion: "Terapia de seguimiento semanal", fecha: "2026-03-12", estado: "Activo" },
      ],
      estabilizacionSocioeconomica: [
        { id: 1, descripcion: "Orientación para acceso a empleo", fecha: "2026-03-08", estado: "En proceso" },
      ],
      barreras: [
        {
          id: 1,
          sector: "Justicia",
          entidad: "Policía Nacional",
          descripcion: "Negación de recibir denuncia formal",
          fecha: "2026-03-01",
          estado: "Articulando",
          alerta: true,
          tareas: [
            { id: 1, tipo: "Llamada", estado: "Completada", asignadoA: "Agente López", descripcion: "Llamar a la Policía Nacional para exigir recepción de denuncia" },
            { id: 2, tipo: "Oficio a entidad", estado: "En proceso", asignadoA: "Agente Ramírez", descripcion: "Redactar oficio dirigido a la Dirección de la Policía Nacional solicitando recepción formal de la denuncia" },
            { id: 3, tipo: "Oficio a mecanismo articulador", estado: "Pendiente", asignadoA: "Agente López", descripcion: "Enviar oficio a la Defensoría del Pueblo como mecanismo articulador para escalar la situación de negación de denuncia" },
          ],
        },
        {
          id: 2,
          sector: "Salud",
          entidad: "Hospital / Clínica",
          descripcion: "Demora en atención médica urgente",
          fecha: "2026-03-03",
          estado: "Resuelto",
          alerta: false,
          tareas: [],
        },
      ],
    },
    comentariosEquipoTecnico: [
      { id: 2, texto: "Se recomienda priorizar el escalamiento de la barrera con Policía Nacional dado el nivel de riesgo Alto del caso.", fecha: "2026-03-09" },
      { id: 1, texto: "Caso revisado en mesa técnica del 2026-03-02. Se acompaña seguimiento junto con Psicosocial.", fecha: "2026-03-02" },
    ],
    seguimientos: [
      { id: 1, fecha: "2026-03-05", hora: "10:00", agente: "Agente López", ejecutado: true, notas: "Víctima reporta situación estable.", valores: valoresMockSeg1 },
      { id: 2, fecha: "2026-03-12", hora: "10:00", agente: "Agente López", ejecutado: true, notas: "Se detecta aumento de tensión. Se remite a psicosocial.", valores: valoresMockSeg2 },
      { id: 3, fecha: "2026-04-21", hora: "09:00", agente: "Agente López", ejecutado: false, notas: "" },
      { id: 4, fecha: "2026-03-26", hora: "09:00", agente: "Agente López", ejecutado: false, notas: "" },
    ],
    timeline: [
      { id: 1, tipo: "Registro del caso", fecha: "2026-03-01", descripcion: "Caso registrado por Agente López. Nivel de riesgo inicial: Alto.", agente: "Agente López" },
      { id: 2, tipo: "Seguimiento ejecutado", fecha: "2026-03-05", descripcion: "Primer seguimiento realizado. Víctima reporta situación estable.", agente: "Agente López" },
      { id: 3, tipo: "Identificación de barreras", fecha: "2026-03-05", descripcion: "Policía negó recibir denuncia formal. Se inicia articulación.", agente: "Agente López" },
      { id: 4, tipo: "Remisiones a equipos Salvia", fecha: "2026-03-08", descripcion: "Remisión a equipo de estabilización socioeconómica.", agente: "Agente López" },
      { id: 5, tipo: "Seguimiento ejecutado", fecha: "2026-03-12", descripcion: "Segundo seguimiento. Aumento de tensión detectado. Remisión a psicosocial.", agente: "Agente López" },
    ],
  },
  "SAL-002": {
    derivaciones: {
      medidasEmergencia: [
        { id: 1, descripcion: "Traslado a refugio seguro", fecha: "2026-03-06", estado: "Activo" },
      ],
      psicosocial: [
        { id: 1, descripcion: "Evaluación psicológica urgente", fecha: "2026-03-06", estado: "Completado" },
        { id: 2, descripcion: "Acompañamiento psicosocial continuo", fecha: "2026-03-10", estado: "Activo" },
      ],
      estabilizacionSocioeconomica: [],
      barreras: [
        {
          id: 1,
          sector: "Justicia",
          entidad: "Fiscalía General de la Nación",
          descripcion: "Proceso legal demorado sin justificación",
          fecha: "2026-03-07",
          estado: "Articulando",
          alerta: false,
          tareas: [
            { id: 1, estado: "En proceso", asignadoA: "Agente Ramírez", descripcion: "Gestionar con Fiscalía la priorización del caso" },
          ],
        },
      ],
    },
    comentariosEquipoTecnico: [],
    seguimientos: [
      { id: 1, fecha: "2026-03-08", hora: "08:00", agente: "Agente Ramírez", ejecutado: true, notas: "Víctima en refugio. Situación bajo control.",
        valores: {
          fecha_realizacion: "2026-03-08T08:00",
          contacto_logrado: true,
          medio_contacto: "Visita domiciliaria",
          estado_victima: "Estable",
          nivel_riesgo_percibido: "Crítico",
          duracion_minutos: "60",
          observaciones_generales: "Víctima en refugio, estable emocionalmente. Acompañada por equipo psicosocial.",
          tiene_barreras: true,
          barreras_list: [{ entidad: "Fiscalía", descripcion: "Proceso legal demorado sin justificación.", estado_barrera: "Articulando" }],
          requiere_derivacion: true,
          equipos_derivacion: ["Medidas de Emergencia", "Psicosocial"],
          notas_derivacion: "Continuar acompañamiento psicosocial y medidas de protección.",
          nivel_riesgo_actualizado: "Crítico",
          proximo_seguimiento: "2026-03-15",
          recomienda_cierre: false,
          motivo_cierre: "",
          observaciones_finales: "Mantener nivel de alerta máximo.",
        },
      },
      { id: 2, fecha: "2026-03-15", hora: "08:00", agente: "Agente Ramírez", ejecutado: false, notas: "" },
    ],
    timeline: [
      { id: 1, tipo: "Registro del caso", fecha: "2026-03-05", descripcion: "Caso registrado con nivel crítico. 5 denuncias previas.", agente: "Agente Ramírez" },
      { id: 2, tipo: "Remisiones a equipos Salvia", fecha: "2026-03-06", descripcion: "Remisión urgente a Medidas de Emergencia y Psicosocial.", agente: "Agente Ramírez" },
      { id: 3, tipo: "Seguimiento ejecutado", fecha: "2026-03-08", descripcion: "Primer seguimiento post-refugio. Víctima reporta mejoría.", agente: "Agente Ramírez" },
    ],
  },
};

export const generarDetalleGenerico = (caso) => ({
  derivaciones: {
    medidasEmergencia: [],
    psicosocial: [],
    estabilizacionSocioeconomica: [],
    barreras: [],
  },
  comentariosEquipoTecnico: [],
  seguimientos: [
    { id: 1, fecha: caso.fechaReporte, hora: "09:00", agente: caso.responsable, ejecutado: true, notas: "Seguimiento inicial realizado.",
      valores: {
        fecha_realizacion: `${caso.fechaReporte}T09:00`,
        contacto_logrado: true,
        medio_contacto: "Llamada telefónica",
        estado_victima: "Estable",
        nivel_riesgo_percibido: caso.nivelRiesgo,
        duracion_minutos: "20",
        observaciones_generales: "Seguimiento inicial realizado sin novedades.",
        tiene_barreras: false,
        barreras_list: [],
        requiere_derivacion: false,
        equipos_derivacion: [],
        notas_derivacion: "",
        nivel_riesgo_actualizado: caso.nivelRiesgo,
        proximo_seguimiento: "2026-04-05",
        recomienda_cierre: false,
        motivo_cierre: "",
        observaciones_finales: "",
      },
    },
    { id: 2, fecha: "2026-04-05", hora: "09:00", agente: caso.responsable, ejecutado: false, notas: "" },
  ],
  timeline: [
    { id: 1, tipo: "Registro del caso", fecha: caso.fechaReporte, descripcion: `Caso registrado por ${caso.responsable}. Nivel de riesgo: ${caso.nivelRiesgo}.`, agente: caso.responsable },
  ],
});

// Barreras reales para SAL-003 a SAL-008 (antes solo SAL-001/002 las tenían) — habilitan el link
// "Ver barrera →" y el filtro "Vinculada a" en la pantalla Mis Tareas para el resto de los casos.
// Se parte de generarDetalleGenerico(caso) para no duplicar seguimientos/timeline, y solo se
// sobreescribe derivaciones.barreras.
const casoPorId = (id) => casos.find((c) => c.id === id);

const conBarreras = (casoId, barreras) => {
  const base = generarDetalleGenerico(casoPorId(casoId));
  return { ...base, derivaciones: { ...base.derivaciones, barreras } };
};

detallesPorCaso["SAL-003"] = conBarreras("SAL-003", [
  {
    id: 1,
    sector: "Justicia",
    entidad: "Policía Nacional",
    descripcion: "Demora injustificada en dar trámite a la denuncia",
    fecha: "2026-07-01",
    estado: "Articulando",
    alerta: false,
    tareas: [
      { id: 1, tipo: "Visita presencial", estado: "Completada", asignadoA: "Enlace Territorial", descripcion: "Visita presencial a la Policía Nacional de Sonsonate para dar seguimiento al caso" },
    ],
  },
]);

detallesPorCaso["SAL-004"] = conBarreras("SAL-004", [
  {
    id: 1,
    sector: "Justicia",
    entidad: "Policía Nacional",
    descripcion: "Retraso en la notificación de medida de protección",
    fecha: "2026-07-10",
    estado: "Activo",
    alerta: true,
    tareas: [
      { id: 1, tipo: "Llamada", estado: "Pendiente", asignadoA: "Agente Díaz", descripcion: "Brindar a la víctima información actualizada sobre el estado de la denuncia interpuesta" },
    ],
  },
]);

detallesPorCaso["SAL-005"] = conBarreras("SAL-005", [
  {
    id: 1,
    sector: "Protección",
    entidad: "Comisaría de Familia",
    descripcion: "Demora en agendar audiencia de medida de protección",
    fecha: "2026-07-20",
    estado: "Articulando",
    alerta: false,
    tareas: [],
  },
]);

detallesPorCaso["SAL-006"] = conBarreras("SAL-006", [
  {
    id: 1,
    sector: "Protección",
    entidad: "ICBF",
    descripcion: "Falta de apertura oportuna del PARD para los hijos de la víctima",
    fecha: "2026-07-15",
    estado: "Activo",
    alerta: true,
    tareas: [
      { id: 1, tipo: "Oficio a entidad", estado: "En proceso", asignadoA: "Agente Mendoza", descripcion: "Proyectar oficio al ICBF solicitando apertura de PARD para los hijos de la víctima" },
    ],
  },
]);

detallesPorCaso["SAL-007"] = conBarreras("SAL-007", [
  {
    id: 1,
    sector: "Protección",
    entidad: "Casa de Acogida",
    descripcion: "Cupo no disponible de forma inmediata en casa de acogida",
    fecha: "2026-06-20",
    estado: "Resuelto",
    alerta: false,
    tareas: [],
  },
]);

detallesPorCaso["SAL-008"] = conBarreras("SAL-008", [
  {
    id: 1,
    sector: "Salud",
    entidad: "Hospital / Clínica",
    descripcion: "Demora en la emisión del certificado médico legal",
    fecha: "2026-07-28",
    estado: "Articulando",
    alerta: true,
    tareas: [
      { id: 1, tipo: "Oficio a entidad", estado: "Pendiente", asignadoA: "Agente Jiménez", descripcion: "Corregir oficio de solicitud de atención prioritaria según observaciones jurídicas" },
    ],
  },
]);
