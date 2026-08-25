export const SECTORES_ENTIDAD = ["Salud", "Justicia", "Protección"];

// Pantalla: Gestión Institucional (hoja "0.Pantalla General")
export const CANAL_ACTIVACION_ENTIDAD_OPCIONES = [
  "Llamada",
  "Denuncia fácil",
  "Notificación (Oficio)",
  "Mi Salvia",
  "Víctima activó",
];

// Estados tomados de la hoja "R&F Rutas" — "¿En qué estado se encuentra la activación de la Ruta?"
export const ESTADO_RUTA_OPCIONES = [
  "Activo",
  "Remitido",
  "Con barreras en gestión",
  "Concluido",
];

// Pantalla "3. Sectores/Entidades" — sección "Respuesta Institucional" (info que diligencia la Entidad)
export const ESTADO_RESPUESTA_INSTITUCIONAL_OPCIONES = ["Iniciado", "En proceso", "Concluido"];

// "Acciones adelantadas (deber ser)" por entidad — hoja "Sectores/Entidades" (catálogo maestro, sin número).
// Cubre las entidades de ENTIDADES_POR_SECTOR (formSeguimientoSchema.js) y las de los datos mock de
// "Mis Acciones Institucionales (Entidad)". Mapeos donde el nombre no es literal en la hoja:
// "Hospital / Clínica" e "IPS" → acciones de "Instituciones Prestadoras de Servicios de Salud (IPS)".
// "EPS" → acciones de "Empresas Administradoras de Planes de Beneficios (EAPB)".
// "Secretaría de Salud" → acciones de "Secretarías de Salud (Dptal./Distrital/Municipal)".
// GAP: "Centro de Salud", "Juzgado", "Defensoría del Pueblo", "Personería Municipal" y "Alcaldía Municipal"
// no tienen fila propia con acciones en la hoja — quedan fuera de este catálogo (checklist vacío).
export const ACCIONES_ADELANTADAS_POR_ENTIDAD = {
  "Policía Nacional": [
    "Traslado de la víctima al centro de salud más cercano",
    "Diligenciamiento Acta de Derechos a Víctimas de VBG",
    "Coordinación con Policía Judicial para recepción de denuncia",
    "Captura en flagrancia y puesta a disposición de la FGN",
    "Derivación a otros sectores (justicia, protección, otro ¿cuál?)",
  ],
  "Hospital / Clínica": [
    "Aplicación Protocolo de Atención Integral en Salud a Víctimas de VSx (Res. 0459 de 2012)",
    "Intervención terapéutica inicial en salud mental",
    "Interconsulta a profesionales requeridos",
    "Derivación a otros sectores (justicia, protección, otro ¿cuál?)",
  ],
  "IPS": [
    "Aplicación Protocolo de Atención Integral en Salud a Víctimas de VSx (Res. 0459 de 2012)",
    "Intervención terapéutica inicial en salud mental",
    "Interconsulta a profesionales requeridos",
    "Derivación a otros sectores (justicia, protección, otro ¿cuál?)",
  ],
  "EPS": [
    "Garantizar afiliación al Sistema General de Seguridad Social en Salud (SGSSS)",
  ],
  "Secretaría de Salud": [
    "Seguimiento a la ruta de atención en salud",
  ],
  "Fiscalía General de la Nación": [
    "Recepción de denuncia / reporte de inicio",
    "Valoración del riesgo de la víctima",
    "Actos urgentes de investigación",
    "Remisión a salud / Defensoría del Pueblo (asesoría legal)",
    "Solicitud de medidas de protección (Ley 1257/2008)",
    "Activación Programa de Protección a Testigos y Víctimas",
    "Recolección EMP/EF y cadena de custodia",
  ],
  "Comisaría de Familia": [
    "Recepción de solicitud de medida de protección",
    "Aplicación de instrumento de valoración del riesgo",
    "Medida de protección provisional",
    "Instalación de audiencia",
    "Medida de protección definitiva (MP)",
    "Remisión a INMLCF para valoración de riesgo/psicología forense",
    "Seguimiento a medidas de protección / trámite de incumplimiento",
    "Derivación a otros sectores (justicia, protección, otro ¿cuál?)",
  ],
  "ICBF": [
    "Verificación del estado de cumplimiento de derechos",
    "Apertura del PARD",
    "Denuncia penal ante FGN",
    "Medida de restablecimiento de derechos (provisional/definitiva)",
    "Modalidad de atención (apoyo psicológico, hogar sustituto, internado, etc.)",
    "Seguimiento al PARD",
    "Notificación al COAT (casos de trata de personas y ESCNNA)",
    "Derivación a otros sectores (justicia, protección, otro ¿cuál?)",
  ],
};

