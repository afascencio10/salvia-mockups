// Lógica pura del módulo de Familiares de víctimas de feminicidio (sin React).
// Condiciones de los campos, validación, estado de las secciones, diferencias entre versiones y formato de valores.

import { SECCIONES_REGISTRO } from "./registroSchema.js";
import { MODULOS_SEGUIMIENTO } from "./seguimientoSchema.js";
import { opcionesDeCatalogo } from "./catalogos.js";

/* ───────────────────────── Valores y condiciones ───────────────────────── */

export const esVacio = (v) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

export function evaluarCondicion(c, valores) {
  if (!c) return true;
  if (c.todas) return c.todas.every((x) => evaluarCondicion(x, valores));
  if (c.alguna) return c.alguna.some((x) => evaluarCondicion(x, valores));
  const v = valores[c.campo];
  if ("igual" in c) return v === c.igual;
  if ("distinto" in c) return !esVacio(v) && v !== c.distinto;
  if ("en" in c) return c.en.includes(v);
  if ("incluye" in c) return Array.isArray(v) && v.includes(c.incluye);
  if ("incluyeAlgunoDistintoDe" in c) return Array.isArray(v) && v.some((x) => x !== c.incluyeAlgunoDistintoDe);
  if ("noVacio" in c) return !esVacio(v);
  if ("vacio" in c) return esVacio(v);
  return true;
}

export const campoVisible = (campo, valores) => evaluarCondicion(campo.condicional, valores);

export function opcionesDe(campo, valores = {}) {
  if (campo.catalogo) return opcionesDeCatalogo(campo, valores);
  if (campo.opcionesDinamicas) {
    const d = campo.opcionesDinamicas;
    return d.mapa[valores[d.campoDependiente]] || [];
  }
  return campo.opciones || [];
}

/** Campos que se muestran con las respuestas actuales (sin los `info`). */
export const camposVisibles = (campos, valores) => campos.filter((c) => campoVisible(c, valores));

/** Quita las respuestas de campos ocultos y las que ya no están entre las opciones válidas. */
export function depurarValores(campos, valores) {
  const out = { ...valores };
  for (const c of campos) {
    if (!campoVisible(c, out)) { delete out[c.id]; continue; }
    if ((c.tipo === "single" || c.tipo === "dropdown") && !esVacio(out[c.id])) {
      const ops = opcionesDe(c, out);
      if (ops.length && !ops.includes(out[c.id])) delete out[c.id];
    }
    if (c.tipo === "multiple" && Array.isArray(out[c.id])) {
      const ops = opcionesDe(c, out);
      if (ops.length) {
        const f = out[c.id].filter((x) => ops.includes(x));
        if (f.length) out[c.id] = f; else delete out[c.id];
      }
    }
  }
  return out;
}

/* ───────────────────────── Fechas y formato ───────────────────────── */

export const hoyISO = () => new Date().toISOString().slice(0, 10);
export const ahoraISO = () => new Date().toISOString();

