export const ENLACES_TERRITORIALES = [
  { id: 1, nombre: "Enlace López" },
  { id: 2, nombre: "Enlace Ramírez" },
  { id: 3, nombre: "Enlace Torres" },
];

// Keyed por casoId + "-" + entidadId (ej: "SAL-001-1")
export const timelinePorEntidad = {
  "SAL-001-1": [
    { id: 1, tipo: "Entidad agregada", fecha: "2026-03-01", descripcion: "Policía Nacional agregada como entidad a la cual la víctima debe acudir.", agente: "Agente López", color: "bg-orange-500" },
    { id: 2, tipo: "Llamada a entidad", fecha: "2026-03-05", descripcion: "Se llamó a la Policía Nacional para exigir recepción de denuncia.", agente: "Agente López", color: "bg-blue-500" },
    { id: 3, tipo: "Oficio radicado", fecha: "2026-03-10", descripcion: "Se radicó oficio exigiendo la recepción formal de la denuncia.", agente: "Agente Ramírez", color: "bg-violet-500" },
  ],
  "SAL-001-2": [
    { id: 1, tipo: "Entidad agregada", fecha: "2026-03-01", descripcion: "Hospital / Clínica agregada como entidad a la cual la víctima debe acudir.", agente: "Agente López", color: "bg-orange-500" },
    { id: 2, tipo: "Barrera resuelta", fecha: "2026-03-04", descripcion: "Barrera de demora en atención médica resuelta tras gestión telefónica.", agente: "Agente López", color: "bg-green-500" },
  ],
  "SAL-002-1": [
    { id: 1, tipo: "Entidad agregada", fecha: "2026-03-05", descripcion: "Fiscalía General de la Nación agregada como entidad a la cual la víctima debe acudir.", agente: "Agente Ramírez", color: "bg-orange-500" },
  ],
};

export const generarTimelineEntidadGenerico = () => [];
