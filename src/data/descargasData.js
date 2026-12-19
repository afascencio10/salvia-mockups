// Datos de referencia del mockup de la pantalla «Descargas».
// Archivo GENERADO (no editar a mano) a partir de:
//  - los libros de la especificación de descargas (69 filtros de la v1: 12 obligatorios y 57 recomendados);
//  - el catálogo DIVIPOLA de Salvia (33 departamentos y 1.121 municipios);
//  - conteos agregados por departamento, municipio y entidad (sin datos personales).
// Los conteos por opción son los de la medición del 16-dic-2026; el conteo de registros esperados que muestra
// la pantalla es una estimación de demostración, no una consulta real.

export const FECHA_MEDICION = "2026-12-16";

// «Hoy» simulado: la demostración no depende del reloj del navegador.
export const HOY_DEMO = "2026-12-18";

export const MAX_EN_PROGRESO = 3;

export const VIGENCIA_DIAS = 5;

export const UMBRAL_ARCHIVO_GRANDE = 10000;

export const DESCARGABLES = [
 {
  "id": 1,
  "nombre": "Reporte",
  "descripcion": "Reportes recibidos: quién reporta, si el reporte es válido y si generó un caso.",
  "filaPor": "1 fila por reporte",
  "entidadPrincipal": "victim_contact",
  "total": 3516,
  "fechaBase": "Fecha de creación del reporte",
  "rangoDatos": [
   "2024-05-20",
   "2026-12-14"
  ],
  "archivo": "reporte"
 },
 {
  "id": 2,
  "nombre": "Registro · Formulario 1",
  "descripcion": "Casos registrados con el Formulario 1 (hasta marzo de 2026): víctima, hechos y riesgo.",
  "filaPor": "1 fila por caso con Formulario 1",
  "entidadPrincipal": "victim_case",
  "total": 14168,
  "fechaBase": "Fecha de creación del caso",
  "rangoDatos": [
   "2024-05-21",
   "2026-03-04"
  ],
  "archivo": "registro_formulario1"
 },
 {
  "id": 3,
  "nombre": "Registro · Formulario 2",
  "descripcion": "Casos registrados con el Formulario 2: tamizaje, violencias, persona agresora y estado del caso.",
  "filaPor": "1 fila por caso con Formulario 2",
  "entidadPrincipal": "victim_case",
  "total": 3347,
  "fechaBase": "Fecha de creación del caso",
  "rangoDatos": [
   "2026-03-04",
   "2026-12-16"
  ],
  "archivo": "registro_formulario2",
  "casilla": {
   "clave": "borradores",
   "etiqueta": "Incluir borradores",
   "registros": 206,
   "ayuda": "Los casos en estado «Borrador» no salen por defecto."
  }
 },
 {
  "id": 4,
  "nombre": "Seguimiento V.4",
  "descripcion": "Seguimientos diligenciados con el formulario V.4: estado, riesgo y remisiones a los equipos.",
  "filaPor": "1 fila por seguimiento diligenciado con el formulario «Seguimiento V.4»",
  "entidadPrincipal": "follow_up_v2",
  "total": 174,
  "fechaBase": "Fecha de diligenciamiento del seguimiento",
  "rangoDatos": [
   "2026-10-23",
   "2026-12-15"
  ],
  "archivo": "seguimiento_v4"
 },
 {
  "id": 5,
  "nombre": "Remisiones a Psicosocial",
  "descripcion": "Remisiones de casos al equipo psicosocial: tipo, estado y equipo que remite.",
  "filaPor": "1 fila por remisión a psicosocial",
  "entidadPrincipal": "psychosocial_support",
  "total": 68,
  "fechaBase": "Fecha de la remisión",
  "rangoDatos": [
   "2026-05-18",
   "2026-12-16"
  ],
  "archivo": "remisiones_psicosocial"
 },
 {
  "id": 6,
  "nombre": "Remisiones a Medidas de emergencia",
  "descripcion": "Remisiones de casos a medidas de emergencia: estado, urgencia y equipo que remite.",
  "filaPor": "1 fila por remisión a medidas de emergencia",
  "entidadPrincipal": "emergency_measure_referral",
  "total": 92,
  "fechaBase": "Fecha de registro de la remisión",
  "rangoDatos": [
   "2026-09-14",
   "2026-12-16"
  ],
  "archivo": "remisiones_medidas_emergencia",
  "casilla": {
   "clave": "prueba",
   "etiqueta": "Incluir datos de prueba",
   "registros": 17,
   "ayuda": "Las remisiones del equipo «seed-rme» (datos de prueba) no salen por defecto."
  }
 },
 {
  "id": 7,
  "nombre": "Notificaciones",
  "descripcion": "Oficios enviados a entidades: estado del oficio, sector y entidad destinataria.",
  "filaPor": "1 fila por oficio a una entidad",
  "entidadPrincipal": "entity_letter",
  "total": 235,
  "fechaBase": "Fecha de creación del oficio",
  "rangoDatos": [
   "2026-06-10",
   "2026-12-14"
  ],
  "archivo": "notificaciones"
 },
 {
  "id": 8,
  "nombre": "Formularios psicosociales",
  "descripcion": "Sesiones psicosociales con su formulario. Se elige el tipo de formulario y se genera un archivo.",
  "filaPor": "1 fila por sesión psicosocial; un archivo por tipo de formulario",
  "entidadPrincipal": "team_contact",
  "total": 298,
  "fechaBase": "Fecha de creación de la sesión",
  "rangoDatos": [
   "2026-05-28",
   "2026-12-15"
  ]
 },
 {
  "id": 9,
  "nombre": "Medidas de emergencia concretas",
  "descripcion": "Medidas entregadas o gestionadas: tipo de medida, estado y riesgo inminente.",
  "filaPor": "1 fila por medida de emergencia concreta",
  "entidadPrincipal": "emergency_measure",
  "total": 203,
  "fechaBase": "Fecha de creación de la medida",
  "rangoDatos": [
   "2026-06-05",
   "2026-12-16"
  ],
  "archivo": "medidas_emergencia"
 },
 {
  "id": 10,
  "nombre": "Barreras",
  "descripcion": "Barreras de acceso a la ruta registradas por los equipos: sector y estado.",
  "filaPor": "1 fila por barrera de acceso a la ruta",
  "entidadPrincipal": "barrier_v2",
  "total": 209,
  "fechaBase": "Fecha de registro de la barrera",
  "rangoDatos": [
   "2026-06-04",
   "2026-12-11"
  ],
  "archivo": "barreras"
 },
 {
  "id": 11,
  "nombre": "Entidades en la ruta",
  "descripcion": "Entidades (sedes) vinculadas a la ruta de atención de cada caso.",
  "filaPor": "1 fila por entidad (sede) vinculada a la ruta de un caso",
  "entidadPrincipal": "entity_case",
  "total": 128,
  "fechaBase": "Fecha en que se vinculó la entidad",
  "rangoDatos": [
   "2026-07-30",
   "2026-12-15"
  ],
  "archivo": "entidades_ruta"
 }
];

// Descargable 8: cada tipo de formulario genera su propio archivo.
export const FORMULARIOS_PSICOSOCIALES = [
 {
  "valor": "primer_contacto",
  "etiqueta": "Primer Contacto Psicosocial",
  "registros": 107,
  "archivo": "formulario_primer_contacto"
 },
 {
  "valor": "primera_atencion",
  "etiqueta": "Primera Atención Psicosocial",
  "registros": 42,
  "archivo": "formulario_primera_atencion"
 },
 {
  "valor": "atencion_psicosocial",
  "etiqueta": "Atención Psicosocial",
  "registros": 40,
  "archivo": "formulario_atencion_psicosocial"
 },
 {
  "valor": "cierre_psicosocial",
  "etiqueta": "Cierre Psicosocial",
  "registros": 43,
  "archivo": "formulario_cierre_psicosocial"
 }
];

