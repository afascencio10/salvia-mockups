import { useState } from "react";

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

const tareaEstadoColor = {
  "Pendiente":   "bg-gray-100 text-gray-600",
  "En proceso":  "bg-orange-100 text-orange-700",
  "Completada":  "bg-green-100 text-green-700",
};

const tipoIcono = {
  "Llamada":                      "📞",
  "Oficio a entidad":             "📄",
  "Oficio a mecanismo articulador": "📋",
  "Visita presencial":            "🚶",
  "Otra gestión":                 "🙋",
};

const TIPOS_GESTION = ["Llamada", "Visita presencial", "Oficio a entidad", "Otra gestión"];

function ModalRegistrarGestion({ onCerrar, onConfirmar }) {
  const [tipo, setTipo] = useState(TIPOS_GESTION[0]);
  const [descripcion, setDescripcion] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Registrar gestión propia</h2>
        <p className="text-sm text-gray-500 mb-5">
          Documenta una gestión que realizaste por iniciativa propia para atender esta barrera. Quedará registrada
          como tarea completada.
        </p>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de gestión</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            >
              {TIPOS_GESTION.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Descripción de la gestión</label>
            <textarea
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Visité la entidad y hablé directamente con el encargado…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
            />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
          <button
            disabled={!descripcion.trim()}
            onClick={() => onConfirmar({ tipo, descripcion: descripcion.trim() })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            Registrar como completada
          </button>
        </div>
      </div>
    </div>
  );
}

function ListaTareas({ tareas, titulo, vacia, accion }) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-3">
        <h3 className="text-sm font-semibold text-gray-700">{titulo}</h3>
        {accion}
      </div>
      {tareas.length === 0 ? (
        <p className="text-sm text-gray-400 italic">{vacia}</p>
      ) : (
        <div className="space-y-2">
          {tareas.map((tarea) => (
            <div key={tarea.id} className="flex items-start gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3">
              <span className="text-base flex-shrink-0 mt-0.5">{tipoIcono[tarea.tipo] ?? "•"}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className="text-xs font-semibold text-gray-600">{tarea.tipo}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${tareaEstadoColor[tarea.estado] ?? "bg-gray-100 text-gray-600"}`}>
                    {tarea.estado}
                  </span>
                  {tarea.iniciativaPropia && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-cyan-100 text-cyan-700">
                      Iniciativa propia
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-700 leading-snug">{tarea.descripcion}</p>
                <p className="text-xs text-gray-400 mt-1">Asignado a: {tarea.asignadoA}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TabInfoBarrera({ barrera, detalle, rol, onRegistrarGestion }) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const esEnlace = rol === "Enlace Territorial";

  const handleConfirmar = (gestion) => {
    onRegistrarGestion?.(gestion);
    setModalAbierto(false);
  };

  return (
    <div className="space-y-6">
      {/* Información general de la barrera */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Información general</h3>
        <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 space-y-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${sectorColor[barrera.sector] ?? "bg-gray-100 text-gray-600"}`}>
              {barrera.sector}
            </span>
            <span className="text-sm font-medium text-gray-700">{barrera.entidad}</span>
            {barrera.alerta && (
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                Alerta
              </span>
            )}
          </div>
          <p className="text-sm text-gray-800">{barrera.descripcion}</p>
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span>📅 Identificada el {barrera.fecha}</span>
            <span className={`font-semibold px-2.5 py-1 rounded-full border ${
              barrera.estado === "Resuelto"    ? "bg-green-100 text-green-700 border-green-200" :
              barrera.estado === "Articulando" ? "bg-orange-100 text-orange-700 border-orange-200" :
              "bg-red-100 text-red-700 border-red-200"
            }`}>
              {barrera.estado}
            </span>
          </div>
        </div>
      </div>

      {/* Tareas pendientes */}
      <ListaTareas
        tareas={detalle.tareasPendientes}
        titulo="Tareas pendientes"
        vacia="No hay tareas pendientes"
      />

      {/* Tareas completadas */}
      <ListaTareas
        tareas={detalle.tareasCompletadas}
        titulo="Tareas completadas"
        vacia="No hay tareas completadas aún"
        accion={esEnlace && (
          <button
            onClick={() => setModalAbierto(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            + Registrar gestión propia
          </button>
        )}
      />

      {modalAbierto && (
        <ModalRegistrarGestion
          onCerrar={() => setModalAbierto(false)}
          onConfirmar={handleConfirmar}
        />
      )}
    </div>
  );
}
