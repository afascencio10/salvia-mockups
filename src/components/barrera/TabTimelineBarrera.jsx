const tipoConfig = {
  "Barrera identificada":         { color: "bg-orange-500",  icono: "⚠️", badge: "bg-orange-100 text-orange-700" },
  "Llamada a entidad":            { color: "bg-blue-500",    icono: "📞", badge: "bg-blue-100 text-blue-700" },
  "Alerta generada":              { color: "bg-red-500",     icono: "🚨", badge: "bg-red-100 text-red-700" },
  "Oficio proyectado":            { color: "bg-violet-500",  icono: "📄", badge: "bg-violet-100 text-violet-700" },
  "Oficio en revisión":           { color: "bg-yellow-500",  icono: "🔍", badge: "bg-yellow-100 text-yellow-700" },
  "Oficio aprobado":              { color: "bg-green-500",   icono: "✅", badge: "bg-green-100 text-green-700" },
  "Oficio radicado":              { color: "bg-teal-500",    icono: "📬", badge: "bg-teal-100 text-teal-700" },
  "Oficio a mecanismo articulador": { color: "bg-purple-500", icono: "📋", badge: "bg-purple-100 text-purple-700" },
  "Enlace territorial activado":  { color: "bg-cyan-500",    icono: "🗺️", badge: "bg-cyan-100 text-cyan-700" },
  "Gestión propia registrada":    { color: "bg-cyan-600",    icono: "🙋", badge: "bg-cyan-100 text-cyan-700" },
  "Barrera resuelta":             { color: "bg-green-600",   icono: "✓",  badge: "bg-green-100 text-green-800" },
  "Barrera cerrada":              { color: "bg-gray-500",    icono: "🔒", badge: "bg-gray-100 text-gray-700" },
};

export default function TabTimelineBarrera({ timeline }) {
  if (timeline.length === 0) {
    return <p className="text-sm text-gray-400 italic text-center py-8">No hay eventos registrados aún</p>;
  }

  return (
    <div className="relative">
      <div className="absolute left-[19px] top-0 bottom-0 w-0.5 bg-gray-100" />
      <div className="space-y-5">
        {timeline.map((evento) => {
          const config = tipoConfig[evento.tipo] ?? { color: "bg-gray-400", icono: "•", badge: "bg-gray-100 text-gray-600" };
          return (
            <div key={evento.id} className="relative flex items-start gap-4 pl-1">
              <div className={`relative z-10 w-9 h-9 rounded-full ${config.color} flex items-center justify-center text-sm flex-shrink-0 shadow-sm`}>
                {config.icono}
              </div>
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
