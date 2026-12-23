// Catálogos del módulo de Familiares de víctimas de feminicidio.
//
// ⚠ Valores de EJEMPLO para el prototipo. La hoja de especificación deja estas listas como
//   «[Lista de …]» sin contenido; cuando producto las defina se reemplazan aquí, sin tocar las pantallas.
//   - departamentos y municipios: geografía de Colombia (municipios principales; «Otro municipio» cubre el resto).
//   - pueblosIndigenas: muestra representativa.
//   - equipoEAIF: nombres ficticios.

export const DEPARTAMENTOS = [
  "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bogotá D.C.", "Bolívar", "Boyacá", "Caldas", "Caquetá",
  "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca", "Guainía", "Guaviare", "Huila", "La Guajira",
  "Magdalena", "Meta", "Nariño", "Norte de Santander", "Putumayo", "Quindío", "Risaralda",
  "San Andrés y Providencia", "Santander", "Sucre", "Tolima", "Valle del Cauca", "Vaupés", "Vichada",
];

const OTRO = "Otro municipio";

export const MUNICIPIOS_POR_DEPARTAMENTO = {
  "Antioquia": ["Medellín", "Bello", "Envigado", "Itagüí", "Rionegro", "Apartadó", "Turbo", OTRO],
  "Atlántico": ["Barranquilla", "Soledad", "Malambo", "Sabanalarga", OTRO],
  "Bogotá D.C.": ["Bogotá D.C."],
  "Bolívar": ["Cartagena de Indias", "Magangué", "Turbaco", OTRO],
  "Boyacá": ["Tunja", "Duitama", "Sogamoso", OTRO],
  "Caldas": ["Manizales", "La Dorada", OTRO],
  "Cauca": ["Popayán", "Santander de Quilichao", "Puerto Tejada", OTRO],
  "Cesar": ["Valledupar", "Aguachica", OTRO],
  "Córdoba": ["Montería", "Lorica", "Cereté", OTRO],
  "Cundinamarca": ["Soacha", "Facatativá", "Zipaquirá", "Chía", "Fusagasugá", OTRO],
  "Huila": ["Neiva", "Pitalito", OTRO],
  "La Guajira": ["Riohacha", "Maicao", OTRO],
  "Magdalena": ["Santa Marta", "Ciénaga", OTRO],
  "Meta": ["Villavicencio", "Acacías", OTRO],
  "Nariño": ["Pasto", "Tumaco", "Ipiales", OTRO],
  "Norte de Santander": ["Cúcuta", "Ocaña", "Villa del Rosario", OTRO],
  "Quindío": ["Armenia", "Calarcá", OTRO],
  "Risaralda": ["Pereira", "Dosquebradas", OTRO],
  "Santander": ["Bucaramanga", "Floridablanca", "Barrancabermeja", "Girón", OTRO],
  "Sucre": ["Sincelejo", "Corozal", OTRO],
  "Tolima": ["Ibagué", "Espinal", OTRO],
  "Valle del Cauca": ["Cali", "Palmira", "Buenaventura", "Tuluá", "Buga", "Jamundí", OTRO],
};

export const municipiosDe = (departamento) =>
  MUNICIPIOS_POR_DEPARTAMENTO[departamento] || (departamento ? [OTRO] : []);

export const PUEBLOS_INDIGENAS = [
  "Arhuaco", "Awá", "Embera", "Embera Chamí", "Kankuamo", "Kogui", "Misak (Guambiano)", "Nasa (Páez)", "Pastos",
  "Sikuani", "Wayuu", "Wiwa", "Yanacona", "Zenú", "Otro pueblo indígena",
];

// Equipo para el Abordaje Integral del Feminicidio (EAIF). Personas ficticias.
export const EQUIPO_EAIF = [
  "Daniela Herrera · Profesional psicosocial",
  "Julián Cárdenas · Profesional jurídico",
  "Marcela Ospina · Profesional psicosocial",
  "Sofía Reyes · Coordinadora EAIF",
  "Andrés Mejía · Profesional de gestión territorial",
];

export const CATALOGOS = {
  departamentos: DEPARTAMENTOS,
  pueblosIndigenas: PUEBLOS_INDIGENAS,
  equipoEAIF: EQUIPO_EAIF,
};

// Opciones de un campo con `catalogo`. `valores` son las respuestas del formulario/bloque (para `depende`).
export function opcionesDeCatalogo(campo, valores = {}) {
  if (campo.catalogo === "municipios") return municipiosDe(valores[campo.depende]);
  return CATALOGOS[campo.catalogo] || [];
}
