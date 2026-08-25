import { useState, useMemo } from "react";
import { casos } from "../data/casos";
import { entidadesPorCaso, ACCIONES_ADELANTADAS_POR_ENTIDAD } from "../data/entidadesData";
import BadgeRiesgo from "./BadgeRiesgo";
import BadgeEstado from "./BadgeEstado";

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

export default function CasosEntidad({ onVerCaso, onVerDetalleEntidad }) {
  const entidadesDisponibles = useMemo(() => {
    const nombres = new Set();
    Object.values(entidadesPorCaso).forEach((lista) => lista.forEach((e) => nombres.add(e.entidad)));
    return [...nombres];
  }, []);

  const [entidad, setEntidad] = useState(entidadesDisponibles[0] ?? "");
  const [filtroDocumento, setFiltroDocumento] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");

  const casosDeEntidad = useMemo(() => {
    return Object.entries(entidadesPorCaso).flatMap(([casoId, lista]) => {
      const caso = casos.find((c) => c.id === casoId);
      if (!caso) return [];
      return lista
        .filter((e) => e.entidad === entidad)
        .map((e) => ({ ...e, caso }));
    });
  }, [entidad]);

  const casosFiltrados = casosDeEntidad.filter(({ caso }) => {
    const documento = !filtroDocumento || caso.docNumero.includes(filtroDocumento);
    const ciudad = !filtroCiudad || caso.municipio.toLowerCase().includes(filtroCiudad.toLowerCase());
    return documento && ciudad;
  });

  const sectorActual = casosDeEntidad[0]?.sector;
  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Casos Entidad</h1>
          <p className="text-sm text-gray-500 mt-0.5">Casos con víctimas referidas a tu entidad</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Entidad (prototipo):</span>
          <select
            value={entidad}
            onChange={(e) => setEntidad(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {entidadesDisponibles.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
      </div>

      {sectorActual && (
        <div className="mb-5">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${sectorColor[sectorActual] ?? "bg-gray-100 text-gray-600"}`}>
            {sectorActual}
          </span>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 grid grid-cols-2 gap-3 max-w-lg">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Documento de identidad</label>
          <input
            type="text"
            value={filtroDocumento}
            onChange={(e) => setFiltroDocumento(e.target.value)}
            placeholder="Ej: 1023456780"
            className={`w-full ${inputBase}`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Ciudad</label>
          <input
            type="text"
            value={filtroCiudad}
            onChange={(e) => setFiltroCiudad(e.target.value)}
            placeholder="Ej: San Salvador"
            className={`w-full ${inputBase}`}
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-56">Caso</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Relación con Entidad</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {casosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={2} className="text-center py-12 text-gray-400 text-sm">
                  No hay casos que coincidan con los filtros para {entidad || "esta entidad"}
                </td>
              </tr>
            ) : (
              casosFiltrados.map(({ caso, ...rel }) => {
                const obligaciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[rel.entidad] ?? [];
                const completadas = new Set(rel.obligacionesCompletadas ?? []);
                return (
                <tr key={`${caso.id}-${rel.id}`} className="hover:bg-gray-50 transition-colors">
                  {/* Caso */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-gray-900 leading-tight">{caso.nombre}</p>
                      <p className="text-xs text-gray-400">{caso.id} · {caso.docNumero}</p>
                      <p className="text-xs text-gray-400">📍 {caso.municipio}</p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <BadgeRiesgo nivel={caso.nivelRiesgo} />
                        <BadgeEstado estado={caso.estadoCaso} />
                      </div>
                      <div>
                        <button
                          onClick={() => onVerCaso?.(caso.id)}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                        >
                          Ver caso →
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Relación con Entidad */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      {obligaciones.length > 0 ? (
                        <div>
                          <span className="text-gray-400 text-xs block mb-0.5">
                            Checklist entidad <span className="text-gray-400">({completadas.size}/{obligaciones.length} completadas)</span>
                          </span>
                          <ul className="space-y-0.5">
                            {obligaciones.map((obligacion) => {
                              const completa = completadas.has(obligacion);
                              return (
                                <li key={obligacion} className="flex items-start gap-1.5">
                                  <span className="mt-0.5 flex-shrink-0">{completa ? "✅" : "⭕"}</span>
                                  <span className="text-xs text-gray-700">{obligacion}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400 italic">Sin checklist definido</p>
                      )}
                      <div>
                        <button
                          onClick={() => onVerDetalleEntidad?.(rel, caso.id)}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                        >
                          Ver detalle →
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
