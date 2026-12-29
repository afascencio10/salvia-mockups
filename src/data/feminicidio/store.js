// Máquina de estados del módulo de feminicidio. Funciones PURAS (sin React): `aplicar(estado, accion)`.
// El contexto de React solo guarda el estado, lo persiste y despacha acciones.
// El mismo `aplicar` arma los datos de ejemplo, así que la línea de tiempo del seed es coherente con la de uso real.

import {
  SECCIONES, seccionPorId, camposDeSeccion, depurarValores, diffCampos, diffBloque, progresoRegistro,
  registroCompleto, consolidarGestiones, fmtFecha, esVacio, formatearValor, camposModulo, MODULOS_SEG,
  ESTADOS_ACTIVOS, seccionBloqueada, contactosPendientes, fmtContacto,
} from "./logica.js";
import { CAMPOS_APERTURA } from "./entradaSchema.js";

// v2 (N-08): «En registro inicial» y «En seguimiento» se unen en «En atención». `migrarEstado` convierte lo guardado en v1.
export const VERSION_STORE = 2;

export function migrarEstado(e) {
  if (e && e.version === 1 && Array.isArray(e.casos)) {
    for (const c of e.casos) if (c.estado === "en_registro" || c.estado === "en_seguimiento") c.estado = "en_atencion";
    e.version = 2;
  }
  // Los contactos programados llegaron después: lo guardado antes de que existieran se completa con una lista vacía.
  if (e && Array.isArray(e.casos)) for (const c of e.casos) if (!Array.isArray(c.contactos)) c.contactos = [];
  return e;
}

const pad = (n, l = 4) => String(n).padStart(l, "0");
const clonar = (x) => JSON.parse(JSON.stringify(x));
export const uid = (p = "id") => `${p}-${Math.random().toString(36).slice(2, 8)}`;

export const CANALES_CONTACTO = ["Llamada telefónica", "WhatsApp (llamada)", "Videollamada"];

export const RESULTADOS_LLAMADA = {
  efectiva: { etiqueta: "Contacto establecido", exito: true },
  no_contesta: { etiqueta: "No contestó", exito: false },
  ocupado: { etiqueta: "Ocupado o apagado", exito: false },
  numero_errado: { etiqueta: "Número errado", exito: false },
  reprogramar: { etiqueta: "La familia pidió llamar después", exito: false },
};

/* ───────────────────────── Eventos de la línea de tiempo ───────────────────────── */

function agregarEvento(caso, ev, ts) {
  const e = { id: `${caso.id}-E${pad(caso.eventos.length + 1, 3)}`, ts, ...ev };
  caso.eventos.push(e);
  return e;
}

const actorDe = (p) => ({ id: p.id, nombre: p.nombre, rol: p.rol });

/* ───────────────────────── Armado del caso ───────────────────────── */

/** Respuestas del registro que se precargan con la apertura (el agente de familiares las confirma en la llamada). */
export function precargaDesdeApertura(v) {
  const valores = {
    m0_1_tipo_documento: v.ap_tipo_documento,
    m0_1_numero_documento: v.ap_numero_documento,
    m1_2_nombres: v.ap_nombres,
    m1_2_tipo_documento: v.ap_tipo_documento,
    m1_2_numero_documento: v.ap_numero_documento,
    m1_2_fecha_hecho: v.ap_fecha_hecho,
    m2_1_departamento: v.ap_departamento,
    m2_1_municipio: v.ap_municipio,
    m2_1_descripcion: v.ap_descripcion,
  };
  for (const k of Object.keys(valores)) if (esVacio(valores[k])) delete valores[k];
  const vocero = {
    _id: uid("vc"),
    m1_1_nombres: v.ap_contacto_nombre,
    m1_1_parentesco: v.ap_contacto_parentesco,
    m1_1_telefono: v.ap_contacto_telefono,
  };
  if (v.ap_contacto_telefono2) vocero.m1_1_segundo_numero_contacto = v.ap_contacto_telefono2;
  for (const k of Object.keys(vocero)) if (esVacio(vocero[k])) delete vocero[k];
  return { valores, bloques: { m1_1: [vocero] } };
}

