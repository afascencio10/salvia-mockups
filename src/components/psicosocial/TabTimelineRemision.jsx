export default function TabTimelineRemision({ timeline }) {
  const ordenado = [...timeline].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

  if (ordenado.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl py-12 text-center text-gray-400 text-sm shadow-sm">
        No hay eventos registrados aún.
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Línea vertical */}
      <div className="absolute left-3.5 top-2 bottom-2 w-px bg-gray-200" />

      <div className="space-y-5">
        {ordenado.map((ev) => (
          <div key={ev.id} className="flex gap-4 relative">
            {/* Dot */}
            <div className={`w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center z-10 ${ev.color}`}>
              <div className="w-2 h-2 rounded-full bg-white" />
            </div>

            {/* Contenido */}
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2 mb-1">
                <p className="font-semibold text-gray-800 text-sm">{ev.tipo}</p>
                <span className="text-xs text-gray-400 flex-shrink-0">{ev.fecha}</span>
              </div>
              <p className="text-sm text-gray-600">{ev.descripcion}</p>
              {ev.agente && (
                <p className="text-xs text-gray-400 mt-1.5">{ev.agente}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
