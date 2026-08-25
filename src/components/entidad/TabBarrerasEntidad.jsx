import { useState } from "react";
import ModalArticularTarea from "../ModalArticularTarea";

const estadoColor = {
  Articulando: "bg-orange-100 text-orange-700 border-orange-200",
  Activo:      "bg-red-100 text-red-700 border-red-200",
  Resuelto:    "bg-green-100 text-green-700 border-green-200",
};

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

export default function TabBarrerasEntidad({ entidad, barreras, onVerDetalleBarrera }) {
  const [tareaActiva, setTareaActiva] = useState(null);
  const [barreraDeTareaActiva, setBarreraDeTareaActiva] = useState(null);

  const barrerasEntidad = barreras.filter((b) => b.entidad === entidad.entidad);

  const porEstado = {
    Articulando: barrerasEntidad.filter((b) => b.estado === "Articulando"),
    Activo:      barrerasEntidad.filter((b) => b.estado === "Activo"),
    Resuelto:    barrerasEntidad.filter((b) => b.estado === "Resuelto"),
  };

  return (
    <div className="space-y-6">
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3">
          <p className="text-xs text-orange-500 font-medium">Articulando</p>
          <p className="text-2xl font-bold text-orange-700 mt-0.5">{porEstado.Articulando.length}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
          <p className="text-xs text-red-500 font-medium">Activo</p>
          <p className="text-2xl font-bold text-red-700 mt-0.5">{porEstado.Activo.length}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3">
          <p className="text-xs text-green-500 font-medium">Resuelto</p>
          <p className="text-2xl font-bold text-green-700 mt-0.5">{porEstado.Resuelto.length}</p>
        </div>
      </div>

      {/* Lista */}
      {barrerasEntidad.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">✓</p>
          <p className="text-sm">No se han identificado barreras con esta entidad</p>
        </div>
      ) : (
        <div className="space-y-3">
          {barrerasEntidad.map((barrera) => (
            <div key={barrera.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              {/* Cabecera */}
              <div className="flex items-start gap-3 p-4">
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${sectorColor[barrera.sector] ?? "bg-gray-100 text-gray-600"}`}>
                      {barrera.sector}
                    </span>
                    {barrera.alerta && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200">
                        Alerta
                      </span>
                    )}
                  </div>

                  {/* Descripción */}
                  <p className="text-sm text-gray-800">{barrera.descripcion}</p>
                  <p className="text-xs text-gray-400">📅 {barrera.fecha}</p>
                </div>

                {/* Estado + acción */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => onVerDetalleBarrera?.(barrera)}
                    className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                  >
                    Ver detalle →
                  </button>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${estadoColor[barrera.estado] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
                    {barrera.estado}
                  </span>
                </div>
              </div>

              {/* Tareas */}
              {barrera.tareas?.length > 0 && (
                <div className="border-t border-gray-100 bg-gray-50 px-4 py-3 space-y-2">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Tareas pendientes
                  </p>
                  {barrera.tareas.map((tarea) => (
                    <div key={tarea.id} className="flex items-start gap-3 text-xs text-gray-600">
                      <span className={`flex-shrink-0 px-2 py-0.5 rounded-full font-medium ${tareaEstadoColor[tarea.estado] ?? "bg-gray-100 text-gray-600"}`}>
                        {tarea.estado}
                      </span>
                      <div className="flex-1 min-w-0">
                        {tarea.tipo && (
                          <p className="font-semibold text-gray-500 mb-0.5">{tarea.tipo}</p>
                        )}
                        <p className="text-gray-800">{tarea.descripcion}</p>
                        <p className="text-gray-400 mt-0.5">Asignado a: {tarea.asignadoA}</p>
                      </div>
                      <button
                        onClick={() => { setTareaActiva(tarea); setBarreraDeTareaActiva(barrera); }}
                        className="flex-shrink-0 text-xs bg-violet-600 text-white px-2.5 py-1 rounded-lg hover:bg-violet-700 transition-colors font-medium"
                      >
                        Articular
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal articular tarea */}
      {tareaActiva && barreraDeTareaActiva && (
        <ModalArticularTarea
          tarea={tareaActiva}
          barrera={barreraDeTareaActiva}
          onCerrar={() => { setTareaActiva(null); setBarreraDeTareaActiva(null); }}
          onGuardar={() => { setTareaActiva(null); setBarreraDeTareaActiva(null); }}
        />
      )}
    </div>
  );
}
