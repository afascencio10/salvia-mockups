// Trabajos de descarga simulados para el mockup.
// En la plataforma real viven en una tabla de la base de datos (persisten aunque la persona cambie de pestaña
// o cierre sesión). Aquí se guardan en localStorage para poder probar el flujo completo y el límite de
// descargas en progreso.
import { useSyncExternalStore } from "react";
import { MAX_EN_PROGRESO, VIGENCIA_DIAS } from "../../data/descargasData";
import { HOY, sumarDias } from "./descargasLogica";

const CLAVE = "salvia-descargas-mockup-v1";

export const ESTADOS = {
  en_cola: { etiqueta: "En cola", clases: "bg-amber-50 text-amber-700 border-amber-200" },
  en_ejecucion: { etiqueta: "En ejecución", clases: "bg-blue-50 text-blue-700 border-blue-200" },
  listo: { etiqueta: "Listo", clases: "bg-green-50 text-green-700 border-green-200" },
  fallido: { etiqueta: "Fallido", clases: "bg-red-50 text-red-700 border-red-200" },
  expirado: { etiqueta: "Expirado", clases: "bg-gray-100 text-gray-600 border-gray-200" },
};

export const EN_PROGRESO = ["en_cola", "en_ejecucion"];

const VACIO = { trabajos: [] };

function cargar() {
  try {
    const crudo = typeof localStorage === "undefined" ? null : localStorage.getItem(CLAVE);
    const v = crudo ? JSON.parse(crudo) : null;
    return v && Array.isArray(v.trabajos) ? v : VACIO;
  } catch {
    return VACIO;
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
    venceEn: null,
    solicitud,
  };
  publicar({ trabajos: [trabajo, ...estado.trabajos] });
  return trabajo;
}

export function cambiarEstado(id, nuevoEstado) {
  const ahora = marcaDeTiempo();
  publicar({
    trabajos: estado.trabajos.map((t) => {
      if (t.id !== id) return t;
      const termina = ["listo", "fallido"].includes(nuevoEstado);
      return {
        ...t,
        estado: nuevoEstado,
        iniciadoEn: nuevoEstado === "en_ejecucion" ? ahora : t.iniciadoEn,
        terminadoEn: termina ? ahora : t.terminadoEn,
        venceEn: nuevoEstado === "listo" ? sumarDias(HOY, VIGENCIA_DIAS) : t.venceEn,
      };
    }),
  });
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
    venceEn: null,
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
        return { ...t, estado: "listo", terminadoEn: ahora, venceEn: sumarDias(HOY, VIGENCIA_DIAS) };
      }
      return t;
    });
  }
  publicar({ trabajos });
}

export function reiniciarTrabajos() {
  publicar({ trabajos: [] });
}
