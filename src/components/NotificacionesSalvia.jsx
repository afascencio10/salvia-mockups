import { useState } from "react";
import { oficios as oficiosIniciales, ESTADOS_OFICIO, ESTADOS_POR_ROL } from "../data/oficiosData";
import ModalGestionarOficio from "./ModalGestionarOficio";

const ROLES = ["Agente seguimiento", "Agente notificaciones", "Abogado"];

const estadoColor = {
  "Por proyectar":               "bg-gray-100 text-gray-600 border-gray-200",
  "En corrección (proyección)":  "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Para revisar":                "bg-blue-100 text-blue-700 border-blue-200",
  "En aprobación jurídica":      "bg-purple-100 text-purple-700 border-purple-200",
  "Para corregir (Notificaciones)": "bg-orange-100 text-orange-700 border-orange-200",
  "Para radicar":                "bg-cyan-100 text-cyan-700 border-cyan-200",
  "Radicado":                    "bg-green-100 text-green-700 border-green-200",
  "Respondido":                  "bg-teal-100 text-teal-700 border-teal-200",
};

const riesgoColor = {
  "Crítico": "bg-red-100 text-red-700",
  "Alto":    "bg-orange-100 text-orange-700",
  "Medio":   "bg-yellow-100 text-yellow-700",
  "Bajo":    "bg-green-100 text-green-700",
};

const prioridadColor = {
  "Alta":  "text-red-600 font-semibold",
  "Media": "text-orange-600 font-semibold",
  "Baja":  "text-gray-500",
};

export default function NotificacionesSalvia() {
  const [rolActual, setRolActual] = useState("Agente seguimiento");
  const [oficios, setOficios] = useState(oficiosIniciales);
  const [filtroRapido, setFiltroRapido] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroIdentidad, setFiltroIdentidad] = useState("");
  const [filtroEntidad, setFiltroEntidad] = useState("");
  const [filtroRadicado, setFiltroRadicado] = useState("");
  const [oficioGestionando, setOficioGestionando] = useState(null);

  const estadosPorGestionar = ESTADOS_POR_ROL[rolActual] ?? [];

  const handleGestionar = ({ oficioId, nuevoEstado, rutaKoffan }) => {
    setOficios((prev) =>
      prev.map((o) => o.id === oficioId ? { ...o, estado: nuevoEstado, rutaKoffan } : o)
    );
  };

  const oficiosFiltrados = oficios.filter((o) => {
    if (filtroRapido === "gestionar" && !estadosPorGestionar.includes(o.estado)) return false;
    if (filtroEstado && o.estado !== filtroEstado) return false;
    if (filtroIdentidad && !o.casoNumeroIdentidad.includes(filtroIdentidad)) return false;
    if (filtroEntidad && !o.barreraEntidad.toLowerCase().includes(filtroEntidad.toLowerCase())) return false;
    if (filtroRadicado && !(o.numeroRadicado ?? "").includes(filtroRadicado)) return false;
    return true;
  });

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notificaciones Salvia</h1>
          <p className="text-sm text-gray-500 mt-0.5">Gestión de oficios asignados a tu rol</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-medium">Rol (prototipo):</span>
          <select
            value={rolActual}
            onChange={(e) => setRolActual(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="flex gap-2 mb-5">
        {[
          { id: "todos",    label: "Todos mis oficios" },
          { id: "gestionar", label: "Oficios por gestionar" },
        ].map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setFiltroRapido(id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              filtroRapido === id
                ? "bg-violet-600 text-white border-violet-600"
                : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
            }`}
          >
            {label}
            {id === "gestionar" && (
              <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full font-semibold ${filtroRapido === id ? "bg-white/20 text-white" : "bg-violet-100 text-violet-700"}`}>
                {oficios.filter((o) => estadosPorGestionar.includes(o.estado)).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Filtros específicos */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 grid grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Estado del oficio</label>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={`w-full ${inputBase}`}>
            <option value="">Todos</option>
            {ESTADOS_OFICIO.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Número de identidad</label>
          <input type="text" value={filtroIdentidad} onChange={(e) => setFiltroIdentidad(e.target.value)} placeholder="Ej: 52.123.456" className={`w-full ${inputBase}`} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Entidad</label>
          <input type="text" value={filtroEntidad} onChange={(e) => setFiltroEntidad(e.target.value)} placeholder="Ej: Fiscalía" className={`w-full ${inputBase}`} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Número radicado</label>
          <input type="text" value={filtroRadicado} onChange={(e) => setFiltroRadicado(e.target.value)} placeholder="Ej: 2026-FGN-00412" className={`w-full ${inputBase}`} />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-56">Caso</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-64">Barrera</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Información del oficio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {oficiosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={3} className="text-center py-12 text-gray-400 text-sm">
                  No hay oficios que coincidan con los filtros
                </td>
              </tr>
            ) : (
              oficiosFiltrados.map((oficio) => (
                <tr key={oficio.id} className="hover:bg-gray-50 transition-colors">
                  {/* Caso */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-gray-900 leading-tight">{oficio.casoNombre}</p>
                      <p className="text-xs text-gray-400">{oficio.casoId} · {oficio.casoNumeroIdentidad}</p>
                      <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-lg ${riesgoColor[oficio.casoRiesgo] ?? "bg-gray-100 text-gray-600"}`}>
                        {oficio.casoRiesgo}
                      </span>
                      <div>
                        <button className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors">
                          Ver caso →
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Barrera */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700">
                          {oficio.barreraSector}
                        </span>
                        <span className="text-xs text-gray-500">{oficio.barreraEntidad}</span>
                      </div>
                      <p className="text-xs text-gray-700 leading-snug">{oficio.barreraDescripcion}</p>
                      <div>
                        <button className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors">
                          Ver barrera →
                        </button>
                      </div>
                    </div>
                  </td>

                  {/* Oficio */}
                  <td className="px-5 py-4 align-top">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${estadoColor[oficio.estado] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
                          {oficio.estado}
                        </span>
                        {estadosPorGestionar.includes(oficio.estado) && (
                          <button
                            onClick={() => setOficioGestionando(oficio)}
                            className="text-xs bg-violet-600 text-white px-2.5 py-1 rounded-lg hover:bg-violet-700 transition-colors font-medium"
                          >
                            Gestionar
                          </button>
                        )}
                      </div>
                      <p className="text-sm font-medium text-gray-800 leading-snug">{oficio.asunto}</p>
                      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span><span className="font-medium text-gray-600">Radicado:</span> {oficio.numeroRadicado ?? "—"}</span>
                        <span><span className="font-medium text-gray-600">Fecha:</span> {oficio.fechaRadicado ?? "—"}</span>
                        <span><span className="font-medium text-gray-600">Prioridad:</span> <span className={prioridadColor[oficio.prioridad]}>{oficio.prioridad}</span></span>
                        <span className="truncate"><span className="font-medium text-gray-600">Correo:</span> {oficio.correoEntidad}</span>
                      </div>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {oficioGestionando && (
        <ModalGestionarOficio
          oficio={oficioGestionando}
          onCerrar={() => setOficioGestionando(null)}
          onGuardar={(data) => { handleGestionar(data); setOficioGestionando(null); }}
        />
      )}
    </div>
  );
}
