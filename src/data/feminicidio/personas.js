// Personas ficticias del prototipo y roles del módulo de Familiares de víctimas de feminicidio.
// Las personas por rol permiten probar la asignación, la carga de trabajo y la reasignación.
// `departamentos` es solo una pista para la supervisión al asignar (la documentación no define territorios).

export const ROLES_FEM = {
  agente_integral: { id: "agente_integral", etiqueta: "Agente Integral", corto: "Agente Integral" },
  agente_familiares: { id: "agente_familiares", etiqueta: "Agente de familiares", corto: "Agente de familiares" },
  supervision: { id: "supervision", etiqueta: "Supervisión de familiares", corto: "Supervisión" },
};

export const PERSONAS_FEM = {
  agente_integral: [
    { id: "ai-1", nombre: "Laura Peña", cargo: "Agente Integral" },
    { id: "ai-2", nombre: "Camilo Duarte", cargo: "Agente Integral" },
  ],
  agente_familiares: [
    { id: "af-1", nombre: "Daniela Herrera", cargo: "Agente de familiares", cobertura: "Antioquia · Eje Cafetero · Bogotá y Cundinamarca",
      departamentos: ["Antioquia", "Caldas", "Quindío", "Risaralda", "Bogotá D.C.", "Cundinamarca"] },
    { id: "af-2", nombre: "Julián Cárdenas", cargo: "Agente de familiares", cobertura: "Valle del Cauca · Cauca · Nariño · Putumayo",
      departamentos: ["Valle del Cauca", "Cauca", "Nariño", "Putumayo"] },
    { id: "af-3", nombre: "Marcela Ospina", cargo: "Agente de familiares", cobertura: "Huila · Tolima · Costa Caribe · Nororiente",
      departamentos: ["Huila", "Tolima", "Caquetá", "Atlántico", "Magdalena", "Bolívar", "Córdoba", "Sucre", "Cesar", "La Guajira", "Norte de Santander", "Santander", "Boyacá"] },
  ],
  supervision: [
    { id: "sv-1", nombre: "Carolina Ríos", cargo: "Supervisora de familiares" },
  ],
};

export const TODAS_LAS_PERSONAS = Object.entries(PERSONAS_FEM).flatMap(([rol, ps]) => ps.map((p) => ({ ...p, rol })));

export const personaPorId = (id) => TODAS_LAS_PERSONAS.find((p) => p.id === id) || null;
export const agentesFamiliares = () => PERSONAS_FEM.agente_familiares;