export function sumarDias(fechaISO, dias) {
  const d = new Date(fechaISO.length === 10 ? fechaISO + "T12:00:00" : fechaISO);
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

export function diasEntre(desdeISO, hastaISO) {
  const a = new Date((desdeISO || "").slice(0, 10) + "T12:00:00");
  const b = new Date((hastaISO || "").slice(0, 10) + "T12:00:00");
  return Math.round((b - a) / 86400000);
}

export function fmtFecha(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export function fmtFechaHora(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${fmtFecha(iso)} ${hh}:${mm}`;
}

export function hace(iso) {
  if (!iso) return "—";
  const dias = diasEntre(iso, hoyISO());
  if (dias <= 0) {
    const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (min < 1) return "hace un momento";
    if (min < 60) return `hace ${min} min`;
    return `hace ${Math.floor(min / 60)} h`;
  }
  if (dias === 1) return "ayer";
  if (dias < 30) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  return `hace ${meses} ${meses === 1 ? "mes" : "meses"}`;
}

export function edadEnFecha(nacimientoISO, fechaISO) {
  if (!nacimientoISO || !fechaISO) return null;
  const n = new Date(nacimientoISO + "T12:00:00");
  const f = new Date(fechaISO + "T12:00:00");
  let edad = f.getFullYear() - n.getFullYear();
  const m = f.getMonth() - n.getMonth();
  if (m < 0 || (m === 0 && f.getDate() < n.getDate())) edad -= 1;
  return edad >= 0 ? edad : null;
}

export function formatearValor(campo, valor) {
  if (esVacio(valor)) return "";
  if (Array.isArray(valor)) return valor.join(", ");
  if (campo?.tipo === "date") return fmtFecha(valor);
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  return String(valor);
}

/* ───────────────────────── Campos automáticos y precarga ───────────────────────── */

/**
 * Valor de un campo `auto`. `locales`: respuestas del bloque o sección; `globales`: todo el registro del caso;
 * `ctx.yaRegistrada`: función que dice si el documento ya existe en SALVIA.
 */
export function valorAuto(campo, locales, globales, ctx = {}) {
  switch (campo.auto) {
    case "caso_numero":
      return ctx.casoId ? `${ctx.casoId} · apertura ${fmtFecha(ctx.fechaApertura)}` : "Se genera al abrir el caso";
    case "edad_hecho": {
      const d = campo.desde || {};
      const nac = locales[d.nacimiento] ?? globales[d.nacimiento];
      const hecho = locales[d.hecho] ?? globales[d.hecho];
      const e = edadEnFecha(nac, hecho);
      return e === null ? "" : `${e} ${e === 1 ? "año" : "años"}`;
    }
    case "copia":
      return globales[campo.desde] ?? locales[campo.desde] ?? "";
    case "registrada_salvia": {
      const doc = globales["m1_2_numero_documento"];
      if (!doc) return "";
      return ctx.yaRegistrada?.(doc) ? "Sí" : "No";
    }
    default:
      return "";
  }
}

/** Rellena con las respuestas de otra pregunta los campos con `precarga` que aún estén vacíos. */
export function aplicarPrecarga(campos, valores) {
  const out = { ...valores };
  for (const c of campos) {
    if (c.precarga && esVacio(out[c.id]) && !esVacio(out[c.precarga])) out[c.id] = out[c.precarga];
  }
  return out;
}

/* ───────────────────────── Validación ───────────────────────── */

/** Devuelve `{ [campoId]: mensaje }` con los obligatorios visibles que faltan. */
export function validarCampos(campos, valores) {
  const errores = {};
  for (const c of campos) {
    if (c.tipo === "auto" || c.tipo === "info") continue;
    if (!campoVisible(c, valores)) continue;
    if (c.requerido && esVacio(valores[c.id])) errores[c.id] = "Este dato es obligatorio";
  }
  return errores;
}

/* ───────────────────────── Registro del caso (13 secciones) ───────────────────────── */

export const SECCIONES = SECCIONES_REGISTRO;
export const seccionPorId = (id) => SECCIONES.find((s) => s.id === id);
export const camposDeSeccion = (sec) => (sec.bloque ? [...(sec.previos || [])] : sec.campos);
export const camposDeBloque = (sec) => sec.bloque?.campos || [];

/** Cantidad máxima de ítems del bloque repetible. La vocería (1.1) depende de lo dicho en 0.2. */
export function maxBloque(sec, valores) {
  if (sec.id === "m1_1") return valores.m0_2_vocero_unico === "Sí" ? 1 : 2;
  return sec.bloque?.max ?? Infinity;
}

export function totalEsperadoBloque(sec, valores) {
  if (sec.id === "m3") return Number(valores.m3_total) || 0;
  if (sec.id === "m4_2") return Number(valores.m4_2_total) || 0;
  return null;
}

/** Valida una sección completa (campos simples + bloque repetible). */
export function validarSeccion(sec, valores, bloques) {
  const errores = validarCampos(camposDeSeccion(sec), valores);
  const itemsError = {};
  let avisoBloque = null;
  if (sec.bloque) {
    const items = bloques || [];
    const esperado = totalEsperadoBloque(sec, valores);
    const minimo = sec.id === "m1_1" ? 1 : 0;
    if (items.length < minimo) avisoBloque = `Registre al menos ${minimo} ${sec.bloque.etiqueta.toLowerCase()}`;
    if (esperado !== null && items.length !== esperado) {
      avisoBloque = `Indicó ${esperado} en el total y registró ${items.length}. Deben coincidir.`;
    }
    items.forEach((it, i) => {
      const e = validarCampos(sec.bloque.campos, it);
      if (Object.keys(e).length) itemsError[i] = e;
    });
  }
  const faltantes = Object.keys(errores).length + Object.values(itemsError).reduce((n, e) => n + Object.keys(e).length, 0) + (avisoBloque ? 1 : 0);
  return { errores, itemsError, avisoBloque, faltantes, valida: faltantes === 0 };
}

/** ¿Está habilitada la sección? Hasta que 0.2 diga «Sí» solo se pueden llenar 0.1 y 0.2. */
export function seccionBloqueada(caso, sec) {
  if (sec.id === "m0_1" || sec.id === "m0_2") return null;
  const aut = caso.registro.valores.m0_2_autoriza;
  if (aut === "No") return "La familia no autorizó el registro (0.2). No se habilitan más secciones.";
  if (aut !== "Sí") return "Se habilita cuando la familia autorice el registro en 0.2 Consentimiento informado.";
  return null;
}

/** Estado de una sección: sin_iniciar | preguardada | completa. */
export function estadoSeccion(caso, secId) {
  return caso.registro.secciones[secId]?.estado || "sin_iniciar";
}

export function progresoRegistro(caso) {
  let completas = 0;
  let preguardadas = 0;
  for (const s of SECCIONES) {
    const e = estadoSeccion(caso, s.id);
    if (e === "completa") completas += 1;
    else if (e === "preguardada") preguardadas += 1;
  }
  return { total: SECCIONES.length, completas, preguardadas, pct: Math.round((completas / SECCIONES.length) * 100) };
}

export const registroCompleto = (caso) => progresoRegistro(caso).completas === SECCIONES.length;

/** Valores de una sección listos para editar (con la precarga de otras preguntas). */
export function valoresInicialesSeccion(caso, sec) {
  const base = { ...caso.registro.valores };
  const campos = camposDeSeccion(sec);
  const v = aplicarPrecarga(campos, base);
  const out = {};
  for (const c of campos) if (v[c.id] !== undefined) out[c.id] = v[c.id];
  return out;
}

export function bloquesInicialesSeccion(caso, sec) {
  if (!sec.bloque) return [];
  const items = caso.registro.bloques[sec.id] || [];
  return items.map((it) => aplicarPrecarga(sec.bloque.campos, it));
}

/* ───────────────────────── Diferencias (trazabilidad) ───────────────────────── */

function etiquetaDe(campo) {
  return campo.label;
}

/** Cambios de respuestas entre dos versiones de una lista de campos. */
export function diffCampos(campos, antes = {}, despues = {}, prefijo = "") {
  const cambios = [];
  for (const c of campos) {
    if (c.tipo === "auto" || c.tipo === "info") continue;
    const a = antes[c.id];
    const d = despues[c.id];
    const fa = formatearValor(c, a);
    const fd = formatearValor(c, d);
    if (fa !== fd) cambios.push({ campo: c.id, etiqueta: prefijo + etiquetaDe(c), antes: fa, despues: fd });
  }
  return cambios;
}

/** Cambios en una sección con bloque repetible (ítems agregados, quitados o modificados). */
export function diffBloque(sec, antes = [], despues = []) {
  const cambios = [];
  const et = sec.bloque.etiqueta;
  const titulo = (it) => it[sec.bloque.campoTitulo] || "sin nombre";
  const max = Math.max(antes.length, despues.length);
  for (let i = 0; i < max; i += 1) {
    const a = antes[i];
    const d = despues[i];
    if (a && !d) cambios.push({ campo: `${sec.id}.${i}`, etiqueta: `${et} ${i + 1}`, antes: titulo(a), despues: "Se quitó" });
    else if (!a && d) cambios.push({ campo: `${sec.id}.${i}`, etiqueta: `${et} ${i + 1}`, antes: "—", despues: `Se agregó: ${titulo(d)}` });
    else cambios.push(...diffCampos(sec.bloque.campos, a, d, `${et} ${i + 1} · `));
  }
  return cambios;
}

/* ───────────────────────── Seguimiento (módulos 1 a 7) ───────────────────────── */

export const MODULOS_SEG = MODULOS_SEGUIMIENTO;

export const BLOQUE_BARRERAS = MODULOS_SEG[2].grupos[1].bloque;
export const BLOQUE_ME = MODULOS_SEG[3].grupos[1].bloque;

export function camposModulo(modulo) {
  const out = [];
  for (const g of modulo.grupos) {
    if (g.campos) out.push(...g.campos);
  }
  return out;
}

export const tieneHuerfanos = (caso) => {
  const n = Number(caso.registro.valores.m3_total) || 0;
  return n > 0 || (caso.registro.bloques.m3 || []).length > 0;
};

export const tieneME = (caso) => (caso.gestiones?.me || []).length > 0;

/** ¿Se muestra el grupo? `visibleSi` es una cláusula del caso (texto) o una condición sobre las respuestas. */
export function grupoVisible(grupo, caso, valores) {
  const v = grupo.visibleSi;
  if (!v) return true;
  if (v === "tieneHuerfanos") return tieneHuerfanos(caso);
  if (v === "tieneME") return tieneME(caso);
  return evaluarCondicion(v, valores);
}

/** Estado inicial de un seguimiento nuevo: la ruta, las barreras, las ME y la acción simbólica vienen del caso. */
export function respuestasInicialesSeguimiento(caso) {
  const g = caso.gestiones || {};
  const valores = { ...(g.ruta || {}), ...(g.accionSimbolica || {}) };
  if (g.hayBarreras) valores.s3_hay_barreras = g.hayBarreras;
  if (g.hayME) valores.s4_hay_me = g.hayME;
  return {
    valores,
    bloques: {
      s3_barreras: JSON.parse(JSON.stringify(g.barreras || [])),
      s4_me: JSON.parse(JSON.stringify(g.me || [])),
    },
  };
}

/** Obligatorios del seguimiento. En el módulo 5 solo se exige lo de las secciones que ya se empezaron. */
export function validarSeguimiento(resp, caso) {
  const errores = {};
  const bloquesError = {};
  const faltantesPorModulo = {};
  for (const m of MODULOS_SEG) {
    let n = 0;
    for (const g of m.grupos) {
      if (!grupoVisible(g, caso, resp.valores)) continue;
      if (g.campos) {
        if (m.numero === 5) {
          const empezada = g.campos.some((c) => !esVacio(resp.valores[c.id]));
          if (!empezada) continue;
        }
        if (m.numero === 7 && resp.valores.s7_concluye !== "Sí" && g.campos[0].id !== "s7_concluye") continue;
        const e = validarCampos(g.campos, resp.valores);
        Object.assign(errores, e);
        n += Object.keys(e).length;
      }
      if (g.bloque) {
        const items = resp.bloques[g.bloque.id] || [];
        if (!items.length) {
          errores[g.bloque.id] = `Agregue al menos una ${g.bloque.etiqueta.toLowerCase()} o cambie la respuesta anterior`;
          n += 1;
        }
        items.forEach((it, i) => {
          const e = validarCampos(g.bloque.campos, it);
          if (Object.keys(e).length) {
            bloquesError[`${g.bloque.id}.${i}`] = e;
            n += Object.keys(e).length;
          }
        });
      }
    }
    faltantesPorModulo[m.numero] = n;
  }
  const total = Object.values(faltantesPorModulo).reduce((a, b) => a + b, 0);
  return { errores, bloquesError, faltantesPorModulo, total, valida: total === 0 };
}

/* ───────────────────────── Tareas del caso ───────────────────────── */

// Las gestiones del caso (barreras, medidas de emergencia y acción simbólica) vistas como tareas: pendientes o completadas.
// El estado de cada gestión decide en cuál lista cae y con qué color se ve (completada · en proceso · pendiente · alerta).
const TONO_ESTADO_GESTION = {
  Superada: "completada", "En gestión": "proceso", "Pendiente de respuesta institucional": "pendiente", "No superada": "alerta",
  Aprobada: "pendiente", "En proceso de implementación": "proceso", Implementada: "completada", Finalizada: "completada", "No implementada": "alerta",
};

export function tareasDelCaso(caso) {
  const g = caso.gestiones || {};
  const accion = g.accionSimbolica || {};
  const tareas = [];

  for (const b of g.barreras || []) {
    const tono = TONO_ESTADO_GESTION[b.estado] || "pendiente";
    tareas.push({
      id: `barrera-${b._id}`, tipo: "barrera", icono: "🚧", completada: tono === "completada", tono, estado: b.estado || "Pendiente",
      titulo: `Barrera de acceso · ${b.sector || "sin sector"}${b.institucion ? ` · ${b.institucion}` : ""}`,
      descripcion: (b.barreras || []).join(" · ") || b.descripcion || "",
      detalle: { tipo: "campos", campos: BLOQUE_BARRERAS.campos, valores: b },
    });
  }

  for (const m of g.me || []) {
    const tono = TONO_ESTADO_GESTION[m.estado] || "pendiente";
    const medidas = [].concat(m.medida ?? []).map((x) => (x === "Otra medida definida (especifique)" ? m.medida_otra || x : x)).join(", ");
    tareas.push({
      id: `me-${m._id}`, tipo: "me", icono: "🛡️", completada: tono === "completada", tono, estado: m.estado || "Pendiente",
      titulo: `Medida de emergencia · ${medidas || "sin definir"}`,
      descripcion: [m.entregada && `Entrega: ${m.entregada}`, m.fecha_otorgamiento && `Otorgada el ${fmtFecha(m.fecha_otorgamiento)}`].filter(Boolean).join(" · "),
      detalle: { tipo: "campos", campos: BLOQUE_ME.campos, valores: m },
    });
  }

  // La acción simbólica se diligencia por etapas: cada momento es una tarea que aparece cuando se responde su primera pregunta.
  const momentos = [];
  for (const gr of MODULOS_SEG[4].grupos) {
    const nombre = gr.momento || gr.titulo;
    let m = momentos.find((x) => x.nombre === nombre);
    if (!m) { m = { nombre, grupos: [] }; momentos.push(m); }
    m.grupos.push(gr);
  }
  for (const m of momentos) {
    const campos = m.grupos.flatMap((gr) => gr.campos).filter((c) => c.tipo !== "info" && campoVisible(c, accion));
    const respondidas = campos.filter((c) => !esVacio(accion[c.id])).length;
    if (!respondidas) continue;
    const completa = respondidas === campos.length;
    tareas.push({
      id: `as-${m.nombre}`, tipo: "accion_simbolica", icono: "🕊️", completada: completa, tono: completa ? "completada" : "proceso", estado: completa ? "Completada" : "En proceso",
      titulo: `Acción simbólica · ${m.nombre}`, descripcion: `${respondidas} de ${campos.length} preguntas respondidas`,
      detalle: { tipo: "grupos", grupos: m.grupos, valores: accion },
    });
  }

  return { pendientes: tareas.filter((t) => !t.completada), completadas: tareas.filter((t) => t.completada) };
}

/** Estado de un módulo del seguimiento para el menú: sin_datos | en_curso | completo. */
export function estadoModuloSeguimiento(modulo, resp, caso) {
  const campos = [];
  for (const g of modulo.grupos) {
    if (!grupoVisible(g, caso, resp.valores)) continue;
    if (g.campos) campos.push(...g.campos);
    if (g.bloque) {
      const items = resp.bloques[g.bloque.id] || [];
      if (items.length) return "en_curso_bloque";
    }
  }
  const conDato = campos.some((c) => !esVacio(resp.valores[c.id]));
  return conDato ? "en_curso" : "sin_datos";
}

/** Distribuye los datos de un seguimiento en la consolidación del caso y devuelve los cambios para la línea de tiempo. */
export function consolidarGestiones(caso, resp) {
  const previo = caso.gestiones || {};
  const idsRuta = camposModulo(MODULOS_SEG[1]).map((c) => c.id);
  const idsAS = MODULOS_SEG[4].grupos.flatMap((g) => g.campos.map((c) => c.id));
  const pick = (ids) => Object.fromEntries(ids.filter((id) => !esVacio(resp.valores[id])).map((id) => [id, resp.valores[id]]));

  const nuevo = {
    ruta: pick(idsRuta),
    accionSimbolica: pick(idsAS),
    hayBarreras: resp.valores.s3_hay_barreras || previo.hayBarreras,
    hayME: resp.valores.s4_hay_me || previo.hayME,
    barreras: resp.valores.s3_hay_barreras === "No" ? [] : (resp.bloques.s3_barreras || []),
    me: resp.valores.s4_hay_me === "No" ? [] : (resp.bloques.s4_me || []),
  };

  const eventos = [];
  // Ruta
  const camposRuta = camposModulo(MODULOS_SEG[1]);
  const cambiosRuta = diffCampos(camposRuta, previo.ruta || {}, nuevo.ruta);
  if (cambiosRuta.length) eventos.push({ tipo: "ruta_actualizada", titulo: "Ruta de atención actualizada", detalle: `${cambiosRuta.length} cambio(s) en la ruta institucional`, cambios: cambiosRuta });
  // Barreras
  const antesB = Object.fromEntries((previo.barreras || []).map((b) => [b._id, b]));
  for (const b of nuevo.barreras) {
    const a = antesB[b._id];
    const nombre = `${b.sector || "Barrera"}${b.institucion ? " · " + b.institucion : ""}`;
    if (!a) eventos.push({ tipo: "barrera", titulo: `Barrera registrada: ${nombre}`, detalle: `Estado: ${b.estado || "—"}`, cambios: [] });
    else if (a.estado !== b.estado) eventos.push({ tipo: "barrera", titulo: `Barrera actualizada: ${nombre}`, detalle: `Estado: ${a.estado} → ${b.estado}`, cambios: diffCampos(BLOQUE_BARRERAS.campos, a, b) });
  }
  // Medidas de emergencia
  const antesM = Object.fromEntries((previo.me || []).map((m) => [m._id, m]));
  for (const m of nuevo.me) {
    const a = antesM[m._id];
    const nombre = formatearValor(null, m.medida) || "Medida de emergencia";
    if (!a) eventos.push({ tipo: "me", titulo: `Medida de emergencia registrada: ${nombre}`, detalle: `Estado: ${m.estado || "—"}`, cambios: [] });
    else if (a.estado !== m.estado || a.entregada !== m.entregada) eventos.push({ tipo: "me", titulo: `Medida de emergencia actualizada: ${nombre}`, detalle: `Estado: ${a.estado} → ${m.estado}`, cambios: diffCampos(BLOQUE_ME.campos, a, m) });
  }
  // Acción simbólica
  for (const g of MODULOS_SEG[4].grupos) {
    const cambios = diffCampos(g.campos, previo.accionSimbolica || {}, nuevo.accionSimbolica);
    if (cambios.length) eventos.push({ tipo: "accion_simbolica", titulo: `Acción simbólica: ${g.titulo}`, detalle: `${cambios.length} dato(s) registrado(s)`, cambios });
  }
  return { gestiones: nuevo, eventos };
}

/* ───────────────────────── Alertas y estados del caso ───────────────────────── */

export const ESTADOS_CASO = {
  pendiente_validacion: { etiqueta: "Pendiente de validación", tono: "amber", orden: 1 },
  devuelto: { etiqueta: "Devuelto al Agente Integral", tono: "rose", orden: 2 },
  validado: { etiqueta: "Validado · por asignar", tono: "sky", orden: 3 },
  asignado: { etiqueta: "Asignado · sin contacto", tono: "violet", orden: 4 },
  // N-08: desde el primer contacto el registro del caso y el seguimiento avanzan EN PARALELO; ya no hay un paso secuencial entre ellos.
  en_atencion: { etiqueta: "En atención", tono: "emerald", orden: 5 },
  cerrado_sin_consentimiento: { etiqueta: "Cerrado · sin consentimiento", tono: "gray", orden: 6 },
  ciclo_concluido: { etiqueta: "Ciclo concluido", tono: "gray", orden: 7 },
};

export const ESTADOS_ACTIVOS = ["asignado", "en_atencion"];

export function ultimoSeguimientoCerrado(caso) {
  const cerrados = (caso.seguimientos || []).filter((s) => s.estado === "cerrado");
  return cerrados[cerrados.length - 1] || null;
}

/** Contactos programados a futuro (pestaña «Contactos»): fecha y hora de la llamada que el agente se propone hacer. */
const claveContacto = (c) => `${c.fecha}T${c.hora || "00:00"}`;
export const porFechaContacto = (a, b) => claveContacto(a).localeCompare(claveContacto(b));

export function fmtContacto(c) {
  return `${fmtFecha(c.fecha)}${c.hora ? ` ${c.hora}` : ""}`;
}

/** Contactos que siguen por hacer, del más cercano al más lejano. Un caso cerrado ya no los espera. */
export function contactosPendientes(caso) {
  if (!ESTADOS_ACTIVOS.includes(caso.estado)) return [];
  return (caso.contactos || []).filter((c) => c.estado === "programado").sort(porFechaContacto);
}

/** Fecha del próximo contacto: el programado más cercano o, si no hay, la que se propuso al cerrar el último seguimiento. */
export function proximoSeguimiento(caso) {
  return contactosPendientes(caso)[0]?.fecha || ultimoSeguimientoCerrado(caso)?.valores?.s6_proximo || null;
}

export function ultimoContacto(caso) {
  const l = (caso.llamadas || []).filter((x) => x.resultado === "efectiva");
  return l.length ? l[l.length - 1].inicio : null;
}

export function intentosFallidosSeguidos(caso) {
  let n = 0;
  const ls = caso.llamadas || [];
  for (let i = ls.length - 1; i >= 0; i -= 1) {
    if (ls[i].resultado === "efectiva") break;
    n += 1;
  }
  return n;
}

/** Indicadores de alerta que se ven en las tarjetas y en la tabla. */
export function alertasDelCaso(caso, hoy = hoyISO()) {
  const out = [];
  const val = caso.registro.valores;
  if (caso.apertura?.valores?.ap_riesgo === "Sí") out.push({ id: "riesgo", tono: "rose", texto: "Riesgo inmediato reportado" });
  if (caso.estado === "asignado") {
    const fallos = intentosFallidosSeguidos(caso);
    out.push({ id: "sin_contacto", tono: fallos ? "rose" : "amber", texto: fallos ? `Sin contacto · ${fallos} intento(s) fallido(s)` : "Pendiente del primer contacto" });
  }
  if (caso.estado === "en_atencion") {
    // Dos avances en paralelo (N-08): el seguimiento marca la urgencia; el registro aparece mientras falten secciones.
    const prox = proximoSeguimiento(caso);
    if (prox) {
      const d = diasEntre(hoy, prox);
      if (d < 0) out.push({ id: "vencido", tono: "rose", texto: `Seguimiento vencido hace ${-d} día(s)` });
      else if (d <= 3) out.push({ id: "proximo", tono: "amber", texto: d === 0 ? "Seguimiento hoy" : `Seguimiento en ${d} día(s)` });
    } else {
      const dias = diasEntre(ultimoContacto(caso) || caso.creadoEn, hoy);
      if (dias >= 7) out.push({ id: "inactivo", tono: "amber", texto: `Sin contacto hace ${dias} días` });
    }
    const p = progresoRegistro(caso);
    if (p.completas < p.total) out.push({ id: "registro", tono: "indigo", texto: `Registro del caso ${p.completas}/${p.total}` });
    const abiertas = (caso.gestiones?.barreras || []).filter((b) => b.estado !== "Superada").length;
    if (abiertas) out.push({ id: "barreras", tono: "amber", texto: `${abiertas} barrera(s) abierta(s)` });
    const pend = (caso.gestiones?.me || []).filter((m) => m.entregada !== "Sí").length;
    if (pend) out.push({ id: "me", tono: "sky", texto: `${pend} ME sin entrega completa` });
  }
  if (tieneHuerfanos(caso)) {
    const n = (caso.registro.bloques.m3 || []).length || Number(val.m3_total) || 0;
    out.push({ id: "huerfanos", tono: "violet", texto: n === 1 ? "1 huérfana/o" : `${n} huérfanas/os` });
  }
  return out;
}

export function nombreVictima(caso) {
  return caso.registro.valores.m1_2_nombres || caso.apertura?.valores?.ap_nombres || "Sin identificar";
}

export function documentoVictima(caso) {
  const v = caso.registro.valores;
  const a = caso.apertura?.valores || {};
  const tipo = v.m1_2_tipo_documento || a.ap_tipo_documento;
  const num = v.m1_2_numero_documento || a.ap_numero_documento;
  return num ? `${tipo ? tipo.split(" ")[0] : ""} ${num}`.trim() : "—";
}

export function lugarDelHecho(caso) {
  const v = caso.registro.valores;
  const a = caso.apertura?.valores || {};
  const mun = v.m2_1_municipio || a.ap_municipio;
  const dep = v.m2_1_departamento || a.ap_departamento;
  if (mun && dep) return mun === dep ? mun : `${mun}, ${dep}`;
  return mun || dep || "—";
}

export function fechaDelHecho(caso) {
  return caso.registro.valores.m1_2_fecha_hecho || caso.apertura?.valores?.ap_fecha_hecho || null;
}
