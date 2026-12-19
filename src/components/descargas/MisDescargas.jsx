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

export default function MisDescargas() {
  const { trabajos, enProgreso } = useOutletContext();

  return (
    <div data-testid="mis-descargas">
      <div className="mb-4 rounded-xl border border-dashed border-violet-300 bg-violet-50/60 px-4 py-2.5 text-xs text-violet-900">
        <span className="font-semibold">Vista preliminar.</span> «Mis descargas» se mockeará completa en su propia pantalla; aquí se
        ven las solicitudes de esta demostración, con las columnas definidas en la especificación.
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
                    {t.estado === "listo"
                      ? `${fmtNum(t.solicitud.registros)} filas · ${tamanoAproximado(t.solicitud.registros)}`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{t.venceEn ? fmtFecha(t.venceEn) : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/descargas/${t.id}`}
                        data-testid="ver-progreso"
                        className="text-violet-700 hover:underline font-medium whitespace-nowrap"
                      >
                        Ver progreso
                      </Link>
                      {t.estado === "listo" && (
                        <button type="button" disabled title="Se mockeará en la pantalla de «Mis descargas»; por ahora usa «Ver progreso»" className="text-xs px-3 py-1 rounded-full border border-gray-200 text-gray-400 cursor-not-allowed">
                          Descargar
                        </button>
                      )}
                      {(t.estado === "fallido" || t.estado === "expirado") && (
                        <button type="button" disabled title="Se mockeará en la pantalla de «Mis descargas»; por ahora usa «Ver progreso»" className="text-xs px-3 py-1 rounded-full border border-gray-200 text-gray-400 cursor-not-allowed">
                          Ejecutar de nuevo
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
    </div>
  );
}