export const DEPARTAMENTOS_SV = [
  "San Salvador", "Santa Ana", "Sonsonate", "San Miguel", "Usulután",
  "Ahuachapán", "La Libertad", "Chalatenango", "Cuscatlán", "La Paz",
  "Cabañas", "San Vicente", "Morazán", "La Unión",
];

// Catálogo maestro de instituciones — fuente del autocomplete en "Agregar entidad"
export const CATALOGO_ENTIDADES = [
  { nombre: "Policía Nacional",             sector: "Justicia" },
  { nombre: "Fiscalía General de la Nación", sector: "Justicia" },
  { nombre: "Defensoría del Pueblo",        sector: "Justicia" },
  { nombre: "Medicina Legal",               sector: "Justicia" },
  { nombre: "Juzgado de Familia",           sector: "Justicia" },
  { nombre: "Comisaría de Familia",         sector: "Protección" },
  { nombre: "ICBF",                         sector: "Protección" },
  { nombre: "Alcaldía Municipal",           sector: "Protección" },
  { nombre: "Casa de Acogida",              sector: "Protección" },
  { nombre: "Hospital / Clínica",           sector: "Salud" },
  { nombre: "Unidad de Salud Mental",       sector: "Salud" },
  { nombre: "Unidad Comunitaria de Salud Familiar (UCSF)", sector: "Salud" },
];

