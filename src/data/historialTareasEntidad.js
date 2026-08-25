// Historial de tareas completadas (case_task) por entidad — keyed por casoId + "-" + entidadId.
// Tipos "gestion_llamada"/"proyectar_oficio"/"comite_caso"/"Corregir oficio"/"gestion_propia" alineados
// con case-task-history-interface.md / case-task-modal-interface.md.
// "solicitud_entidad"/"respuesta_entidad" son propios de este prototipo — siguen el mismo patrón de
// TareaSolicitudesEntidad/ModalSolicitudesEntidad en components/detalle/TabTareasCaso.jsx
// (solicitud de Salvia sobre obligaciones de ACCIONES_ADELANTADAS_POR_ENTIDAD, separada de la
// respuesta/gestión que registra la propia entidad).
export const historialTareasPorEntidad = {
  "SAL-001-1": [
    {
      id: "TC-001",
      categoria: "Solicitud de Salvia a la entidad",
      type: "solicitud_entidad",
      assignedUserName: "Agente López",
      completedAt: "2026-03-05T10:30:00",
      description: "",
      formData: {
        entidadNombre: "Policía Nacional",
        solicitudes: [
          {
            obligacion: "Diligenciamiento Acta de Derechos a Víctimas de VBG",
            descripcion: "Solicitar copia del Acta de Derechos diligenciada al momento de recibir la denuncia.",
          },
          {
            obligacion: "Coordinación con Policía Judicial para recepción de denuncia",
            descripcion: "Confirmar que Policía Judicial fue notificada para recibir formalmente la denuncia.",
          },
        ],
      },
    },
    {
      id: "TC-002",
      categoria: "Respuesta de la entidad",
      type: "respuesta_entidad",
      assignedUserName: "Sargento Hernández — Policía Nacional",
      completedAt: "2026-03-07T09:00:00",
      description: "",
      formData: {
        solicitudOriginal: "Diligenciamiento Acta de Derechos a Víctimas de VBG y coordinación con Policía Judicial para recepción de denuncia.",
        respuesta: "Se diligenció el Acta de Derechos el mismo día y se coordinó con Policía Judicial. La denuncia fue recibida formalmente el 7 de marzo.",
      },
    },
    {
      id: "TC-003",
      categoria: "Oficio proyectado",
      type: "proyectar_oficio",
      assignedUserName: "Agente Ramírez",
      completedAt: "2026-03-10T09:15:00",
      description: "",
      formData: {
        departamentoNombre: "San Salvador",
        ciudadNombre: "San Salvador",
        municipioNombre: "San Salvador Centro",
        entidadNombre: "Policía Nacional",
        funcionario: "Sargento Hernández",
        asunto: "Solicitud de recepción formal de denuncia",
        rutaKofax: "Oficios/2026/Justicia/OF-001",
      },
    },
    {
      id: "TC-004",
      categoria: "Alerta por barrera atendida",
      type: "comite_caso",
      assignedUserName: "Comité Territorial",
      completedAt: "2026-03-08T14:00:00",
      description: "",
      formData: {
        decisionesTexto: ["Activar Enlace", "Mecanismo articulador"],
        nivelMecanismo: true,
        nivelMecanismoTexto: "Municipal",
        observacionesMecanismo: "Se escala al mecanismo articulador municipal por reiteración de la barrera.",
      },
    },
    {
      id: "TC-005",
      categoria: "Gestión propia del Enlace",
      type: "gestion_propia",
      assignedUserName: "Enlace Territorial — Ana Gómez",
      completedAt: "2026-03-12T11:00:00",
      description: "Se realizó visita presencial a la Policía Nacional para dar seguimiento al caso.",
      formData: { subtipo: "Visita presencial" },
    },
    {
      id: "TC-006",
      categoria: "Gestión propia de la entidad",
      type: "gestion_propia",
      assignedUserName: "Policía Nacional — Sargento Hernández",
      completedAt: "2026-03-14T16:20:00",
      description: "La entidad informó por su cuenta que ya se recibió la denuncia formalmente.",
      formData: { subtipo: "Llamada" },
    },
  ],
};

export const generarHistorialTareasGenerico = () => [];
