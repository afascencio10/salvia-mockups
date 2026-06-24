import { useState } from "react";

const estadoTarea = {
  "Completada": "bg-green-100 text-green-700 border-green-200",
  "Pendiente":  "bg-yellow-100 text-yellow-700 border-yellow-200",
  "En proceso": "bg-blue-100 text-blue-700 border-blue-200",
};

const iconoTipo = {
  "Consentimiento informado":   "📋",
  "Programar sesión":           "📅",
  "Registrar sesión":           "✏️",
  "Intento de contacto (3×3)":  "📞",
  "Coordinar intérprete":       "🤝",
  "Reprogramar sesión":         "🔄",
  "Cancelar sesión":            "✕",
  "Validar remisión":           "🔍",
};

function ModalValidacion({ criterios, onCerrar, onConfirmar }) {
  const [decision, setDecision] = useState(null); // "valida" | "devuelta"
  const [motivo, setMotivo] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Validar remisión</h2>
        <p className="text-sm text-gray-500 mb-4">
          Revisa si la remisión cumple los criterios de atención psicosocial.
        </p>

        {criterios && criterios.length > 0 && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 mb-5">
            <p className="text-xs font-semibold text-gray-500 mb-2">Criterios reportados por el agente</p>
            <div className="flex flex-wrap gap-1.5">
              {criterios.map((c, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-orange-50 text-orange-700 border border-orange-200">
                  {c.tipo}{c.subtipo ? ` — ${c.subtipo}` : ""}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 mb-5">
          <button
            onClick={() => { setDecision("valida"); setMotivo(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
              decision === "valida"
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            ✓ Es válida
          </button>
          <button
            onClick={() => setDecision("devuelta")}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
              decision === "devuelta"
                ? "border-red-400 bg-red-50 text-red-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            ✕ No cumple criterios
          </button>
        </div>

        {decision === "devuelta" && (
          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Motivo de devolución
            </label>
            <textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej: No corresponde al perfil de atención psicosocial, se sugiere remitir a…"
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-300 bg-white resize-none"
            />
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <button
            onClick={onCerrar}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            disabled={!decision || (decision === "devuelta" && !motivo.trim())}
            onClick={() => onConfirmar({ decision, motivo })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${
              decision === "devuelta" ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {decision === "devuelta" ? "Devolver remisión" : "Confirmar validación"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaValidacion({ esPsicologo, criterios }) {
  const [estado, setEstado] = useState("Pendiente"); // "Pendiente" | "Completada"
  const [resultado, setResultado] = useState(null);  // { decision, motivo }
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalJustificar, setModalJustificar] = useState(false);
  const [justificacion, setJustificacion] = useState("");

  const handleConfirmar = ({ decision, motivo }) => {
    setResultado({ decision, motivo });
    setEstado("Completada");
    setModalAbierto(false);
  };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${
        estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"
      }`}>
        <span className="text-base mt-0.5 flex-shrink-0">🔍</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Validar remisión</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>
              {estado}
            </span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                resultado.decision === "valida"
                  ? "bg-green-100 text-green-700 border-green-200"
                  : "bg-red-100 text-red-700 border-red-200"
              }`}>
                {resultado.decision === "valida" ? "✓ Válida" : "✕ Devuelta"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">
            Revisar si la remisión cumple los criterios de atención psicosocial.
          </p>
          {resultado?.motivo && (
            <p className="text-xs text-red-600 mb-1">Motivo: {resultado.motivo}</p>
          )}
          <p className="text-xs text-gray-400">Psicóloga asignada</p>

          {resultado?.decision === "devuelta" && !esPsicologo && (
            <div className="mt-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2.5">
              <p className="text-xs font-semibold text-orange-700 mb-1">Remisión devuelta</p>
              <p className="text-xs text-gray-600 mb-2">Motivo: {resultado.motivo}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setModalJustificar(true)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700"
                >
                  Justificar y reenviar
                </button>
                <button
                  onClick={() => setResultado((prev) => ({ ...prev, decision: "descartada" }))}
                  className="text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-medium"
                >
                  Descartar definitivamente
                </button>
              </div>
            </div>
          )}

          {resultado?.decision === "descartada" && !esPsicologo && (
            <div className="mt-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
              <p className="text-xs text-gray-500 italic">Remisión descartada definitivamente.</p>
            </div>
          )}
        </div>

        {esPsicologo && estado === "Pendiente" && (
          <button
            onClick={() => setModalAbierto(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Revisar
          </button>
        )}
      </div>

      {modalAbierto && (
        <ModalValidacion
          criterios={criterios}
          onCerrar={() => setModalAbierto(false)}
          onConfirmar={handleConfirmar}
        />
      )}

      {modalJustificar && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-1">Justificar y reenviar</h2>
            <p className="text-sm text-gray-500 mb-4">Explica por qué la remisión cumple los criterios.</p>
            <textarea
              value={justificacion}
              onChange={(e) => setJustificacion(e.target.value)}
              placeholder="Justificación para reenviar la remisión…"
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none mb-4"
            />
            <div className="flex gap-2 justify-end">
              <button onClick={() => setModalJustificar(false)} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
              <button
                disabled={!justificacion.trim()}
                onClick={() => { setResultado(null); setEstado("Pendiente"); setJustificacion(""); setModalJustificar(false); }}
                className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
              >
                Reenviar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ModalConsentimiento({ onCerrar, onConfirmar }) {
  const [acepto, setAcepto] = useState(null); // true | false
  const [fecha, setFecha] = useState("");
  const [nota, setNota] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Consentimiento informado</h2>
        <p className="text-sm text-gray-500 mb-5">
          Registra el resultado del consentimiento informado con la paciente.
        </p>

        <div className="flex gap-3 mb-5">
          <button
            onClick={() => setAcepto(true)}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
              acepto === true
                ? "border-green-500 bg-green-50 text-green-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            ✓ Aceptó
          </button>
          <button
            onClick={() => setAcepto(false)}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
              acepto === false
                ? "border-red-400 bg-red-50 text-red-700"
                : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
            }`}
          >
            ✕ No aceptó
          </button>
        </div>

        <div className="space-y-3 mb-5">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha</label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {acepto === false ? "Motivo / observación" : "Observación (opcional)"}
            </label>
            <textarea
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              placeholder={acepto === false ? "Ej: Paciente no se siente cómoda en este momento…" : "Ej: Se explicaron los alcances y limitaciones…"}
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
            />
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button
            onClick={onCerrar}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            disabled={acepto === null || !fecha}
            onClick={() => onConfirmar({ acepto, fecha, nota })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${
              acepto === false ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"
            }`}
          >
            Registrar
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaConsentimiento({ esPsicologo }) {
  const [estado, setEstado] = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);

  const handleConfirmar = (data) => {
    setResultado(data);
    setEstado("Completada");
    setModalAbierto(false);
  };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${
        estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"
      }`}>
        <span className="text-base mt-0.5 flex-shrink-0">📋</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Consentimiento informado</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>
              {estado}
            </span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                resultado.acepto
                  ? "bg-green-100 text-green-700 border-green-200"
                  : "bg-red-100 text-red-700 border-red-200"
              }`}>
                {resultado.acepto ? "✓ Aceptó" : "✕ No aceptó"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">
            Registrar si la paciente acepta el consentimiento informado en el primer contacto.
          </p>
          {resultado && (
            <div className="text-xs text-gray-400 space-y-0.5">
              <p>{resultado.fecha}</p>
              {resultado.nota && <p className="text-gray-500">{resultado.nota}</p>}
            </div>
          )}
          {!resultado && <p className="text-xs text-gray-400">Psicóloga asignada</p>}
        </div>

        {esPsicologo && estado === "Pendiente" && (
          <button
            onClick={() => setModalAbierto(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Registrar
          </button>
        )}
      </div>

      {modalAbierto && (
        <ModalConsentimiento
          onCerrar={() => setModalAbierto(false)}
          onConfirmar={handleConfirmar}
        />
      )}
    </>
  );
}

function Lista({ items }) {
  return (
    <div className="space-y-3">
      {items.map((t) => (
        <div key={t.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm flex items-start gap-3">
          <span className="text-base mt-0.5 flex-shrink-0">{iconoTipo[t.tipo] ?? "📌"}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <p className="font-medium text-gray-800 text-sm">{t.tipo}</p>
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[t.estado] ?? estadoTarea["Pendiente"]}`}>
                {t.estado}
              </span>
            </div>
            <p className="text-xs text-gray-500 mb-1">{t.descripcion}</p>
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span>{t.asignadoA}</span>
              {t.fecha && <span>· {t.fecha}</span>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TabTareas({ tareas, esSupervisor, esPsicologo, criterios }) {
  const pendientes  = tareas.filter((t) => t.estado !== "Completada");
  const completadas = tareas.filter((t) => t.estado === "Completada");

  // +2 por las tareas fijas (validación + consentimiento)
  const totalPendientes = pendientes.length + 2;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Pendientes <span className="text-yellow-600">({totalPendientes})</span>
        </p>
        <div className="space-y-3">
          <TareaValidacion esPsicologo={esPsicologo} criterios={criterios} />
          <TareaConsentimiento esPsicologo={esPsicologo} />
          {pendientes.length > 0 && <Lista items={pendientes} />}
        </div>
      </div>

      {completadas.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Completadas <span className="text-green-600">({completadas.length})</span>
          </p>
          <Lista items={completadas} />
        </div>
      )}
    </div>
  );
}
