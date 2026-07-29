import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  DUPLAS as DUPLAS_INICIALES,
  PSICOLOGAS,
  TRABAJADORAS_SOCIALES,
} from "../data/remisionesPsicosocialData";

function ModalDupla({ dupla, duplasBloqueadas, onConfirmar, onCerrar }) {
  const esEdicion = !!dupla;

  const [nombre, setNombre]       = useState(dupla?.nombre ?? "");
  const [psicologaId, setPsi]     = useState(dupla?.psicologa?.id ?? "");
  const [tsId, setTs]             = useState(dupla?.trabajadoraSocial?.id ?? "");

  // IDs ya usados en otras duplas (excluye la dupla que se edita)
  const psiOcupadas = new Set(duplasBloqueadas.filter((b) => b.id !== dupla?.id).map((b) => b.psicologa.id));
  const tsOcupadas  = new Set(duplasBloqueadas.filter((b) => b.id !== dupla?.id).map((b) => b.trabajadoraSocial.id));

  const psicologasDisponibles     = PSICOLOGAS.filter((p) => !psiOcupadas.has(p.id));
  const trabajadorasDisponibles   = TRABAJADORAS_SOCIALES.filter((t) => !tsOcupadas.has(t.id));

  const puedeConfirmar = nombre.trim() && psicologaId && tsId;

  const handleConfirmar = () => {
    const psicologa        = PSICOLOGAS.find((p) => p.id === psicologaId);
    const trabajadoraSocial = TRABAJADORAS_SOCIALES.find((t) => t.id === tsId);
    onConfirmar({ id: dupla?.id, nombre: nombre.trim(), psicologa, trabajadoraSocial });
  };

  const selectBase = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">
          {esEdicion ? "Editar dupla" : "Nueva dupla"}
        </h2>
        <p className="text-sm text-gray-500 mb-5">
          Cada profesional solo puede pertenecer a una dupla a la vez.
        </p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nombre de la dupla</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Dupla 5"
              className={selectBase}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Psicóloga</label>
            <select value={psicologaId} onChange={(e) => setPsi(e.target.value)} className={selectBase}>
              <option value="">Seleccionar psicóloga…</option>
              {psicologasDisponibles.map((p) => (
                <option key={p.id} value={p.id}>{p.nombre}</option>
              ))}
              {dupla?.psicologa && psiOcupadas.has(dupla.psicologa.id) === false && psicologasDisponibles.every((p) => p.id !== dupla.psicologa.id) && (
                <option value={dupla.psicologa.id}>{dupla.psicologa.nombre}</option>
              )}
            </select>
            {psicologasDisponibles.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">Todas las psicólogas están asignadas a una dupla.</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Trabajadora Social</label>
            <select value={tsId} onChange={(e) => setTs(e.target.value)} className={selectBase}>
              <option value="">Seleccionar trabajadora social…</option>
              {trabajadorasDisponibles.map((t) => (
                <option key={t.id} value={t.id}>{t.nombre}</option>
              ))}
            </select>
            {trabajadorasDisponibles.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">Todas las trabajadoras sociales están asignadas a una dupla.</p>
            )}
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            onClick={onCerrar}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            disabled={!puedeConfirmar}
            onClick={handleConfirmar}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            {esEdicion ? "Guardar cambios" : "Crear dupla"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalConfirmarEliminar({ dupla, tieneRemisionesActivas, onConfirmar, onCerrar }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Eliminar dupla</h2>
        {tieneRemisionesActivas ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2.5 mb-5">
            <p className="text-sm font-medium text-amber-800 mb-1">No es posible eliminar esta dupla</p>
            <p className="text-xs text-amber-700">
              <span className="font-medium">{dupla.nombre}</span> tiene casos activos asignados.
              Reasigna o cierra esos casos antes de eliminar la dupla.
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500 mb-5">
            ¿Estás seguro de que deseas eliminar <span className="font-medium text-gray-800">{dupla.nombre}</span>?
            Esta acción libera a sus miembros para ser asignados a otra dupla.
          </p>
        )}
        <div className="flex gap-2 justify-end">
          <button
            onClick={onCerrar}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            {tieneRemisionesActivas ? "Cerrar" : "Cancelar"}
          </button>
          {!tieneRemisionesActivas && (
            <button
              onClick={onConfirmar}
              className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors"
            >
              Eliminar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AdministrarDuplas() {
  const navigate = useNavigate();
  const [duplas, setDuplas]               = useState(DUPLAS_INICIALES);
  const [modalCrear, setModalCrear]       = useState(false);
  const [duplaAEditar, setDuplaAEditar]   = useState(null);
  const [duplaAEliminar, setDuplaAEliminar] = useState(null);

  const psiOcupadas = new Set(duplas.map((d) => d.psicologa.id));
  const tsOcupadas  = new Set(duplas.map((d) => d.trabajadoraSocial.id));
  const psiLibres   = PSICOLOGAS.filter((p) => !psiOcupadas.has(p.id));
  const tsLibres    = TRABAJADORAS_SOCIALES.filter((t) => !tsOcupadas.has(t.id));

  const handleCrear = ({ nombre, psicologa, trabajadoraSocial }) => {
    const nueva = {
      id: `dupla-${Date.now()}`,
      nombre,
      psicologa,
      trabajadoraSocial,
    };
    setDuplas((prev) => [...prev, nueva]);
    setModalCrear(false);
  };

  const handleEditar = ({ id, nombre, psicologa, trabajadoraSocial }) => {
    setDuplas((prev) =>
      prev.map((d) => d.id === id ? { ...d, nombre, psicologa, trabajadoraSocial } : d)
    );
    setDuplaAEditar(null);
  };

  const handleEliminar = () => {
    setDuplas((prev) => prev.filter((d) => d.id !== duplaAEliminar.id));
    setDuplaAEliminar(null);
  };

  const puedaCrear = psiLibres.length > 0 && tsLibres.length > 0;

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
        <button
          onClick={() => navigate("/remisiones-psicosocial")}
          className="flex items-center gap-1 hover:text-violet-600 transition-colors"
        >
          ← Remisiones Psicosocial
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium">Administrar duplas</span>
      </div>

      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Administrar duplas</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Cada profesional puede pertenecer a una sola dupla a la vez.
          </p>
        </div>
        <button
          onClick={() => setModalCrear(true)}
          disabled={!puedaCrear}
          title={!puedaCrear ? "No hay profesionales disponibles para formar una nueva dupla" : undefined}
          className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          + Nueva dupla
        </button>
      </div>

      {/* Disponibilidad */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Psicólogas</p>
          <div className="space-y-2">
            {PSICOLOGAS.map((p) => {
              const ocupada = psiOcupadas.has(p.id);
              const dupla = duplas.find((d) => d.psicologa.id === p.id);
              return (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">
                    {p.nombre.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 truncate">{p.nombre}</p>
                    {ocupada && <p className="text-xs text-gray-400 truncate">{dupla?.nombre}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${
                    ocupada
                      ? "bg-violet-100 text-violet-700 border-violet-200"
                      : "bg-green-100 text-green-700 border-green-200"
                  }`}>
                    {ocupada ? "En dupla" : "Disponible"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Trabajadoras Sociales</p>
          <div className="space-y-2">
            {TRABAJADORAS_SOCIALES.map((t) => {
              const ocupada = tsOcupadas.has(t.id);
              const dupla = duplas.find((d) => d.trabajadoraSocial.id === t.id);
              return (
                <div key={t.id} className="flex items-center gap-3">
                  <div className="w-7 h-7 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-xs font-bold flex-shrink-0">
                    {t.nombre.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800 truncate">{t.nombre}</p>
                    {ocupada && <p className="text-xs text-gray-400 truncate">{dupla?.nombre}</p>}
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${
                    ocupada
                      ? "bg-violet-100 text-violet-700 border-violet-200"
                      : "bg-green-100 text-green-700 border-green-200"
                  }`}>
                    {ocupada ? "En dupla" : "Disponible"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lista de duplas */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Duplas activas <span className="text-violet-600">({duplas.length})</span>
          </p>
        </div>

        {duplas.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            No hay duplas configuradas. Crea una nueva dupla.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {duplas.map((d) => {
              const tieneRemisionesActivas = d.id === "dupla-1" || d.id === "dupla-2";
              return (
              <div key={d.id} className="px-5 py-4 flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 font-bold text-sm flex-shrink-0 border border-violet-100">
                  {d.nombre.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <p className="font-semibold text-gray-900 text-sm">{d.nombre}</p>
                    {tieneRemisionesActivas && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200 font-medium">
                        Casos activos
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-[10px] font-bold flex-shrink-0">
                        {d.psicologa.nombre.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs text-gray-800">{d.psicologa.nombre}</p>
                        <p className="text-[10px] text-gray-400">Psicóloga</p>
                      </div>
                    </div>
                    <span className="text-gray-300 text-sm">+</span>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-[10px] font-bold flex-shrink-0">
                        {d.trabajadoraSocial.nombre.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xs text-gray-800">{d.trabajadoraSocial.nombre}</p>
                        <p className="text-[10px] text-gray-400">Trabajadora Social</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => setDuplaAEditar(d)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => setDuplaAEliminar(d)}
                    disabled={tieneRemisionesActivas}
                    title={tieneRemisionesActivas ? "Esta dupla tiene casos activos asignados" : ""}
                    className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                      tieneRemisionesActivas
                        ? "border-gray-200 text-gray-400 opacity-40 cursor-not-allowed"
                        : "border-red-200 text-red-600 hover:bg-red-50"
                    }`}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {modalCrear && (
        <ModalDupla
          dupla={null}
          duplasBloqueadas={duplas}
          onConfirmar={handleCrear}
          onCerrar={() => setModalCrear(false)}
        />
      )}

      {duplaAEditar && (
        <ModalDupla
          dupla={duplaAEditar}
          duplasBloqueadas={duplas}
          onConfirmar={handleEditar}
          onCerrar={() => setDuplaAEditar(null)}
        />
      )}

      {duplaAEliminar && (
        <ModalConfirmarEliminar
          dupla={duplaAEliminar}
          tieneRemisionesActivas={duplaAEliminar.id === "dupla-1" || duplaAEliminar.id === "dupla-2"}
          onConfirmar={handleEliminar}
          onCerrar={() => setDuplaAEliminar(null)}
        />
      )}
    </div>
  );
}
