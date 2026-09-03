// Catálogos del mecanismo articulador, compartidos entre el modal de Mesa Técnica
// (ModalCompletarTarea.jsx), ModalAgregarMecanismo.jsx y SeccionMecanismos.jsx.
//
// Los nombres de mecanismo son placeholder (Mecanismo Nacional 1/2/3, Mecanismo Municipal 1/2/3)
// — pendiente reemplazar por los nombres reales.

export const NIVEL_MECANISMO_OPCIONES = [
  { value: "municipal", label: "Municipal" },
  { value: "departamental", label: "Departamental" },
  { value: "nacional", label: "Nacional" },
];

export const MECANISMOS_NACIONALES_PLACEHOLDER = ["Mecanismo Nacional 1", "Mecanismo Nacional 2", "Mecanismo Nacional 3"];

// Pendiente el mapeo real de mecanismos por municipio. Mientras no haya datos para un municipio
// específico, se usa la lista genérica MECANISMOS_MUNICIPALES_PLACEHOLDER.
export const MECANISMOS_MUNICIPALES_PLACEHOLDER = ["Mecanismo Municipal 1", "Mecanismo Municipal 2", "Mecanismo Municipal 3"];
export const MECANISMOS_POR_MUNICIPIO = {};

// Casos asignados por instancia de mecanismo articulador. Sigue la misma convención de
// entidadesPorCaso en entidadesData.js — mapa casoId → lista de relaciones caso/mecanismo.

export const mecanismosPorCaso = {
  "SAL-002": [
    {
      id: 1,
      mecanismo: "Mecanismo Nacional 1",
      nivelTexto: "Nacional",
      ultimoCompromisoSalvia: "Salvia realizará seguimiento psicosocial quincenal y reportará avances en la siguiente sesión.",
      comentarios: [
        { fecha: "2026-08-20", texto: "Se expuso el caso por reiteración de barreras en salud y justicia. El mecanismo solicitó a Fiscalía priorizar la denuncia." },
      ],
    },
  ],
  "SAL-004": [
    {
      id: 2,
      mecanismo: "Mecanismo Municipal 1",
      nivelTexto: "Municipal",
      ultimoCompromisoSalvia: "Salvia verificará con la víctima si la medida de protección fue notificada y reportará en la próxima sesión.",
      comentarios: [
        { fecha: "2026-08-27", texto: "Se revisó el retraso en la notificación de la medida de protección. La comisaría se comprometió a notificar antes de fin de mes." },
      ],
    },
  ],
};
