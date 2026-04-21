// Keyed por casoId + "-" + barreraId  (ej: "SAL-001-1")
export const detallesPorBarrera = {
  "SAL-001-1": {
    tareasCompletadas: [
      { id: 1, tipo: "Llamada", asignadoA: "Agente López", descripcion: "Llamada realizada a la Policía Nacional. Informaron que se necesita acompañante para recibir la denuncia." },
    ],
    tareasPendientes: [
      { id: 2, tipo: "Oficio a entidad", asignadoA: "Agente Ramírez", descripcion: "Redactar oficio dirigido a la Dirección de la Policía Nacional solicitando recepción formal de la denuncia" },
      { id: 3, tipo: "Oficio a mecanismo articulador", asignadoA: "Agente López", descripcion: "Enviar oficio a la Defensoría del Pueblo como mecanismo articulador para escalar la situación" },
    ],
    timeline: [
      { id: 1, tipo: "Barrera identificada", fecha: "2026-03-01", descripcion: "Barrera identificada durante el seguimiento #1. Policía Nacional negó recibir denuncia formal.", agente: "Agente López" },
      { id: 2, tipo: "Llamada a entidad", fecha: "2026-03-02", descripcion: "Se realizó llamada a la Policía Nacional. Informaron requisito de acompañante.", agente: "Agente López" },
      { id: 3, tipo: "Alerta generada", fecha: "2026-03-08", descripcion: "Se generó alerta por barrera al no resolverse con llamada directa.", agente: "Agente López" },
      { id: 4, tipo: "Oficio proyectado", fecha: "2026-03-10", descripcion: "Agente Ramírez proyectó oficio dirigido a la Dirección de la Policía Nacional.", agente: "Agente Ramírez" },
      { id: 5, tipo: "Oficio a mecanismo articulador", fecha: "2026-03-12", descripcion: "Se inició gestión de oficio a la Defensoría del Pueblo como mecanismo articulador.", agente: "Agente López" },
    ],
  },
  "SAL-001-2": {
    tareasCompletadas: [
      { id: 1, tipo: "Llamada", asignadoA: "Agente López", descripcion: "Llamada al Hospital. Se logró agilizar la atención médica. Barrera resuelta." },
    ],
    tareasPendientes: [],
    timeline: [
      { id: 1, tipo: "Barrera identificada", fecha: "2026-03-03", descripcion: "Barrera identificada durante el seguimiento #1. Demora en atención médica urgente en Hospital.", agente: "Agente López" },
      { id: 2, tipo: "Llamada a entidad", fecha: "2026-03-04", descripcion: "Llamada al área de urgencias del hospital. Se habló con jefe de turno y se agilizó la atención.", agente: "Agente López" },
      { id: 3, tipo: "Barrera resuelta", fecha: "2026-03-04", descripcion: "Barrera resuelta tras gestión directa por llamada.", agente: "Agente López" },
    ],
  },
  "SAL-002-1": {
    tareasCompletadas: [],
    tareasPendientes: [
      { id: 1, tipo: "Oficio a entidad", asignadoA: "Agente Ramírez", descripcion: "Gestionar con Fiscalía la priorización del caso mediante oficio formal" },
    ],
    timeline: [
      { id: 1, tipo: "Barrera identificada", fecha: "2026-03-07", descripcion: "Barrera identificada durante el seguimiento #1. Proceso legal demorado sin justificación en la Fiscalía.", agente: "Agente Ramírez" },
      { id: 2, tipo: "Oficio proyectado", fecha: "2026-03-09", descripcion: "Agente Ramírez proyectó oficio solicitando celeridad en proceso penal.", agente: "Agente Ramírez" },
      { id: 3, tipo: "Oficio en revisión", fecha: "2026-03-11", descripcion: "Oficio enviado a revisión del agente de notificaciones.", agente: "Agente Ramírez" },
    ],
  },
};
