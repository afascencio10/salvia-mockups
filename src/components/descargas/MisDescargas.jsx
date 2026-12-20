import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { MAX_EN_PROGRESO } from "../../data/descargasData";
import { fmtFecha, fmtFechaHora, fmtNum, tamanoAproximado } from "./descargasLogica";
import BadgeEstado from "./BadgeEstado";

function resumenCorto(solicitud) {
  if (solicitud.todo) return "Descargar todo";
  const todos = [...solicitud.filtros.map((f) => `${f.etiqueta}: ${f.texto}`), ...solicitud.casillas];
  if (todos.length === 0) return "Sin filtros";
  return todos.length === 1 ? todos[0] : `${todos[0]} (+${todos.length - 1})`;
}

const filasYTamano = (solicitud) => `${fmtNum(solicitud.registros)} filas · ${tamanoAproximado(solicitud.registros)}`;

// Confirmación de la descarga simulada. En la plataforma el navegador guardaría el archivo; aquí solo se avisa.
function AvisoDescarga({ trabajo, onCerrar }) {
  const s = trabajo.solicitud;
  return (
    <div
      role="status"
      data-testid="aviso-descarga-lista"
      data-trabajo={trabajo.id}
      className="fixed bottom-6 right-6 z-50 flex w-96 max-w-[calc(100vw-3rem)] items-start gap-3 rounded-xl border border-green-200 bg-white p-4 shadow-lg"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-bold text-green-700"
      >
        ✓
      </span>
      <p className="flex-1 text-sm text-gray-700">
        <span className="font-semibold text-gray-900">Descarga simulada.</span> En la plataforma el navegador guardaría «
        {s.nombreArchivo}» ({filasYTamano(s)}) en tu computador. Este mockup no genera ningún archivo.
      </p>
      <button
        type="button"
        data-testid="cerrar-aviso-descarga"
        aria-label="Cerrar aviso"
        onClick={onCerrar}
        className="-mr-1 -mt-1 rounded-full px-2 py-1 text-lg leading-none text-gray-400 hover:bg-gray-100 hover:text-gray-600"
      >
        ×
      </button>
    </div>
  );
}

export default function MisDescargas() {
  const { trabajos, enProgreso } = useOutletContext();
  // Solo se guarda el id: si la solicitud desaparece de la lista (p. ej. se vacía desde el panel de demostración), el aviso también.
  const [idDescargado, setIdDescargado] = useState(null);
  const descargado = trabajos.find((t) => t.id === idDescargado) || null;

  return (
    <div data-testid="mis-descargas">
      <div
        data-testid="mis-descargas-nota-demo"
        className="mb-4 rounded-xl border border-dashed border-violet-300 bg-violet-50/60 px-4 py-2.5 text-xs text-violet-900"
      >
        <span className="font-semibold">Datos de demostración.</span> La lista arranca con solicitudes de ejemplo de días
        anteriores; las descargas que pidas ahora aparecen arriba. Desde «Opciones de demostración» puedes vaciarla o
        restaurar el historial de ejemplo.
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-gray-900">Mis solicitudes</h2>
        <p data-testid="mis-descargas-cupo" className="text-sm text-gray-600">
          En progreso: <span className="font-semibold tabular-nums">{enProgreso} de {MAX_EN_PROGRESO}</span>
        </p>
      </div>

      {trabajos.length === 0 ? (
        <div data-testid="mis-descargas-vacio" className="rounded-xl border border-gray-200 bg-white px-6 py-12 text-center">
          <p className="text-sm text-gray-600">Aún no has pedido descargas.</p>
          <p className="text-xs text-gray-400 mt-1">Cuando confirmes una, aparecerá aquí con su estado.</p>
          <Link
            to="/descargas"
            className="inline-block mt-4 px-5 py-2 text-sm font-semibold rounded-full bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Nueva descarga
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold uppercase tracking-wide text-gray-400 border-b border-gray-100">
                <th className="px-4 py-3">Fecha de solicitud</th>
                <th className="px-4 py-3">Descargable</th>
                <th className="px-4 py-3">Filtros</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Registros y tamaño</th>
                <th className="px-4 py-3">Disponible hasta</th>
                <th className="px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {trabajos.map((t) => (
                <tr key={t.id} data-testid="fila-trabajo" data-trabajo={t.id} className="align-top">
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{fmtFechaHora(t.creadoEn)}</td>
                  <td className="px-4 py-3 text-gray-900">
                    <span className="font-medium">{t.solicitud.nombre}</span>
                    {t.solicitud.formulario && <span className="block text-xs text-gray-500">{t.solicitud.formulario}</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-600 max-w-xs">{resumenCorto(t.solicitud)}</td>
                  <td className="px-4 py-3"><BadgeEstado estado={t.estado} /></td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                    {t.estado === "listo" ? filasYTamano(t.solicitud) : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{t.venceEn ? fmtFecha(t.venceEn) : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        to={`/descargas/${t.id}`}
                        data-testid="ver-progreso"
                        className="text-violet-700 hover:underline font-medium whitespace-nowrap"
                      >
                        Ver progreso
                      </Link>
                      {/* Solo se descarga lo que está listo; no hay «Ejecutar de nuevo»: una descarga fallida o expirada se pide otra vez desde «Descargas». */}
                      {t.estado === "listo" && (
                        <button
                          type="button"
                          data-testid="btn-descargar-fila"
                          aria-label={`Descargar ${t.solicitud.nombreArchivo}`}
                          onClick={() => setIdDescargado(t.id)}
                          className="whitespace-nowrap rounded-full bg-violet-600 px-3.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
                        >
                          Descargar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {descargado && <AvisoDescarga trabajo={descargado} onCerrar={() => setIdDescargado(null)} />}
    </div>
  );
}
