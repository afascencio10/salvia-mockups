import { useState } from "react";
import { barrerasEnlace as barrerasIniciales } from "../data/misBarrerasData";
import ModalGestionarBarrera from "./ModalGestionarBarrera";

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

const DIEZ_DIAS_MS = 10 * 24 * 60 * 60 * 1000;

const dentroDeUltimos10Dias = (fechaStr) => {
  if (!fechaStr) return false;
  const diff = Date.now() - new Date(fechaStr).getTime();
  return diff >= 0 && diff <= DIEZ_DIAS_MS;
};

export default function MisBarreras({ onVerCaso, onVerBarrera }) {
  const [barreras, setBarreras]         = useState(barrerasIniciales);
  const [tabActiva, setTabActiva]       = useState("por-articular");
  const [filtroIdentidad, setFiltroIdentidad] = useState("");
  const [filtroEntidad, setFiltroEntidad]     = useState("");
  const [filtroCiudad, setFiltroCiudad]       = useState("");
  const [barreraActiva, setBarreraActiva]     = useState(null);

  const handleGuardar = ({ barreraId, gestion, gestionData, estadoGestion }) => {
    setBarreras((prev) =>
      prev.map((b) =>
        b.id === barreraId
          ? {
              ...b,
              estado: estadoGestion === "Cerrado" ? "Articulada" : "Por articular",
              gestionRealizada: gestion,
              gestionData,
              fechaArticulada: estadoGestion === "Cerrado" ? new Date().toISOString().split("T")[0] : b.fechaArticulada,
            }
          : b
      )
    );
  };

  const enTabActiva = (b) =>
    tabActiva === "por-articular"
      ? b.estado === "Por articular"
      : b.estado === "Articulada" && dentroDeUltimos10Dias(b.fechaArticulada);

  const barrerasFiltradas = barreras.filter((b) => {
    const identidad = !filtroIdentidad || b.casoNumeroIdentidad.includes(filtroIdentidad);
    const entidad   = !filtroEntidad   || b.barreraEntidad.toLowerCase().includes(filtroEntidad.toLowerCase());
    const ciudad    = !filtroCiudad    || b.casoCiudad?.toLowerCase().includes(filtroCiudad.toLowerCase());
    return enTabActiva(b) && identidad && entidad && ciudad;
  });

  const countPorArticular = barreras.filter((b) => b.estado === "Por articular").length;
  const countArticuladas  = barreras.filter((b) => b.estado === "Articulada" && dentroDeUltimos10Dias(b.fechaArticulada)).length;

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mis Barreras</h1>
        <p className="text-sm text-gray-500 mt-0.5">Barreras asignadas al enlace territorial</p>
      </div>

      {/* Pestañas */}
      <div className="flex gap-1 mb-5 bg-gray-100 p-1 rounded-xl w-fit">
        {[
          { id: "por-articular", label: "Por Articular", count: countPorArticular },
          { id: "articuladas",   label: "Articuladas",   count: countArticuladas  },
        ].map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setTabActiva(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tabActiva === id
                ? "bg-white text-violet-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${tabActiva === id ? "bg-violet-100 text-violet-700" : "bg-gray-200 text-gray-500"}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {tabActiva === "articuladas" && (
        <p className="text-xs text-gray-400 mb-4">Solo se muestran tareas articuladas en los últimos 10 días.</p>
      )}

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 grid grid-cols-3 gap-3 max-w-2xl">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Número de identidad</label>
          <input
            type="text"
            value={filtroIdentidad}
            onChange={(e) => setFiltroIdentidad(e.target.value)}
            placeholder="Ej: 52.123.456"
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
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-64">Tarea (solicitud)</th>
              {tabActiva === "por-articular" && (
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-32">Acción</th>
              )}
              {tabActiva === "articuladas" && (
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Gestión realizada</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {barrerasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-12 text-gray-400 text-sm">
                  No hay barreras que coincidan con los filtros
                </td>
              </tr>
            ) : (
              barrerasFiltradas.map((barrera) => (
                <tr key={barrera.id} className="hover:bg-gray-50 transition-colors">
                  {/* Caso */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-gray-900 leading-tight">{barrera.casoNombre}</p>
                      <p className="text-xs text-gray-400">{barrera.casoId} · {barrera.casoNumeroIdentidad}</p>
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
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${sectorColor[barrera.barreraSector] ?? "bg-gray-100 text-gray-600"}`}>
                          {barrera.barreraSector}
                        </span>
                        <span className="text-xs text-gray-500">{barrera.barreraEntidad}</span>
                      </div>
                      <p className="text-xs text-gray-700 leading-snug">{barrera.barreraDescripcion}</p>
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

                  {/* Tarea (solicitud) */}
                  <td className="px-5 py-4 align-top">
                    <p className="text-xs text-gray-700 leading-snug">{barrera.tarea ?? "—"}</p>
                  </td>

                  {/* Acción o Gestión */}
                  {tabActiva === "por-articular" ? (
                    <td className="px-5 py-4 align-top">
                      <button
                        onClick={() => setBarreraActiva(barrera)}
                        className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors font-medium"
                      >
                        Gestionar
                      </button>
                    </td>
                  ) : (
                    <td className="px-5 py-4 align-top">
                      <p className="text-xs text-gray-600 leading-relaxed">{barrera.gestionRealizada}</p>
                      {barrera.fechaArticulada && (
                        <p className="text-xs text-gray-400 mt-1">📅 {barrera.fechaArticulada}</p>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {barreraActiva && (
        <ModalGestionarBarrera
          barrera={barreraActiva}
          onCerrar={() => setBarreraActiva(null)}
          onGuardar={(data) => { handleGuardar(data); setBarreraActiva(null); }}
        />
      )}
    </div>
  );
}