function casoNuevo({ id, reporte, valores, persona, ts }) {
  const pre = precargaDesdeApertura(valores);
  const caso = {
    id,
    reporteId: reporte?.id || null,
    creadoEn: ts,
    estado: "pendiente_validacion",
    prioridad: valores.ap_riesgo === "Sí" ? "alta" : "normal",
    apertura: { valores: clonar(valores), abiertoPor: actorDe(persona), abiertoEn: ts },
    validacion: { estado: "pendiente", por: null, fecha: null, comentario: "", historial: [] },
    asignacion: null,
    asignaciones: [],
    llamadaActiva: null,
    llamadas: [],
    registro: { valores: pre.valores, bloques: pre.bloques, secciones: {} },
    seguimientos: [],
    contactos: [],
    gestiones: { ruta: {}, accionSimbolica: {}, hayBarreras: null, hayME: null, barreras: [], me: [] },
    cierre: null,
    eventos: [],
  };
  if (reporte) {
    agregarEvento(caso, {
      tipo: "reporte_recibido", categoria: "entrada", actor: reporte.creadoPor,
      titulo: `Reporte ${reporte.id} recibido`,
      detalle: `Canal: ${reporte.valores.rp_canal}. ${reporte.valores.rp_descripcion || ""}`.trim(),
    }, reporte.creadoEn);
  }
  agregarEvento(caso, {
    tipo: "caso_abierto", categoria: "entrada", actor: actorDe(persona),
    titulo: "Caso abierto con los datos mínimos iniciales",
    detalle: `El Agente Integral diligenció la apertura${reporte ? ` a partir del reporte ${reporte.id}` : " sin reporte previo"}. Queda pendiente de validación por la supervisión.`,
  }, ts);
  return caso;
}

const buscar = (estado, casoId) => estado.casos.find((c) => c.id === casoId);

function leerAsignable(caso) {
  return ["validado", ...ESTADOS_ACTIVOS].includes(caso.estado);
}

/* ───────────────────────── Acciones ───────────────────────── */

