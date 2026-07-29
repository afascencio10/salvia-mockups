import { useState, useMemo } from "react";
import { casos } from "../data/casos";
import { detallesPorCaso, generarDetalleGenerico } from "../data/detalleCaso";

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

const riesgoColor = {
  "Crítico": "bg-red-100 text-red-700",
  "Alto":    "bg-orange-100 text-orange-700",
  "Medio":   "bg-yellow-100 text-yellow-700",
  "Bajo":    "bg-green-100 text-green-700",
};

const estadoBarreraColor = {
  Articulando: "bg-orange-100 text-orange-700 border-orange-200",
  Activo:      "bg-red-100 text-red-700 border-red-200",
  Resuelto:    "bg-green-100 text-green-700 border-green-200",
};

export default function BarrerasDepartamento({ onVerCaso, onVerBarrera }) {
  const departamentos = useMemo(() => [...new Set(casos.map((c) => c.departamento))], []);
  const [departamento, setDepartamento] = useState(departamentos[0] ?? "");
  const [filtroDocumento, setFiltroDocumento] = useState("");
  const [filtroEntidad, setFiltroEntidad] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");

  const barrerasDelDepartamento = useMemo(() => {
    return casos
      .filter((c) => c.departamento === departamento)
      .flatMap((c) => {
        const detalle = detallesPorCaso[c.id] ?? generarDetalleGenerico(c);
        return detalle.derivaciones.barreras.map((b) => ({
          ...b,
          casoId: c.id,
          casoNombre: c.nombre,
          casoDocNumero: c.docNumero,
          casoRiesgo: c.nivelRiesgo,
          casoCiudad: c.municipio,
        }));
      });
  }, [departamento]);

  const barrerasFiltradas = barrerasDelDepartamento.filter((b) => {
    const documento = !filtroDocumento || b.casoDocNumero?.includes(filtroDocumento);
    const entidad = !filtroEntidad || b.entidad.toLowerCase().includes(filtroEntidad.toLowerCase());
    const ciudad  = !filtroCiudad  || b.casoCiudad.toLowerCase().includes(filtroCiudad.toLowerCase());
    return documento && entidad && ciudad;
  });

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Barreras Departamento</h1>
          <p className="text-sm text-gray-500 mt-0.5">Todas las barreras identificadas en el departamento</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Departamento (prototipo):</span>
          <select
            value={departamento}
            onChange={(e) => setDepartamento(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {departamentos.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 grid grid-cols-3 gap-3 max-w-2xl">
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
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Entidad</label>
          <input
            type="text"
            value={filtroEntidad}
            onChange={(e) => setFiltroEntidad(e.target.value)}
            placeholder="Ej: Fiscalía"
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
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Barrera</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {barrerasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={2} className="text-center py-12 text-gray-400 text-sm">
                  No hay barreras que coincidan con los filtros en {departamento}
                </td>
              </tr>
            ) : (
              barrerasFiltradas.map((barrera) => (
                <tr key={`${barrera.casoId}-${barrera.id}`} className="hover:bg-gray-50 transition-colors">
                  {/* Caso */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-gray-900 leading-tight">{barrera.casoNombre}</p>
                      <p className="text-xs text-gray-400">{barrera.casoId} · {barrera.casoDocNumero}</p>
                      <p className="text-xs text-gray-400">📍 {barrera.casoCiudad}</p>
                      <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-lg ${riesgoColor[barrera.casoRiesgo] ?? "bg-gray-100 text-gray-600"}`}>
                        {barrera.casoRiesgo}
                      </span>
                      <div>
                        <button
                          onClick={() => onVerCaso?.(barrera.casoId)}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                        >
                          Ver caso →
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Barrera */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${sectorColor[barrera.sector] ?? "bg-gray-100 text-gray-600"}`}>
                          {barrera.sector}
                        </span>
                        <span className="text-xs text-gray-500">{barrera.entidad}</span>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${estadoBarreraColor[barrera.estado] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
                          {barrera.estado}
                        </span>
                      </div>
                      <p className="text-xs text-gray-700 leading-snug">{barrera.descripcion}</p>
                      <p className="text-xs text-gray-400">📅 {barrera.fecha}</p>
                      <div>
                        <button
                          onClick={() => onVerBarrera?.(barrera, barrera.casoId)}
                          className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                        >
                          Ver barrera →
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
