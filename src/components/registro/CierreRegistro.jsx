import BadgeRiesgo from "../BadgeRiesgo";

// R3: Cierre del Registro → Seguimiento (mockup línea 1005). Confirma que el
// Caso quedó Iniciado y enrutado, sin que el agente vuelva a digitar nada.
export default function CierreRegistro({ registro, caso, nivelLabel, puntaje, actuaciones, bitacora, remisiones, onVerExpediente, onIrCabezote }) {
  return (
    <div>
      <div className="text-center mb-6">
        <div className="inline-block p-4 bg-emerald-100 rounded-full mb-3">
          <span className="text-3xl text-emerald-600">✓</span>
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Formulario de Ingreso Registro terminado</h2>
        <p className="text-gray-500 mt-1">El Caso se enrutó al Módulo de Seguimiento sin que el agente tenga que volver a digitar la información.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6 text-sm">
        <div className="border border-gray-200 rounded-xl p-3 bg-white">
          <p className="text-xs text-gray-400">Registro de víctima</p>
          <p className="font-mono font-bold text-gray-900">{registro.idRegistro || "Pendiente"}</p>
          <p className={`text-xs ${registro.estado === "Completo" ? "text-emerald-700" : "text-amber-700"}`}>{registro.estado}</p>
        </div>
        <div className="border border-gray-200 rounded-xl p-3 bg-white">
          <p className="text-xs text-gray-400">Caso</p>
          <p className="font-mono font-bold text-gray-900">{caso.id}</p>
          <p className="text-xs text-emerald-700">{caso.estado} · en Seguimiento</p>
        </div>
        <div className="border-2 rounded-xl p-3 bg-white">
          <p className="text-xs text-gray-400">Tamizaje</p>
          <p className="font-bold text-gray-900">{nivelLabel ? <BadgeRiesgo nivel={nivelLabel} /> : "—"}</p>
          <p className="text-xs text-gray-500 mt-0.5">{puntaje} pts</p>
        </div>
        <div className="border border-gray-200 rounded-xl p-3 bg-white">
          <p className="text-xs text-gray-400">Origen</p>
          <p className="font-semibold text-gray-900">{caso.canal}</p>
          <p className="text-xs font-mono text-gray-500">{caso.origenReporte || "—"}</p>
        </div>
      </div>

      <h4 className="font-bold text-gray-700 text-sm uppercase mb-2">Actuaciones generadas en el Módulo de Seguimiento</h4>
      <div className="border border-gray-200 rounded-xl overflow-hidden mb-5 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-3 py-2">Acción</th>
              <th className="px-3 py-2">Responsable</th>
              <th className="px-3 py-2">Fecha</th>
              <th className="px-3 py-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {actuaciones.map((a, i) => (
              <tr key={i} className="border-t border-gray-100">
                <td className="px-3 py-2">{a.accion}</td>
                <td className="px-3 py-2 text-xs">{a.responsable}</td>
                <td className="px-3 py-2 text-xs font-mono">{a.fecha}</td>
                <td className="px-3 py-2">
                  <span className="text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">{a.estado}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="border border-gray-200 rounded-xl p-4 bg-white">
          <h4 className="font-bold text-gray-700 text-sm mb-2">Bitácora del Caso · primera entrada</h4>
          <p className="text-xs text-gray-400">{bitacora.ts} · {bitacora.agente}</p>
          <p className="text-sm text-gray-700 mt-1">{bitacora.texto}</p>
        </div>
        <div className="border border-gray-200 rounded-xl p-4 bg-white">
          <h4 className="font-bold text-gray-700 text-sm mb-2">Remisiones a procesos especializados</h4>
          {!remisiones.length ? (
            <p className="text-sm text-gray-400">Sin remisiones.</p>
          ) : (
            remisiones.map((r, i) => (
              <div key={i} className="flex justify-between items-center text-sm border-b border-gray-100 py-1.5 last:border-0">
                <span>{r}</span>
                <span className="text-xs text-blue-700">Pendiente</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={onVerExpediente} className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2 rounded-lg font-medium transition-colors">
          Ver Expediente de víctima
        </button>
        <button onClick={onIrCabezote} className="px-5 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
          Ir al Cabezote de búsqueda
        </button>
      </div>
    </div>
  );
}
