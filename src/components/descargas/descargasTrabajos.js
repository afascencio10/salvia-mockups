// Trabajos de descarga simulados para el mockup.
// En la plataforma real viven en una tabla de la base de datos (persisten aunque la persona cambie de pestaña
// o cierre sesión). Aquí se guardan en localStorage para poder probar el flujo completo y el límite de
// descargas en progreso.
//
// Cada trabajo creado por la persona avanza solo con el reloj (ver descargasSimulacion.js) salvo que se haya
// fijado a mano su estado con los botones de demostración; ese avance es el que consulta la página de la descarga.
//
// Con fines de demostración, la primera vez que se abre el mockup (sin nada guardado) la lista arranca con un
// historial de ejemplo (src/data/descargasHistorialDemo.js). Desde el panel de demostración se puede vaciar la lista
// o restaurar ese historial.
import { useSyncExternalStore } from "react";
import { MAX_EN_PROGRESO, VIGENCIA_DIAS } from "../../data/descargasData";
import { HISTORIAL_DEMO } from "../../data/descargasHistorialDemo";
import { HOY, sumarDias } from "./descargasLogica";
import {
  COLA_MS,
  CORREO_NOTIFICACION,
  PROGRESO_FIJO,
  ejecucionMs,
  leerModoSimulacion,
  lineaDeTiempo,
} from "./descargasSimulacion";

// Se cambia el sufijo cuando la forma de lo guardado cambia, para que los navegadores que ya abrieron el mockup
// también arranquen con el historial de ejemplo (v2: historial de demostración y sin «Ejecutar de nuevo»).
const CLAVE = "salvia-descargas-mockup-v2";

export const ESTADOS = {
  en_cola: { etiqueta: "En cola", clases: "bg-amber-50 text-amber-700 border-amber-200" },
  en_ejecucion: { etiqueta: "En ejecución", clases: "bg-blue-50 text-blue-700 border-blue-200" },
  listo: { etiqueta: "Listo", clases: "bg-green-50 text-green-700 border-green-200" },
  fallido: { etiqueta: "Fallido", clases: "bg-red-50 text-red-700 border-red-200" },
  expirado: { etiqueta: "Expirado", clases: "bg-gray-100 text-gray-600 border-gray-200" },
};

export const EN_PROGRESO = ["en_cola", "en_ejecucion"];

const VACIO = { trabajos: [] };

// Historial de ejemplo: solicitudes terminadas de días anteriores (ninguna en progreso, así que el cupo arranca libre).
const estadoInicial = () => ({
  trabajos: HISTORIAL_DEMO.map((t) => ({ ...t, correo: CORREO_NOTIFICACION, sim: null })),
});

// Sin nada guardado (o con algo ilegible) arranca con el historial de ejemplo; una lista vacía guardada se respeta.
function cargar() {
  try {
    const crudo = typeof localStorage === "undefined" ? null : localStorage.getItem(CLAVE);
    if (crudo === null) return estadoInicial();
    const v = JSON.parse(crudo);
    return v && Array.isArray(v.trabajos) ? v : estadoInicial();
  } catch {
    return estadoInicial();
  }
}

let estado = cargar();
const oyentes = new Set();

function publicar(nuevo) {
  estado = nuevo;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(nuevo));
  } catch {
    /* sin almacenamiento: el mockup sigue funcionando en memoria */
  }
  oyentes.forEach((fn) => fn());
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === CLAVE) {
      estado = cargar();
      oyentes.forEach((fn) => fn());
    }
  });
}

const suscribir = (fn) => {
  oyentes.add(fn);
  return () => oyentes.delete(fn);
};

export function useTrabajos() {
  return useSyncExternalStore(suscribir, () => estado, () => VACIO).trabajos;
}

// ── Consultas ─────────────────────────────────────────────────────────────────
export const contarEnProgreso = (trabajos) => trabajos.filter((t) => EN_PROGRESO.includes(t.estado)).length;
export const limiteAlcanzado = (trabajos) => contarEnProgreso(trabajos) >= MAX_EN_PROGRESO;
export const buscarTrabajo = (trabajos, id) => trabajos.find((t) => t.id === id) || null;
// Lectura directa (fuera de React): la usa el «servidor» simulado al responder una consulta.
export const leerTrabajo = (id) => buscarTrabajo(estado.trabajos, id);

// ── Utilidades ────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, "0");

function marcaDeTiempo(ahora = new Date()) {
  return `${HOY}T${pad(ahora.getHours())}:${pad(ahora.getMinutes())}:${pad(ahora.getSeconds())}`;
}

function nuevoId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

const lineaNueva = (registros) => ({ colaMs: COLA_MS, ejecucionMs: ejecucionMs(registros) });

// ── Operaciones ───────────────────────────────────────────────────────────────
// Crea un trabajo «En cola» a partir de la solicitud confirmada y devuelve el trabajo.
// El límite lo hace cumplir este «servidor» simulado: si otra pestaña ya llenó el cupo, no crea nada y devuelve null.
export function crearTrabajo(solicitud) {
  if (limiteAlcanzado(estado.trabajos)) return null;
  const trabajo = {
    id: nuevoId(),
    estado: "en_cola",
    origen: "persona",
    creadoEn: marcaDeTiempo(),
    creadoMs: Date.now(),
    venceEn: null,
    correo: CORREO_NOTIFICACION,
    sim: leerModoSimulacion() === "auto" ? lineaNueva(solicitud.registros) : null,
    solicitud,
  };
  publicar({ trabajos: [trabajo, ...estado.trabajos] });
  return trabajo;
}

// No existe «Ejecutar de nuevo»: una descarga fallida o expirada no se relanza, la persona hace una solicitud nueva
// desde «Descargas» y esa cuenta para el límite como cualquier otra (decisión DEC-18 de la especificación).

