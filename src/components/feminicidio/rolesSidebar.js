// Equivalencia entre los roles del filtro del sidebar y los roles del módulo de feminicidio.

export const SIDEBAR_A_FEM = { "Agente Integral": "agente_integral", "Agente de Familiares": "agente_familiares", "Supervisión de Familiares": "supervision" };
export const FEM_A_SIDEBAR = Object.fromEntries(Object.entries(SIDEBAR_A_FEM).map(([k, v]) => [v, k]));
export const ROLES_SIDEBAR_FEM = Object.keys(SIDEBAR_A_FEM);
