// Lógica pura de la pantalla «Descargas» (sin React): valores por defecto, validación,
// resumen de filtros y estimación de registros esperados.
//
// La estimación es de DEMOSTRACIÓN: parte del total real de cada descargable (medición del 16-dic-2026)
// y multiplica la proporción de cada filtro, suponiendo que los filtros son independientes entre sí.
// En la plataforma real el número sale de una consulta (count) con los mismos filtros.
import {
  DESCARGABLES,
  FILTROS,
  FORMULARIOS_PSICOSOCIALES,
  DEPARTAMENTOS,
  MUNICIPIOS,
  HOY_DEMO,
  UMBRAL_ARCHIVO_GRANDE,
} from "../../data/descargasData";

export const HOY = HOY_DEMO;

// ── Formato ───────────────────────────────────────────────────────────────────
export const fmtNum = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const fmtFecha = (iso) => (iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "");

export const fmtFechaHora = (isoCompleto) => {
  if (!isoCompleto) return "";
  const [fecha, hora = ""] = isoCompleto.split("T");
  return `${fmtFecha(fecha)} ${hora.slice(0, 5)}`.trim();
};

// Texto sin tildes y en minúsculas, para las búsquedas dentro de las listas.
export const normalizar = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// ── Fechas ISO (aaaa-mm-dd), sin zonas horarias ───────────────────────────────
export function sumarDias(iso, n) {
  const t = new Date(`${iso}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

export function sumarMeses(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1 + n, 1));
  const ultimoDia = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, ultimoDia));
  return t.toISOString().slice(0, 10);
}

export function diasEntre(a, b) {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);
}

export const rangoPorDefecto = () => ({ desde: sumarMeses(HOY, -1), hasta: HOY });

// Atajos del rango de fechas (propuesta del mockup: no están en la especificación).
export const ATAJOS_RANGO = [
  { id: "ultimo-mes", etiqueta: "Último mes", rango: () => ({ desde: sumarMeses(HOY, -1), hasta: HOY }) },
  { id: "ultimos-3-meses", etiqueta: "Últimos 3 meses", rango: () => ({ desde: sumarMeses(HOY, -3), hasta: HOY }) },
  { id: "ultimos-6-meses", etiqueta: "Últimos 6 meses", rango: () => ({ desde: sumarMeses(HOY, -6), hasta: HOY }) },
  { id: "este-anio", etiqueta: "Este año", rango: () => ({ desde: `${HOY.slice(0, 4)}-01-01`, hasta: HOY }) },
];

// ── Catálogo ──────────────────────────────────────────────────────────────────
export const descargablePorId = (id) => DESCARGABLES.find((d) => d.id === id) || null;
export const filtrosDe = (id) => FILTROS[id] || [];
export const formularioPorValor = (valor) => FORMULARIOS_PSICOSOCIALES.find((f) => f.valor === valor) || null;
export const departamentoPorCodigo = (cod) => DEPARTAMENTOS.find((d) => d.codigo === cod) || null;
export const municipiosDe = (cod) => MUNICIPIOS[cod] || [];

export const esRangoObligatorio = (f) => f.control === "rango" && f.obligatorio;

// ── Estado inicial ────────────────────────────────────────────────────────────
export function valorInicial(f) {
  switch (f.control) {
    case "rango":
      return f.obligatorio ? rangoPorDefecto() : { desde: "", hasta: "" };
    case "multi":
    case "busqueda":
      return [];
    case "unica":
      return "";
    case "sino":
      return "todos";
    case "cascada":
      return { dep: "", muns: [] };
    default:
      return null;
  }
}

export function valoresIniciales(dl) {
  const v = {};
  filtrosDe(dl).forEach((f) => {
    v[f.id] = valorInicial(f);
  });
  return v;
}

export const casillasIniciales = () => ({ borradores: false, prueba: false });

export function filtroActivo(f, valor) {
  switch (f.control) {
    case "rango":
      return f.obligatorio ? true : Boolean(valor.desde || valor.hasta);
    case "multi":
    case "busqueda":
      return valor.length > 0;
    case "unica":
      return valor !== "";
    case "sino":
      return valor !== "todos";
    case "cascada":
      return valor.dep !== "";
    default:
      return false;
  }
}

// ── Validación ────────────────────────────────────────────────────────────────
export function erroresRango(f, valor) {
  const { desde, hasta } = valor;
  if (f.obligatorio) {
    if (!desde && !hasta) return "Elige el rango de fechas: es obligatorio.";
    if (!desde) return "Falta la fecha «Desde».";
    if (!hasta) return "Falta la fecha «Hasta».";
  }
  if (desde && hasta && desde > hasta) return "La fecha «Desde» no puede ser posterior a «Hasta».";
  if (hasta && hasta > HOY) return `La fecha «Hasta» no puede ser posterior a hoy (${fmtFecha(HOY)}).`;
  if (desde && desde > HOY) return `La fecha «Desde» no puede ser posterior a hoy (${fmtFecha(HOY)}).`;
  return "";
}

// Devuelve { [idFiltro]: mensaje } con lo que impide confirmar una descarga con filtros.
export function validar(dl, valores) {
  const errores = {};
  filtrosDe(dl).forEach((f) => {
    if (f.control === "rango") {
      const e = erroresRango(f, valores[f.id]);
      if (e) errores[f.id] = e;
    } else if (f.obligatorio && f.control === "unica" && !valores[f.id]) {
      errores[f.id] = "Elige el tipo de formulario: es obligatorio y define el archivo.";
    }
  });
  return errores;
}

// «Descargar todo» no usa rango ni filtros avanzados; en el descargable 8 exige el tipo de formulario.
export function validarTodo(dl, valores) {
  const errores = {};
  filtrosDe(dl).forEach((f) => {
    if (f.obligatorio && f.control === "unica" && !valores[f.id]) {
      errores[f.id] = "Elige el tipo de formulario: es obligatorio y define el archivo.";
    }
  });
  return errores;
}

// ── Opciones ligadas a las casillas ───────────────────────────────────────────
// «Borrador» (descargable 3) y «seed-rme» (descargable 6) solo existen con su casilla marcada.
export const opcionDeshabilitada = (o, casillas) => Boolean(o.requiere && !casillas[o.requiere]);

// Quita de los valores las opciones que dejaron de estar disponibles al desmarcar una casilla.
export function limpiarOpcionesLigadas(dl, valores, casillas) {
  const out = { ...valores };
  filtrosDe(dl).forEach((f) => {
    if ((f.control === "multi" || f.control === "busqueda") && f.opciones) {
      const permitidas = new Set(f.opciones.filter((o) => !opcionDeshabilitada(o, casillas)).map((o) => o.valor));
      const actual = out[f.id];
      if (actual.some((v) => !permitidas.has(v))) out[f.id] = actual.filter((v) => permitidas.has(v));
    }
  });
  return out;
}

// ── Resumen de filtros (lenguaje claro) ───────────────────────────────────────
const etiquetasDe = (f, valores) =>
  f.opciones.filter((o) => valores.includes(o.valor)).map((o) => o.etiqueta);

export function textoFiltro(f, valor) {
  switch (f.control) {
    case "rango": {
      if (valor.desde && valor.hasta) return `${fmtFecha(valor.desde)} – ${fmtFecha(valor.hasta)}`;
      if (valor.desde) return `desde el ${fmtFecha(valor.desde)}`;
      if (valor.hasta) return `hasta el ${fmtFecha(valor.hasta)}`;
      return "";
    }
    case "multi":
    case "busqueda":
      return etiquetasDe(f, valor).join(", ");
    case "unica":
      return f.opciones.find((o) => o.valor === valor)?.etiqueta || "";
    case "sino":
      return valor === "si" ? "Sí" : valor === "no" ? "No" : "";
    case "cascada": {
      const dep = departamentoPorCodigo(valor.dep);
      if (!dep) return "";
      if (valor.muns.length === 0) return `${dep.nombre} (todos los municipios)`;
      const nombres = municipiosDe(valor.dep)
        .filter((m) => valor.muns.includes(m[0]))
        .map((m) => m[1]);
      return `${dep.nombre} · ${nombres.join(", ")}`;
    }
    default:
      return "";
  }
}

// Etiqueta corta para el resumen: «Departamento → Municipio del caso» -> «Departamento y municipio del caso».
export const etiquetaResumen = (f) =>
  f.control === "cascada" ? f.etiqueta.replace("Departamento → Municipio", "Departamento y municipio") : f.etiqueta;

// Lista de { id, etiqueta, texto } con los filtros que restringen la descarga.
export function resumenFiltros(dl, valores, { todo = false } = {}) {
  if (todo) {
    // «Descargar todo» conserva solo el tipo de formulario del descargable 8.
    return filtrosDe(dl)
      .filter((f) => f.obligatorio && f.control === "unica" && valores[f.id])
      .map((f) => ({ id: f.id, etiqueta: f.etiqueta, texto: textoFiltro(f, valores[f.id]) }));
  }
  return filtrosDe(dl)
    .filter((f) => filtroActivo(f, valores[f.id]))
    .map((f) => ({ id: f.id, etiqueta: etiquetaResumen(f), texto: textoFiltro(f, valores[f.id]) }));
}

export function resumenCasillas(dl, casillas) {
  const d = descargablePorId(dl);
  if (!d?.casilla) return [];
  return casillas[d.casilla.clave] ? [d.casilla.etiqueta] : [];
}

// ── Estimación de registros esperados ─────────────────────────────────────────
function fraccionRango(rango, [min, max]) {
  const desde = rango.desde && rango.desde > min ? rango.desde : min;
  const hasta = rango.hasta && rango.hasta < max ? rango.hasta : max;
  if (hasta < desde) return 0;
  return (diasEntre(desde, hasta) + 1) / (diasEntre(min, max) + 1);
}

const TOTAL_CASOS_DEP = DEPARTAMENTOS.reduce((s, d) => s + d.casos, 0);

function fraccionCascada({ dep, muns }) {
  const d = departamentoPorCodigo(dep);
  if (!d) return 1;
  if (muns.length === 0) return d.casos / TOTAL_CASOS_DEP;
  const lista = municipiosDe(dep);
  const conocidos = lista.filter((m) => m[2] > 0);
  const sumaConocidos = conocidos.reduce((s, m) => s + m[2], 0);
  const sinDato = lista.length - conocidos.length;
  const porMunicipio = sinDato > 0 ? Math.max(0, d.casos - sumaConocidos) / sinDato : 0;
  const casos = muns.reduce((s, cod) => {
    const m = lista.find((x) => x[0] === cod);
    return s + (m && m[2] > 0 ? m[2] : porMunicipio);
  }, 0);
  return Math.min(1, casos / TOTAL_CASOS_DEP);
}

function fraccionLista(f, seleccion, total) {
  const suma = f.opciones.filter((o) => seleccion.includes(o.valor)).reduce((s, o) => s + o.registros, 0);
  return Math.min(1, suma / total);
}

function fraccionFiltro(f, valor, d) {
  switch (f.control) {
    case "rango":
      return fraccionRango(valor, f.span || d.rangoDatos);
    case "multi":
    case "busqueda":
      return valor.length === 0 ? 1 : fraccionLista(f, valor, d.total);
    case "unica":
      return valor === "" ? 1 : fraccionLista(f, [valor], d.total);
    case "sino":
      return valor === "todos" ? 1 : fraccionLista(f, [valor], d.total);
    case "cascada":
      return fraccionCascada(valor);
    default:
      return 1;
  }
}

// Fracción que descartan las casillas: sin «Incluir borradores» / «Incluir datos de prueba» salen menos registros.
function fraccionCasilla(dl, valores, casillas, todo) {
  const d = descargablePorId(dl);
  if (!d?.casilla || casillas[d.casilla.clave]) return 1;
  const idFiltroLigado = dl === 3 ? "D3-02" : "D6-06";
  const yaSeleccionaEstado = !todo && (valores[idFiltroLigado] || []).length > 0;
  // Si la persona ya eligió estados (o equipos), esa selección define lo que sale y no incluye lo excluido.
  if (yaSeleccionaEstado) return 1;
  return (d.total - d.casilla.registros) / d.total;
}

// Devuelve el número de registros esperados (entero).
export function estimarRegistros(dl, valores, casillas, { todo = false } = {}) {
  const d = descargablePorId(dl);
  if (!d) return 0;
  let n = d.total;
  const filtros = filtrosDe(dl);
  const formulario = filtros.find((f) => f.id === "D8-02");
  if (formulario) {
    const o = formulario.opciones.find((x) => x.valor === valores[formulario.id]);
    n = o ? o.registros : 0;
  }
  if (!todo) {
    filtros.forEach((f) => {
      if (f.id === "D8-02") return;
      n *= fraccionFiltro(f, valores[f.id], d);
    });
  }
  n *= fraccionCasilla(dl, valores, casillas, todo);
  if (n <= 0) return 0;
  return Math.max(1, Math.round(n));
}

export const esArchivoGrande = (registros) => registros > UMBRAL_ARCHIVO_GRANDE;

// ── Nombre del archivo ────────────────────────────────────────────────────────
export function patronArchivo(dl, valores) {
  const d = descargablePorId(dl);
  if (!d) return "";
  let base = d.archivo;
  if (!base) {
    const f = formularioPorValor(valores["D8-02"]);
    base = f ? f.archivo : "formulario_<tipo>";
  }
  return `${base}_AAAAMMDD_HHMMSS.csv`;
}

export function nombreArchivo(dl, valores, ahora = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  const hora = `${p(ahora.getHours())}${p(ahora.getMinutes())}${p(ahora.getSeconds())}`;
  return patronArchivo(dl, valores)
    .replace("AAAAMMDD", HOY.replaceAll("-", ""))
    .replace("HHMMSS", hora);
}

// Tamaño aproximado del CSV a partir del número de filas (solo para la demostración).
export function tamanoAproximado(registros) {
  const kb = Math.max(1, Math.round(registros * 1.4));
  return kb >= 1024 ? `${(kb / 1024).toFixed(1).replace(".", ",")} MB` : `${kb} KB`;
}

// ── Solicitud (lo que ve el pop-up y se guarda en el trabajo) ─────────────────
export function armarSolicitud(dl, valores, casillas, { todo = false } = {}) {
  const d = descargablePorId(dl);
  const formulario = valores["D8-02"] ? formularioPorValor(valores["D8-02"]) : null;
  const registros = estimarRegistros(dl, valores, casillas, { todo });
  return {
    dl,
    nombre: d.nombre,
    formulario: formulario ? formulario.etiqueta : null,
    todo,
    filtros: resumenFiltros(dl, valores, { todo }).filter((x) => x.id !== "D8-02"),
    casillas: resumenCasillas(dl, casillas),
    registros,
    grande: esArchivoGrande(registros),
    vacio: registros === 0,
    patron: patronArchivo(dl, valores),
    nombreArchivo: nombreArchivo(dl, valores),
  };
}
