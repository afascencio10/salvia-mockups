// «API» simulada de la página de una descarga: responde cuánto va el trabajo, con retardo y con la posibilidad de
// simular que se cae la conexión. La página no lee los trabajos directamente: los consulta con polling, como
// haría contra el servidor real.
//
//   consultarDescarga(id) → { status: 200, descarga }   la descarga existe y es de quien consulta
//                         → { status: 404 }             no existe, o es de otra persona (misma respuesta para
//                                                       no revelar si existe)
//                         → lanza ErrorDeRed            no hubo respuesta (conexión caída)
import { useSyncExternalStore } from "react";
import { fmtNum, tamanoAproximado } from "./descargasLogica";
import { CORREO_NOTIFICACION, LATENCIA_MS, PROGRESO_FIJO, lineaDeTiempo } from "./descargasSimulacion";
import { leerTrabajo, sincronizarSimulacion } from "./descargasTrabajos";

export class ErrorDeRed extends Error {
  constructor(mensaje = "No hubo respuesta del servidor.") {
    super(mensaje);
    this.name = "ErrorDeRed";
  }
}

const abortado = () => new DOMException("Consulta cancelada", "AbortError");

function esperar(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(abortado());
      return;
    }
    const alAbortar = () => {
      clearTimeout(temporizador);
      reject(abortado());
    };
    const temporizador = setTimeout(() => {
      signal?.removeEventListener("abort", alAbortar);
      resolve();
    }, ms);
    signal?.addEventListener("abort", alAbortar, { once: true });
  });
}

// ── Estado simulado de la conexión y registro de consultas (para la demostración) ──
const VACIO = [];
let consultas = VACIO; // más reciente primero
let total = 0;
let ultimaRespuesta = null;
let conexionCaida = false;
const oyentes = new Set();

const notificar = () => oyentes.forEach((fn) => fn());
const suscribir = (fn) => {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
};

function registrar(entrada, respuesta) {
  total += 1;
  consultas = [{ n: total, hora: Date.now(), ...entrada }, ...consultas].slice(0, 30);
  ultimaRespuesta = respuesta;
  notificar();
}

export function limpiarConsultas() {
  consultas = VACIO;
  total = 0;
  ultimaRespuesta = null;
  notificar();
}

export function fijarConexionCaida(valor) {
  conexionCaida = Boolean(valor);
  notificar();
}

// La instantánea debe ser el mismo objeto mientras nada cambie (requisito de useSyncExternalStore): se reconstruye
// solo cuando cambia alguno de sus datos.
let instantanea = { consultas, total, ultimaRespuesta };
const leerInstantanea = () => {
  if (instantanea.consultas !== consultas || instantanea.total !== total || instantanea.ultimaRespuesta !== ultimaRespuesta) {
    instantanea = { consultas, total, ultimaRespuesta };
  }
  return instantanea;
};
const INSTANTANEA_SERVIDOR = { consultas: VACIO, total: 0, ultimaRespuesta: null };

export function useRegistroConsultas() {
  return useSyncExternalStore(suscribir, leerInstantanea, () => INSTANTANEA_SERVIDOR);
}

export const useConexionCaida = () => useSyncExternalStore(suscribir, () => conexionCaida, () => false);

// ── Lo que responde el «servidor» ─────────────────────────────────────────────
function progresoDe(t, ahoraMs) {
  if (t.estado === "en_cola") return 0;
  if (t.estado === "listo") return 1;
  if (t.estado === "en_ejecucion") {
    const p = t.sim ? lineaDeTiempo(t.sim, t.creadoMs, ahoraMs).progreso : (t.progreso ?? PROGRESO_FIJO);
    return Math.min(0.99, Math.max(0, p));
  }
  return 0;
}

function aDescarga(t, ahoraMs) {
  const s = t.solicitud;
  const progreso = progresoDe(t, ahoraMs);
  const total = s.registros;
  return {
    id: t.id,
    estado: t.estado,
    progreso,
    registrosProcesados: t.estado === "listo" ? total : Math.round(progreso * total),
    registrosTotales: total,
    creadaEn: t.creadoEn,
    iniciadaEn: t.iniciadoEn || null,
    terminadaEn: t.terminadoEn || null,
    venceEn: t.venceEn || null,
    archivo: s.nombreArchivo,
    tamano: t.estado === "listo" ? tamanoAproximado(total) : null,
    correoNotificacion: t.correo || CORREO_NOTIFICACION,
    // «Notificada» = el aviso por correo ya salió (ocurre cuando el archivo queda completo).
    notificadaEn: t.estado === "listo" ? t.terminadoEn || null : null,
    solicitud: s,
  };
}

// Lo que se muestra de la respuesta en el panel de demostración (sin repetir toda la solicitud).
function resumenDeRespuesta(d) {
  const { solicitud, ...resto } = d;
  return { ...resto, solicitud: `${solicitud.nombre}${solicitud.formulario ? ` · ${solicitud.formulario}` : ""}` };
}

export async function consultarDescarga(id, { signal } = {}) {
  await esperar(LATENCIA_MS, signal);
  if (conexionCaida) {
    registrar({ resultado: "sin-conexion" }, null);
    throw new ErrorDeRed();
  }
  const ahora = Date.now();
  sincronizarSimulacion(ahora);
  const trabajo = leerTrabajo(id);
  if (!trabajo) {
    registrar({ resultado: "404" }, { status: 404, cuerpo: { error: "descarga_no_encontrada" } });
    return { status: 404 };
  }
  const descarga = aDescarga(trabajo, ahora);
  registrar(
    {
      resultado: "200",
      estado: descarga.estado,
      resumen:
        descarga.estado === "en_ejecucion"
          ? `${Math.floor(descarga.progreso * 100)} % · ${fmtNum(descarga.registrosProcesados)} de ${fmtNum(descarga.registrosTotales)}`
          : "",
    },
    { status: 200, cuerpo: resumenDeRespuesta(descarga) },
  );
  return { status: 200, descarga };
}
