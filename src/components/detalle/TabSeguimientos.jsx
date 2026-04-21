export default function TabSeguimientos({ seguimientos, onReasignar, onIniciar, onVerDetalle }) {
  const ejecutados = seguimientos.filter((s) => s.ejecutado).length;
  const total = seguimientos.length;

  return (
    <div className="space-y-5">
      {/* Resumen */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
          <p className="text-xs text-gray-400">Total seguimientos</p>
          <p className="text-2xl font-bold text-gray-800 mt-0.5">{total}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3">
          <p className="text-xs text-gray-400">Ejecutados</p>
          <p className="text-2xl font-bold text-green-700 mt-0.5">{ejecutados}</p>
        </div>
        <div className="bg-orange-50 border border-orange-100 rounded-xl px-4 py-3">
          <p className="text-xs text-gray-400">Pendientes</p>
          <p className="text-2xl font-bold text-orange-600 mt-0.5">{total - ejecutados}</p>
        </div>
      </div>

      {/* Lista cronológica */}
      <div className="space-y-3">
        {seguimientos.map((seg, idx) => (
          <div
            key={seg.id}
            onClick={seg.ejecutado ? () => onVerDetalle(seg) : undefined}
            className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
              seg.ejecutado
                ? "border-green-100 bg-green-50 cursor-pointer hover:border-green-300 hover:bg-green-100"
                : "border-dashed border-gray-200 bg-white"
            }`}
          >
            {/* Indicador */}
            <div className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
              seg.ejecutado ? "bg-green-500 text-white" : "bg-gray-200 text-gray-500"
            }`}>
              {seg.ejecutado ? "✓" : idx + 1}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <p className="text-sm font-semibold text-gray-800">Seguimiento #{seg.id}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                  seg.ejecutado ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                }`}>
                  {seg.ejecutado ? "Ejecutado" : "Pendiente"}
                </span>
              </div>
              <p className="text-xs text-gray-500">
                📅 {seg.fecha} &nbsp;·&nbsp; 🕐 {seg.hora} &nbsp;·&nbsp; 👤 {seg.agente}
              </p>
              {seg.notas && (
                <p className="text-sm text-gray-600 mt-1.5 line-clamp-1">{seg.notas}</p>
              )}
            </div>

            {seg.ejecutado ? (
              <span className="flex-shrink-0 text-xs text-green-600 font-medium self-center">
                Ver detalle →
              </span>
            ) : (
              <div className="flex flex-col gap-1.5 flex-shrink-0">
                <button
                  onClick={(e) => { e.stopPropagation(); onIniciar(seg); }}
                  className="text-xs bg-violet-600 text-white rounded-lg px-2.5 py-1.5 hover:bg-violet-700 transition-colors font-medium"
                >
                  ▶ Iniciar
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); onReasignar(seg); }}
                  className="text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                >
                  🔄 Reasignar
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
