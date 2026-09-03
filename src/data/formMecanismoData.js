// Estructura del "FORMATO DE BARRERAS" — formulario de remisión que se envía a la secretaría
// técnica del mecanismo articulador (municipal/departamental/nacional). Extraído del documento
// fuente compartido por el equipo (sept 2026): 7 campos de la remisión, datos generales del caso
// (ubicación, víctima, NNA en riesgo, entidades que conocen el caso) y un cuadro de información
// detallada de esta remisión.

export const POBLACIONES_OPCIONES = [
  { value: "afrodescendiente", label: "Afrodescendiente" },
  { value: "afro_palenquero", label: "Afrodescendiente palenquero" },
  { value: "raizal", label: "Raizal" },
  { value: "gitano_rom", label: "Gitano / Rom" },
  { value: "indigena", label: "Indígena" },
];

export const DISCAPACIDADES_OPCIONES = [
  { value: "visual", label: "Visual" },
  { value: "auditiva", label: "Auditiva o del lenguaje" },
  { value: "sordoceguera", label: "Sordoceguera" },
  { value: "fisica_motora", label: "Física o Motora" },
  { value: "mental", label: "Mental" },
  { value: "cognitiva", label: "Cognitiva o intelectual" },
  { value: "multiple", label: "Múltiple" },
];

export function crearFormMecanismoVacio() {
  return {
    // 1. Información general de la remisión
    comiteQueRemite: "",
    secretarioNombre: "",
    secretarioContacto: "",
    entidadSolicitudInicial: "",
    delegadoSolicitudInicial: "",
    entidadQueRecibe: "",
    objetivoRemision: "",

    // 2a. Ubicación del hecho
    hechoDepartamento: "",
    hechoMunicipio: "",
    hechoInfoAdicional: "",

    // 2b. Datos de la víctima
    victimaNombre: "",
    victimaEdadFechaNacimiento: "",
    victimaDocumento: "",
    victimaUbicacion: "",
    victimaPoblacionObjeto: "",
    victimaContactoAdicional: "",
    victimaConflictoArmado: "",
    victimaRepresentanteLegal: "",

    perteneceGrupoPoblacional: "",
    poblaciones: [],
    indigenaPuebloComunidad: "",
    requiereInterpretacion: "",
    interpretacionIdioma: "",

    tieneDiscapacidad: "",
    discapacidades: [],
    requiereAjustesRazonables: "",
    ajustesRazonablesEspecifique: "",

    // 2c. Datos de niños, niñas o adolescentes en riesgo (condicional — solo si el NNA no es la víctima principal)
    aplicaNNA: false,
    nnaNombre: "",
    nnaEdadFechaNacimiento: "",
    nnaDocumento: "",
    nnaUbicacion: "",
    nnaRepresentanteLegal: "",
    nnaContactoRepresentante: "",

    // 2d. Entidades que conocen el caso — No. proceso (lista repetible)
    entidadesConocenCaso: [{ entidad: "", numeroProceso: "" }],

    // 3. Información detallada de esta remisión
    informacionDetallada: "",
  };
}
