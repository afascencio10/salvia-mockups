const tipoConfig = {
  "Registro del caso": { color: "bg-violet-500", icono: "📋", badge: "bg-violet-100 text-violet-700" },
  "Seguimiento ejecutado": { color: "bg-green-500", icono: "📞", badge: "bg-green-100 text-green-700" },
  "Remisiones a equipos Salvia": { color: "bg-blue-500", icono: "↗️", badge: "bg-blue-100 text-blue-700" },
  "Identificación de barreras": { color: "bg-orange-500", icono: "⚠️", badge: "bg-orange-100 text-orange-700" },
  "Reasignación del caso": { color: "bg-yellow-500", icono: "🔄", badge: "bg-yellow-100 text-yellow-700" },
  "Reasignación de un seguimiento": { color: "bg-yellow-400", icono: "🔀", badge: "bg-yellow-100 text-yellow-600" },
  "Cierre del caso": { color: "bg-gray-500", icono: "🔒", badge: "bg-gray-100 text-gray-700" },
};

export default function TabTimeline({ timeline }) {
  return (
    <div className="relative">
      {/* Línea vertical */}
      <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-100" />

      <div className="space-y-5">
        {timeline.map((evento) => {
          const config = tipoConfig[evento.tipo] ?? { color: "bg-gray-400", icono: "•", badge: "bg-gray-100 text-gray-600" };
          return (
            <div key={evento.id} className="relative flex items-start gap-4 pl-1">
              {/* Dot */}
              <div className={`relative z-10 w-9 h-9 rounded-full ${config.color} flex items-center justify-center text-sm flex-shrink-0 shadow-sm`}>
                {config.icono}
              </div>

              {/* Contenido */}
              <div className="flex-1 bg-white border border-gray-100 rounded-xl px-4 py-3 shadow-sm">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${config.badge}`}>
                    {evento.tipo}
                  </span>
                  <span className="text-xs text-gray-400 whitespace-nowrap">{evento.fecha}</span>
                </div>
                <p className="text-sm text-gray-700 mt-1">{evento.descripcion}</p>
                <p className="text-xs text-gray-400 mt-1.5">👤 {evento.agente}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
