import { useState } from "react";

const estadoTarea = {
  "Completada": "bg-green-100 text-green-700 border-green-200",
  "Pendiente":  "bg-yellow-100 text-yellow-700 border-yellow-200",
};

function ModalContactarVictima({ onCerrar, onConfirmar }) {
  const [resultado, setResultado] = useState(null);
  const [fecha, setFecha] = useState("");
  const [nota, setNota] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Contactar víctima por Medidas</h2>
        <p className="text-sm text-gray-500 mb-5">Registra el resultado del contacto con la víctima.</p>
        <div className="flex gap-3 mb-5">
          {[["exitoso","✓ Contacto exitoso","border-green-500 bg-green-50 text-green-700"],["fallido","✕ Intento fallido","border-red-400 bg-red-50 text-red-700"]].map(([val, label, active]) => (
            <button key={val} onClick={() => setResultado(val)}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === val ? active : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha del contacto</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {resultado === "exitoso" ? "Notas del contacto" : "Motivo / observación"}
            </label>
            <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3}
              placeholder={resultado === "exitoso" ? "Ej: Víctima acepta el traslado para el día…" : "Ej: No contesta, fuera de área de cobertura…"}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!resultado || !fecha} onClick={() => onConfirmar({ resultado, fecha, nota })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${resultado === "fallido" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaContactarVictima({ esAgenteMedidas }) {
  const [estado, setEstado] = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modal, setModal] = useState(false);

  const handleConfirmar = (data) => { setResultado(data); setEstado("Completada"); setModal(false); };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">📞</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Contactar víctima por Medidas</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${resultado.resultado === "exitoso" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}`}>
                {resultado.resultado === "exitoso" ? "✓ Exitoso" : "✕ Fallido"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">Establecer contacto con la víctima para coordinar las medidas de emergencia.</p>
          {resultado?.notas && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.notas}"</p>}
          <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Agente de Medidas"}</p>
        </div>
        {esAgenteMedidas && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Registrar
          </button>
        )}
      </div>
      {modal && <ModalContactarVictima onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

function ModalGestionarTerritorio({ onCerrar, onConfirmar }) {
  const [fecha, setFecha] = useState("");
  const [acciones, setAcciones] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Gestionar medida en territorio</h2>
        <p className="text-sm text-gray-500 mb-5">Registra las acciones realizadas en campo para ejecutar la medida.</p>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha de gestión</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Acciones realizadas</label>
            <textarea value={acciones} onChange={(e) => setAcciones(e.target.value)} rows={4}
              placeholder="Describe las acciones: coordinación con albergue, traslado, entrega de kits, etc."
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!fecha || !acciones.trim()} onClick={() => onConfirmar({ fecha, acciones })}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40">
            Guardar gestión
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaGestionarTerritorio({ esEnlace }) {
  const [estado, setEstado] = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modal, setModal] = useState(false);

  const handleConfirmar = (data) => { setResultado(data); setEstado("Completada"); setModal(false); };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">🗺️</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Gestionar medida en territorio</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">Coordinar y ejecutar la medida de emergencia en campo.</p>
          {resultado?.acciones && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.acciones}"</p>}
          <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Enlace Territorial"}</p>
        </div>
        {esEnlace && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Registrar
          </button>
        )}
      </div>
      {modal && <ModalGestionarTerritorio onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

function ModalAprobarMedidas({ remision, onCerrar, onConfirmar }) {
  const [decision, setDecision] = useState(null);
  const [nota, setNota] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Aprobar medidas de emergencia</h2>
        <p className="text-sm text-gray-500 mb-4">Revisa las medidas solicitadas y decide si se aprueban.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-5">
          <p className="text-xs font-medium text-gray-500 mb-2">Medidas solicitadas</p>
          <div className="flex flex-wrap gap-1.5">
            {remision.medidasSolicitadas.map((m) => (
              <span key={m} className="text-xs px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">{m}</span>
            ))}
          </div>
        </div>
        <div className="flex gap-3 mb-5">
          {[["aprobada","✓ Aprobar","border-green-500 bg-green-50 text-green-700"],["rechazada","✕ Rechazar","border-red-400 bg-red-50 text-red-700"]].map(([val, label, active]) => (
            <button key={val} onClick={() => { setDecision(val); setNota(""); }}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${decision === val ? active : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="mb-5">
          <label className="block text-xs font-medium text-gray-700 mb-1">
            {decision === "rechazada" ? "Motivo de rechazo *" : "Observaciones (opcional)"}
          </label>
          <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3}
            placeholder={decision === "rechazada" ? "Explica por qué no se aprueban las medidas…" : "Ej: Se autoriza albergue Comunidad de Vida…"}
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
        </div>
        {decision === "aprobada" && (
          <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3 mb-5 text-sm text-green-700">
            Al aprobar, se enviará una notificación a Cruz Roja con los detalles de las medidas.
          </div>
        )}
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!decision || (decision === "rechazada" && !nota.trim())} onClick={() => onConfirmar({ decision, nota })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${decision === "rechazada" ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}>
            {decision === "rechazada" ? "Rechazar medidas" : "Aprobar y notificar Cruz Roja"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaAprobarMedidas({ esSupervisor, remision }) {
  const [estado, setEstado] = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modal, setModal] = useState(false);

  const handleConfirmar = (data) => { setResultado(data); setEstado("Completada"); setModal(false); };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">✅</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Aprobar medidas de emergencia</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${resultado.decision === "aprobada" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}`}>
                {resultado.decision === "aprobada" ? "✓ Aprobada" : "✕ Rechazada"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">Revisar y aprobar las medidas. Al aprobar se notifica a Cruz Roja.</p>
          {resultado?.nota && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.nota}"</p>}
          <p className="text-xs text-gray-400">Supervisor de Medidas</p>
        </div>
        {esSupervisor && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Revisar
          </button>
        )}
      </div>
      {modal && <ModalAprobarMedidas remision={remision} onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

function ModalMarcarOtorgada({ remision, onCerrar, onConfirmar }) {
  const [fecha, setFecha] = useState("");
  const [comentarios, setComentarios] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Marcar medidas como otorgadas</h2>
        <p className="text-sm text-gray-500 mb-4">Confirma que las medidas fueron entregadas a la víctima.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-5">
          <p className="text-xs font-medium text-gray-500 mb-2">Medidas aprobadas</p>
          <div className="flex flex-wrap gap-1.5">
            {remision.medidasSolicitadas.map((m) => (
              <span key={m} className="text-xs px-2 py-0.5 rounded-full border bg-emerald-50 text-emerald-700 border-emerald-200 font-medium">{m}</span>
            ))}
          </div>
        </div>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha de otorgamiento</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Comentarios</label>
            <textarea value={comentarios} onChange={(e) => setComentarios(e.target.value)} rows={3}
              placeholder="Ej: Medidas entregadas en punto de atención norte. Beneficiaria recibió kit completo…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!fecha} onClick={() => onConfirmar({ fecha, comentarios })}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40">
            Marcar como otorgada
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaMarcarOtorgada({ esCruzRoja, remision }) {
  const [estado, setEstado] = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modal, setModal] = useState(false);

  const handleConfirmar = (data) => { setResultado(data); setEstado("Completada"); setModal(false); };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">🤝</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Marcar medidas como otorgadas</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
            {resultado && <span className="text-xs px-2 py-0.5 rounded-full border font-medium bg-emerald-100 text-emerald-700 border-emerald-200">✓ Otorgada</span>}
          </div>
          <p className="text-xs text-gray-500 mb-1">Confirmar que las medidas aprobadas fueron entregadas a la víctima.</p>
          {resultado?.comentarios && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.comentarios}"</p>}
          <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Operador Cruz Roja"}</p>
        </div>
        {esCruzRoja && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Registrar
          </button>
        )}
      </div>
      {modal && <ModalMarcarOtorgada remision={remision} onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

export default function TabTareasMedida({ remision, rol }) {
  const esAgenteMedidas = rol === "Agente Medidas";
  const esEnlace        = rol === "Enlace Territorial";
  const esSupervisor    = rol === "Supervisor Medidas";
  const esCruzRoja      = rol === "Cruz Roja";

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Ciclo de gestión de la medida</p>
      <TareaContactarVictima esAgenteMedidas={esAgenteMedidas} />
      <TareaGestionarTerritorio esEnlace={esEnlace} />
      <TareaAprobarMedidas esSupervisor={esSupervisor} remision={remision} />
      <TareaMarcarOtorgada esCruzRoja={esCruzRoja} remision={remision} />
    </div>
  );
}