export function aplicar(estadoPrevio, accion) {
  const estado = clonar(estadoPrevio);
  const { tipo } = accion;
  const ts = accion.ts || new Date().toISOString();
  const persona = accion.persona;

  switch (tipo) {
    /* ---- Reporte ---- */
    case "reportar": {
      estado.seq.reporte += 1;
      const id = `REP-${accion.anio}-${pad(estado.seq.reporte)}`;
      estado.reportes.unshift({
        id, creadoEn: ts, creadoPor: actorDe(persona), valores: clonar(accion.valores),
        estado: "por_registrar", casoId: null, descarte: null,
      });
      return estado;
    }
    case "descartarReporte": {
      const r = estado.reportes.find((x) => x.id === accion.reporteId);
      if (!r) return estadoPrevio;
      r.estado = "descartado";
      r.descarte = { motivo: accion.motivo, detalle: accion.detalle || "", por: actorDe(persona), fecha: ts };
      return estado;
    }

    /* ---- Apertura, validación y asignación ---- */
    case "abrirCaso": {
      estado.seq.caso += 1;
      const id = `FEM-${accion.anio}-${pad(estado.seq.caso)}`;
      const reporte = accion.reporteId ? estado.reportes.find((x) => x.id === accion.reporteId) : null;
      const caso = casoNuevo({ id, reporte, valores: accion.valores, persona, ts });
      estado.casos.unshift(caso);
      if (reporte) { reporte.estado = "registrado"; reporte.casoId = id; }
      return estado;
    }
    case "reenviarCaso": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || caso.estado !== "devuelto") return estadoPrevio;
      const cambios = diffCampos(CAMPOS_APERTURA, caso.apertura.valores, accion.valores);
      caso.apertura.valores = clonar(accion.valores);
      const pre = precargaDesdeApertura(accion.valores);
      // Solo se actualiza lo que aún no ha tocado el agente de familiares (no hay agente todavía).
      caso.registro.valores = { ...caso.registro.valores, ...pre.valores };
      caso.registro.bloques.m1_1 = pre.bloques.m1_1;
      caso.estado = "pendiente_validacion";
      caso.prioridad = accion.valores.ap_riesgo === "Sí" ? "alta" : caso.prioridad;
      caso.validacion.estado = "pendiente";
      agregarEvento(caso, {
        tipo: "reenviado", categoria: "entrada", actor: actorDe(persona),
        titulo: "Apertura corregida y reenviada a validación",
        detalle: accion.comentario || `${cambios.length} dato(s) corregido(s) a partir de la devolución.`, cambios,
      }, ts);
      return estado;
    }
    case "validarCaso": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || caso.estado !== "pendiente_validacion") return estadoPrevio;
      caso.estado = "validado";
      if (accion.prioridad) caso.prioridad = accion.prioridad;
      caso.validacion = { estado: "validado", por: actorDe(persona), fecha: ts, comentario: accion.comentario || "", historial: [...caso.validacion.historial, { fecha: ts, por: actorDe(persona), resultado: "validado", comentario: accion.comentario || "" }] };
      agregarEvento(caso, {
        tipo: "validado", categoria: "supervision", actor: actorDe(persona),
        titulo: "Caso validado por la supervisión",
        detalle: accion.comentario || "Los datos mínimos están completos y no se encontró un caso duplicado.",
      }, ts);
      return estado;
    }
    case "devolverCaso": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || caso.estado !== "pendiente_validacion") return estadoPrevio;
      caso.estado = "devuelto";
      caso.validacion = { estado: "devuelto", por: actorDe(persona), fecha: ts, comentario: accion.comentario, historial: [...caso.validacion.historial, { fecha: ts, por: actorDe(persona), resultado: "devuelto", comentario: accion.comentario }] };
      agregarEvento(caso, {
        tipo: "devuelto", categoria: "supervision", actor: actorDe(persona),
        titulo: "Caso devuelto al Agente Integral",
        detalle: accion.comentario,
      }, ts);
      return estado;
    }
    case "asignarCaso": {
      const agente = accion.agente;
      for (const casoId of accion.casoIds) {
        const caso = buscar(estado, casoId);
        if (!caso || caso.estado !== "validado") continue;
        caso.estado = "asignado";
        caso.asignacion = { agenteId: agente.id, agenteNombre: agente.nombre, por: actorDe(persona), fecha: ts };
        caso.asignaciones.push({ agenteId: agente.id, agenteNombre: agente.nombre, desde: ts, hasta: null, por: persona.nombre, motivo: accion.comentario || "" });
        agregarEvento(caso, {
          tipo: "asignado", categoria: "supervision", actor: actorDe(persona),
          titulo: `Caso asignado a ${agente.nombre}`,
          detalle: accion.comentario || "La supervisión asignó el caso a un único agente de familiares. Queda pendiente el primer contacto.",
        }, ts);
      }
      return estado;
    }
    case "reasignarCaso": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || !ESTADOS_ACTIVOS.includes(caso.estado)) return estadoPrevio;
      const antes = caso.asignacion;
      const ultima = caso.asignaciones[caso.asignaciones.length - 1];
      if (ultima) ultima.hasta = ts;
      caso.asignacion = { agenteId: accion.agente.id, agenteNombre: accion.agente.nombre, por: actorDe(persona), fecha: ts };
      caso.asignaciones.push({ agenteId: accion.agente.id, agenteNombre: accion.agente.nombre, desde: ts, hasta: null, por: persona.nombre, motivo: accion.motivo });
      caso.llamadaActiva = null;
      agregarEvento(caso, {
        tipo: "reasignado", categoria: "supervision", actor: actorDe(persona),
        titulo: `Caso reasignado: ${antes?.agenteNombre || "—"} → ${accion.agente.nombre}`,
        detalle: `Motivo: ${accion.motivo}`,
      }, ts);
      return estado;
    }
    case "reabrirCaso": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || !["cerrado_sin_consentimiento", "ciclo_concluido"].includes(caso.estado)) return estadoPrevio;
      const desde = caso.estado;
      caso.estado = caso.llamadas.some((l) => l.resultado === "efectiva") ? "en_atencion" : "asignado";
      caso.cierre = null;
      const avance = progresoRegistro(caso);
      const hechos = caso.seguimientos.filter((s) => s.estado === "cerrado").length;
      agregarEvento(caso, {
        tipo: "reabierto", categoria: "supervision", actor: actorDe(persona),
        titulo: "Caso reabierto por la supervisión",
        detalle: `Estaba «${desde === "ciclo_concluido" ? "Ciclo concluido" : "Cerrado · sin consentimiento"}». Motivo: ${accion.motivo}. Vuelve a «En atención» con el registro en ${avance.completas}/${avance.total} y ${hechos} seguimiento(s) hecho(s).`,
      }, ts);
      return estado;
    }

    /* ---- Llamadas ---- */
    case "iniciarLlamada": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || caso.llamadaActiva) return estadoPrevio;
      const n = caso.llamadas.length + 1;
      const resultado = accion.resultado;
      const llamada = {
        id: `${caso.id}-L${pad(n, 2)}`, n, inicio: ts, fin: resultado === "efectiva" ? null : ts,
        canal: accion.canal, interlocutor: accion.interlocutor || "", resultado, notas: accion.notas || "",
        agenteId: persona.id, agenteNombre: persona.nombre, seccionesEditadas: [], seguimientoId: null, resumen: "",
      };
      caso.llamadas.push(llamada);
      if (resultado === "efectiva") {
        caso.llamadaActiva = llamada.id;
        const primera = caso.llamadas.filter((l) => l.resultado === "efectiva").length === 1;
        if (primera && caso.estado === "asignado") caso.estado = "en_atencion";
        // Una llamada efectiva cumple el contacto programado más antiguo que ya tocaba (de hoy o vencido).
        const cumplido = contactosPendientes(caso).find((c) => c.fecha <= ts.slice(0, 10));
        if (cumplido) { cumplido.estado = "realizado"; cumplido.llamadaId = llamada.id; cumplido.cerradoEn = ts; }
        agregarEvento(caso, {
          tipo: primera ? "primer_contacto" : "llamada_iniciada", categoria: "llamada", actor: actorDe(persona), llamadaId: llamada.id,
          titulo: primera ? "Primer contacto: el agente toma el caso" : `Llamada ${n} iniciada`,
          detalle: `${accion.canal}${accion.interlocutor ? ` con ${accion.interlocutor}` : ""}. Modo edición activado: registro y seguimiento disponibles.${cumplido ? ` Cumple el contacto programado para el ${fmtContacto(cumplido)}.` : ""}`,
        }, ts);
      } else {
        const fallos = caso.llamadas.filter((l) => l.resultado !== "efectiva").length;
        agregarEvento(caso, {
          tipo: "intento_contacto", categoria: "llamada", actor: actorDe(persona), llamadaId: llamada.id,
          titulo: `Intento de contacto sin éxito (${fallos})`,
          detalle: `${RESULTADOS_LLAMADA[resultado].etiqueta}. ${accion.notas || ""}`.trim(),
        }, ts);
      }
      return estado;
    }
    case "finalizarLlamada": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || !caso.llamadaActiva) return estadoPrevio;
      const l = caso.llamadas.find((x) => x.id === caso.llamadaActiva);
      l.fin = ts;
      l.resumen = accion.resumen || "";
      caso.llamadaActiva = null;
      const mins = Math.max(1, Math.round((new Date(ts) - new Date(l.inicio)) / 60000));
      const partes = [];
      if (l.seccionesEditadas.length) partes.push(`Secciones editadas: ${l.seccionesEditadas.map((id) => seccionPorId(id).codigo).join(", ")}`);
      if (l.seguimientoId) partes.push("Seguimiento registrado");
      if (accion.resumen) partes.push(accion.resumen);
      agregarEvento(caso, {
        tipo: "llamada_finalizada", categoria: "llamada", actor: actorDe(persona), llamadaId: l.id,
        titulo: `Llamada ${l.n} finalizada · ${mins} min`,
        detalle: partes.join(". ") || "Sin cambios en el registro.",
      }, ts);
      return estado;
    }

    /* ---- Contactos a futuro: la agenda de llamadas del agente asignado ---- */
    case "programarContacto": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || !ESTADOS_ACTIVOS.includes(caso.estado) || !accion.fecha) return estadoPrevio;
      caso.contactos = caso.contactos || [];
      const c = {
        id: `${caso.id}-C${pad(caso.contactos.length + 1, 2)}`, fecha: accion.fecha, hora: accion.hora || "",
        canal: accion.canal || CANALES_CONTACTO[0], motivo: (accion.motivo || "").trim(), estado: "programado",
        creadoPor: actorDe(persona), creadoEn: ts, llamadaId: null, cerradoEn: null, motivoCancelacion: "", reprogramaciones: [],
      };
      caso.contactos.push(c);
      agregarEvento(caso, {
        tipo: "contacto_programado", categoria: "contacto", actor: actorDe(persona), llamadaId: caso.llamadaActiva || undefined, ref: { tipo: "contacto", id: c.id },
        titulo: `Contacto programado para el ${fmtContacto(c)}`, detalle: [c.canal, c.motivo].filter(Boolean).join(". "),
      }, ts);
      return estado;
    }
    case "reprogramarContacto": {
      const caso = buscar(estado, accion.casoId);
      const c = caso?.contactos?.find((x) => x.id === accion.contactoId);
      if (!c || c.estado !== "programado" || !ESTADOS_ACTIVOS.includes(caso.estado) || !accion.fecha) return estadoPrevio;
      const antes = fmtContacto(c);
      c.reprogramaciones.push({ fecha: c.fecha, hora: c.hora, ts, por: actorDe(persona) });
      c.fecha = accion.fecha; c.hora = accion.hora || ""; c.canal = accion.canal || c.canal; c.motivo = (accion.motivo ?? c.motivo).trim();
      agregarEvento(caso, {
        tipo: "contacto_reprogramado", categoria: "contacto", actor: actorDe(persona), llamadaId: caso.llamadaActiva || undefined, ref: { tipo: "contacto", id: c.id },
        titulo: `Contacto reprogramado: ${antes} → ${fmtContacto(c)}`, detalle: [c.canal, c.motivo].filter(Boolean).join(". "),
      }, ts);
      return estado;
    }
    case "cancelarContacto": {
      const caso = buscar(estado, accion.casoId);
      const c = caso?.contactos?.find((x) => x.id === accion.contactoId);
      if (!c || c.estado !== "programado") return estadoPrevio;
      c.estado = "cancelado"; c.cerradoEn = ts; c.motivoCancelacion = (accion.motivo || "").trim();
      agregarEvento(caso, {
        tipo: "contacto_cancelado", categoria: "contacto", actor: actorDe(persona), llamadaId: caso.llamadaActiva || undefined, ref: { tipo: "contacto", id: c.id },
        titulo: `Contacto del ${fmtContacto(c)} cancelado`, detalle: c.motivoCancelacion,
      }, ts);
      return estado;
    }

    /* ---- Registro lineal y acumulativo ---- */
    case "guardarSeccion": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || !caso.llamadaActiva || !ESTADOS_ACTIVOS.includes(caso.estado)) return estadoPrevio;
      const sec = seccionPorId(accion.secId);
      if (!sec || seccionBloqueada(caso, sec)) return estadoPrevio; // precedencia: hasta que 0.2 diga «Sí» solo se diligencian 0.1 y 0.2
      const campos = camposDeSeccion(sec);
      const todos = { ...caso.registro.valores, ...accion.valores };
      const limpios = depurarValores(campos, todos);
      const antes = {};
      for (const c of campos) if (caso.registro.valores[c.id] !== undefined) antes[c.id] = caso.registro.valores[c.id];
      const despues = {};
      for (const c of campos) if (limpios[c.id] !== undefined) despues[c.id] = limpios[c.id];
      let cambios = diffCampos(campos, antes, despues);
      for (const c of campos) delete caso.registro.valores[c.id];
      Object.assign(caso.registro.valores, despues);
      if (sec.bloque) {
        const antesB = caso.registro.bloques[sec.id] || [];
        const despuesB = (accion.bloques || []).map((it) => {
          const l = depurarValores(sec.bloque.campos, it);
          return { _id: it._id || uid("it"), ...Object.fromEntries(Object.entries(l).filter(([k]) => k !== "_id")) };
        });
        cambios = [...cambios, ...diffBloque(sec, antesB, despuesB)];
        caso.registro.bloques[sec.id] = despuesB;
      }
      const l = caso.llamadas.find((x) => x.id === caso.llamadaActiva);
      if (!l.seccionesEditadas.includes(sec.id)) l.seccionesEditadas.push(sec.id);
      const eraNueva = !caso.registro.secciones[sec.id];
      const completoAntes = registroCompleto(caso);
      caso.registro.secciones[sec.id] = {
        estado: accion.completa ? "completa" : "preguardada", editadoEn: ts, editadoPor: persona.nombre, llamadaId: l.id,
      };
      agregarEvento(caso, {
        tipo: accion.completa ? "seccion_guardada" : "seccion_preguardada", categoria: "registro", actor: actorDe(persona), llamadaId: l.id,
        ref: { tipo: "seccion", id: sec.id },
        titulo: `${accion.completa ? "Sección guardada" : "Sección preguardada"}: ${sec.codigo} ${sec.titulo}`,
        detalle: cambios.length ? `${cambios.length} dato(s) ${eraNueva ? "registrado(s)" : "modificado(s)"} en la llamada ${l.n}.` : "Se guardó sin cambios en las respuestas.",
        cambios,
      }, ts);
      // Efectos sobre el estado del caso
      if (sec.id === "m0_2" && caso.registro.valores.m0_2_autoriza === "No" && accion.completa) {
        caso.estado = "cerrado_sin_consentimiento";
        caso.cierre = { tipo: "sin_consentimiento", fecha: ts, motivo: caso.registro.valores.m0_2_limitaciones || "La familia no autorizó el registro." };
        agregarEvento(caso, {
          tipo: "consentimiento_negado", categoria: "cierre", actor: actorDe(persona), llamadaId: l.id,
          titulo: "La familia no autorizó el registro: el caso se cierra",
          detalle: "El formulario se cierra según la hoja de especificación. La supervisión puede reabrir el caso si la familia cambia de opinión (por definir).",
        }, ts);
      } else if (!completoAntes && registroCompleto(caso)) {
        // El registro se completa sin cambiar el estado: el seguimiento ya venía corriendo en paralelo (N-08).
        agregarEvento(caso, {
          tipo: "registro_completo", categoria: "registro", actor: { nombre: "SALVIA", rol: "sistema" }, llamadaId: l.id,
          titulo: "Registro del caso completo: 13 de 13 secciones",
          detalle: "El seguimiento continúa su curso. Desde ahora las secciones solo se editan para corregir o actualizar datos.",
        }, ts);
      }
      return estado;
    }

    /* ---- Seguimiento repetitivo ---- */
    case "guardarSeguimiento": {
      const caso = buscar(estado, accion.casoId);
      if (!caso || !caso.llamadaActiva || !ESTADOS_ACTIVOS.includes(caso.estado)) return estadoPrevio;
      const l = caso.llamadas.find((x) => x.id === caso.llamadaActiva);
      let seg = accion.seguimientoId ? caso.seguimientos.find((s) => s.id === accion.seguimientoId) : null;
      const eraNuevo = !seg;
      if (!seg) {
        const n = caso.seguimientos.length + 1;
        seg = { id: `${caso.id}-S${pad(n, 2)}`, n, llamadaId: l.id, fecha: ts, agenteId: persona.id, agenteNombre: persona.nombre, estado: "borrador", valores: {}, bloques: {}, cerradoEn: null };
        caso.seguimientos.push(seg);
      }
      seg.valores = clonar(accion.valores);
      seg.bloques = clonar(accion.bloques);
      l.seguimientoId = seg.id;
      if (!accion.cerrar) {
        if (eraNuevo) {
          agregarEvento(caso, { tipo: "seguimiento_borrador", categoria: "seguimiento", actor: actorDe(persona), llamadaId: l.id, ref: { tipo: "seguimiento", id: seg.id }, titulo: `Seguimiento ${seg.n} preguardado`, detalle: "Queda en borrador hasta que se cierre dentro de la llamada." }, ts);
        }
        return estado;
      }
      seg.estado = "cerrado";
      seg.cerradoEn = ts;
      const { gestiones, eventos } = consolidarGestiones(caso, { valores: seg.valores, bloques: seg.bloques });
      caso.gestiones = gestiones;
      const prox = seg.valores.s6_proximo;
      const acts = (seg.valores.s6_actuaciones || []).join(", ");
      const respondidas = MODULOS_SEG[0].grupos.flatMap((g) => g.campos).filter((c) => !esVacio(seg.valores[c.id])).length;
      agregarEvento(caso, {
        tipo: "seguimiento_registrado", categoria: "seguimiento", actor: actorDe(persona), llamadaId: l.id, ref: { tipo: "seguimiento", id: seg.id },
        titulo: `Seguimiento ${seg.n} registrado`,
        detalle: [acts && `Actuaciones: ${acts}`, respondidas > 0 && `${respondidas} pregunta(s) orientadora(s) respondida(s)`, prox && `Próximo seguimiento: ${fmtFecha(prox)}`].filter(Boolean).join(" · "),
      }, ts);
      for (const e of eventos) {
        agregarEvento(caso, { categoria: "gestion", actor: actorDe(persona), llamadaId: l.id, ref: { tipo: "seguimiento", id: seg.id }, ...e }, ts);
      }
      if (seg.valores.s7_concluye === "Sí") {
        caso.estado = "ciclo_concluido";
        caso.cierre = { tipo: "ciclo_concluido", fecha: ts, motivo: seg.valores.s7_motivo, descripcion: seg.valores.s7_descripcion };
        agregarEvento(caso, {
          tipo: "ciclo_concluido", categoria: "cierre", actor: actorDe(persona), llamadaId: l.id, ref: { tipo: "seguimiento", id: seg.id },
          titulo: "Conclusión del ciclo de atención",
          detalle: `${seg.valores.s7_motivo}. ${seg.valores.s7_descripcion || ""}`.trim(),
        }, ts);
      }
      return estado;
    }

    /* ---- Notas y datos del prototipo ---- */
    case "agregarNota": {
      const caso = buscar(estado, accion.casoId);
      if (!caso) return estadoPrevio;
      agregarEvento(caso, { tipo: "nota", categoria: "nota", actor: actorDe(persona), llamadaId: caso.llamadaActiva || undefined, titulo: "Nota del caso", detalle: accion.texto }, ts);
      return estado;
    }
    case "cambiarPersona": {
      estado.persona = { rol: accion.rol, id: accion.id };
      return estado;
    }
    case "reemplazarTodo":
      return clonar(accion.estado);
    default:
      return estadoPrevio;
  }
}