// Fija el estado de un trabajo a mano (botones de demostración). El trabajo deja de avanzar solo.
export function cambiarEstado(id, nuevoEstado) {
  const ahora = marcaDeTiempo();
  publicar({
    trabajos: estado.trabajos.map((t) => {
      if (t.id !== id) return t;
      const termina = ["listo", "fallido"].includes(nuevoEstado);
      return {
        ...t,
        estado: nuevoEstado,
        sim: null,
        progreso: nuevoEstado === "en_ejecucion" ? PROGRESO_FIJO : nuevoEstado === "listo" ? 1 : 0,
        iniciadoEn: nuevoEstado === "en_ejecucion" ? ahora : t.iniciadoEn,
        terminadoEn: termina ? ahora : t.terminadoEn,
        venceEn: nuevoEstado === "listo" ? sumarDias(HOY, VIGENCIA_DIAS) : nuevoEstado === "expirado" ? t.venceEn || HOY : t.venceEn,
      };
    }),
  });
}

// Vuelve a empezar el avance automático de un trabajo: «En cola» ahora y de ahí en adelante con el reloj.
export function reiniciarSimulacion(id) {
  publicar({
    trabajos: estado.trabajos.map((t) =>
      t.id !== id
        ? t
        : {
            ...t,
            estado: "en_cola",
            creadoMs: Date.now(),
            sim: lineaNueva(t.solicitud.registros),
            progreso: 0,
            iniciadoEn: null,
            terminadoEn: null,
            venceEn: null,
          },
    ),
  });
}

// El «trabajador» del servidor: pasa al estado que le toca, según el reloj, a los trabajos que avanzan solos.
// Si la página estuvo cerrada, al volver se pone al día de una sola vez. Solo publica cuando algo cambió.
export function sincronizarSimulacion(ahoraMs = Date.now()) {
  let hayCambio = false;
  const trabajos = estado.trabajos.map((t) => {
    if (!t.sim || !EN_PROGRESO.includes(t.estado)) return t;
    const { estado: nuevo } = lineaDeTiempo(t.sim, t.creadoMs, ahoraMs);
    if (nuevo === t.estado) return t;
    hayCambio = true;
    const inicioMs = t.creadoMs + t.sim.colaMs;
    const finMs = inicioMs + t.sim.ejecucionMs;
    return {
      ...t,
      estado: nuevo,
      iniciadoEn: marcaDeTiempo(new Date(inicioMs)),
      terminadoEn: nuevo === "listo" ? marcaDeTiempo(new Date(finMs)) : t.terminadoEn,
      venceEn: nuevo === "listo" ? sumarDias(HOY, VIGENCIA_DIAS) : t.venceEn,
    };
  });
  if (hayCambio) publicar({ trabajos });
  return hayCambio;
}

const PLANTILLAS_DEMO = [
  { dl: 2, nombre: "Registro · Formulario 1", todo: true, registros: 14168, estado: "en_ejecucion", archivo: "registro_formulario1" },
  { dl: 3, nombre: "Registro · Formulario 2", todo: false, registros: 317, estado: "en_ejecucion", archivo: "registro_formulario2" },
  { dl: 7, nombre: "Notificaciones", todo: true, registros: 235, estado: "en_cola", archivo: "notificaciones" },
];

function trabajoDemo(i) {
  const p = PLANTILLAS_DEMO[i % PLANTILLAS_DEMO.length];
  return {
    id: `demo-${nuevoId().slice(0, 8)}`,
    estado: p.estado,
    origen: "demostracion",
    creadoEn: marcaDeTiempo(),
    creadoMs: Date.now(),
    venceEn: null,
    correo: CORREO_NOTIFICACION,
    sim: null,
    solicitud: {
      dl: p.dl,
      nombre: p.nombre,
      formulario: null,
      todo: p.todo,
      filtros: p.todo ? [] : [{ id: "D3-01", etiqueta: "Fecha de creación del caso", texto: "18/11/2026 – 18/12/2026" }],
      casillas: [],
      registros: p.registros,
      grande: p.registros > 10000,
      vacio: false,
      patron: `${p.archivo}_AAAAMMDD_HHMMSS.csv`,
      nombreArchivo: `${p.archivo}_${HOY.replaceAll("-", "")}_000000.csv`,
    },
  };
}

// Deja exactamente `n` descargas en progreso (0 a MAX_EN_PROGRESO): agrega trabajos de demostración
// o marca como «Listo» los más recientes.
export function fijarEnProgreso(n) {
  const objetivo = Math.max(0, Math.min(MAX_EN_PROGRESO, n));
  let trabajos = estado.trabajos;
  let actuales = contarEnProgreso(trabajos);
  if (actuales < objetivo) {
    const nuevos = [];
    for (let i = 0; actuales + i < objetivo; i += 1) nuevos.push(trabajoDemo(actuales + i));
    trabajos = [...nuevos, ...trabajos];
  } else if (actuales > objetivo) {
    const ahora = marcaDeTiempo();
    trabajos = trabajos.map((t) => {
      if (actuales > objetivo && EN_PROGRESO.includes(t.estado)) {
        actuales -= 1;
        return { ...t, estado: "listo", sim: null, progreso: 1, terminadoEn: ahora, venceEn: sumarDias(HOY, VIGENCIA_DIAS) };
      }
      return t;
    });
  }
  publicar({ trabajos });
}

// Panel de demostración: deja «Mis descargas» sin ninguna solicitud…
export function vaciarTrabajos() {
  publicar({ trabajos: [] });
}

// …o la devuelve al historial de ejemplo con el que arranca el mockup (se pierden las solicitudes hechas durante la prueba).
export function restaurarHistorial() {
  publicar(estadoInicial());
}
