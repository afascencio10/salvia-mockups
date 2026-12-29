// Estado del módulo de feminicidio: casos, reportes y persona que actúa en el prototipo.
// Se guarda en localStorage con una clave versionada; «Restaurar datos de ejemplo» vuelve al estado inicial.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Ctx } from "./feminicidioCtx.js";
import { aplicar, VERSION_STORE, migrarEstado, estaYaRegistrada, casosConMismoDocumento, reportesConMismoDocumento, cargaDeAgentes } from "../data/feminicidio/store.js";
import { crearDatosEjemplo } from "../data/feminicidio/seed.js";
import { PERSONAS_FEM, personaPorId, agentesFamiliares } from "../data/feminicidio/personas.js";

const CLAVE = "salvia-feminicidio-mockup-v1";

function personaDeEstado(e) {
  const base = personaPorId(e.persona.id) || PERSONAS_FEM[e.persona.rol][0];
  return { ...base, rol: e.persona.rol };
}

function cargar() {
  try {
    const raw = localStorage.getItem(CLAVE);
    if (raw) {
      const e = migrarEstado(JSON.parse(raw));
      if (e && e.version === VERSION_STORE && Array.isArray(e.casos)) return e;
    }
  } catch { /* se ignora: se vuelve a sembrar */ }
  return crearDatosEjemplo();
}

export function FeminicidioProvider({ children }) {
  const [estado, setEstado] = useState(cargar);
  const ref = useRef(estado);

  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin espacio: el prototipo sigue en memoria */ }
  }, [estado]);

  const persona = useMemo(() => personaDeEstado(estado), [estado]);

  /** Aplica una acción de forma síncrona y devuelve el nuevo estado (así se puede leer el id recién creado). */
  const despachar = useCallback((accion) => {
    const ahora = new Date();
    const nuevo = aplicar(ref.current, { ts: ahora.toISOString(), anio: ahora.getFullYear(), persona: personaDeEstado(ref.current), ...accion });
    ref.current = nuevo;
    setEstado(nuevo);
    return nuevo;
  }, []);

  const acciones = useMemo(() => ({
    cambiarPersona: (rol, id) => {
      const nuevo = aplicar(ref.current, { tipo: "cambiarPersona", rol, id });
      ref.current = nuevo; setEstado(nuevo);
    },
    reportar: (valores) => { const n = despachar({ tipo: "reportar", valores }); return n.reportes[0].id; },
    descartarReporte: (reporteId, motivo, detalle) => despachar({ tipo: "descartarReporte", reporteId, motivo, detalle }),
    abrirCaso: (valores, reporteId = null) => { const n = despachar({ tipo: "abrirCaso", valores, reporteId }); return n.casos[0].id; },
    reenviarCaso: (casoId, valores, comentario) => despachar({ tipo: "reenviarCaso", casoId, valores, comentario }),
    validar: (casoId, comentario, prioridad) => despachar({ tipo: "validarCaso", casoId, comentario, prioridad }),
    devolver: (casoId, comentario) => despachar({ tipo: "devolverCaso", casoId, comentario }),
    asignar: (casoIds, agente, comentario) => despachar({ tipo: "asignarCaso", casoIds, agente, comentario }),
    reasignar: (casoId, agente, motivo) => despachar({ tipo: "reasignarCaso", casoId, agente, motivo }),
    reabrir: (casoId, motivo) => despachar({ tipo: "reabrirCaso", casoId, motivo }),
    iniciarLlamada: (casoId, datos) => despachar({ tipo: "iniciarLlamada", casoId, ...datos }),
    finalizarLlamada: (casoId, resumen) => despachar({ tipo: "finalizarLlamada", casoId, resumen }),
    programarContacto: (casoId, datos) => despachar({ tipo: "programarContacto", casoId, ...datos }),
    reprogramarContacto: (casoId, contactoId, datos) => despachar({ tipo: "reprogramarContacto", casoId, contactoId, ...datos }),
    cancelarContacto: (casoId, contactoId, motivo) => despachar({ tipo: "cancelarContacto", casoId, contactoId, motivo }),
    guardarSeccion: (casoId, secId, valores, bloques, completa) => despachar({ tipo: "guardarSeccion", casoId, secId, valores, bloques, completa }),
    guardarSeguimiento: (casoId, seguimientoId, valores, bloques, cerrar) => despachar({ tipo: "guardarSeguimiento", casoId, seguimientoId, valores, bloques, cerrar }),
    agregarNota: (casoId, texto) => despachar({ tipo: "agregarNota", casoId, texto }),
    restaurar: () => { const n = crearDatosEjemplo(); ref.current = n; setEstado(n); },
  }), [despachar]);

  const valor = useMemo(() => ({
    estado, persona, rol: persona.rol, acciones,
    casos: estado.casos,
    reportes: estado.reportes,
    caso: (id) => estado.casos.find((c) => c.id === id) || null,
    reporte: (id) => estado.reportes.find((r) => r.id === id) || null,
    yaRegistrada: (doc, exceptoId) => estaYaRegistrada(estado, doc, exceptoId),
    duplicadosDe: (doc, exceptoId) => casosConMismoDocumento(estado, doc, exceptoId),
    reportesDuplicadosDe: (doc, exceptoId) => reportesConMismoDocumento(estado, doc, exceptoId),
    carga: () => cargaDeAgentes(estado, agentesFamiliares()),
  }), [estado, persona, acciones]);

  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