/* ───────────────────────── Consultas ───────────────────────── */

export function estaYaRegistrada(estado, documento, exceptoCasoId) {
  const d = String(documento || "").replace(/\D/g, "");
  if (!d) return false;
  return estado.casos.some((c) => c.id !== exceptoCasoId && String(c.registro.valores.m1_2_numero_documento || c.apertura.valores.ap_numero_documento || "").replace(/\D/g, "") === d);
}

export function casosConMismoDocumento(estado, documento, exceptoCasoId) {
  const d = String(documento || "").replace(/\D/g, "");
  if (!d) return [];
  return estado.casos.filter((c) => c.id !== exceptoCasoId && String(c.registro.valores.m1_2_numero_documento || c.apertura.valores.ap_numero_documento || "").replace(/\D/g, "") === d);
}

export function reportesConMismoDocumento(estado, documento, exceptoReporteId) {
  const d = String(documento || "").replace(/\D/g, "");
  if (!d) return [];
  return estado.reportes.filter((r) => r.id !== exceptoReporteId && r.estado !== "descartado" && String(r.valores.rp_victima_documento || "").replace(/\D/g, "") === d);
}

export function cargaDeAgentes(estado, agentes) {
  return agentes.map((a) => ({
    ...a,
    activos: estado.casos.filter((c) => c.asignacion?.agenteId === a.id && ESTADOS_ACTIVOS.includes(c.estado)).length,
    nuevos: estado.casos.filter((c) => c.asignacion?.agenteId === a.id && c.estado === "asignado").length,
  }));
}

export { leerAsignable, progresoRegistro, formatearValor, camposModulo };
