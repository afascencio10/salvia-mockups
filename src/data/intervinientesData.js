// Tabla de intervinientes: usuarios de Salvia (y externos con usuario en la plataforma) que han
// tocado un caso, con su rol y una nota breve de qué hicieron.
//
// A propósito no se registra fecha — una misma persona puede intervenir en varias fechas distintas
// a lo largo del caso, así que una sola fecha por fila sería engañosa (ver la pestaña Timeline para
// el detalle cronológico).

export const intervinientesPorCaso = {
  "SAL-001": [
    { id: 1, usuario: "Agente López", rol: "Agente de Seguimiento", notas: "Agente de seguimiento asignado al caso." },
    { id: 2, usuario: "Supervisora Herrera", rol: "Supervisor", notas: "Supervisa el caso de forma general." },
    { id: 3, usuario: "Enlace 1", rol: "Enlace Territorial", notas: "Gestionó la solicitud del comité con la Policía Nacional." },
    { id: 4, usuario: "Lideresa Martínez", rol: "Lideresa", notas: "Revisó el caso y dejó marca de enterada." },
    { id: 5, usuario: "Equipo Técnico", rol: "Equipo Técnico", notas: "Analizó el caso en mesa técnica y activó enlace territorial." },
    { id: 6, usuario: "Policía Nacional", rol: "Entidad", notas: "Respondió la solicitud sobre recepción de la denuncia." },
    { id: 7, usuario: "Mecanismo Nacional 1", rol: "Mecanismo", notas: "Dejó comentario sobre la sesión donde se trató el caso." },
    { id: 8, usuario: "Agente Solano", rol: "Agente de Notificaciones", notas: "Radicó el oficio de escalamiento en Kofax." },
    { id: 9, usuario: "Abogado Reyes", rol: "Abogado", notas: "Revisó la viabilidad jurídica del caso." },
    { id: 10, usuario: "Psicóloga Vargas", rol: "Psicóloga / Trabajadora Social", notas: "Brindó la primera sesión de atención psicosocial." },
    { id: 11, usuario: "Agente Paredes", rol: "Agente de Medidas", notas: "Gestionó la medida de protección." },
    { id: 12, usuario: "Cruz Roja — Sede San Salvador", rol: "Cruz Roja", notas: "Brindó acompañamiento humanitario a la víctima." },
  ],
};