export const FILTROS = {
 "1": [
  {
   "id": "D1-01",
   "etiqueta": "Fecha de creación del reporte",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se compara sin convertir de zona (la columna ya guarda la hora de Colombia): columna ≥ desde 00:00:00 y < (hasta + 1 día) 00:00:00.",
   "columna": "Fecha de creación",
   "cobertura": "3.516 / 3.516"
  },
  {
   "id": "D1-02",
   "etiqueta": "Estado del reporte",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado del reporte",
   "cobertura": "3.516 / 3.516",
   "opciones": [
    {
     "valor": "v",
     "etiqueta": "Válido",
     "registros": 1247,
     "sinDato": false
    },
    {
     "valor": "i",
     "etiqueta": "Inválido",
     "registros": 2269,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D1-03",
   "etiqueta": "¿El reporte generó un caso?",
   "obligatorio": false,
   "control": "sino",
   "familia": "Indicadores Sí / No",
   "sensibilidad": "General",
   "regla": "Sí = existe al menos un caso que apunta al reporte; No = ninguno. Se calcula con una verificación de existencia, no es una columna.",
   "columna": "¿El reporte generó un caso?",
   "cobertura": "3.516 / 3.516",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 147
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 3369
    }
   ]
  },
  {
   "id": "D1-04",
   "etiqueta": "Tipo de reporte (quién reporta)",
   "obligatorio": false,
   "control": "multi",
   "familia": "Tipo o clase",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Tipo de reporte",
   "cobertura": "565 / 3.516",
   "opciones": [
    {
     "valor": "report_type_v",
     "etiqueta": "Es la víctima (formulario v1)",
     "registros": 106,
     "sinDato": false
    },
    {
     "valor": "report_type_r",
     "etiqueta": "Reporta un hecho de otra persona (formulario v1)",
     "registros": 443,
     "sinDato": false
    },
    {
     "valor": "report_type_v2_victima",
     "etiqueta": "Víctima (formulario v2)",
     "registros": 9,
     "sinDato": false
    },
    {
     "valor": "report_type_v2_tercero",
     "etiqueta": "Tercera persona (formulario v2)",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "report_type_v2_familiar",
     "etiqueta": "Familiar de víctima de feminicidio u homicidio (v2)",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "report_type_v2_hombre",
     "etiqueta": "Hombre con posibilidad de ejercer violencia (v2)",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(sin Formulario 2)",
     "etiqueta": "(Sin dato)",
     "registros": 2951,
     "sinDato": true,
     "nota": "Reporte sin Formulario 2"
    }
   ]
  }
 ],
 "2": [
  {
   "id": "D2-01",
   "etiqueta": "Fecha de creación del caso",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se compara sin convertir de zona (la columna ya guarda la hora de Colombia): columna ≥ desde 00:00:00 y < (hasta + 1 día) 00:00:00. Sin ventana del cliente: el rango del usuario manda (DEC-14).",
   "columna": "Fecha de creación",
   "cobertura": "14.168 / 14.168"
  },
  {
   "id": "D2-02",
   "etiqueta": "Departamento → Municipio de atención",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Ubicación",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Lugar de atención",
   "cobertura": "14.168 / 14.168"
  },
  {
   "id": "D2-04",
   "etiqueta": "Rango de edad",
   "obligatorio": false,
   "control": "multi",
   "familia": "Características de la víctima",
   "sensibilidad": "General",
   "regla": "Edad = años cumplidos entre la fecha de nacimiento y la fecha de creación del caso. NO se usa la columna de edad (no es confiable). Una fecha de nacimiento de más de 110 años o posterior a la creación cae en «No válida».",
   "columna": "Fecha de nacimiento / Edad (años cumplidos)",
   "cobertura": "13.041 / 14.168",
   "opciones": [
    {
     "valor": "0-5",
     "etiqueta": "0 a 5 años",
     "registros": 31,
     "sinDato": false
    },
    {
     "valor": "6-11",
     "etiqueta": "6 a 11 años",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "12-17",
     "etiqueta": "12 a 17 años",
     "registros": 42,
     "sinDato": false
    },
    {
     "valor": "18-28",
     "etiqueta": "18 a 28 años",
     "registros": 3662,
     "sinDato": false
    },
    {
     "valor": "29-59",
     "etiqueta": "29 a 59 años",
     "registros": 8695,
     "sinDato": false
    },
    {
     "valor": "60+",
     "etiqueta": "60 años o más",
     "registros": 605,
     "sinDato": false
    },
    {
     "valor": "(no válida)",
     "etiqueta": "(Sin dato)",
     "registros": 1127,
     "sinDato": true,
     "nota": "Fecha de nacimiento no válida (más de 110 años o posterior a la creación)"
    }
   ]
  },
  {
   "id": "D2-05",
   "etiqueta": "Sexo",
   "obligatorio": false,
   "control": "multi",
   "familia": "Características de la víctima",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Sexo",
   "cobertura": "14.085 / 14.168",
   "opciones": [
    {
     "valor": "m",
     "etiqueta": "Hombre",
     "registros": 305,
     "sinDato": false
    },
    {
     "valor": "w",
     "etiqueta": "Mujer",
     "registros": 13773,
     "sinDato": false
    },
    {
     "valor": "i",
     "etiqueta": "Intersexual",
     "registros": 7,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 83,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D2-09",
   "etiqueta": "Nacionalidad",
   "obligatorio": false,
   "control": "multi",
   "familia": "Características de la víctima",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Nacionalidad",
   "cobertura": "14.085 / 14.168",
   "opciones": [
    {
     "valor": "c",
     "etiqueta": "Colombiana",
     "registros": 13674,
     "sinDato": false
    },
    {
     "valor": "f",
     "etiqueta": "Extranjera",
     "registros": 411,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 83,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D2-12",
   "etiqueta": "Ocurrencia de los hechos (primera vez o recurrente)",
   "obligatorio": false,
   "control": "unica",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "Igual al valor elegido; «Todos» = sin restricción.",
   "columna": "Ocurrencia de los hechos",
   "cobertura": "14.168 / 14.168",
   "opciones": [
    {
     "valor": "r",
     "etiqueta": "Recurrente",
     "registros": 10270,
     "sinDato": false
    },
    {
     "valor": "f",
     "etiqueta": "Primera vez",
     "registros": 3898,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D2-13",
   "etiqueta": "Violencia experimentada",
   "obligatorio": false,
   "control": "multi",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Violencia experimentada",
   "cobertura": "14.168 / 14.168",
   "opciones": [
    {
     "valor": "ph",
     "etiqueta": "Física",
     "registros": 6468,
     "sinDato": false
    },
    {
     "valor": "ps",
     "etiqueta": "Psicológica",
     "registros": 5842,
     "sinDato": false
    },
    {
     "valor": "sx",
     "etiqueta": "Sexual",
     "registros": 918,
     "sinDato": false
    },
    {
     "valor": "ot",
     "etiqueta": "Otras",
     "registros": 468,
     "sinDato": false
    },
    {
     "valor": "pm",
     "etiqueta": "Patrimonial o económica",
     "registros": 314,
     "sinDato": false
    },
    {
     "valor": "vc",
     "etiqueta": "Vicaria",
     "registros": 114,
     "sinDato": false
    },
    {
     "valor": "po",
     "etiqueta": "Política",
     "registros": 40,
     "sinDato": false
    },
    {
     "valor": "re",
     "etiqueta": "Reproductiva",
     "registros": 4,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D2-15",
   "etiqueta": "Relación con la persona agresora",
   "obligatorio": false,
   "control": "multi",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Relación con el agresor",
   "cobertura": "14.165 / 14.168",
   "opciones": [
    {
     "valor": "pn",
     "etiqueta": "Pareja permanente/temporal",
     "registros": 5870,
     "sinDato": false
    },
    {
     "valor": "ex",
     "etiqueta": "Expareja",
     "registros": 5176,
     "sinDato": false
    },
    {
     "valor": "na",
     "etiqueta": "Ninguno",
     "registros": 503,
     "sinDato": false
    },
    {
     "valor": "ot",
     "etiqueta": "Otro",
     "registros": 476,
     "sinDato": false
    },
    {
     "valor": "fl",
     "etiqueta": "Familiar convivivente",
     "registros": 454,
     "sinDato": false
    },
    {
     "valor": "bf",
     "etiqueta": "Novio",
     "registros": 323,
     "sinDato": false
    },
    {
     "valor": "ng",
     "etiqueta": "Vecino",
     "registros": 313,
     "sinDato": false
    },
    {
     "valor": "fm",
     "etiqueta": "Familiar",
     "registros": 271,
     "sinDato": false
    },
    {
     "valor": "fn",
     "etiqueta": "Familiar no convivivente",
     "registros": 182,
     "sinDato": false
    },
    {
     "valor": "wp",
     "etiqueta": "Compañero de trabajo",
     "registros": 156,
     "sinDato": false
    },
    {
     "valor": "fr",
     "etiqueta": "Amigo",
     "registros": 138,
     "sinDato": false
    },
    {
     "valor": "fd",
     "etiqueta": "Familiar diferente a la pareja",
     "registros": 91,
     "sinDato": false
    },
    {
     "valor": "bs",
     "etiqueta": "Jefe",
     "registros": 79,
     "sinDato": false
    },
    {
     "valor": "pp",
     "etiqueta": "Otro (código pp)",
     "registros": 56,
     "sinDato": false
    },
    {
     "valor": "sp",
     "etiqueta": "Compañero de estudios",
     "registros": 35,
     "sinDato": false
    },
    {
     "valor": "pf",
     "etiqueta": "Amigo de la pareja",
     "registros": 28,
     "sinDato": false
    },
    {
     "valor": "tp",
     "etiqueta": "Otro (código tp)",
     "registros": 14,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 3,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D2-17",
   "etiqueta": "Existe riesgo feminicida",
   "obligatorio": false,
   "control": "sino",
   "familia": "Riesgo y urgencia",
   "sensibilidad": "General",
   "regla": "Sí / No según el valor guardado; «Todos» = sin restricción.",
   "columna": "Existe riesgo feminicida",
   "cobertura": "14.168 / 14.168",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 8308
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 5860
    }
   ]
  },
  {
   "id": "D2-18",
   "etiqueta": "¿Está en riesgo inminente?",
   "obligatorio": false,
   "control": "sino",
   "familia": "Riesgo y urgencia",
   "sensibilidad": "General",
   "regla": "Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "¿Está usted actualmente en riesgo inminente?",
   "cobertura": "9.139 / 14.168",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 3713
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 5426
    }
   ]
  },
  {
   "id": "D2-22",
   "etiqueta": "Fecha de los hechos",
   "obligatorio": false,
   "control": "rango",
   "familia": "Otras fechas (hechos, programada, realización…)",
   "sensibilidad": "General",
   "regla": "Compara la fecha elegida en el formulario (sin hora): columna ≥ desde y < (hasta + 1 día). No se convierte de zona.",
   "columna": "Fecha en que ocurrieron los hechos",
   "cobertura": "14.168 / 14.168",
   "span": [
    "2023-01-01",
    "2026-12-16"
   ]
  }
 ],
 "3": [
  {
   "id": "D3-01",
   "etiqueta": "Fecha de creación del caso",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se compara sin convertir de zona (la columna ya guarda la hora de Colombia): columna ≥ desde 00:00:00 y < (hasta + 1 día) 00:00:00. Sin ventana del cliente: el rango del usuario manda (DEC-14).",
   "columna": "Fecha de creación",
   "cobertura": "3.347 / 3.347"
  },
  {
   "id": "D3-02",
   "etiqueta": "Estado del caso",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Estado del caso",
   "cobertura": "3.346 / 3.347",
   "opciones": [
    {
     "valor": "ra",
     "etiqueta": "Enrutado aprobado",
     "registros": 3022,
     "sinDato": false
    },
    {
     "valor": "bo",
     "etiqueta": "Borrador",
     "registros": 206,
     "sinDato": false,
     "requiere": "borradores",
     "nota": "Solo con «Incluir borradores»"
    },
    {
     "valor": "cd",
     "etiqueta": "Cerrado",
     "registros": 93,
     "sinDato": false
    },
    {
     "valor": "in",
     "etiqueta": "Iniciado",
     "registros": 15,
     "sinDato": false
    },
    {
     "valor": "te",
     "etiqueta": "Terminado",
     "registros": 10,
     "sinDato": false
    },
    {
     "valor": "fc",
     "etiqueta": "Primer contacto",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "r",
     "etiqueta": "Enrutado por aprobar",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "ex",
     "etiqueta": "Vencido",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "is",
     "etiqueta": "Con novedades",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "iv",
     "etiqueta": "Inválido",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 1,
     "sinDato": true,
     "nota": "Sin estado"
    }
   ]
  },
  {
   "id": "D3-03",
   "etiqueta": "Nivel de riesgo del tamizaje",
   "obligatorio": false,
   "control": "multi",
   "familia": "Riesgo y urgencia",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Nivel de riesgo del tamizaje",
   "cobertura": "3.141 / 3.347",
   "opciones": [
    {
     "valor": "1",
     "etiqueta": "Bajo",
     "registros": 503,
     "sinDato": false
    },
    {
     "valor": "2",
     "etiqueta": "Moderado",
     "registros": 782,
     "sinDato": false
    },
    {
     "valor": "3",
     "etiqueta": "Alto",
     "registros": 1267,
     "sinDato": false
    },
    {
     "valor": "4",
     "etiqueta": "Extremo",
     "registros": 589,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 206,
     "sinDato": true,
     "nota": "Sin nivel de riesgo (borradores)"
    }
   ]
  },
  {
   "id": "D3-04",
   "etiqueta": "Departamento → Municipio del hecho",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Ubicación",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del hecho · Municipio del hecho",
   "cobertura": "3.116 / 3.347"
  },
  {
   "id": "D3-06",
   "etiqueta": "Fecha del hecho",
   "obligatorio": false,
   "control": "rango",
   "familia": "Otras fechas (hechos, programada, realización…)",
   "sensibilidad": "General",
   "regla": "La fecha del hecho es una fecha sin hora: columna ≥ desde y ≤ hasta.",
   "columna": "Fecha del hecho",
   "cobertura": "3.347 / 3.347",
   "span": [
    "2023-01-01",
    "2026-12-16"
   ]
  },
  {
   "id": "D3-07",
   "etiqueta": "Rango de edad",
   "obligatorio": false,
   "control": "multi",
   "familia": "Características de la víctima",
   "sensibilidad": "General",
   "regla": "Edad = años cumplidos entre la fecha de nacimiento y la fecha de creación del caso; los 6 rangos son los mismos del Formulario 1. Fecha de nacimiento de más de 110 años o posterior a la creación = «No válida».",
   "columna": "Fecha de nacimiento (calculado)",
   "cobertura": "3.137 / 3.347",
   "opciones": [
    {
     "valor": "0-5",
     "etiqueta": "0 a 5 años",
     "registros": 19,
     "sinDato": false
    },
    {
     "valor": "6-11",
     "etiqueta": "6 a 11 años",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "12-17",
     "etiqueta": "12 a 17 años",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "18-28",
     "etiqueta": "18 a 28 años",
     "registros": 947,
     "sinDato": false
    },
    {
     "valor": "29-59",
     "etiqueta": "29 a 59 años",
     "registros": 2076,
     "sinDato": false
    },
    {
     "valor": "60+",
     "etiqueta": "60 años o más",
     "registros": 92,
     "sinDato": false
    },
    {
     "valor": "(no válida)",
     "etiqueta": "(Sin dato)",
     "registros": 210,
     "sinDato": true,
     "nota": "Fecha de nacimiento no válida (más de 110 años o posterior a la creación)"
    }
   ]
  },
  {
   "id": "D3-08",
   "etiqueta": "Tipos de violencia",
   "obligatorio": false,
   "control": "multi",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "La persona puede marcar varias opciones: el registro entra si tiene al menos una de las elegidas (O). Se consulta la tabla puente de listas del Formulario 2, filtrando por la categoría.",
   "columna": "Tipos de violencia",
   "cobertura": "3.126 / 3.347",
   "opciones": [
    {
     "valor": "ps",
     "etiqueta": "Psicológica / emocional",
     "registros": 2968,
     "sinDato": false
    },
    {
     "valor": "fi",
     "etiqueta": "Física",
     "registros": 1948,
     "sinDato": false
    },
    {
     "valor": "po",
     "etiqueta": "Patrimonial o económica",
     "registros": 1066,
     "sinDato": false
    },
    {
     "valor": "se",
     "etiqueta": "Sexual",
     "registros": 639,
     "sinDato": false
    },
    {
     "valor": "vi",
     "etiqueta": "Vicaria (a través de hijos/as u otras personas dependientes)",
     "registros": 548,
     "sinDato": false
    },
    {
     "valor": "pl",
     "etiqueta": "Política",
     "registros": 44,
     "sinDato": false
    },
    {
     "valor": "re",
     "etiqueta": "Reproductiva",
     "registros": 24,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D3-09",
   "etiqueta": "Ámbitos de la violencia",
   "obligatorio": false,
   "control": "multi",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "La persona puede marcar varias opciones: el registro entra si tiene al menos una de las elegidas (O). Se consulta la tabla puente de listas del Formulario 2, filtrando por la categoría.",
   "columna": "Ámbitos de la violencia",
   "cobertura": "3.126 / 3.347",
   "opciones": [
    {
     "valor": "ic",
     "etiqueta": "Ámbito intrafamiliar (esposos y/o compañeros permanentes y/o parejas de hecho y/o familiares) Conviviente",
     "registros": 1342,
     "sinDato": false
    },
    {
     "valor": "rn",
     "etiqueta": "Ámbito relacional (parejas, exparejas, otros/as) que NO conviven",
     "registros": 1227,
     "sinDato": false
    },
    {
     "valor": "ad",
     "etiqueta": "Ámbito digital",
     "registros": 333,
     "sinDato": false
    },
    {
     "valor": "co",
     "etiqueta": "Ámbito comunitario y/o vecinal y/o organizativo",
     "registros": 218,
     "sinDato": false
    },
    {
     "valor": "al",
     "etiqueta": "Ámbito laboral",
     "registros": 128,
     "sinDato": false
    },
    {
     "valor": "ae",
     "etiqueta": "Ámbito educativo",
     "registros": 80,
     "sinDato": false
    },
    {
     "valor": "ac",
     "etiqueta": "Ámbito de conflicto armado",
     "registros": 34,
     "sinDato": false
    },
    {
     "valor": "ai",
     "etiqueta": "Ámbito institucional",
     "registros": 30,
     "sinDato": false
    },
    {
     "valor": "ap",
     "etiqueta": "Ámbito político",
     "registros": 22,
     "sinDato": false
    },
    {
     "valor": "ce",
     "etiqueta": "Ámbito cultural, entretenimiento y ocio",
     "registros": 15,
     "sinDato": false
    },
    {
     "valor": "as",
     "etiqueta": "Ámbito de la salud",
     "registros": 15,
     "sinDato": false
    },
    {
     "valor": "ri",
     "etiqueta": "Ámbito reclusión intramural",
     "registros": 5,
     "sinDato": false
    },
    {
     "valor": "de",
     "etiqueta": "Ámbito deportivo",
     "registros": 2,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D3-12",
   "etiqueta": "Frecuencia de la agresión",
   "obligatorio": false,
   "control": "multi",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Frecuencia de la agresión",
   "cobertura": "3.139 / 3.347",
   "opciones": [
    {
     "valor": "re",
     "etiqueta": "La agresión ha sido recurrente (más de 2 veces)",
     "registros": 2608,
     "sinDato": false
    },
    {
     "valor": "pr",
     "etiqueta": "Es la primera vez que la agrede",
     "registros": 394,
     "sinDato": false
    },
    {
     "valor": "se",
     "etiqueta": "Es la segunda vez que la agrede",
     "registros": 137,
     "sinDato": false
    },
    {
     "valor": "(borrador)",
     "etiqueta": "(Sin dato)",
     "registros": 208,
     "sinDato": true,
     "nota": "Sin dato (valor por defecto «No» en borradores)"
    }
   ]
  },
  {
   "id": "D3-13",
   "etiqueta": "Relación con la persona agresora",
   "obligatorio": false,
   "control": "multi",
   "familia": "Hechos de violencia y persona agresora",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Relación específica con agresor",
   "cobertura": "3.142 / 3.347",
   "opciones": [
    {
     "valor": "ex",
     "etiqueta": "Expareja o antigua pareja",
     "registros": 1279,
     "sinDato": false
    },
    {
     "valor": "pi",
     "etiqueta": "Pareja íntima",
     "registros": 1052,
     "sinDato": false
    },
    {
     "valor": "sr",
     "etiqueta": "Sin relación",
     "registros": 202,
     "sinDato": false
    },
    {
     "valor": "of",
     "etiqueta": "Otros familiares civiles o consanguíneos -Primo(a)- abuelo(a), tío(a), cuñado(a), suegro(a), madrastra, padrastro, etc.-",
     "registros": 115,
     "sinDato": false
    },
    {
     "valor": "ve",
     "etiqueta": "Vecino(a)",
     "registros": 97,
     "sinDato": false
    },
    {
     "valor": "am",
     "etiqueta": "Amigo(a)",
     "registros": 90,
     "sinDato": false
    },
    {
     "valor": "he",
     "etiqueta": "Hermano(a)",
     "registros": 52,
     "sinDato": false
    },
    {
     "valor": "co",
     "etiqueta": "Compañero(a) de trabajo",
     "registros": 50,
     "sinDato": false
    },
    {
     "valor": "su",
     "etiqueta": "Supervisor(a) / empleador(a) / jefe(a)",
     "registros": 44,
     "sinDato": false
    },
    {
     "valor": "ot",
     "etiqueta": "Otro",
     "registros": 43,
     "sinDato": false
    },
    {
     "valor": "pa",
     "etiqueta": "Padre",
     "registros": 30,
     "sinDato": false
    },
    {
     "valor": "ma",
     "etiqueta": "Madre",
     "registros": 20,
     "sinDato": false
    },
    {
     "valor": "af",
     "etiqueta": "Amigo de la familia",
     "registros": 17,
     "sinDato": false
    },
    {
     "valor": "ci",
     "etiqueta": "Coinquilino(a) / persona con quien comparte vivienda",
     "registros": 15,
     "sinDato": false
    },
    {
     "valor": "cl",
     "etiqueta": "Clientes",
     "registros": 14,
     "sinDato": false
    },
    {
     "valor": "ps",
     "etiqueta": "Proveedor(a) de servicios",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "rp",
     "etiqueta": "Representante de la entidad contratante o de la interventoria en contextos de contratación tercerizada.",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "ce",
     "etiqueta": "Compañero(a) de estudios",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "pr",
     "etiqueta": "Profesor(a) / instructor(a) / coach",
     "registros": 4,
     "sinDato": false
    },
    {
     "valor": "en",
     "etiqueta": "Encargado del cuidado",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "(borrador)",
     "etiqueta": "(Sin dato)",
     "registros": 205,
     "sinDato": true,
     "nota": "Sin dato (valor por defecto «No» en borradores)"
    }
   ]
  },
  {
   "id": "D3-15",
   "etiqueta": "Población de especial protección",
   "obligatorio": false,
   "control": "multi",
   "familia": "Características de la víctima",
   "sensibilidad": "General",
   "regla": "La persona puede marcar varias opciones: el registro entra si tiene al menos una de las elegidas (O). Se consulta la tabla puente de listas del Formulario 2, filtrando por la categoría.",
   "columna": "Población de especial protección",
   "cobertura": "3.128 / 3.347",
   "opciones": [
    {
     "valor": "nn",
     "etiqueta": "Ninguno",
     "registros": 1962,
     "sinDato": false
    },
    {
     "valor": "cf",
     "etiqueta": "Mujer cabeza de familia",
     "registros": 757,
     "sinDato": false
    },
    {
     "valor": "vc",
     "etiqueta": "Víctimas del conflicto armado",
     "registros": 361,
     "sinDato": false
    },
    {
     "valor": "mb",
     "etiqueta": "Mujer buscadora de víctimas de desaparición forzada",
     "registros": 72,
     "sinDato": false
    },
    {
     "valor": "ls",
     "etiqueta": "Líderes(as) sociales",
     "registros": 58,
     "sinDato": false
    },
    {
     "valor": "am",
     "etiqueta": "Adultas(os) mayores",
     "registros": 53,
     "sinDato": false
    },
    {
     "valor": "pd",
     "etiqueta": "Población desmovilizada y/o firmante del Acuerdo de Paz",
     "registros": 27,
     "sinDato": false
    },
    {
     "valor": "md",
     "etiqueta": "Migrantes deportados o expulsados de la República Bolivariana de Venezuela",
     "registros": 19,
     "sinDato": false
    },
    {
     "valor": "aj",
     "etiqueta": "Adolescentes y jóvenes en el Sistema de Responsabilidad Penal",
     "registros": 11,
     "sinDato": false
    },
    {
     "valor": "ph",
     "etiqueta": "Población habitante de calle",
     "registros": 7,
     "sinDato": false
    },
    {
     "valor": "mc",
     "etiqueta": "Migrantes colombianos repatriados",
     "registros": 5,
     "sinDato": false
    },
    {
     "valor": "pl",
     "etiqueta": "Población privada de la libertad",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "np",
     "etiqueta": "Niñas, niños, adolescentes y jóvenes en proceso de restablecimiento de derechos",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "nd",
     "etiqueta": "Niñas, niños, adolescentes y jóvenes desvinculados del conflicto armado",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "vd",
     "etiqueta": "Voluntarias(os) acreditados(as) de la Defensa Civil, la Cruz Roja y el Cuerpo de Bomberos",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "vf",
     "etiqueta": "Veteranas(os) de la Fuerza Pública",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "pp",
     "etiqueta": "Personas del programa de protección a testigos",
     "registros": 0,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D3-20",
   "etiqueta": "Nacionalidad",
   "obligatorio": false,
   "control": "multi",
   "familia": "Características de la víctima",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Nacionalidad",
   "cobertura": "3.143 / 3.347",
   "opciones": [
    {
     "valor": "co",
     "etiqueta": "Colombiana",
     "registros": 2941,
     "sinDato": false
    },
    {
     "valor": "ex",
     "etiqueta": "Extranjera",
     "registros": 201,
     "sinDato": false
    },
    {
     "valor": "ap",
     "etiqueta": "Apátrida (personas sin nacionalidad)",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(borrador)",
     "etiqueta": "(Sin dato)",
     "registros": 204,
     "sinDato": true,
     "nota": "Sin dato (valor por defecto «No» en borradores)"
    }
   ]
  }
 ],
 "4": [
  {
   "id": "D4-01",
   "etiqueta": "Fecha de diligenciamiento del seguimiento",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha y hora de diligenciamiento del formulario",
   "cobertura": "174 / 174"
  },
  {
   "id": "D4-02",
   "etiqueta": "Estado del seguimiento",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado del seguimiento",
   "cobertura": "174 / 174",
   "opciones": [
    {
     "valor": "REALIZADO",
     "etiqueta": "Realizado",
     "registros": 120,
     "sinDato": false
    },
    {
     "valor": "VENCIDO",
     "etiqueta": "Vencido",
     "registros": 23,
     "sinDato": false
    },
    {
     "valor": "PENDIENTE",
     "etiqueta": "Pendiente",
     "registros": 20,
     "sinDato": false
    },
    {
     "valor": "NO_COMPLETADO",
     "etiqueta": "No completado",
     "registros": 10,
     "sinDato": false
    },
    {
     "valor": "REPROGRAMADO",
     "etiqueta": "Reprogramado",
     "registros": 1,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D4-05",
   "etiqueta": "Equipo de seguimiento",
   "obligatorio": false,
   "control": "multi",
   "familia": "Equipo y personas que atienden",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Equipo de seguimiento",
   "cobertura": "173 / 174",
   "opciones": [
    {
     "valor": "SIN_EQUIPO",
     "etiqueta": "Sin equipo",
     "registros": 143,
     "sinDato": false
    },
    {
     "valor": "Riesgo alto",
     "etiqueta": "Riesgo alto",
     "registros": 19,
     "sinDato": false
    },
    {
     "valor": "Riesgo bajo",
     "etiqueta": "Riesgo bajo",
     "registros": 11,
     "sinDato": false
    },
    {
     "valor": "Hombres",
     "etiqueta": "Hombres",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 1,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D4-06",
   "etiqueta": "Nivel de riesgo del seguimiento",
   "obligatorio": false,
   "control": "multi",
   "familia": "Riesgo y urgencia",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Nivel de riesgo",
   "cobertura": "174 / 174",
   "opciones": [
    {
     "valor": "SIN_EVALUAR",
     "etiqueta": "Sin evaluar",
     "registros": 150,
     "sinDato": false
    },
    {
     "valor": "BAJO",
     "etiqueta": "Bajo",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "MODERADO",
     "etiqueta": "Moderado",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "ALTO",
     "etiqueta": "Alto",
     "registros": 9,
     "sinDato": false
    },
    {
     "valor": "EXTREMO",
     "etiqueta": "Extremo",
     "registros": 13,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D4-13",
   "etiqueta": "¿Hubo nuevos hechos de violencia desde el último seguimiento?",
   "obligatorio": false,
   "control": "sino",
   "familia": "Respuestas clave del formulario",
   "sensibilidad": "General",
   "regla": "Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "¿Hubo nuevos hechos de violencia desde el último seguimiento?",
   "cobertura": "147 / 174",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 38
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 109
    }
   ]
  },
  {
   "id": "D4-14",
   "etiqueta": "¿Hay necesidades que requieren remisión a los equipos?",
   "obligatorio": false,
   "control": "sino",
   "familia": "Respuestas clave del formulario",
   "sensibilidad": "General",
   "regla": "Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "¿Hay necesidades que requieran remisión a los equipos?",
   "cobertura": "129 / 174",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 67
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 62
    }
   ]
  },
  {
   "id": "D4-15",
   "etiqueta": "Equipos a los que remite",
   "obligatorio": false,
   "control": "multi",
   "familia": "Respuestas clave del formulario",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Equipos a los que remite",
   "cobertura": "66 / 174",
   "opciones": [
    {
     "valor": "medidas",
     "etiqueta": "Medidas de Emergencia",
     "registros": 48,
     "sinDato": false
    },
    {
     "valor": "psico",
     "etiqueta": "Atención psicosocial",
     "registros": 17,
     "sinDato": false
    },
    {
     "valor": "estabilizacion",
     "etiqueta": "Estabilización",
     "registros": 10,
     "sinDato": false
    },
    {
     "valor": "osignh",
     "etiqueta": "Psicosocial Personas OSIGNH",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "discapacidad",
     "etiqueta": "Equipo Discapacidad",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "hombres",
     "etiqueta": "Atención Hombres",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(sin respuesta)",
     "etiqueta": "(Sin dato)",
     "registros": 108,
     "sinDato": true,
     "nota": "Pregunta sin responder en el envío"
    }
   ]
  },
  {
   "id": "D4-17",
   "etiqueta": "¿Se concluye el ciclo de atención?",
   "obligatorio": false,
   "control": "sino",
   "familia": "Respuestas clave del formulario",
   "sensibilidad": "General",
   "regla": "Sí / No según el valor guardado; «Todos» = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "¿Se concluye el ciclo de atención?",
   "cobertura": "127 / 174",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 6
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 121
    }
   ]
  }
 ],
 "5": [
  {
   "id": "D5-01",
   "etiqueta": "Fecha de la remisión",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha de la remisión",
   "cobertura": "68 / 68"
  },
  {
   "id": "D5-02",
   "etiqueta": "Tipo de remisión",
   "obligatorio": false,
   "control": "multi",
   "familia": "Tipo o clase",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Tipo de remisión",
   "cobertura": "68 / 68",
   "opciones": [
    {
     "valor": "derivacion",
     "etiqueta": "Derivación",
     "registros": 64,
     "sinDato": false
    },
    {
     "valor": "osignh",
     "etiqueta": "OSIGNH",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "psicosocial",
     "etiqueta": "Psicosocial",
     "registros": 1,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D5-03",
   "etiqueta": "Estado de la remisión",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado de la remisión",
   "cobertura": "68 / 68",
   "opciones": [
    {
     "valor": "abierto",
     "etiqueta": "Abierto",
     "registros": 17,
     "sinDato": false,
     "nota": "Incluye el valor heredado «ACTIVE» (DEF-36)"
    },
    {
     "valor": "en_gestion",
     "etiqueta": "En gestión",
     "registros": 31,
     "sinDato": false
    },
    {
     "valor": "en_devolucion",
     "etiqueta": "En devolución",
     "registros": 4,
     "sinDato": false
    },
    {
     "valor": "cerrado",
     "etiqueta": "Cerrado",
     "registros": 16,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D5-04",
   "etiqueta": "Equipo que remite",
   "obligatorio": false,
   "control": "multi",
   "familia": "Equipo y personas que atienden",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Equipo que remite",
   "cobertura": "33 / 68",
   "opciones": [
    {
     "valor": "Riesgo bajo",
     "etiqueta": "Riesgo bajo",
     "registros": 12,
     "sinDato": false
    },
    {
     "valor": "Riesgo alto",
     "etiqueta": "Riesgo alto",
     "registros": 9,
     "sinDato": false
    },
    {
     "valor": "Supervisor",
     "etiqueta": "Supervisor",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "SIN_EQUIPO",
     "etiqueta": "Sin equipo",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 35,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D5-12",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ],
 "6": [
  {
   "id": "D6-01",
   "etiqueta": "Fecha de registro de la remisión en la plataforma",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha de registro en la plataforma",
   "cobertura": "92 / 92"
  },
  {
   "id": "D6-02",
   "etiqueta": "Estado de la remisión",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado de la remisión",
   "cobertura": "92 / 92",
   "opciones": [
    {
     "valor": "pendiente_de_revision",
     "etiqueta": "Pendiente de revisión",
     "registros": 30,
     "sinDato": false
    },
    {
     "valor": "riesgo_inminente_por_decidir_via",
     "etiqueta": "Riesgo inminente: por decidir vía",
     "registros": 14,
     "sinDato": false
    },
    {
     "valor": "asignada",
     "etiqueta": "Asignada",
     "registros": 12,
     "sinDato": false
    },
    {
     "valor": "en_seguimiento",
     "etiqueta": "En seguimiento",
     "registros": 9,
     "sinDato": false
    },
    {
     "valor": "descartada",
     "etiqueta": "Descartada",
     "registros": 4,
     "sinDato": false
    },
    {
     "valor": "por_asignar",
     "etiqueta": "Por asignar",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "cerrada_por_no_contacto",
     "etiqueta": "Cerrada por no contacto",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "por_cotizar",
     "etiqueta": "Por cotizar",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "aprobadas",
     "etiqueta": "Aprobadas",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "riesgo_inminente_por_entregar_medida",
     "etiqueta": "Riesgo inminente: por entregar medida",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "devuelta_para_justificacion",
     "etiqueta": "Devuelta para justificación",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "riesgo_inminente_por_escalar_cruz_roja",
     "etiqueta": "Riesgo inminente: por escalar a Cruz Roja",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "devuelta_a_seguimiento",
     "etiqueta": "Devuelta a seguimiento",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "por_aprobar_cotizaciones",
     "etiqueta": "Por aprobar cotizaciones",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "en_gestion_documental",
     "etiqueta": "En gestión documental",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "caracterizado",
     "etiqueta": "Caracterizado",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "por_revisar_trazabilidad",
     "etiqueta": "Por revisar trazabilidad",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "riesgo_inminente_por_confirmar_seguridad",
     "etiqueta": "Riesgo inminente: por confirmar seguridad",
     "registros": 1,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D6-03",
   "etiqueta": "Urgencia",
   "obligatorio": false,
   "control": "unica",
   "familia": "Riesgo y urgencia",
   "sensibilidad": "General",
   "regla": "Igual al valor elegido; «Todos» = sin restricción.",
   "columna": "Urgencia",
   "cobertura": "92 / 92",
   "opciones": [
    {
     "valor": "normal",
     "etiqueta": "Normal",
     "registros": 63,
     "sinDato": false
    },
    {
     "valor": "riesgo_inminente",
     "etiqueta": "Riesgo inminente",
     "registros": 29,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D6-06",
   "etiqueta": "Equipo que remite",
   "obligatorio": false,
   "control": "multi",
   "familia": "Equipo y personas que atienden",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Equipo que remite",
   "cobertura": "74 / 92",
   "opciones": [
    {
     "valor": "Riesgo bajo",
     "etiqueta": "Riesgo bajo",
     "registros": 45,
     "sinDato": false
    },
    {
     "valor": "Riesgo alto",
     "etiqueta": "Riesgo alto",
     "registros": 11,
     "sinDato": false
    },
    {
     "valor": "SIN_EQUIPO",
     "etiqueta": "Sin equipo",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "seed-rme",
     "etiqueta": "seed-rme (dato de prueba)",
     "registros": 17,
     "sinDato": false,
     "requiere": "prueba",
     "nota": "Solo con «Incluir datos de prueba»"
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 18,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D6-11",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ],
 "7": [
  {
   "id": "D7-01",
   "etiqueta": "Fecha de creación del oficio",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha de creación del oficio",
   "cobertura": "235 / 235"
  },
  {
   "id": "D7-02",
   "etiqueta": "Estado del oficio",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado del oficio",
   "cobertura": "235 / 235",
   "opciones": [
    {
     "valor": "por_proyectar",
     "etiqueta": "Por proyectar",
     "registros": 141,
     "sinDato": false
    },
    {
     "valor": "para_revisar",
     "etiqueta": "Para revisar",
     "registros": 46,
     "sinDato": false
    },
    {
     "valor": "en_correccion",
     "etiqueta": "En corrección",
     "registros": 16,
     "sinDato": false
    },
    {
     "valor": "aprobacion_juridica",
     "etiqueta": "Aprobación jurídica",
     "registros": 9,
     "sinDato": false
    },
    {
     "valor": "para_radicar",
     "etiqueta": "Para radicar",
     "registros": 0,
     "sinDato": false
    },
    {
     "valor": "radicado",
     "etiqueta": "Radicado",
     "registros": 5,
     "sinDato": false
    },
    {
     "valor": "respondido",
     "etiqueta": "Respondido",
     "registros": 18,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D7-04",
   "etiqueta": "Sector de la entidad",
   "obligatorio": false,
   "control": "multi",
   "familia": "Entidad y sector",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Sector de la entidad",
   "cobertura": "146 / 235",
   "opciones": [
    {
     "valor": "js",
     "etiqueta": "Justicia",
     "registros": 76,
     "sinDato": false
    },
    {
     "valor": "he",
     "etiqueta": "Salud",
     "registros": 36,
     "sinDato": false
    },
    {
     "valor": "pt",
     "etiqueta": "Protección",
     "registros": 30,
     "sinDato": false
    },
    {
     "valor": "os",
     "etiqueta": "Otros sectores",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "ot",
     "etiqueta": "Otro",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "(sin entidad)",
     "etiqueta": "(Sin dato)",
     "registros": 89,
     "sinDato": true,
     "nota": "El oficio no tiene entidad asociada"
    }
   ]
  },
  {
   "id": "D7-05",
   "etiqueta": "Entidad",
   "obligatorio": false,
   "control": "busqueda",
   "familia": "Entidad y sector",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Entidad",
   "cobertura": "146 / 235",
   "opciones": [
    {
     "valor": "ent-01",
     "etiqueta": "Policía Nacional",
     "registros": 55,
     "sinDato": false
    },
    {
     "valor": "ent-02",
     "etiqueta": "IPS",
     "registros": 35,
     "sinDato": false
    },
    {
     "valor": "ent-03",
     "etiqueta": "Comisaría de Familia",
     "registros": 24,
     "sinDato": false
    },
    {
     "valor": "ent-04",
     "etiqueta": "Fiscalía General de la Nación",
     "registros": 16,
     "sinDato": false
    },
    {
     "valor": "ent-05",
     "etiqueta": "Entidad genérica — Protección",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "ent-06",
     "etiqueta": "Instituto Colombiano de Bienestar Familiar",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "ent-07",
     "etiqueta": "Procuraduría",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "ent-08",
     "etiqueta": "Alcaldías",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "ent-09",
     "etiqueta": "Entidad genérica — Justicia",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "ent-10",
     "etiqueta": "Entidad genérica — Otra",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "ent-11",
     "etiqueta": "Entidad genérica — Salud",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(sin-dato)",
     "etiqueta": "(Sin dato)",
     "registros": 89,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D7-12",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ],
 "8": [
  {
   "id": "D8-01",
   "etiqueta": "Fecha de creación de la sesión",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "(columna nueva sugerida: Fecha de creación de la sesión)",
   "cobertura": "298 / 298"
  },
  {
   "id": "D8-02",
   "etiqueta": "Tipo de formulario (define el archivo)",
   "obligatorio": true,
   "control": "unica",
   "familia": "Tipo o clase",
   "sensibilidad": "General",
   "regla": "Define qué archivo se genera: cada solicitud produce un solo CSV, con las sesiones que usaron ese formulario. Sin valor por defecto: la persona debe elegir uno (DEC-16, DEF-30).",
   "columna": "Tipo de formulario",
   "cobertura": "232 / 298",
   "opciones": [
    {
     "valor": "primer_contacto",
     "etiqueta": "Primer Contacto Psicosocial",
     "registros": 107
    },
    {
     "valor": "primera_atencion",
     "etiqueta": "Primera Atención Psicosocial",
     "registros": 42
    },
    {
     "valor": "atencion_psicosocial",
     "etiqueta": "Atención Psicosocial",
     "registros": 40
    },
    {
     "valor": "cierre_psicosocial",
     "etiqueta": "Cierre Psicosocial",
     "registros": 43
    }
   ]
  },
  {
   "id": "D8-03",
   "etiqueta": "Tipo de sesión",
   "obligatorio": false,
   "control": "multi",
   "familia": "Tipo o clase",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Tipo de sesión",
   "cobertura": "232 / 298",
   "opciones": [
    {
     "valor": "PRIMER_CONTACTO",
     "etiqueta": "Primer contacto",
     "registros": 76,
     "sinDato": false
    },
    {
     "valor": "PRIMERA_ATENCION",
     "etiqueta": "Primera atención",
     "registros": 38,
     "sinDato": false
    },
    {
     "valor": "ATENCION_PSICOSOCIAL",
     "etiqueta": "Atención psicosocial",
     "registros": 36,
     "sinDato": false
    },
    {
     "valor": "CIERRE",
     "etiqueta": "Cierre",
     "registros": 41,
     "sinDato": false
    },
    {
     "valor": "PRIMER_CONTACTO_CON_ATENCION",
     "etiqueta": "Primer contacto con atención",
     "registros": 28,
     "sinDato": false
    },
    {
     "valor": "CONTACTO_SIN_ATENCION",
     "etiqueta": "Contacto sin atención",
     "registros": 12,
     "sinDato": false
    },
    {
     "valor": "CIERRE_NO_CONSENTIMIENTO",
     "etiqueta": "Cierre por no consentimiento",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 66,
     "sinDato": true,
     "nota": "Sin tipo de sesión"
    }
   ]
  },
  {
   "id": "D8-04",
   "etiqueta": "Estado de la sesión",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Estado de la sesión",
   "cobertura": "197 / 298",
   "opciones": [
    {
     "valor": "agendada",
     "etiqueta": "Agendada",
     "registros": 93,
     "sinDato": false,
     "nota": "Une «agendada» y «programada» (DEF-36)"
    },
    {
     "valor": "en_proceso",
     "etiqueta": "En proceso",
     "registros": 23,
     "sinDato": false
    },
    {
     "valor": "realizado",
     "etiqueta": "Realizada",
     "registros": 68,
     "sinDato": false,
     "nota": "Une «realizado» y «realizada» (DEF-36)"
    },
    {
     "valor": "cancelada",
     "etiqueta": "Cancelada",
     "registros": 13,
     "sinDato": false
    },
    {
     "valor": "(vacío)",
     "etiqueta": "(Sin dato)",
     "registros": 101,
     "sinDato": true,
     "nota": "Sin estado"
    }
   ]
  },
  {
   "id": "D8-11",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ],
 "9": [
  {
   "id": "D9-01",
   "etiqueta": "Fecha de creación de la medida",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha de creación",
   "cobertura": "203 / 203"
  },
  {
   "id": "D9-02",
   "etiqueta": "Tipo de medida",
   "obligatorio": false,
   "control": "multi",
   "familia": "Tipo o clase",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Tipo de medida",
   "cobertura": "203 / 203",
   "opciones": [
    {
     "valor": "alojamiento",
     "etiqueta": "Alojamiento",
     "registros": 71,
     "sinDato": false
    },
    {
     "valor": "transporte",
     "etiqueta": "Transporte",
     "registros": 65,
     "sinDato": false
    },
    {
     "valor": "alimentacion",
     "etiqueta": "Alimentación",
     "registros": 29,
     "sinDato": false
    },
    {
     "valor": "vestuario",
     "etiqueta": "Vestuario",
     "registros": 20,
     "sinDato": false
    },
    {
     "valor": "apoyo_psico",
     "etiqueta": "Apoyo psicosocial",
     "registros": 8,
     "sinDato": false
    },
    {
     "valor": "otras",
     "etiqueta": "Otras medidas de emergencia",
     "registros": 4,
     "sinDato": false
    },
    {
     "valor": "casa_acogida",
     "etiqueta": "Casa de acogida",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "aseo",
     "etiqueta": "Aseo",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "boton_panico",
     "etiqueta": "Botón de pánico",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "medida_proteccion",
     "etiqueta": "Medida de protección",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "reubicacion",
     "etiqueta": "Reubicación",
     "registros": 1,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D9-03",
   "etiqueta": "Estado de la medida",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado de la medida",
   "cobertura": "203 / 203",
   "opciones": [
    {
     "valor": "ACTIVE",
     "etiqueta": "Activa",
     "registros": 168,
     "sinDato": false
    },
    {
     "valor": "ENTREGADA",
     "etiqueta": "Entregada",
     "registros": 29,
     "sinDato": false
    },
    {
     "valor": "CLOSED",
     "etiqueta": "Cerrada",
     "registros": 6,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D9-04",
   "etiqueta": "¿Es de riesgo inminente?",
   "obligatorio": false,
   "control": "sino",
   "familia": "Riesgo y urgencia",
   "sensibilidad": "General",
   "regla": "Sí / No según el valor guardado; «Todos» = sin restricción.",
   "columna": "¿Riesgo inminente?",
   "cobertura": "203 / 203",
   "opciones": [
    {
     "valor": "si",
     "etiqueta": "Sí",
     "registros": 50
    },
    {
     "valor": "no",
     "etiqueta": "No",
     "registros": 153
    }
   ]
  },
  {
   "id": "D9-08",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ],
 "10": [
  {
   "id": "D10-01",
   "etiqueta": "Fecha de registro de la barrera",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha de registro",
   "cobertura": "209 / 209"
  },
  {
   "id": "D10-02",
   "etiqueta": "Sector de la barrera",
   "obligatorio": false,
   "control": "multi",
   "familia": "Entidad y sector",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Sector de la barrera",
   "cobertura": "209 / 209",
   "opciones": [
    {
     "valor": "justicia",
     "etiqueta": "Justicia",
     "registros": 84,
     "sinDato": false
    },
    {
     "valor": "proteccion",
     "etiqueta": "Protección",
     "registros": 58,
     "sinDato": false
    },
    {
     "valor": "salud",
     "etiqueta": "Salud",
     "registros": 57,
     "sinDato": false
    },
    {
     "valor": "otras_instituciones",
     "etiqueta": "Otras instituciones",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "transversales",
     "etiqueta": "Transversales",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "barrera_transversal",
     "etiqueta": "Barrera transversal",
     "registros": 1,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D10-03",
   "etiqueta": "Estado de la barrera",
   "obligatorio": false,
   "control": "multi",
   "familia": "Estado",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción.",
   "columna": "Estado de la barrera",
   "cobertura": "209 / 209",
   "opciones": [
    {
     "valor": "OPEN",
     "etiqueta": "Abierta",
     "registros": 34,
     "sinDato": false
    },
    {
     "valor": "En Gestion",
     "etiqueta": "En gestión",
     "registros": 150,
     "sinDato": false
    },
    {
     "valor": "MANAGED",
     "etiqueta": "Gestionada / articulada",
     "registros": 25,
     "sinDato": false
    }
   ]
  },
  {
   "id": "D10-14",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ],
 "11": [
  {
   "id": "D11-01",
   "etiqueta": "Fecha en que se vinculó la entidad",
   "obligatorio": true,
   "control": "rango",
   "familia": "Fecha de creación (rango)",
   "sensibilidad": "General",
   "regla": "Se convierten los límites a UTC-5 y se compara contra el instante guardado: columna ≥ desde 00:00:00-05 y < (hasta + 1 día) 00:00:00-05. No se convierte la columna (así puede usar un índice).",
   "columna": "Fecha en que se vinculó la entidad",
   "cobertura": "128 / 128"
  },
  {
   "id": "D11-02",
   "etiqueta": "Sector de la entidad",
   "obligatorio": false,
   "control": "multi",
   "familia": "Entidad y sector",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Sector de la entidad",
   "cobertura": "117 / 128",
   "opciones": [
    {
     "valor": "js",
     "etiqueta": "Justicia",
     "registros": 53,
     "sinDato": false
    },
    {
     "valor": "he",
     "etiqueta": "Salud",
     "registros": 26,
     "sinDato": false
    },
    {
     "valor": "pt",
     "etiqueta": "Protección",
     "registros": 24,
     "sinDato": false
    },
    {
     "valor": "os",
     "etiqueta": "Otros sectores",
     "registros": 12,
     "sinDato": false
    },
    {
     "valor": "oc",
     "etiqueta": "Otro (código oc)",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "ot",
     "etiqueta": "Otro",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(sin entidad)",
     "etiqueta": "(Sin dato)",
     "registros": 11,
     "sinDato": true,
     "nota": "Sin entidad asociada"
    }
   ]
  },
  {
   "id": "D11-03",
   "etiqueta": "Departamento → Municipio de la sede",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Ubicación",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento de la sede · Municipio de la sede",
   "cobertura": "117 / 128"
  },
  {
   "id": "D11-04",
   "etiqueta": "Entidad",
   "obligatorio": false,
   "control": "busqueda",
   "familia": "Entidad y sector",
   "sensibilidad": "General",
   "regla": "Incluye los registros cuyo valor sea cualquiera de las opciones elegidas (O entre opciones). Sin selección = sin restricción. La opción «(Sin dato)» trae los registros que no tienen valor.",
   "columna": "Entidad",
   "cobertura": "117 / 128",
   "opciones": [
    {
     "valor": "ent-01",
     "etiqueta": "Fiscalía General de la Nación",
     "registros": 24,
     "sinDato": false
    },
    {
     "valor": "ent-02",
     "etiqueta": "IPS",
     "registros": 24,
     "sinDato": false
    },
    {
     "valor": "ent-03",
     "etiqueta": "Policía Nacional",
     "registros": 21,
     "sinDato": false
    },
    {
     "valor": "ent-04",
     "etiqueta": "Comisaría de Familia",
     "registros": 20,
     "sinDato": false
    },
    {
     "valor": "ent-05",
     "etiqueta": "Alcaldías",
     "registros": 11,
     "sinDato": false
    },
    {
     "valor": "ent-06",
     "etiqueta": "Entidad genérica — Justicia",
     "registros": 6,
     "sinDato": false
    },
    {
     "valor": "ent-07",
     "etiqueta": "Entidad genérica — Protección",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "ent-08",
     "etiqueta": "Instituto Colombiano de Bienestar Familiar",
     "registros": 3,
     "sinDato": false
    },
    {
     "valor": "ent-09",
     "etiqueta": "Procuraduría",
     "registros": 2,
     "sinDato": false
    },
    {
     "valor": "ent-10",
     "etiqueta": "Entidad genérica — OSC",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "ent-11",
     "etiqueta": "Entidad genérica — Otra",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "ent-12",
     "etiqueta": "Entidad genérica — Salud",
     "registros": 1,
     "sinDato": false
    },
    {
     "valor": "(sin-dato)",
     "etiqueta": "(Sin dato)",
     "registros": 11,
     "sinDato": true
    }
   ]
  },
  {
   "id": "D11-12",
   "etiqueta": "Departamento → Municipio del caso",
   "obligatorio": false,
   "control": "cascada",
   "familia": "Contexto del caso",
   "sensibilidad": "Territorial",
   "regla": "El municipio depende del departamento elegido; si solo se elige departamento, entran todos sus municipios. Compara el código DIVIPOLA del municipio; el departamento sale del municipio (ciudad → departamento).",
   "columna": "Departamento del caso · Municipio del caso",
   "cobertura": "17.287 / 17.515"
  }
 ]
};

export const DEPARTAMENTOS = [
 {
  "codigo": "91",
  "nombre": "Amazonas",
  "casos": 10
 },
 {
  "codigo": "05",
  "nombre": "Antioquia",
  "casos": 1987
 },
 {
  "codigo": "81",
  "nombre": "Arauca",
  "casos": 35
 },
 {
  "codigo": "88",
  "nombre": "Archipiélago de San Andrés, Providencia y Santa Catalina",
  "casos": 10
 },
 {
  "codigo": "08",
  "nombre": "Atlántico",
  "casos": 678
 },
 {
  "codigo": "11",
  "nombre": "Bogotá, D.C.",
  "casos": 5928
 },
 {
  "codigo": "13",
  "nombre": "Bolívar",
  "casos": 449
 },
 {
  "codigo": "15",
  "nombre": "Boyacá",
  "casos": 410
 },
 {
  "codigo": "17",
  "nombre": "Caldas",
  "casos": 195
 },
 {
  "codigo": "18",
  "nombre": "Caquetá",
  "casos": 60
 },
 {
  "codigo": "85",
  "nombre": "Casanare",
  "casos": 106
 },
 {
  "codigo": "19",
  "nombre": "Cauca",
  "casos": 271
 },
 {
  "codigo": "20",
  "nombre": "Cesar",
  "casos": 198
 },
 {
  "codigo": "27",
  "nombre": "Chocó",
  "casos": 20
 },
 {
  "codigo": "23",
  "nombre": "Córdoba",
  "casos": 153
 },
 {
  "codigo": "25",
  "nombre": "Cundinamarca",
  "casos": 1906
 },
 {
  "codigo": "94",
  "nombre": "Guainía",
  "casos": 10
 },
 {
  "codigo": "95",
  "nombre": "Guaviare",
  "casos": 10
 },
 {
  "codigo": "41",
  "nombre": "Huila",
  "casos": 281
 },
 {
  "codigo": "44",
  "nombre": "La Guajira",
  "casos": 43
 },
 {
  "codigo": "47",
  "nombre": "Magdalena",
  "casos": 162
 },
 {
  "codigo": "50",
  "nombre": "Meta",
  "casos": 368
 },
 {
  "codigo": "52",
  "nombre": "Nariño",
  "casos": 250
 },
 {
  "codigo": "54",
  "nombre": "Norte de Santander",
  "casos": 387
 },
 {
  "codigo": "86",
  "nombre": "Putumayo",
  "casos": 36
 },
 {
  "codigo": "63",
  "nombre": "Quindío",
  "casos": 174
 },
 {
  "codigo": "66",
  "nombre": "Risaralda",
  "casos": 310
 },
 {
  "codigo": "68",
  "nombre": "Santander",
  "casos": 971
 },
 {
  "codigo": "70",
  "nombre": "Sucre",
  "casos": 92
 },
 {
  "codigo": "73",
  "nombre": "Tolima",
  "casos": 476
 },
 {
  "codigo": "76",
  "nombre": "Valle del Cauca",
  "casos": 1312
 },
 {
  "codigo": "97",
  "nombre": "Vaupés",
  "casos": 10
 },
 {
  "codigo": "99",
  "nombre": "Vichada",
  "casos": 10
 }
];

// Municipios por departamento: [código DIVIPOLA, nombre, casos de referencia (0 = no se publica)].
export const MUNICIPIOS = {
 "91": [
  ["91263", "El Encanto", 0], ["91405", "La Chorrera", 0], ["91407", "La Pedrera", 0], ["91430", "La Victoria", 0],
  ["91001", "Leticia", 0], ["91460", "Mirití - Paraná", 0], ["91530", "Puerto Alegría", 0], ["91536", "Puerto Arica", 0],
  ["91540", "Puerto Nariño", 0], ["91669", "Puerto Santander", 0], ["91798", "Tarapacá", 0],
 ],
 "05": [
  ["05002", "Abejorral", 28], ["05004", "Abriaquí", 0], ["05021", "Alejandría", 0], ["05030", "Amagá", 0],
  ["05031", "Amalfi", 0], ["05034", "Andes", 0], ["05036", "Angelópolis", 0], ["05038", "Angostura", 0],
  ["05040", "Anorí", 0], ["05044", "Anzá", 0], ["05045", "Apartadó", 0], ["05051", "Arboletes", 0],
  ["05055", "Argelia", 0], ["05059", "Armenia", 0], ["05079", "Barbosa", 0], ["05088", "Bello", 189],
  ["05086", "Belmira", 0], ["05091", "Betania", 0], ["05093", "Betulia", 0], ["05107", "Briceño", 0],
  ["05113", "Buriticá", 0], ["05120", "Cáceres", 0], ["05125", "Caicedo", 0], ["05129", "Caldas", 0],
  ["05134", "Campamento", 0], ["05138", "Cañasgordas", 0], ["05142", "Caracolí", 0], ["05145", "Caramanta", 0],
  ["05147", "Carepa", 0], ["05150", "Carolina", 0], ["05154", "Caucasia", 0], ["05172", "Chigorodó", 0],
  ["05190", "Cisneros", 0], ["05101", "Ciudad Bolívar", 0], ["05197", "Cocorná", 0], ["05206", "Concepción", 0],
  ["05209", "Concordia", 0], ["05212", "Copacabana", 0], ["05234", "Dabeiba", 0], ["05237", "Donmatías", 0],
  ["05240", "Ebéjico", 0], ["05250", "El Bagre", 0], ["05148", "El Carmen de Viboral", 0], ["05697", "El Santuario", 0],
  ["05264", "Entrerríos", 0], ["05266", "Envigado", 40], ["05282", "Fredonia", 0], ["05284", "Frontino", 0],
  ["05306", "Giraldo", 0], ["05308", "Girardota", 0], ["05310", "Gómez Plata", 0], ["05313", "Granada", 0],
  ["05315", "Guadalupe", 0], ["05318", "Guarne", 0], ["05321", "Guatapé", 0], ["05347", "Heliconia", 0],
  ["05353", "Hispania", 0], ["05360", "Itagüí", 67], ["05361", "Ituango", 0], ["05364", "Jardín", 0],
  ["05368", "Jericó", 0], ["05376", "La Ceja", 0], ["05380", "La Estrella", 0], ["05390", "La Pintada", 0],
  ["05400", "La Unión", 0], ["05411", "Liborina", 0], ["05425", "Maceo", 0], ["05440", "Marinilla", 0],
  ["05001", "Medellín", 1211], ["05467", "Montebello", 0], ["05475", "Murindó", 0], ["05480", "Mutatá", 0],
  ["05483", "Nariño", 0], ["05495", "Nechí", 0], ["05490", "Necoclí", 0], ["05501", "Olaya", 0],
  ["05541", "Peñol", 0], ["05543", "Peque", 0], ["05576", "Pueblorrico", 0], ["05579", "Puerto Berrío", 0],
  ["05585", "Puerto Nare", 0], ["05591", "Puerto Triunfo", 0], ["05604", "Remedios", 0], ["05607", "Retiro", 0],
  ["05615", "Rionegro", 41], ["05628", "Sabanalarga", 0], ["05631", "Sabaneta", 0], ["05642", "Salgar", 0],
  ["05647", "San Andrés de Cuerquía", 0], ["05649", "San Carlos", 0], ["05652", "San Francisco", 0], ["05656", "San Jerónimo", 0],
  ["05658", "San José de la Montaña", 0], ["05659", "San Juan de Urabá", 0], ["05660", "San Luis", 0], ["05664", "San Pedro de los Milagros", 0],
  ["05665", "San Pedro de Urabá", 0], ["05667", "San Rafael", 0], ["05670", "San Roque", 0], ["05674", "San Vicente Ferrer", 0],
  ["05679", "Santa Bárbara", 0], ["05042", "Santa Fé de Antioquia", 0], ["05686", "Santa Rosa de Osos", 0], ["05690", "Santo Domingo", 0],
  ["05736", "Segovia", 0], ["05756", "Sonsón", 0], ["05761", "Sopetrán", 0], ["05789", "Támesis", 0],
  ["05790", "Tarazá", 0], ["05792", "Tarso", 0], ["05809", "Titiribí", 0], ["05819", "Toledo", 0],
  ["05837", "Turbo", 0], ["05842", "Uramita", 0], ["05847", "Urrao", 0], ["05854", "Valdivia", 0],
  ["05856", "Valparaíso", 0], ["05858", "Vegachí", 0], ["05861", "Venecia", 0], ["05873", "Vigía del Fuerte", 0],
  ["05885", "Yalí", 0], ["05887", "Yarumal", 0], ["05890", "Yolombó", 0], ["05893", "Yondó", 0],
  ["05895", "Zaragoza", 0],
 ],
 "81": [
  ["81001", "Arauca", 0], ["81065", "Arauquita", 0], ["81220", "Cravo Norte", 0], ["81300", "Fortul", 0],
  ["81591", "Puerto Rondón", 0], ["81736", "Saravena", 0], ["81794", "Tame", 0],
 ],
 "88": [
  ["88564", "Providencia", 0], ["88001", "San Andrés", 0],
 ],
 "08": [
  ["08078", "Baranoa", 0], ["08001", "Barranquilla", 444], ["08137", "Campo de la Cruz", 0], ["08141", "Candelaria", 0],
  ["08296", "Galapa", 0], ["08372", "Juan de Acosta", 0], ["08421", "Luruaco", 0], ["08433", "Malambo", 0],
  ["08436", "Manatí", 0], ["08520", "Palmar de Varela", 0], ["08549", "Piojó", 0], ["08558", "Polonuevo", 0],
  ["08560", "Ponedera", 0], ["08573", "Puerto Colombia", 0], ["08606", "Repelón", 0], ["08634", "Sabanagrande", 0],
  ["08638", "Sabanalarga", 0], ["08675", "Santa Lucía", 0], ["08685", "Santo Tomás", 0], ["08758", "Soledad", 135],
  ["08770", "Suan", 0], ["08832", "Tubará", 0], ["08849", "Usiacurí", 0],
 ],
 "11": [
  ["11001", "Bogotá, D.C.", 5928],
 ],
 "13": [
  ["13006", "Achí", 0], ["13030", "Altos del Rosario", 0], ["13042", "Arenal", 0], ["13052", "Arjona", 0],
  ["13062", "Arroyohondo", 0], ["13074", "Barranco de Loba", 0], ["13140", "Calamar", 0], ["13160", "Cantagallo", 0],
  ["13001", "Cartagena de Indias", 335], ["13188", "Cicuco", 0], ["13222", "Clemencia", 0], ["13212", "Córdoba", 0],
  ["13244", "El Carmen de Bolívar", 0], ["13248", "El Guamo", 0], ["13268", "El Peñón", 0], ["13300", "Hatillo de Loba", 0],
  ["13430", "Magangué", 0], ["13433", "Mahates", 0], ["13440", "Margarita", 0], ["13442", "María la Baja", 0],
  ["13458", "Montecristo", 0], ["13473", "Morales", 0], ["13490", "Norosí", 0], ["13549", "Pinillos", 0],
  ["13580", "Regidor", 0], ["13600", "Río Viejo", 0], ["13620", "San Cristóbal", 0], ["13647", "San Estanislao", 0],
  ["13650", "San Fernando", 0], ["13654", "San Jacinto", 0], ["13655", "San Jacinto del Cauca", 0], ["13657", "San Juan Nepomuceno", 0],
  ["13667", "San Martín de Loba", 0], ["13670", "San Pablo", 0], ["13673", "Santa Catalina", 0], ["13468", "Santa Cruz de Mompox", 0],
  ["13683", "Santa Rosa", 0], ["13688", "Santa Rosa del Sur", 0], ["13744", "Simití", 0], ["13760", "Soplaviento", 0],
  ["13780", "Talaigua Nuevo", 0], ["13810", "Tiquisio", 0], ["13836", "Turbaco", 48], ["13838", "Turbaná", 0],
  ["13873", "Villanueva", 0], ["13894", "Zambrano", 0],
 ],
 "15": [
  ["15022", "Almeida", 0], ["15047", "Aquitania", 0], ["15051", "Arcabuco", 0], ["15087", "Belén", 0],
  ["15090", "Berbeo", 0], ["15092", "Betéitiva", 0], ["15097", "Boavita", 0], ["15104", "Boyacá", 0],
  ["15106", "Briceño", 0], ["15109", "Buenavista", 0], ["15114", "Busbanzá", 0], ["15131", "Caldas", 0],
  ["15135", "Campohermoso", 0], ["15162", "Cerinza", 0], ["15172", "Chinavita", 0], ["15176", "Chiquinquirá", 0],
  ["15232", "Chíquiza", 0], ["15180", "Chiscas", 0], ["15183", "Chita", 0], ["15185", "Chitaraque", 0],
  ["15187", "Chivatá", 0], ["15236", "Chivor", 0], ["15189", "Ciénega", 0], ["15204", "Cómbita", 0],
  ["15212", "Coper", 0], ["15215", "Corrales", 0], ["15218", "Covarachía", 0], ["15223", "Cubará", 0],
  ["15224", "Cucaita", 0], ["15226", "Cuítiva", 0], ["15238", "Duitama", 53], ["15244", "El Cocuy", 0],
  ["15248", "El Espino", 0], ["15272", "Firavitoba", 0], ["15276", "Floresta", 0], ["15293", "Gachantivá", 0],
  ["15296", "Gámeza", 0], ["15299", "Garagoa", 0], ["15317", "Guacamayas", 0], ["15322", "Guateque", 0],
  ["15325", "Guayatá", 0], ["15332", "Güicán de la Sierra", 0], ["15362", "Iza", 0], ["15367", "Jenesano", 0],
  ["15368", "Jericó", 0], ["15380", "La Capilla", 0], ["15403", "La Uvita", 0], ["15401", "La Victoria", 0],
  ["15377", "Labranzagrande", 0], ["15425", "Macanal", 0], ["15442", "Maripí", 0], ["15455", "Miraflores", 0],
  ["15464", "Mongua", 0], ["15466", "Monguí", 0], ["15469", "Moniquirá", 0], ["15476", "Motavita", 0],
  ["15480", "Muzo", 0], ["15491", "Nobsa", 0], ["15494", "Nuevo Colón", 0], ["15500", "Oicatá", 0],
  ["15507", "Otanche", 0], ["15511", "Pachavita", 0], ["15514", "Páez", 0], ["15516", "Paipa", 0],
  ["15518", "Pajarito", 0], ["15522", "Panqueba", 0], ["15531", "Pauna", 0], ["15533", "Paya", 0],
  ["15537", "Paz de Río", 0], ["15542", "Pesca", 0], ["15550", "Pisba", 0], ["15572", "Puerto Boyacá", 0],
  ["15580", "Quípama", 0], ["15599", "Ramiriquí", 0], ["15600", "Ráquira", 0], ["15621", "Rondón", 0],
  ["15632", "Saboyá", 0], ["15638", "Sáchica", 0], ["15646", "Samacá", 0], ["15660", "San Eduardo", 0],
  ["15664", "San José de Pare", 0], ["15667", "San Luis de Gaceno", 0], ["15673", "San Mateo", 0], ["15676", "San Miguel de Sema", 0],
  ["15681", "San Pablo de Borbur", 0], ["15690", "Santa María", 0], ["15693", "Santa Rosa de Viterbo", 0], ["15696", "Santa Sofía", 0],
  ["15686", "Santana", 0], ["15720", "Sativanorte", 0], ["15723", "Sativasur", 0], ["15740", "Siachoque", 0],
  ["15753", "Soatá", 0], ["15757", "Socha", 0], ["15755", "Socotá", 0], ["15759", "Sogamoso", 60],
  ["15761", "Somondoco", 0], ["15762", "Sora", 0], ["15764", "Soracá", 0], ["15763", "Sotaquirá", 0],
  ["15774", "Susacón", 0], ["15776", "Sutamarchán", 0], ["15778", "Sutatenza", 0], ["15790", "Tasco", 0],
  ["15798", "Tenza", 0], ["15804", "Tibaná", 0], ["15806", "Tibasosa", 0], ["15808", "Tinjacá", 0],
  ["15810", "Tipacoque", 0], ["15814", "Toca", 0], ["15816", "Togüí", 0], ["15820", "Tópaga", 0],
  ["15822", "Tota", 0], ["15001", "Tunja", 137], ["15832", "Tununguá", 0], ["15835", "Turmequé", 0],
  ["15837", "Tuta", 0], ["15839", "Tutazá", 0], ["15842", "Úmbita", 0], ["15861", "Ventaquemada", 0],
  ["15407", "Villa de Leyva", 0], ["15879", "Viracachá", 0], ["15897", "Zetaquira", 0],
 ],
 "17": [
  ["17013", "Aguadas", 0], ["17042", "Anserma", 0], ["17050", "Aranzazu", 0], ["17088", "Belalcázar", 0],
  ["17174", "Chinchiná", 0], ["17272", "Filadelfia", 0], ["17380", "La Dorada", 0], ["17388", "La Merced", 0],
  ["17001", "Manizales", 122], ["17433", "Manzanares", 0], ["17442", "Marmato", 0], ["17444", "Marquetalia", 0],
  ["17446", "Marulanda", 0], ["17486", "Neira", 0], ["17495", "Norcasia", 0], ["17513", "Pácora", 0],
  ["17524", "Palestina", 0], ["17541", "Pensilvania", 0], ["17614", "Riosucio", 0], ["17616", "Risaralda", 0],
  ["17653", "Salamina", 0], ["17662", "Samaná", 0], ["17665", "San José", 0], ["17777", "Supía", 0],
  ["17867", "Victoria", 0], ["17873", "Villamaría", 0], ["17877", "Viterbo", 0],
 ],
 "18": [
  ["18029", "Albania", 0], ["18094", "Belén de los Andaquíes", 0], ["18150", "Cartagena del Chairá", 0], ["18205", "Curillo", 0],
  ["18247", "El Doncello", 0], ["18256", "El Paujíl", 0], ["18001", "Florencia", 47], ["18410", "La Montañita", 0],
  ["18460", "Milán", 0], ["18479", "Morelia", 0], ["18592", "Puerto Rico", 0], ["18610", "San José del Fragua", 0],
  ["18753", "San Vicente del Caguán", 0], ["18756", "Solano", 0], ["18785", "Solita", 0], ["18860", "Valparaíso", 0],
 ],
 "85": [
  ["85010", "Aguazul", 0], ["85015", "Chámeza", 0], ["85125", "Hato Corozal", 0], ["85136", "La Salina", 0],
  ["85139", "Maní", 0], ["85162", "Monterrey", 0], ["85225", "Nunchía", 0], ["85230", "Orocué", 0],
  ["85250", "Paz de Ariporo", 0], ["85263", "Pore", 0], ["85279", "Recetor", 0], ["85300", "Sabanalarga", 0],
  ["85315", "Sácama", 0], ["85325", "San Luis de Palenque", 0], ["85400", "Támara", 0], ["85410", "Tauramena", 0],
  ["85430", "Trinidad", 0], ["85440", "Villanueva", 0], ["85001", "Yopal", 69],
 ],
 "19": [
  ["19022", "Almaguer", 0], ["19050", "Argelia", 0], ["19075", "Balboa", 0], ["19100", "Bolívar", 0],
  ["19110", "Buenos Aires", 0], ["19130", "Cajibío", 0], ["19137", "Caldono", 0], ["19142", "Caloto", 0],
  ["19212", "Corinto", 0], ["19256", "El Tambo", 0], ["19290", "Florencia", 0], ["19300", "Guachené", 0],
  ["19318", "Guapi", 0], ["19355", "Inzá", 0], ["19364", "Jambaló", 0], ["19392", "La Sierra", 0],
  ["19397", "La Vega", 0], ["19418", "López de Micay", 0], ["19450", "Mercaderes", 0], ["19455", "Miranda", 0],
  ["19473", "Morales", 0], ["19513", "Padilla", 0], ["19517", "Páez", 0], ["19532", "Patía", 0],
  ["19533", "Piamonte", 0], ["19548", "Piendamó - Tunía", 0], ["19001", "Popayán", 181], ["19573", "Puerto Tejada", 0],
  ["19585", "Puracé", 0], ["19622", "Rosas", 0], ["19693", "San Sebastián", 0], ["19701", "Santa Rosa", 0],
  ["19698", "Santander de Quilichao", 0], ["19743", "Silvia", 0], ["19760", "Sotará Paispamba", 0], ["19780", "Suárez", 0],
  ["19785", "Sucre", 0], ["19807", "Timbío", 0], ["19809", "Timbiquí", 0], ["19821", "Toribío", 0],
  ["19824", "Totoró", 0], ["19845", "Villa Rica", 0],
 ],
 "20": [
  ["20011", "Aguachica", 0], ["20013", "Agustín Codazzi", 0], ["20032", "Astrea", 0], ["20045", "Becerril", 0],
  ["20060", "Bosconia", 0], ["20175", "Chimichagua", 0], ["20178", "Chiriguaná", 0], ["20228", "Curumaní", 0],
  ["20238", "El Copey", 0], ["20250", "El Paso", 0], ["20295", "Gamarra", 0], ["20310", "González", 0],
  ["20383", "La Gloria", 0], ["20400", "La Jagua de Ibirico", 0], ["20621", "La Paz", 0], ["20443", "Manaure Balcón del Cesar", 0],
  ["20517", "Pailitas", 0], ["20550", "Pelaya", 0], ["20570", "Pueblo Bello", 0], ["20614", "Río de Oro", 0],
  ["20710", "San Alberto", 0], ["20750", "San Diego", 0], ["20770", "San Martín", 0], ["20787", "Tamalameque", 0],
  ["20001", "Valledupar", 131],
 ],
 "27": [
  ["27006", "Acandí", 0], ["27025", "Alto Baudó", 0], ["27050", "Atrato", 0], ["27073", "Bagadó", 0],
  ["27075", "Bahía Solano", 0], ["27077", "Bajo Baudó", 0], ["27099", "Bojayá", 0], ["27150", "Carmen del Darién", 0],
  ["27160", "Cértegui", 0], ["27205", "Condoto", 0], ["27135", "El Cantón del San Pablo", 0], ["27245", "El Carmen de Atrato", 0],
  ["27250", "El Litoral del San Juan", 0], ["27361", "Istmina", 0], ["27372", "Juradó", 0], ["27413", "Lloró", 0],
  ["27425", "Medio Atrato", 0], ["27430", "Medio Baudó", 0], ["27450", "Medio San Juan", 0], ["27491", "Nóvita", 0],
  ["27495", "Nuquí", 0], ["27001", "Quibdó", 0], ["27580", "Río Iró", 0], ["27600", "Río Quito", 0],
  ["27615", "Riosucio", 0], ["27660", "San José del Palmar", 0], ["27745", "Sipí", 0], ["27787", "Tadó", 0],
  ["27800", "Unguía", 0], ["27810", "Unión Panamericana", 0],
 ],
 "23": [
  ["23068", "Ayapel", 0], ["23079", "Buenavista", 0], ["23090", "Canalete", 0], ["23162", "Cereté", 0],
  ["23168", "Chimá", 0], ["23182", "Chinú", 0], ["23189", "Ciénaga de Oro", 0], ["23300", "Cotorra", 0],
  ["23350", "La Apartada", 0], ["23417", "Lorica", 0], ["23419", "Los Córdobas", 0], ["23464", "Momil", 0],
  ["23466", "Montelíbano", 0], ["23001", "Montería", 81], ["23500", "Moñitos", 0], ["23555", "Planeta Rica", 0],
  ["23570", "Pueblo Nuevo", 0], ["23574", "Puerto Escondido", 0], ["23580", "Puerto Libertador", 0], ["23586", "Purísima de la Concepción", 0],
  ["23660", "Sahagún", 0], ["23670", "San Andrés de Sotavento", 0], ["23672", "San Antero", 0], ["23675", "San Bernardo del Viento", 0],
  ["23678", "San Carlos", 0], ["23682", "San José de Uré", 0], ["23686", "San Pelayo", 0], ["23807", "Tierralta", 0],
  ["23815", "Tuchín", 0], ["23855", "Valencia", 0],
 ],
 "25": [
  ["25001", "Agua de Dios", 0], ["25019", "Albán", 0], ["25035", "Anapoima", 0], ["25040", "Anolaima", 0],
  ["25599", "Apulo", 0], ["25053", "Arbeláez", 0], ["25086", "Beltrán", 0], ["25095", "Bituima", 0],
  ["25099", "Bojacá", 0], ["25120", "Cabrera", 0], ["25123", "Cachipay", 0], ["25126", "Cajicá", 53],
  ["25148", "Caparrapí", 0], ["25151", "Cáqueza", 0], ["25154", "Carmen de Carupa", 0], ["25168", "Chaguaní", 0],
  ["25175", "Chía", 108], ["25178", "Chipaque", 0], ["25181", "Choachí", 0], ["25183", "Chocontá", 0],
  ["25200", "Cogua", 0], ["25214", "Cota", 0], ["25224", "Cucunubá", 0], ["25245", "El Colegio", 0],
  ["25258", "El Peñón", 0], ["25260", "El Rosal", 0], ["25269", "Facatativá", 66], ["25279", "Fómeque", 0],
  ["25281", "Fosca", 0], ["25286", "Funza", 52], ["25288", "Fúquene", 0], ["25290", "Fusagasugá", 86],
  ["25293", "Gachalá", 0], ["25295", "Gachancipá", 0], ["25297", "Gachetá", 0], ["25299", "Gama", 0],
  ["25307", "Girardot", 60], ["25312", "Granada", 0], ["25317", "Guachetá", 0], ["25320", "Guaduas", 0],
  ["25322", "Guasca", 0], ["25324", "Guataquí", 0], ["25326", "Guatavita", 0], ["25328", "Guayabal de Síquima", 0],
  ["25335", "Guayabetal", 0], ["25339", "Gutiérrez", 0], ["25368", "Jerusalén", 0], ["25372", "Junín", 0],
  ["25377", "La Calera", 26], ["25386", "La Mesa", 0], ["25394", "La Palma", 0], ["25398", "La Peña", 0],
  ["25402", "La Vega", 0], ["25407", "Lenguazaque", 0], ["25426", "Machetá", 0], ["25430", "Madrid", 107],
  ["25436", "Manta", 0], ["25438", "Medina", 0], ["25473", "Mosquera", 97], ["25483", "Nariño", 0],
  ["25486", "Nemocón", 0], ["25488", "Nilo", 0], ["25489", "Nimaima", 0], ["25491", "Nocaima", 0],
  ["25513", "Pacho", 0], ["25518", "Paime", 0], ["25524", "Pandi", 0], ["25530", "Paratebueno", 0],
  ["25535", "Pasca", 0], ["25572", "Puerto Salgar", 0], ["25580", "Pulí", 0], ["25592", "Quebradanegra", 0],
  ["25594", "Quetame", 0], ["25596", "Quipile", 0], ["25612", "Ricaurte", 0], ["25645", "San Antonio del Tequendama", 0],
  ["25649", "San Bernardo", 0], ["25653", "San Cayetano", 0], ["25658", "San Francisco", 0], ["25662", "San Juan de Rioseco", 0],
  ["25718", "Sasaima", 0], ["25736", "Sesquilé", 0], ["25740", "Sibaté", 0], ["25743", "Silvania", 0],
  ["25745", "Simijaca", 0], ["25754", "Soacha", 777], ["25758", "Sopó", 0], ["25769", "Subachoque", 0],
  ["25772", "Suesca", 0], ["25777", "Supatá", 0], ["25779", "Susa", 0], ["25781", "Sutatausa", 0],
  ["25785", "Tabio", 0], ["25793", "Tausa", 0], ["25797", "Tena", 0], ["25799", "Tenjo", 0],
  ["25805", "Tibacuy", 0], ["25807", "Tibirita", 0], ["25815", "Tocaima", 0], ["25817", "Tocancipá", 29],
  ["25823", "Topaipí", 0], ["25839", "Ubalá", 0], ["25841", "Ubaque", 0], ["25845", "Une", 0],
  ["25851", "Útica", 0], ["25506", "Venecia", 0], ["25862", "Vergara", 0], ["25867", "Vianí", 0],
  ["25843", "Villa de San Diego de Ubaté", 0], ["25871", "Villagómez", 0], ["25873", "Villapinzón", 0], ["25875", "Villeta", 0],
  ["25878", "Viotá", 0], ["25885", "Yacopí", 0], ["25898", "Zipacón", 0], ["25899", "Zipaquirá", 70],
 ],
 "94": [
  ["94343", "Barrancominas", 0], ["94886", "Cacahual", 0], ["94001", "Inírida", 0], ["94885", "La Guadalupe", 0],
  ["94888", "Morichal", 0], ["94887", "Pana Pana", 0], ["94884", "Puerto Colombia", 0], ["94883", "San Felipe", 0],
 ],
 "95": [
  ["95015", "Calamar", 0], ["95025", "El Retorno", 0], ["95200", "Miraflores", 0], ["95001", "San José del Guaviare", 0],
 ],
 "41": [
  ["41006", "Acevedo", 0], ["41013", "Agrado", 0], ["41016", "Aipe", 0], ["41020", "Algeciras", 0],
  ["41026", "Altamira", 0], ["41078", "Baraya", 0], ["41132", "Campoalegre", 0], ["41206", "Colombia", 0],
  ["41244", "Elías", 0], ["41298", "Garzón", 0], ["41306", "Gigante", 0], ["41319", "Guadalupe", 0],
  ["41349", "Hobo", 0], ["41357", "Íquira", 0], ["41359", "Isnos", 0], ["41378", "La Argentina", 0],
  ["41396", "La Plata", 0], ["41483", "Nátaga", 0], ["41001", "Neiva", 167], ["41503", "Oporapa", 0],
  ["41518", "Paicol", 0], ["41524", "Palermo", 0], ["41530", "Palestina", 0], ["41548", "Pital", 0],
  ["41551", "Pitalito", 37], ["41615", "Rivera", 0], ["41660", "Saladoblanco", 0], ["41668", "San Agustín", 0],
  ["41676", "Santa María", 0], ["41770", "Suaza", 0], ["41791", "Tarqui", 0], ["41799", "Tello", 0],
  ["41801", "Teruel", 0], ["41797", "Tesalia", 0], ["41807", "Timaná", 0], ["41872", "Villavieja", 0],
  ["41885", "Yaguará", 0],
 ],
 "44": [
  ["44035", "Albania", 0], ["44078", "Barrancas", 0], ["44090", "Dibulla", 0], ["44098", "Distracción", 0],
  ["44110", "El Molino", 0], ["44279", "Fonseca", 0], ["44378", "Hatonuevo", 0], ["44420", "La Jagua del Pilar", 0],
  ["44430", "Maicao", 0], ["44560", "Manaure", 0], ["44001", "Riohacha", 0], ["44650", "San Juan del Cesar", 0],
  ["44847", "Uribia", 0], ["44855", "Urumita", 0], ["44874", "Villanueva", 0],
 ],
 "47": [
  ["47030", "Algarrobo", 0], ["47053", "Aracataca", 0], ["47058", "Ariguaní", 0], ["47161", "Cerro de San Antonio", 0],
  ["47170", "Chivolo", 0], ["47189", "Ciénaga", 0], ["47205", "Concordia", 0], ["47245", "El Banco", 0],
  ["47258", "El Piñón", 0], ["47268", "El Retén", 0], ["47288", "Fundación", 0], ["47318", "Guamal", 0],
  ["47460", "Nueva Granada", 0], ["47541", "Pedraza", 0], ["47545", "Pijiño del Carmen", 0], ["47551", "Pivijay", 0],
  ["47555", "Plato", 0], ["47570", "Puebloviejo", 0], ["47605", "Remolino", 0], ["47660", "Sabanas de San Ángel", 0],
  ["47675", "Salamina", 0], ["47692", "San Sebastián de Buenavista", 0], ["47703", "San Zenón", 0], ["47707", "Santa Ana", 0],
  ["47720", "Santa Bárbara de Pinto", 0], ["47001", "Santa Marta", 111], ["47745", "Sitionuevo", 0], ["47798", "Tenerife", 0],
  ["47960", "Zapayán", 0], ["47980", "Zona Bananera", 0],
 ],
 "50": [
  ["50006", "Acacías", 33], ["50110", "Barranca de Upía", 0], ["50124", "Cabuyaro", 0], ["50150", "Castilla la Nueva", 0],
  ["50223", "Cubarral", 0], ["50226", "Cumaral", 0], ["50245", "El Calvario", 0], ["50251", "El Castillo", 0],
  ["50270", "El Dorado", 0], ["50287", "Fuente de Oro", 0], ["50313", "Granada", 0], ["50318", "Guamal", 0],
  ["50350", "La Macarena", 0], ["50400", "Lejanías", 0], ["50325", "Mapiripán", 0], ["50330", "Mesetas", 0],
  ["50450", "Puerto Concordia", 0], ["50568", "Puerto Gaitán", 0], ["50577", "Puerto Lleras", 0], ["50573", "Puerto López", 0],
  ["50590", "Puerto Rico", 0], ["50606", "Restrepo", 0], ["50680", "San Carlos de Guaroa", 0], ["50683", "San Juan de Arama", 0],
  ["50686", "San Juanito", 0], ["50689", "San Martín", 0], ["50370", "Uribe", 0], ["50001", "Villavicencio", 250],
  ["50711", "Vistahermosa", 0],
 ],
 "52": [
  ["52019", "Albán", 0], ["52022", "Aldana", 0], ["52036", "Ancuya", 0], ["52051", "Arboleda", 0],
  ["52079", "Barbacoas", 0], ["52083", "Belén", 0], ["52110", "Buesaco", 0], ["52240", "Chachagüí", 0],
  ["52203", "Colón", 0], ["52207", "Consacá", 0], ["52210", "Contadero", 0], ["52215", "Córdoba", 0],
  ["52224", "Cuaspud Carlosama", 0], ["52227", "Cumbal", 0], ["52233", "Cumbitara", 0], ["52250", "El Charco", 0],
  ["52254", "El Peñol", 0], ["52256", "El Rosario", 0], ["52258", "El Tablón de Gómez", 0], ["52260", "El Tambo", 0],
  ["52520", "Francisco Pizarro", 0], ["52287", "Funes", 0], ["52317", "Guachucal", 0], ["52320", "Guaitarilla", 0],
  ["52323", "Gualmatán", 0], ["52352", "Iles", 0], ["52354", "Imués", 0], ["52356", "Ipiales", 26],
  ["52378", "La Cruz", 0], ["52381", "La Florida", 0], ["52385", "La Llanada", 0], ["52390", "La Tola", 0],
  ["52399", "La Unión", 0], ["52405", "Leiva", 0], ["52411", "Linares", 0], ["52418", "Los Andes", 0],
  ["52427", "Magüí", 0], ["52435", "Mallama", 0], ["52473", "Mosquera", 0], ["52480", "Nariño", 0],
  ["52490", "Olaya Herrera", 0], ["52506", "Ospina", 0], ["52001", "Pasto", 149], ["52540", "Policarpa", 0],
  ["52560", "Potosí", 0], ["52565", "Providencia", 0], ["52573", "Puerres", 0], ["52585", "Pupiales", 0],
  ["52612", "Ricaurte", 0], ["52621", "Roberto Payán", 0], ["52678", "Samaniego", 0], ["52835", "San Andrés de Tumaco", 0],
  ["52685", "San Bernardo", 0], ["52687", "San Lorenzo", 0], ["52693", "San Pablo", 0], ["52694", "San Pedro de Cartago", 0],
  ["52683", "Sandoná", 0], ["52696", "Santa Bárbara", 0], ["52699", "Santacruz", 0], ["52720", "Sapuyes", 0],
  ["52786", "Taminango", 0], ["52788", "Tangua", 0], ["52838", "Túquerres", 0], ["52885", "Yacuanquer", 0],
 ],
 "54": [
  ["54003", "Ábrego", 0], ["54051", "Arboledas", 0], ["54099", "Bochalema", 0], ["54109", "Bucarasica", 0],
  ["54128", "Cáchira", 0], ["54125", "Cácota", 0], ["54172", "Chinácota", 0], ["54174", "Chitagá", 0],
  ["54206", "Convención", 0], ["54223", "Cucutilla", 62], ["54239", "Durania", 0], ["54245", "El Carmen", 0],
  ["54250", "El Tarra", 0], ["54261", "El Zulia", 0], ["54313", "Gramalote", 0], ["54344", "Hacarí", 0],
  ["54347", "Herrán", 0], ["54385", "La Esperanza", 0], ["54398", "La Playa", 0], ["54377", "Labateca", 0],
  ["54405", "Los Patios", 0], ["54418", "Lourdes", 0], ["54480", "Mutiscua", 0], ["54498", "Ocaña", 0],
  ["54518", "Pamplona", 0], ["54520", "Pamplonita", 0], ["54553", "Puerto Santander", 0], ["54599", "Ragonvalia", 0],
  ["54660", "Salazar", 0], ["54670", "San Calixto", 0], ["54673", "San Cayetano", 0], ["54001", "San José de Cúcuta", 227],
  ["54680", "Santiago", 0], ["54720", "Sardinata", 0], ["54743", "Silos", 0], ["54800", "Teorama", 0],
  ["54810", "Tibú", 0], ["54820", "Toledo", 0], ["54871", "Villa Caro", 0], ["54874", "Villa del Rosario", 0],
 ],
 "86": [
  ["86219", "Colón", 0], ["86001", "Mocoa", 0], ["86320", "Orito", 0], ["86568", "Puerto Asís", 0],
  ["86569", "Puerto Caicedo", 0], ["86571", "Puerto Guzmán", 0], ["86573", "Puerto Leguízamo", 0], ["86755", "San Francisco", 0],
  ["86757", "San Miguel", 0], ["86760", "Santiago", 0], ["86749", "Sibundoy", 0], ["86865", "Valle del Guamuez", 0],
  ["86885", "Villagarzón", 0],
 ],
 "63": [
  ["63001", "Armenia", 128], ["63111", "Buenavista", 0], ["63130", "Calarcá", 0], ["63190", "Circasia", 0],
  ["63212", "Córdoba", 0], ["63272", "Filandia", 0], ["63302", "Génova", 0], ["63401", "La Tebaida", 0],
  ["63470", "Montenegro", 0], ["63548", "Pijao", 0], ["63594", "Quimbaya", 0], ["63690", "Salento", 0],
 ],
 "66": [
  ["66045", "Apía", 0], ["66075", "Balboa", 0], ["66088", "Belén de Umbría", 0], ["66170", "Dosquebradas", 70],
  ["66318", "Guática", 0], ["66383", "La Celia", 0], ["66400", "La Virginia", 0], ["66440", "Marsella", 0],
  ["66456", "Mistrató", 0], ["66001", "Pereira", 210], ["66572", "Pueblo Rico", 0], ["66594", "Quinchía", 0],
  ["66682", "Santa Rosa de Cabal", 0], ["66687", "Santuario", 0],
 ],
 "68": [
  ["68013", "Aguada", 0], ["68020", "Albania", 0], ["68051", "Aratoca", 0], ["68077", "Barbosa", 0],
  ["68079", "Barichara", 0], ["68081", "Barrancabermeja", 64], ["68092", "Betulia", 0], ["68101", "Bolívar", 0],
  ["68001", "Bucaramanga", 439], ["68121", "Cabrera", 0], ["68132", "California", 0], ["68147", "Capitanejo", 0],
  ["68152", "Carcasí", 0], ["68160", "Cepitá", 0], ["68162", "Cerrito", 0], ["68167", "Charalá", 0],
  ["68169", "Charta", 0], ["68176", "Chima", 0], ["68179", "Chipatá", 0], ["68190", "Cimitarra", 0],
  ["68207", "Concepción", 0], ["68209", "Confines", 0], ["68211", "Contratación", 0], ["68217", "Coromoro", 0],
  ["68229", "Curití", 0], ["68235", "El Carmen de Chucurí", 0], ["68245", "El Guacamayo", 0], ["68250", "El Peñón", 0],
  ["68255", "El Playón", 0], ["68264", "Encino", 0], ["68266", "Enciso", 0], ["68271", "Florián", 0],
  ["68276", "Floridablanca", 121], ["68296", "Galán", 0], ["68298", "Gámbita", 0], ["68307", "Girón", 88],
  ["68318", "Guaca", 0], ["68320", "Guadalupe", 0], ["68322", "Guapotá", 0], ["68324", "Guavatá", 0],
  ["68327", "Güepsa", 0], ["68344", "Hato", 0], ["68368", "Jesús María", 0], ["68370", "Jordán", 0],
  ["68377", "La Belleza", 0], ["68397", "La Paz", 0], ["68385", "Landázuri", 0], ["68406", "Lebrija", 0],
  ["68418", "Los Santos", 0], ["68425", "Macaravita", 0], ["68432", "Málaga", 0], ["68444", "Matanza", 0],
  ["68464", "Mogotes", 0], ["68468", "Molagavita", 0], ["68498", "Ocamonte", 0], ["68500", "Oiba", 0],
  ["68502", "Onzaga", 0], ["68522", "Palmar", 0], ["68524", "Palmas del Socorro", 0], ["68533", "Páramo", 0],
  ["68547", "Piedecuesta", 108], ["68549", "Pinchote", 0], ["68572", "Puente Nacional", 0], ["68573", "Puerto Parra", 0],
  ["68575", "Puerto Wilches", 0], ["68615", "Rionegro", 0], ["68655", "Sabana de Torres", 0], ["68669", "San Andrés", 0],
  ["68673", "San Benito", 0], ["68679", "San Gil", 0], ["68682", "San Joaquín", 0], ["68684", "San José de Miranda", 0],
  ["68686", "San Miguel", 0], ["68689", "San Vicente de Chucurí", 0], ["68705", "Santa Bárbara", 0], ["68720", "Santa Helena del Opón", 0],
  ["68745", "Simacota", 0], ["68755", "Socorro", 0], ["68770", "Suaita", 0], ["68773", "Sucre", 0],
  ["68780", "Suratá", 0], ["68820", "Tona", 0], ["68855", "Valle de San José", 0], ["68861", "Vélez", 0],
  ["68867", "Vetas", 0], ["68872", "Villanueva", 0], ["68895", "Zapatoca", 0],
 ],
 "70": [
  ["70110", "Buenavista", 0], ["70124", "Caimito", 0], ["70230", "Chalán", 0], ["70204", "Colosó", 0],
  ["70215", "Corozal", 0], ["70221", "Coveñas", 0], ["70233", "El Roble", 0], ["70235", "Galeras", 0],
  ["70265", "Guaranda", 0], ["70400", "La Unión", 0], ["70418", "Los Palmitos", 0], ["70429", "Majagual", 0],
  ["70473", "Morroa", 0], ["70508", "Ovejas", 0], ["70523", "Palmito", 0], ["70670", "Sampués", 0],
  ["70678", "San Benito Abad", 0], ["70823", "San José de Toluviejo", 0], ["70702", "San Juan de Betulia", 0], ["70742", "San Luis de Sincé", 0],
  ["70708", "San Marcos", 0], ["70713", "San Onofre", 0], ["70717", "San Pedro", 0], ["70820", "Santiago de Tolú", 0],
  ["70001", "Sincelejo", 51], ["70771", "Sucre", 0],
 ],
 "73": [
  ["73024", "Alpujarra", 0], ["73026", "Alvarado", 0], ["73030", "Ambalema", 0], ["73043", "Anzoátegui", 0],
  ["73055", "Armero", 0], ["73067", "Ataco", 0], ["73124", "Cajamarca", 0], ["73148", "Carmen de Apicalá", 0],
  ["73152", "Casabianca", 0], ["73168", "Chaparral", 0], ["73200", "Coello", 0], ["73217", "Coyaima", 0],
  ["73226", "Cunday", 0], ["73236", "Dolores", 0], ["73268", "Espinal", 28], ["73270", "Falan", 0],
  ["73275", "Flandes", 0], ["73283", "Fresno", 0], ["73319", "Guamo", 0], ["73347", "Herveo", 0],
  ["73349", "Honda", 0], ["73001", "Ibagué", 289], ["73352", "Icononzo", 0], ["73408", "Lérida", 0],
  ["73411", "Líbano", 0], ["73449", "Melgar", 0], ["73461", "Murillo", 0], ["73483", "Natagaima", 0],
  ["73504", "Ortega", 0], ["73520", "Palocabildo", 0], ["73547", "Piedras", 0], ["73555", "Planadas", 0],
  ["73563", "Prado", 0], ["73585", "Purificación", 0], ["73616", "Rioblanco", 0], ["73622", "Roncesvalles", 0],
  ["73624", "Rovira", 0], ["73671", "Saldaña", 0], ["73675", "San Antonio", 0], ["73678", "San Luis", 0],
  ["73443", "San Sebastián de Mariquita", 0], ["73686", "Santa Isabel", 0], ["73770", "Suárez", 0], ["73854", "Valle de San Juan", 0],
  ["73861", "Venadillo", 0], ["73870", "Villahermosa", 0], ["73873", "Villarrica", 0],
 ],
 "76": [
  ["76020", "Alcalá", 0], ["76036", "Andalucía", 0], ["76041", "Ansermanuevo", 0], ["76054", "Argelia", 0],
  ["76100", "Bolívar", 0], ["76109", "Buenaventura", 27], ["76113", "Bugalagrande", 0], ["76122", "Caicedonia", 0],
  ["76001", "Cali", 907], ["76126", "Calima", 0], ["76130", "Candelaria", 28], ["76147", "Cartago", 0],
  ["76233", "Dagua", 0], ["76243", "El Águila", 0], ["76246", "El Cairo", 0], ["76248", "El Cerrito", 0],
  ["76250", "El Dovio", 0], ["76275", "Florida", 0], ["76306", "Ginebra", 0], ["76318", "Guacarí", 0],
  ["76111", "Guadalajara de Buga", 0], ["76364", "Jamundí", 63], ["76377", "La Cumbre", 0], ["76400", "La Unión", 0],
  ["76403", "La Victoria", 0], ["76497", "Obando", 0], ["76520", "Palmira", 112], ["76563", "Pradera", 0],
  ["76606", "Restrepo", 0], ["76616", "Riofrío", 0], ["76622", "Roldanillo", 0], ["76670", "San Pedro", 0],
  ["76736", "Sevilla", 0], ["76823", "Toro", 0], ["76828", "Trujillo", 0], ["76834", "Tuluá", 36],
  ["76845", "Ulloa", 0], ["76863", "Versalles", 0], ["76869", "Vijes", 0], ["76890", "Yotoco", 0],
  ["76892", "Yumbo", 0], ["76895", "Zarzal", 0],
 ],
 "97": [
  ["97161", "Carurú", 0], ["97001", "Mitú", 0], ["97511", "Pacoa", 0], ["97777", "Papunahua", 0],
  ["97666", "Taraira", 0], ["97889", "Yavaraté", 0],
 ],
 "99": [
  ["99773", "Cumaribo", 0], ["99524", "La Primavera", 0], ["99001", "Puerto Carreño", 0], ["99624", "Santa Rosalía", 0],
 ],
};
