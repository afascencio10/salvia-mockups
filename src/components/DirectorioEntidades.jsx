import { useState, useMemo } from "react";
import { directorioEntidades as entidadesIniciales, SECTORES_DIRECTORIO, DEPARTAMENTOS_CO, generarIdDirectorio } from "../data/directorioEntidadesData";
import MapaEntidades from "./directorio/MapaEntidades";
import ModalEntidadDirectorio from "./directorio/ModalEntidadDirectorio";

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

export default function DirectorioEntidades() {
  const [entidades, setEntidades] = useState(entidadesIniciales);
  const [filtroSector, setFiltroSector] = useState("");
  const [filtroDepartamento, setFiltroDepartamento] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [filtroNombre, setFiltroNombre] = useState("");
  const [entidadSeleccionada, setEntidadSeleccionada] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [entidadEditando, setEntidadEditando] = useState(null);

  const entidadesFiltradas = useMemo(() => {
    return entidades.filter((e) => {
      const porSector = !filtroSector || e.sector === filtroSector;
      const porDepartamento = !filtroDepartamento || e.departamento === filtroDepartamento;
      const porCiudad = !filtroCiudad || e.ciudad.toLowerCase().includes(filtroCiudad.toLowerCase());
      const porNombre = !filtroNombre || e.nombre.toLowerCase().includes(filtroNombre.toLowerCase());
      return porSector && porDepartamento && porCiudad && porNombre;
    });
  }, [entidades, filtroSector, filtroDepartamento, filtroCiudad, filtroNombre]);

  const abrirAgregar = () => { setEntidadEditando(null); setModalAbierto(true); };
  const abrirEditar = (entidad) => { setEntidadEditando(entidad); setModalAbierto(true); };

  const handleGuardar = (datos) => {
    if (entidadEditando) {
      setEntidades((prev) => prev.map((e) => (e.id === entidadEditando.id ? { ...e, ...datos } : e)));
    } else {
      setEntidades((prev) => [...prev, { id: generarIdDirectorio(), activa: true, ...datos }]);
    }
  };

  const handleToggleActiva = (entidad) => {
    setEntidades((prev) => prev.map((e) => (e.id === entidad.id ? { ...e, activa: !e.activa } : e)));
  };

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Directorio de Entidades</h1>
          <p className="text-sm text-gray-500 mt-0.5">{entidadesFiltradas.length} entidades encontradas</p>
        </div>
        <button
          onClick={abrirAgregar}
          className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Agregar entidad
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-4 grid grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Sector</label>
          <select value={filtroSector} onChange={(e) => setFiltroSector(e.target.value)} className={`w-full ${inputBase}`}>
            <option value="">Todos</option>
            {SECTORES_DIRECTORIO.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Departamento</label>
          <select value={filtroDepartamento} onChange={(e) => setFiltroDepartamento(e.target.value)} className={`w-full ${inputBase}`}>
            <option value="">Todos</option>
            {DEPARTAMENTOS_CO.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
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
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Nombre</label>
          <input
            type="text"
            value={filtroNombre}
            onChange={(e) => setFiltroNombre(e.target.value)}
            placeholder="Buscar por nombre..."
            className={`w-full ${inputBase}`}
          />
        </div>
      </div>

      {/* Split view: lista + mapa (estilo Zillow / Finca Raíz) */}
      <div className="flex gap-4 h-[70vh] min-h-[500px]">
        {/* Lista */}
        <div className="w-[380px] flex-shrink-0 overflow-y-auto space-y-3 pr-1">
          {entidadesFiltradas.length === 0 ? (
            <div className="text-center py-12 text-gray-400 bg-white border border-gray-200 rounded-xl">
              <p className="text-3xl mb-2">🏛️</p>
              <p className="text-sm">No hay entidades que coincidan con los filtros</p>
            </div>
          ) : (
            entidadesFiltradas.map((entidad) => (
              <div
                key={entidad.id}
                onClick={() => setEntidadSeleccionada(entidad)}
                className={`bg-white border rounded-xl p-4 cursor-pointer transition-colors space-y-1.5 ${
                  entidadSeleccionada?.id === entidad.id
                    ? "border-violet-400 ring-2 ring-violet-100"
                    : "border-gray-200 hover:border-violet-300"
                } ${!entidad.activa ? "opacity-60" : ""}`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${sectorColor[entidad.sector] ?? "bg-gray-100 text-gray-600"}`}>
                    {entidad.sector}
                  </span>
                  {!entidad.activa && (
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500 border border-gray-200">
                      Deshabilitada
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-gray-900">{entidad.nombre}</p>
                <p className="text-xs text-gray-500">📍 {entidad.direccion}</p>
                <p className="text-xs text-gray-400">{entidad.ciudad}, {entidad.departamento}</p>
                {(entidad.telefono || entidad.correo) && (
                  <p className="text-xs text-gray-400">
                    {entidad.telefono}{entidad.telefono && entidad.correo ? " · " : ""}{entidad.correo}
                  </p>
                )}
                <div className="flex gap-3 pt-1">
                  <button
                    onClick={(e) => { e.stopPropagation(); abrirEditar(entidad); }}
                    className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                  >
                    Editar
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleToggleActiva(entidad); }}
                    className="text-xs text-gray-500 hover:text-red-600 font-medium transition-colors"
                  >
                    {entidad.activa ? "Deshabilitar" : "Habilitar"}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Mapa */}
        <div className="flex-1 min-w-0 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
          <MapaEntidades
            entidades={entidadesFiltradas}
            entidadSeleccionada={entidadSeleccionada}
            onSeleccionar={setEntidadSeleccionada}
            onEditar={abrirEditar}
            onToggleActiva={handleToggleActiva}
          />
        </div>
      </div>

      {modalAbierto && (
        <ModalEntidadDirectorio
          entidad={entidadEditando}
          onCerrar={() => setModalAbierto(false)}
          onGuardar={handleGuardar}
        />
      )}
    </div>
  );
}
