// Polling de la página de una descarga: consulta el estado cada pocos segundos mientras el trabajo está en cola o
// en ejecución, y deja de hacerlo cuando ya no hay nada que esperar.
//
// Reglas (las mismas que se explican en el panel de demostración de la pantalla):
//   · Una consulta a la vez: la siguiente se programa cuando termina la anterior (nunca se encimen).
//   · Intervalo fijo (INTERVALO_CONSULTA_MS) mientras la descarga está «En cola» o «En ejecución».
//   · Se detiene al terminar (lista, fallida, expirada) o si la dirección no existe (404).
//   · Con la pestaña oculta no consulta; al volver a verla consulta de inmediato.
//   · Si una consulta falla, reintenta con esperas crecientes (ESPERAS_REINTENTO_MS) sin perder lo ya mostrado.
//   · Al salir de la página cancela la consulta en vuelo y los temporizadores.
import { useEffect, useState, useSyncExternalStore } from "react";
import { ErrorDeRed, consultarDescarga, limpiarConsultas } from "./descargasApi";
import { ESPERAS_REINTENTO_MS, INTERVALO_CONSULTA_MS } from "./descargasSimulacion";
import { EN_PROGRESO } from "./descargasTrabajos";

const ESTADO_INICIAL = {
  fase: "cargando", // cargando | ok | no-existe | error (error = falló la primera consulta y aún no hay datos)
  descarga: null,
  consultando: true,
  fallos: 0,
  error: null,
  ultimaOk: null, // cuándo llegó la última respuesta (200 o 404)
  proxima: null, // cuándo se hará la próxima consulta
  pausada: false, // la pestaña está oculta
  ahora: 0, // reloj de 1 s para mostrar «hace N s» (se actualiza solo mientras se consulta)
};

export function crearSondeo(id) {
  let instantanea = { ...ESTADO_INICIAL, ahora: Date.now() };
  const oyentes = new Set();
  let vivo = false;
  let activo = true; // false cuando ya no hay nada que esperar (terminó o no existe)
  let enVuelo = false;
  let pendiente = false; // se pidió consultar mientras había otra consulta en vuelo
  let fallos = 0;
  let generacion = 0; // cambia al iniciar o detener: lo que quedó en vuelo de antes ya no cuenta
  let temporizador = null;
  let reloj = null;
  let controlador = null;

  const notificar = () => oyentes.forEach((fn) => fn());
  const publicar = (parche) => {
    instantanea = { ...instantanea, ...parche };
    notificar();
  };

  const limpiar = () => {
    if (temporizador !== null) {
      clearTimeout(temporizador);
      temporizador = null;
    }
  };
  const pararReloj = () => {
    if (reloj !== null) {
      clearInterval(reloj);
      reloj = null;
    }
  };
  const arrancarReloj = () => {
    if (reloj === null) reloj = setInterval(() => publicar({ ahora: Date.now() }), 1000);
  };

  function programar(ms) {
    limpiar();
    if (document.visibilityState === "hidden") {
      publicar({ pausada: true, proxima: null });
      return;
    }
    publicar({ proxima: Date.now() + ms, pausada: false });
    temporizador = setTimeout(consultar, ms);
  }

  async function consultar() {
    if (!vivo) return;
    limpiar();
    if (document.visibilityState === "hidden") {
      publicar({ pausada: true, proxima: null });
      return;
    }
    if (enVuelo) {
      pendiente = true;
      return;
    }
    enVuelo = true;
    const gen = generacion;
    const ctl = new AbortController();
    controlador = ctl;
    publicar({ consultando: true, proxima: null, pausada: false, ahora: Date.now() });
    try {
      const r = await consultarDescarga(id, { signal: ctl.signal });
      if (!vivo || gen !== generacion || ctl.signal.aborted) return;
      fallos = 0;
      if (r.status === 404) {
        activo = false;
        pararReloj();
        publicar({ fase: "no-existe", descarga: null, consultando: false, fallos: 0, error: null, ultimaOk: Date.now(), ahora: Date.now() });
        return;
      }
      activo = EN_PROGRESO.includes(r.descarga.estado);
      publicar({ fase: "ok", descarga: r.descarga, consultando: false, fallos: 0, error: null, ultimaOk: Date.now(), ahora: Date.now() });
      if (activo) {
        programar(INTERVALO_CONSULTA_MS);
      } else {
        pararReloj();
      }
    } catch (e) {
      if (!vivo || gen !== generacion || e?.name === "AbortError") return;
      fallos += 1;
      const espera = ESPERAS_REINTENTO_MS[Math.min(fallos - 1, ESPERAS_REINTENTO_MS.length - 1)];
      publicar({
        fase: instantanea.descarga ? "ok" : "error",
        consultando: false,
        fallos,
        error: { mensaje: e instanceof ErrorDeRed ? e.message : "No se pudo consultar el estado." },
        ahora: Date.now(),
      });
      programar(espera);
    } finally {
      if (gen === generacion) {
        enVuelo = false;
        if (pendiente && vivo) {
          pendiente = false;
          consultar();
        }
      }
    }
  }

  function alCambiarVisibilidad() {
    if (!vivo) return;
    if (document.visibilityState === "hidden") {
      limpiar(); // la consulta que esté en vuelo termina, pero no se programa otra
      if (activo) publicar({ pausada: true, proxima: null });
    } else if (activo) {
      consultar();
    }
  }

  return {
    suscribir(fn) {
      oyentes.add(fn);
      return () => oyentes.delete(fn);
    },
    obtener: () => instantanea,
    iniciar() {
      generacion += 1;
      vivo = true;
      activo = true;
      enVuelo = false;
      pendiente = false;
      fallos = 0;
      limpiarConsultas();
      instantanea = { ...ESTADO_INICIAL, ahora: Date.now() };
      notificar();
      document.addEventListener("visibilitychange", alCambiarVisibilidad);
      arrancarReloj();
      consultar();
    },
    detener() {
      generacion += 1;
      vivo = false;
      limpiar();
      pararReloj();
      controlador?.abort();
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    },
    // «Actualizar ahora» / «Reintentar ahora»: consulta ya y, si sigue en progreso, retoma el ritmo normal.
    consultarYa() {
      if (!vivo) return;
      activo = true;
      arrancarReloj();
      consultar();
    },
  };
}

// Hook de la página: devuelve la instantánea del sondeo y la acción de consultar ya.
export function usePollingDescarga(id) {
  const [sondeo] = useState(() => crearSondeo(id));
  useEffect(() => {
    sondeo.iniciar();
    return () => sondeo.detener();
  }, [sondeo]);
  const instantanea = useSyncExternalStore(sondeo.suscribir, sondeo.obtener, sondeo.obtener);
  return { ...instantanea, consultarYa: sondeo.consultarYa };
}
