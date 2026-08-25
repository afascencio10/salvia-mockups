import { useState } from "react";
import { entidadesPorCaso, generarEntidadesGenerico, SECTORES_ENTIDAD, ACCIONES_ADELANTADAS_POR_ENTIDAD } from "../../data/entidadesData";
import { oficios as todosLosOficios } from "../../data/oficiosData";
import Collapsible from "../Collapsible";
import ModalAgregarEntidad from "../ModalAgregarEntidad";

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

const estadoRutaColor = {
  "Activo": "bg-blue-100 text-blue-700",
  "Remitido": "bg-purple-100 text-purple-700",
  "Con barreras en gestión": "bg-red-100 text-red-700",
  "Concluido": "bg-green-100 text-green-700",
};

const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

function EntidadCard({ entidad, barrerasActivas, oficiosEntidad, onVerDetalle }) {
  const obligaciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[entidad.entidad] ?? [];
  const completadas = new Set(entidad.obligacionesCompletadas ?? []);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2.5">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${sectorColor[entidad.sector] ?? "bg-gray-100 text-gray-600"}`}>
          {entidad.sector}
        </span>
        <span className="text-sm font-semibold text-gray-800">{entidad.entidad}</span>
      </div>

      <p className="text-xs text-gray-400">
        📍 {entidad.departamento} · {entidad.ciudad} · {entidad.municipio}
      </p>

      {entidad.objetivo && (
        <p className="text-sm text-gray-600 line-clamp-2">{entidad.objetivo}</p>
      )}

      <Collapsible
        variant="card"
        title="Detalles"
        defaultOpen={false}
        badge={barrerasActivas.length > 0 ? barrerasActivas.length : null}
      >
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Barreras activas</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${barrerasActivas.length > 0 ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-500"}`}>
              {barrerasActivas.length}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Oficios con la entidad</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {oficiosEntidad.length}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Canal de activación</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {entidad.canalActivacion ?? "—"}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Estado/Momento de la Ruta</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${estadoRutaColor[entidad.estadoRuta] ?? "bg-gray-100 text-gray-600"}`}>
              {entidad.estadoRuta ?? "—"}
            </span>
          </div>
          <div>
            <span className="text-gray-500 block mb-0.5">Tiempos de respuesta esperados</span>
            {entidad.fechaLimiteRespuesta ? (
              <p className="text-xs text-gray-700">Fecha límite: {entidad.fechaLimiteRespuesta}</p>
            ) : (
              <p className="text-xs text-gray-400 italic">Sin fecha límite definida</p>
            )}
          </div>
          <div>
            <span className="text-gray-500 block mb-0.5">Última acción</span>
            {entidad.ultimaAccion ? (
              <p className="text-xs text-gray-700">
                {entidad.ultimaAccion.descripcion} <span className="text-gray-400">· {entidad.ultimaAccion.fecha}</span>
              </p>
            ) : (
              <p className="text-xs text-gray-400 italic">Sin acciones registradas</p>
            )}
          </div>
          {obligaciones.length > 0 && (
            <div>
              <span className="text-gray-500 block mb-1">
                Checklist entidad <span className="text-gray-400">({completadas.size}/{obligaciones.length} completadas)</span>
              </span>
              <ul className="space-y-1">
                {obligaciones.map((obligacion) => {
                  const completa = completadas.has(obligacion);
                  return (
                    <li key={obligacion} className="flex items-start gap-1.5">
                      <span className={`mt-0.5 flex-shrink-0 ${completa ? "text-green-600" : "text-gray-300"}`}>
                        {completa ? "✅" : "⭕"}
                      </span>
                      <span className="text-xs text-gray-700">
                        {obligacion}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
          <button
            onClick={() => onVerDetalle(entidad)}
            className="w-full text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors font-medium mt-1"
          >
            Ver Detalle →
          </button>
        </div>
      </Collapsible>
    </div>
  );
}

export default function SeccionEntidades({ casoId, barreras, onVerDetalleEntidad }) {
  const inicial = entidadesPorCaso[casoId] ?? generarEntidadesGenerico();
  const [entidades, setEntidades] = useState(inicial);
  const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);

  const [filtroSector, setFiltroSector] = useState("");
  const [filtroNombre, setFiltroNombre] = useState("");
  const [filtroConBarreras, setFiltroConBarreras] = useState("todos");

  const barrerasActivasDe = (nombreEntidad) =>
    barreras.filter((b) => b.entidad === nombreEntidad && b.estado !== "Resuelto");

  const oficiosDe = (nombreEntidad) =>
    todosLosOficios.filter((o) => o.casoId === casoId && o.barreraEntidad === nombreEntidad);

  const entidadesFiltradas = entidades.filter((e) => {
    const porSector = !filtroSector || e.sector === filtroSector;
    const porNombre = !filtroNombre || e.entidad.toLowerCase().includes(filtroNombre.toLowerCase());
    const activas = barrerasActivasDe(e.entidad).length;
    const porBarreras =
      filtroConBarreras === "todos" ? true :
      filtroConBarreras === "si" ? activas > 0 :
      activas === 0;
    return porSector && porNombre && porBarreras;
  });

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex items-end gap-3 flex-wrap">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Sector</label>
          <select
            value={filtroSector}
            onChange={(e) => setFiltroSector(e.target.value)}
            className={inputBase}
          >
            <option value="">Todos</option>
            {SECTORES_ENTIDAD.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Nombre entidad</label>
          <input
            type="text"
            value={filtroNombre}
            onChange={(e) => setFiltroNombre(e.target.value)}
            placeholder="Buscar por nombre..."
            className={inputBase}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">¿Con barreras?</label>
          <select
            value={filtroConBarreras}
            onChange={(e) => setFiltroConBarreras(e.target.value)}
            className={inputBase}
          >
            <option value="todos">Todos</option>
            <option value="si">Con barreras activas</option>
            <option value="no">Sin barreras activas</option>
          </select>
        </div>

        <button
          onClick={() => setModalAgregarAbierto(true)}
          className="ml-auto text-sm bg-violet-600 text-white rounded-lg px-3 py-2 hover:bg-violet-700 transition-colors font-medium"
        >
          + Agregar entidad
        </button>
      </div>

      {/* Lista */}
      {entidadesFiltradas.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">🏛️</p>
          <p className="text-sm">
            {entidades.length === 0
              ? "No hay entidades registradas para este caso"
              : "No hay entidades que coincidan con los filtros"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {entidadesFiltradas.map((entidad) => (
            <EntidadCard
              key={entidad.id}
              entidad={entidad}
              barrerasActivas={barrerasActivasDe(entidad.entidad)}
              oficiosEntidad={oficiosDe(entidad.entidad)}
              onVerDetalle={(e) => onVerDetalleEntidad?.(e)}
            />
          ))}
        </div>
      )}

      {/* Modal agregar */}
      {modalAgregarAbierto && (
        <ModalAgregarEntidad
          onCerrar={() => setModalAgregarAbierto(false)}
          onGuardar={(nueva) => setEntidades((prev) => [...prev, nueva])}
        />
      )}
    </div>
  );
}
