// Parámetros y reglas de la simulación del «servidor» de descargas (solo para el mockup).
//
// En la plataforma real el trabajo corre en segundo plano y la página de la descarga consulta su estado cada
// pocos segundos (polling). Aquí el «servidor» es un módulo del navegador: el trabajo avanza según el reloj
// (en cola → en ejecución → listo) y la página lo consulta con retardo simulado, igual que haría con una API.

// Correo al que se envía el aviso cuando el archivo está completo. Es el usuario simulado que muestra el menú
// lateral de la aplicación (Agente López); en la plataforma sería el correo de la cuenta de quien pidió la descarga.
export const CORREO_NOTIFICACION = "lopez@salvia.gov";

// ── Polling ───────────────────────────────────────────────────────────────────
export const INTERVALO_CONSULTA_MS = 3000;
// Esperas crecientes tras cada consulta fallida seguida (la última se repite).
export const ESPERAS_REINTENTO_MS = [3000, 6000, 12000, 24000, 30000];
// Tiempo que tarda en responder el «servidor» simulado.
export const LATENCIA_MS = 350;

// ── Avance del trabajo ────────────────────────────────────────────────────────
export const COLA_MS = 5000;
// El tiempo de generación crece con el tamaño del archivo (tope de 45 s para que la demostración no se haga larga).
export const ejecucionMs = (registros) => Math.min(45000, 15000 + Math.round(registros * 1.5));
// Avance que muestra una descarga «En ejecución» cuyo estado se fijó a mano (no corre sola).
export const PROGRESO_FIJO = 0.4;

// Dirección de ejemplo que nunca existe (para probar el caso «no encontrada»).
export const ID_INEXISTENTE = "00000000-0000-4000-8000-000000000000";

// Estado que le corresponde a un trabajo simulado en el instante `ahoraMs`, según cuándo se creó.
export function lineaDeTiempo(sim, creadoMs, ahoraMs) {
  const t = ahoraMs - creadoMs;
  if (t < sim.colaMs) return { estado: "en_cola", progreso: 0 };
  const u = t - sim.colaMs;
  if (u < sim.ejecucionMs) return { estado: "en_ejecucion", progreso: u / sim.ejecucionMs };
  return { estado: "listo", progreso: 1 };
}

// ── Modo de avance de las descargas nuevas ────────────────────────────────────
// «auto»: el trabajo avanza solo con el reloj. «manual»: se queda quieto y solo cambia con los botones de
// demostración (útil para revisar un estado con calma y para las pruebas automáticas).
const CLAVE_MODO = "salvia-descargas-simulacion";

export function leerModoSimulacion() {
  try {
    return localStorage.getItem(CLAVE_MODO) === "manual" ? "manual" : "auto";
  } catch {
    return "auto";
  }
}

export function guardarModoSimulacion(modo) {
  try {
    localStorage.setItem(CLAVE_MODO, modo === "manual" ? "manual" : "auto");
  } catch {
    /* sin almacenamiento */
  }
}
