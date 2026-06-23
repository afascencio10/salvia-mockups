// Keyed por remision.id (ej: "REM-001")
export const detallesPorRemision = {
  "REM-001": {
    // Info Remisión
    consentimientoAceptado: true,
    fechaConsentimiento: "2026-05-29",
    preferenciaHorario: "Mañanas, lunes y miércoles entre 9am y 12pm",
    requiereInterprete: false,
    observacionesRemision: "Paciente refiere ideación recurrente desde hace 3 semanas, asociada a amenazas del agresor. Se coordinó primer contacto para el 29 de mayo.",

    // Intentos de contacto 3×3 (nivel remisión)
    intentos: [],

    // Contactos
    contactos: [
      {
        id: 1,
        fecha: "2026-05-29", hora: "09:00",
        resultado: "sesion_realizada",
        sesionNumero: 1, sesionTipo: "Primera atención",
      },
      {
        id: 2,
        fecha: "2026-06-02", hora: "10:30",
        resultado: "contacto_simple",
        nota: "Llamada breve. Paciente refiere que está bien, confirma próxima cita.",
      },
      {
        id: 3,
        fecha: "2026-06-05", hora: "09:00",
        resultado: "sesion_realizada",
        sesionNumero: 2, sesionTipo: "Seguimiento",
      },
      {
        id: 4,
        fecha: "2026-06-07", hora: "14:00",
        resultado: "contacto_simple",
        nota: "Paciente llama para avisar que no puede asistir el día 8. Se reprograma.",
      },
      {
        id: 5,
        fecha: "2026-06-08", hora: "11:00",
        resultado: "sesion_agendada",
        sesionNumero: 3, sesionFecha: "2026-06-19", sesionHora: "10:00",
      },
      {
        id: 6,
        fecha: "2026-06-19", hora: "10:00",
        resultado: "sesion_agendada",
        sesionNumero: 4, sesionTipo: "Cierre", sesionFecha: "2026-06-26", sesionHora: "10:00",
      },
    ],

    // Tareas
    tareas: [
      { id: 1, tipo: "Consentimiento informado", estado: "Completada", fecha: "2026-05-29", asignadoA: "Alejandra Mora", descripcion: "Tomar consentimiento informado en primera llamada." },
      { id: 2, tipo: "Programar sesión",          estado: "Completada", fecha: "2026-05-29", asignadoA: "Alejandra Mora", descripcion: "Agendar sesión 2 de seguimiento." },
      { id: 3, tipo: "Registrar sesión",           estado: "Completada", fecha: "2026-06-05", asignadoA: "Alejandra Mora", descripcion: "Registrar sesión 2 completada." },
      { id: 4, tipo: "Programar sesión",           estado: "Pendiente",  fecha: null,         asignadoA: "Alejandra Mora", descripcion: "Agendar sesión 3." },
    ],

    // Timeline
    timeline: [
      { id: 1, tipo: "Remisión recibida",        fecha: "2026-05-28", descripcion: "Remisión creada por Agente López (Seguimiento General). Motivo: Conducta suicida — Ideación.", agente: "Agente López",   color: "bg-violet-500" },
      { id: 2, tipo: "Remisión validada",         fecha: "2026-05-28", descripcion: "Supervisora validó la remisión y la envió a coordinación.",                                       agente: "Supervisora",    color: "bg-blue-500"   },
      { id: 3, tipo: "Asignada a psicóloga",      fecha: "2026-05-28", descripcion: "Remisión asignada a Alejandra Mora por la coordinadora.",                                         agente: "Coordinadora",   color: "bg-indigo-500" },
      { id: 4, tipo: "Consentimiento aceptado",   fecha: "2026-05-29", descripcion: "Consentimiento informado aceptado por la paciente en primera llamada.",                           agente: "Alejandra Mora", color: "bg-green-500"  },
      { id: 5, tipo: "Sesión realizada",          fecha: "2026-05-29", descripcion: "Primera atención realizada. Duración: 75 min.",                                                   agente: "Alejandra Mora", color: "bg-teal-500"   },
      { id: 6, tipo: "Sesión realizada",          fecha: "2026-06-05", descripcion: "Sesión 2 de seguimiento realizada. Duración: 80 min.",                                            agente: "Alejandra Mora", color: "bg-teal-500"   },
      { id: 7, tipo: "Sesión programada",         fecha: "2026-06-08", descripcion: "Sesión 3 programada para el 19 de junio a las 10:00am.",                                          agente: "Alejandra Mora", color: "bg-cyan-500"   },
    ],
  },

  "REM-002": {
    consentimientoAceptado: false,
    fechaConsentimiento: null,
    preferenciaHorario: "Tardes después de las 3pm",
    requiereInterprete: true,
    observacionesRemision: "Caso crítico. Intento de suicidio reciente. Se requiere intérprete de lengua de señas. Pendiente primer contacto efectivo.",
    intentos: [
      { id: 1, fecha: "2026-06-02", hora: "15:00", contesto: false, nota: "No contesta" },
      { id: 2, fecha: "2026-06-03", hora: "15:30", contesto: false, nota: "Fuera de cobertura" },
      { id: 3, fecha: "2026-06-04", hora: "15:00", contesto: false, nota: "No contesta" },
    ],

    contactos: [
      {
        id: 1,
        fecha: "2026-06-10", hora: "16:00",
        resultado: "sesion_realizada",
        sesionNumero: 1, sesionTipo: "Primera atención",
      },
    ],
    tareas: [
      { id: 1, tipo: "Intento de contacto (3×3)", estado: "Completada", fecha: "2026-06-04", asignadoA: "Catalina Ríos", descripcion: "Aplicar esquema 3×3 de intentos de contacto." },
      { id: 2, tipo: "Consentimiento informado",  estado: "Completada", fecha: "2026-06-10", asignadoA: "Catalina Ríos", descripcion: "Tomar consentimiento en contacto efectivo." },
      { id: 3, tipo: "Coordinar intérprete",      estado: "Completada", fecha: "2026-06-10", asignadoA: "Catalina Ríos", descripcion: "Coordinar intérprete LSC para próximas sesiones." },
      { id: 4, tipo: "Programar sesión",          estado: "Pendiente",  fecha: null,         asignadoA: "Catalina Ríos", descripcion: "Agendar sesión 2 con intérprete disponible." },
    ],
    timeline: [
      { id: 1, tipo: "Remisión recibida",      fecha: "2026-06-01", descripcion: "Remisión creada por Agente Ramírez (Medidas de Emergencia). Motivo: Conducta suicida — Intento.", agente: "Agente Ramírez", color: "bg-violet-500" },
      { id: 2, tipo: "Remisión validada",      fecha: "2026-06-01", descripcion: "Supervisora validó la remisión y la envió a coordinación.",                                          agente: "Supervisora",   color: "bg-blue-500"   },
      { id: 3, tipo: "Asignada a psicóloga",   fecha: "2026-06-01", descripcion: "Remisión asignada a Catalina Ríos por la coordinadora.",                                             agente: "Coordinadora",  color: "bg-indigo-500" },
      { id: 4, tipo: "Intento fallido",        fecha: "2026-06-02", descripcion: "Intento 1/3: No contesta.",                                                                          agente: "Catalina Ríos", color: "bg-orange-400" },
      { id: 5, tipo: "Intento fallido",        fecha: "2026-06-03", descripcion: "Intento 2/3: Fuera de cobertura.",                                                                   agente: "Catalina Ríos", color: "bg-orange-400" },
      { id: 6, tipo: "Intento fallido",        fecha: "2026-06-04", descripcion: "Intento 3/3: No contesta. Ciclo 3×3 agotado. Se notifica al remitente.",                            agente: "Catalina Ríos", color: "bg-red-400"    },
      { id: 7, tipo: "Contacto efectivo",      fecha: "2026-06-10", descripcion: "Contacto efectivo establecido. Consentimiento informado aceptado.",                                  agente: "Catalina Ríos", color: "bg-green-500"  },
      { id: 8, tipo: "Sesión realizada",       fecha: "2026-06-10", descripcion: "Primera atención realizada con intérprete LSC. Duración: 90 min.",                                   agente: "Catalina Ríos", color: "bg-teal-500"   },
    ],
  },
};

export const generarDetalleGenerico = (remisionId) => ({
  consentimientoAceptado: false,
  fechaConsentimiento: null,
  preferenciaHorario: null,
  requiereInterprete: false,
  observacionesRemision: "",
  intentos: [],
  contactos: [],
  tareas: [],
  timeline: [],
});
