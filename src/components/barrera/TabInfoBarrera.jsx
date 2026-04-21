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
};

function ListaTareas({ tareas, titulo, vacia }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{titulo}</h3>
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

export default function TabInfoBarrera({ barrera, detalle }) {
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
      />
    </div>
  );
}