export const entidadesPorCaso = {
  "SAL-001": [
    {
      id: 1,
      sector: "Justicia",
      entidad: "Policía Nacional",
      departamento: "San Salvador",
      ciudad: "San Salvador",
      municipio: "San Salvador Centro",
      direccion: "Av. Juan Pablo II, Centro de Gobierno",
      telefono: "2527-0000",
      correo: "atencion@policia.gov.sv",
      tieneUsuarioSalvia: true,
      objetivo: "Exigir la recepción formal de la denuncia por violencia intrafamiliar.",
      ultimaAccion: { fecha: "2026-03-10", descripcion: "Oficio radicado exigiendo la recepción formal de la denuncia." },
      canalActivacion: "Notificación (Oficio)",
      estadoRuta: "Activo",
      fechaLimiteRespuesta: "2026-03-25",
      obligacionesCompletadas: [
        "Diligenciamiento Acta de Derechos a Víctimas de VBG",
        "Coordinación con Policía Judicial para recepción de denuncia",
      ],
    },
    {
      id: 2,
      sector: "Salud",
      entidad: "Hospital / Clínica",
      departamento: "San Salvador",
      ciudad: "San Salvador",
      municipio: "San Salvador Centro",
      direccion: "25 Av. Norte, Barrio San Miguelito",
      telefono: "2231-9200",
      correo: "atencion@hospital.gov.sv",
      tieneUsuarioSalvia: false,
      objetivo: "Atención médica y valoración de lesiones.",
      ultimaAccion: { fecha: "2026-03-04", descripcion: "Barrera de demora en atención médica resuelta tras gestión telefónica." },
      canalActivacion: "Llamada",
      estadoRuta: "Concluido",
      fechaLimiteRespuesta: "2026-03-08",
      obligacionesCompletadas: [
        "Aplicación Protocolo de Atención Integral en Salud a Víctimas de VSx (Res. 0459 de 2012)",
        "Intervención terapéutica inicial en salud mental",
        "Interconsulta a profesionales requeridos",
        "Derivación a otros sectores (justicia, protección, otro ¿cuál?)",
      ],
    },
    {
      id: 3,
      sector: "Protección",
      entidad: "Comisaría de Familia",
      departamento: "San Salvador",
      ciudad: "San Salvador",
      municipio: "San Salvador Centro",
      direccion: "Calle Rubén Darío, Centro de Gobierno",
      telefono: "2527-1500",
      correo: "atencion@comisariafamilia.gov.sv",
      tieneUsuarioSalvia: false,
      objetivo: "Solicitar medida de protección provisional para la víctima.",
      ultimaAccion: { fecha: "2026-07-28", descripcion: "Se recibió confirmación de recepción de la solicitud de medida de protección." },
      canalActivacion: "Llamada",
      estadoRuta: "Activo",
      fechaLimiteRespuesta: "2026-08-15",
      obligacionesCompletadas: [
        "Recepción de solicitud de medida de protección",
        "Aplicación de instrumento de valoración del riesgo",
      ],
    },
  ],
  "SAL-002": [
    {
      id: 1,
      sector: "Justicia",
      entidad: "Fiscalía General de la Nación",
      departamento: "Santa Ana",
      ciudad: "Santa Ana",
      municipio: "Santa Ana Centro",
      direccion: "3.ª Calle Poniente, Santa Ana Centro",
      telefono: "2440-1122",
      correo: "radicacion@fiscalia.gov.sv",
      tieneUsuarioSalvia: true,
      objetivo: "Solicitar priorización del proceso penal en curso.",
      ultimaAccion: { fecha: "2026-04-10", descripcion: "Oficio radicado solicitando información sobre el estado del proceso penal." },
      canalActivacion: "Denuncia fácil",
      estadoRuta: "Remitido",
      fechaLimiteRespuesta: "2026-04-20",
      obligacionesCompletadas: [
        "Recepción de denuncia / reporte de inicio",
        "Valoración del riesgo de la víctima",
        "Actos urgentes de investigación",
      ],
    },
  ],
  "SAL-003": [
    {
      id: 1,
      sector: "Justicia",
      entidad: "Policía Nacional",
      departamento: "Sonsonate",
      ciudad: "Sonsonate",
      municipio: "Sonsonate Centro",
      direccion: "1.ª Calle Oriente, Sonsonate Centro",
      telefono: "2451-0033",
      correo: "atencion.sonsonate@policia.gov.sv",
      tieneUsuarioSalvia: true,
      objetivo: "Solicitar copia de la denuncia interpuesta por violencia familiar.",
      ultimaAccion: null,
      canalActivacion: "Víctima activó",
      estadoRuta: "Activo",
      fechaLimiteRespuesta: null,
      obligacionesCompletadas: [],
    },
  ],
  "SAL-004": [
    {
      id: 1,
      sector: "Justicia",
      entidad: "Policía Nacional",
      departamento: "San Miguel",
      ciudad: "San Miguel",
      municipio: "San Miguel Centro",
      direccion: "4.ª Av. Norte, San Miguel Centro",
      telefono: "2661-4477",
      correo: "atencion.sanmiguel@policia.gov.sv",
      tieneUsuarioSalvia: false,
      objetivo: "Dar seguimiento al estado de la denuncia interpuesta.",
      ultimaAccion: { fecha: "2026-07-08", descripcion: "Se brindó información actualizada sobre el estado de la denuncia." },
      canalActivacion: "Mi Salvia",
      estadoRuta: "Con barreras en gestión",
      fechaLimiteRespuesta: "2026-07-15",
      obligacionesCompletadas: [
        "Diligenciamiento Acta de Derechos a Víctimas de VBG",
      ],
    },
  ],
};

export const generarEntidadesGenerico = () => [];
