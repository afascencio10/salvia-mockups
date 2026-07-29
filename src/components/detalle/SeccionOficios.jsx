import { useState } from "react";
import { oficios as todosLosOficios, ESTADOS_OFICIO } from "../../data/oficiosData";
import ModalDetalleOficio from "../ModalDetalleOficio";

const CHIPS_TEMA = [
  { id: "barreras",   label: "Barreras",                  disabled: false },
  { id: "medidas",    label: "Medidas de Emergencia",      disabled: true },
  { id: "psicosocial", label: "Apoyo Psicosocial",         disabled: true },
  { id: "economica",  label: "Estabilización Económica",  disabled: true },
];

const estadoColor = {
  "Por proyectar":               "bg-gray-100 text-gray-600",
  "En corrección (proyección)":  "bg-orange-100 text-orange-700",
  "Para revisar":                "bg-blue-100 text-blue-700",
  "En aprobación jurídica":      "bg-purple-100 text-purple-700",
  "Para corregir (Notificaciones)": "bg-orange-100 text-orange-700",
  "Para radicar":                "bg-amber-100 text-amber-700",
  "Radicado":                    "bg-teal-100 text-teal-700",
  "Respondido":                  "bg-green-100 text-green-700",
};

const prioridadColor = {
  Alta: "bg-red-100 text-red-700",
};

function OficioCard({ oficio, onClick }) {
  return (
    <button
      onClick={onClick}
      className="text-left bg-white border border-gray-200 rounded-xl p-4 space-y-2 hover:border-violet-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 min-w-0">
          <span className="flex-shrink-0">📄</span>
          <span className="truncate">{oficio.barreraEntidad}</span>
        </span>
        <span className={`flex-shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full ${estadoColor[oficio.estado] ?? "bg-gray-100 text-gray-600"}`}>
          {oficio.estado.toUpperCase()}
        </span>
      </div>

      <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${prioridadColor[oficio.prioridad] ?? "bg-gray-100 text-gray-500"}`}>
        {oficio.prioridad?.toUpperCase()}
      </span>

      {oficio.asunto && (
        <p className="text-sm text-gray-600 line-clamp-2">{oficio.asunto}</p>
      )}

      {oficio.rutaKoffan && (
        <p className="flex items-center gap-1.5 text-xs text-violet-600 truncate">
          <span>📄</span>
          <span className="truncate underline">{oficio.rutaKoffan}</span>
        </p>
      )}

      <p className="text-xs text-gray-400">{oficio.fecha}</p>
    </button>
  );
}

export default function SeccionOficios({ casoId, entidadNombre, barreras, onVerDetalleBarrera }) {
  const [busqueda, setBusqueda] = useState("");
  const [temaActivo, setTemaActivo] = useState("barreras");
  const [filtroEstado, setFiltroEstado] = useState("");
  const [oficioSeleccionado, setOficioSeleccionado] = useState(null);

  const oficiosDelCaso = todosLosOficios.filter(
    (o) => o.casoId === casoId && (!entidadNombre || o.barreraEntidad === entidadNombre)
  );

  const oficiosFiltrados = oficiosDelCaso.filter((o) => {
    const q = busqueda.trim().toLowerCase();
    const porBusqueda =
      !q ||
      o.barreraEntidad?.toLowerCase().includes(q) ||
      o.rutaKoffan?.toLowerCase().includes(q) ||
      o.asunto?.toLowerCase().includes(q);
    const porEstado = !filtroEstado || o.estado === filtroEstado;
    return porBusqueda && porEstado;
  });

  const barreraDeOficio = (oficio) =>
    barreras.find((b) => b.entidad === oficio.barreraEntidad && b.descripcion === oficio.barreraDescripcion);

  return (
    <div className="space-y-4">
      {/* Buscador */}
      <input
        type="text"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        placeholder="Buscar por entidad, ruta o asunto..."
        className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
      />

      {/* Chips + estado */}
      <div className="flex items-center gap-2 flex-wrap">
        {CHIPS_TEMA.map((chip) => (
          <button
            key={chip.id}
            type="button"
            disabled={chip.disabled}
            onClick={() => !chip.disabled && setTemaActivo(chip.id)}
            title={chip.disabled ? "Disponible próximamente" : undefined}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${
              chip.disabled
                ? "border-gray-100 text-gray-300 cursor-not-allowed"
                : temaActivo === chip.id
                ? "bg-violet-600 border-violet-600 text-white"
                : "border-gray-200 text-gray-600 hover:border-violet-300"
            }`}
          >
            {chip.label}
          </button>
        ))}

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="ml-auto text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
        >
          <option value="">Todos los estados</option>
          {ESTADOS_OFICIO.map((e) => <option key={e} value={e}>{e}</option>)}
        </select>
      </div>

      {/* Grid */}
      {oficiosFiltrados.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">📄</p>
          <p className="text-sm">
            {oficiosDelCaso.length === 0
              ? "No hay oficios registrados para este caso"
              : "No hay oficios que coincidan con los filtros"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {oficiosFiltrados.map((oficio) => (
            <OficioCard
              key={oficio.id}
              oficio={oficio}
              onClick={() => setOficioSeleccionado(oficio)}
            />
          ))}
        </div>
      )}

      {/* Modal detalle */}
      {oficioSeleccionado && (
        <ModalDetalleOficio
          oficio={oficioSeleccionado}
          barrera={barreraDeOficio(oficioSeleccionado)}
          onCerrar={() => setOficioSeleccionado(null)}
          onVerBarrera={onVerDetalleBarrera}
        />
      )}
    </div>
  );
}
