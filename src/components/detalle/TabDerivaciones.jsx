import { useState } from "react";

const estadoColor = {
  Activo:       "bg-blue-100 text-blue-700",
  "En proceso": "bg-yellow-100 text-yellow-700",
  Completado:   "bg-green-100 text-green-700",
  Articulando:  "bg-orange-100 text-orange-700",
  Resuelto:     "bg-gray-100 text-gray-600",
};

const BadgeEstadoDerivacion = ({ estado }) => (
  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${estadoColor[estado] ?? "bg-gray-100 text-gray-600"}`}>
    {estado}
  </span>
);

const headerColor = {
  "Medidas de Emergencia":         "bg-red-50   border-red-200   text-red-800",
  "Psicosocial":                   "bg-blue-50  border-blue-200  text-blue-800",
  "Estabilización Socioeconómica": "bg-green-50 border-green-200 text-green-800",
};

const countColor = {
  "Medidas de Emergencia":         "text-red-400",
  "Psicosocial":                   "text-blue-400",
  "Estabilización Socioeconómica": "text-green-400",
};

const ESTADOS_ACTIVOS = new Set(["Activo", "En proceso", "Articulando"]);

function ModalExtenderMedida({ item, onConfirmar, onCerrar }) {
  const [motivo, setMotivo]     = useState("");
  const [fechaNueva, setFecha]  = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Solicitar extensión de medida</h2>
        <p className="text-sm text-gray-500 mb-4">
          Medida activa: <span className="font-medium text-gray-700">{item.descripcion}</span>
        </p>
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Motivo de la extensión</label>
            <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={4}
              placeholder="Describe por qué la víctima sigue necesitando esta medida de emergencia…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nueva fecha estimada de fin</label>
            <input type="date" value={fechaNueva} onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!motivo.trim() || !fechaNueva} onClick={() => onConfirmar({ itemId: item.id, motivo, fechaNueva })}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors disabled:opacity-40">
            Enviar solicitud
          </button>
        </div>
      </div>
    </div>
  );
}

function SeccionMedidasEmergencia({ items }) {
  const titulo = "Medidas de Emergencia";
  const [modalItem, setModalItem]       = useState(null);
  const [extendidas, setExtendidas]     = useState({});

  const handleConfirmar = ({ itemId, motivo, fechaNueva }) => {
    setExtendidas((prev) => ({ ...prev, [itemId]: { motivo, fechaNueva } }));
    setModalItem(null);
  };

  return (
    <>
      <div className={`border rounded-xl overflow-hidden ${headerColor[titulo]}`}>
        <div className={`flex items-center gap-2 px-4 py-3 border-b ${headerColor[titulo]}`}>
          <span className="text-base">🛡️</span>
          <h3 className="text-sm font-semibold">{titulo}</h3>
          <span className={`ml-auto text-xs font-medium ${countColor[titulo]}`}>
            {items.length} registro{items.length !== 1 ? "s" : ""}
          </span>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-gray-400 px-4 py-4 italic">Sin registros</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {items.map((item) => {
              const extension = extendidas[item.id];
              const puedeExtender = ESTADOS_ACTIVOS.has(item.estado) && !extension;
              return (
                <div key={item.id} className="px-4 py-3 flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-800">{item.descripcion}</p>
                    <p className="text-xs text-gray-400 mt-1">{item.fecha}</p>
                    {extension && (
                      <p className="text-xs text-emerald-600 font-medium mt-1">
                        Extensión solicitada hasta {extension.fechaNueva}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <BadgeEstadoDerivacion estado={item.estado} />
                    {puedeExtender && (
                      <button onClick={() => setModalItem(item)}
                        className="text-xs font-medium px-2.5 py-1 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 transition-colors">
                        Extender
                      </button>
                    )}
                    {extension && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-200 font-medium">
                        Ext. solicitada
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      {modalItem && (
        <ModalExtenderMedida item={modalItem} onConfirmar={handleConfirmar} onCerrar={() => setModalItem(null)} />
      )}
    </>
  );
}

const SeccionDerivacion = ({ titulo, icono, items }) => (
  <div className={`border rounded-xl overflow-hidden ${headerColor[titulo] ?? "border-gray-100"}`}>
    <div className={`flex items-center gap-2 px-4 py-3 border-b ${headerColor[titulo] ?? "bg-gray-50 border-gray-100"}`}>
      <span className="text-base">{icono}</span>
      <h3 className="text-sm font-semibold">{titulo}</h3>
      <span className={`ml-auto text-xs font-medium ${countColor[titulo] ?? "text-gray-400"}`}>
        {items.length} registro{items.length !== 1 ? "s" : ""}
      </span>
    </div>
    {items.length === 0 ? (
      <p className="text-sm text-gray-400 px-4 py-4 italic">Sin registros</p>
    ) : (
      <div className="divide-y divide-gray-50">
        {items.map((item) => (
          <div key={item.id} className="px-4 py-3 flex items-start gap-3">
            <div className="flex-1">
              <p className="text-sm text-gray-800">{item.descripcion}</p>
              <p className="text-xs text-gray-400 mt-1">{item.fecha}</p>
            </div>
            <BadgeEstadoDerivacion estado={item.estado} />
          </div>
        ))}
      </div>
    )}
  </div>
);

export default function TabDerivaciones({ derivaciones }) {
  return (
    <div className="space-y-4">
      <SeccionMedidasEmergencia items={derivaciones.medidasEmergencia} />
      <SeccionDerivacion titulo="Psicosocial"                   icono="🧠" items={derivaciones.psicosocial} />
      <SeccionDerivacion titulo="Estabilización Socioeconómica" icono="💼" items={derivaciones.estabilizacionSocioeconomica} />
    </div>
  );
}
