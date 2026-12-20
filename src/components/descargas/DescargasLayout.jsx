import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { MAX_EN_PROGRESO } from "../../data/descargasData";
import { HISTORIAL_DEMO } from "../../data/descargasHistorialDemo";
import { HOY, fmtFecha } from "./descargasLogica";
import { guardarModoSimulacion, leerModoSimulacion } from "./descargasSimulacion";
import {
  contarEnProgreso,
  fijarEnProgreso,
  restaurarHistorial,
  sincronizarSimulacion,
  useTrabajos,
  vaciarTrabajos,
} from "./descargasTrabajos";

const CLAVE_REVISION = "salvia-descargas-modo-revision";

function leerRevision() {
  try {
    return localStorage.getItem(CLAVE_REVISION) === "1";
  } catch {
    return false;
  }
}

function ContadorProgreso({ n }) {
  const lleno = n >= MAX_EN_PROGRESO;
  return (
    <div
      data-testid="contador-progreso"
      data-en-progreso={n}
      title="Descargas en cola o en ejecución. Máximo permitido por persona."
      className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 ${
        lleno ? "border-red-200 bg-red-50" : n === MAX_EN_PROGRESO - 1 ? "border-amber-200 bg-amber-50" : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center gap-1" aria-hidden="true">
        {Array.from({ length: MAX_EN_PROGRESO }, (_, i) => (
          <span
            key={i}
            className={`w-2.5 h-2.5 rounded-full ${i < n ? (lleno ? "bg-red-500" : "bg-violet-600") : "bg-gray-200"}`}
          />
        ))}
      </div>
      <p className="text-sm text-gray-700">
        Descargas en progreso: <span className="font-bold tabular-nums">{n} de {MAX_EN_PROGRESO}</span>
      </p>
    </div>
  );
}

export default function DescargasLayout() {
  const trabajos = useTrabajos();
  const enProgreso = contarEnProgreso(trabajos);
  const limiteAlcanzado = enProgreso >= MAX_EN_PROGRESO;
  const [revision, setRevision] = useState(leerRevision);
  const [demoAbierta, setDemoAbierta] = useState(false);
  const [modoSimulacion, setModoSimulacion] = useState(leerModoSimulacion);

  // El «servidor» simulado hace avanzar las descargas con el reloj, esté o no abierta su página: así el contador de
  // arriba y «Mis descargas» cambian solos cuando una descarga termina.
  useEffect(() => {
    sincronizarSimulacion();
    const reloj = setInterval(() => sincronizarSimulacion(), 1000);
    return () => clearInterval(reloj);
  }, []);

  const cambiarModoSimulacion = (modo) => {
    setModoSimulacion(modo);
    guardarModoSimulacion(modo);
  };

  const cambiarRevision = (valor) => {
    setRevision(valor);
    try {
      localStorage.setItem(CLAVE_REVISION, valor ? "1" : "0");
    } catch {
      /* sin almacenamiento */
    }
  };

  const tab = ({ isActive }) =>
    `flex items-center gap-1.5 px-5 py-3 text-sm font-medium transition-colors border-b-2 ${
      isActive
        ? "border-violet-600 text-violet-700 bg-violet-50"
        : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
    }`;

  return (
    <div data-testid="pantalla-descargas">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Descargas</h1>
          <p className="text-sm text-gray-500 mt-0.5 max-w-2xl">
            Genera archivos CSV con los datos de la plataforma: elige un descargable, aplica los filtros y confirma.
            El archivo se prepara en segundo plano y puedes seguirlo desde su propia página.
          </p>
        </div>
        <ContadorProgreso n={enProgreso} />
      </div>

      {/* Barra del mockup */}
      <div className="mb-5 rounded-xl border border-dashed border-violet-300 bg-violet-50/60 px-4 py-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-violet-900">
          <p>
            <span className="font-semibold">Mockup para aprobación.</span> Las cifras son de demostración (medición del
            16-dic-2026). Hoy simulado: <span data-testid="hoy-simulado" className="font-semibold">{fmtFecha(HOY)}</span>.
          </p>
          <button
            type="button"
            data-testid="btn-opciones-demo"
            aria-expanded={demoAbierta}
            onClick={() => setDemoAbierta((v) => !v)}
            className="rounded-full border border-violet-300 bg-white px-3 py-1 font-medium text-violet-700 hover:bg-violet-100"
          >
            {demoAbierta ? "Ocultar opciones de demostración" : "Opciones de demostración"}
          </button>
        </div>

        {demoAbierta && (
          <div data-testid="panel-demo" className="mt-3 grid gap-4 border-t border-violet-200 pt-3 md:grid-cols-2 xl:grid-cols-4">
            <div>
              <p className="text-xs font-semibold text-violet-900 mb-1.5">Descargas en progreso (simulado)</p>
              <div role="radiogroup" aria-label="Descargas en progreso" className="inline-flex rounded-lg border border-violet-200 bg-white overflow-hidden">
                {Array.from({ length: MAX_EN_PROGRESO + 1 }, (_, n) => (
                  <label key={n} className={`cursor-pointer ${n > 0 ? "border-l border-violet-200" : ""}`}>
                    <input
                      type="radio"
                      name="demo-en-progreso"
                      value={n}
                      checked={enProgreso === n}
                      onChange={() => fijarEnProgreso(n)}
                      data-testid={`demo-en-progreso-${n}`}
                      className="peer sr-only"
                    />
                    <span className="block px-4 py-1.5 text-sm text-gray-700 hover:bg-violet-50 peer-checked:bg-violet-600 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-inset">
                      {n}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-[11px] text-violet-800/70 mt-1.5">Para ver el límite sin tener que pedir varias descargas.</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-violet-900 mb-1.5">Avance de las descargas nuevas</p>
              <div role="radiogroup" aria-label="Avance de las descargas nuevas" className="space-y-1.5">
                {[
                  { valor: "auto", titulo: "Automático", detalle: "Pasa sola de «En cola» a «Listo» (unos 20 s)." },
                  { valor: "manual", titulo: "Manual", detalle: "Se queda quieta; el estado se cambia con los botones de su página." },
                ].map((o) => (
                  <label key={o.valor} className="flex cursor-pointer items-start gap-2 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="demo-avance"
                      value={o.valor}
                      checked={modoSimulacion === o.valor}
                      onChange={() => cambiarModoSimulacion(o.valor)}
                      data-testid={`demo-sim-${o.valor}`}
                      className="mt-0.5 h-4 w-4 accent-violet-600"
                    />
                    <span>
                      <span className="font-medium">{o.titulo}</span>
                      <span className="block text-[11px] text-violet-800/70">{o.detalle}</span>
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-[11px] text-violet-800/70 mt-1.5">Solo afecta a las descargas que pidas desde ahora.</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-violet-900 mb-1.5">Modo revisión</p>
              <label className="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={revision}
                  onChange={(e) => cambiarRevision(e.target.checked)}
                  data-testid="demo-modo-revision"
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-violet-600"
                />
                <span>
                  Mostrar el ID de cada filtro, su regla, la columna que filtra y el valor guardado de cada opción.
                </span>
              </label>
            </div>
            <div>
              <p className="text-xs font-semibold text-violet-900 mb-1.5">Datos de la demostración</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-testid="demo-restaurar-historial"
                  onClick={restaurarHistorial}
                  className="rounded-lg border border-violet-300 bg-white px-3 py-1.5 text-sm text-violet-700 hover:bg-violet-100"
                >
                  Restaurar historial de ejemplo
                </button>
                <button
                  type="button"
                  data-testid="demo-vaciar"
                  onClick={vaciarTrabajos}
                  className="rounded-lg border border-violet-300 bg-white px-3 py-1.5 text-sm text-violet-700 hover:bg-violet-100"
                >
                  Vaciar «Mis descargas»
                </button>
              </div>
              <p className="text-[11px] text-violet-800/70 mt-1.5">
                «Mis descargas» arranca con {HISTORIAL_DEMO.length} solicitudes de ejemplo. Restaurar las devuelve a ese estado
                (se pierden las que hayas pedido); vaciar la deja sin ninguna y el contador en 0.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Aviso del límite */}
      {limiteAlcanzado && (
        <div
          role="alert"
          data-testid="banner-limite"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p>
            <span className="font-semibold">Ya tienes {MAX_EN_PROGRESO} descargas en progreso</span>, el máximo permitido. Podrás
            solicitar otra cuando termine alguna; mientras tanto puedes revisar y ajustar los filtros.
          </p>
          <Link
            to="/descargas/mis-descargas"
            data-testid="banner-limite-enlace"
            className="rounded-full border border-red-300 bg-white px-4 py-1.5 font-medium text-red-700 hover:bg-red-100"
          >
            Ver «Mis descargas»
          </Link>
        </div>
      )}

      {/* Pestañas */}
      <nav aria-label="Secciones de Descargas" className="mb-6 flex border-b border-gray-200">
        <NavLink to="/descargas" end className={tab} data-testid="tab-nueva">
          Nueva descarga
        </NavLink>
        <NavLink to="/descargas/mis-descargas" className={tab} data-testid="tab-mis-descargas">
          Mis descargas
          {trabajos.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-500">{trabajos.length}</span>
          )}
        </NavLink>
      </nav>

      <Outlet context={{ revision, trabajos, enProgreso, limiteAlcanzado }} />
    </div>
  );
}
