import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { entidadesPorCaso, ACCIONES_ADELANTADAS_POR_ENTIDAD } from "../../data/entidadesData";

function ModalJustificarRemision({ onConfirmar, onCerrar }) {
  const [justificacion, setJustificacion] = useState("");
  const [urgencia, setUrgencia] = useState(null);
  const [accion, setAccion] = useState(null); // "justificar" | "descartar"

  const descartar = accion === "descartar";

  const puedeConfirmar = accion && justificacion.trim() && (descartar || urgencia);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Gestionar remisión a Psicosocial</h2>
        <p className="text-sm text-gray-500 mb-5">
          La remisión fue devuelta por el equipo psicosocial. Indica cómo deseas proceder.
        </p>

        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-5 text-sm">
          <p className="font-medium text-red-700 mb-0.5">Motivo de devolución</p>
          <p className="text-red-600 text-xs">
            No corresponde al perfil de atención psicosocial según los criterios actuales. Se requiere mayor contexto del caso.
          </p>
        </div>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">¿Qué deseas hacer?</label>
            <div className="flex gap-2">
              {[
                { val: "justificar", label: "Justificar remisión" },
                { val: "descartar",  label: "Descartar remisión" },
              ].map(({ val, label }) => (
                <button
                  key={val}
                  onClick={() => { setAccion(val); setUrgencia(null); setJustificacion(""); }}
                  className={`flex-1 py-2 text-xs rounded-lg border font-medium transition-colors ${
                    accion === val
                      ? val === "descartar"
                        ? "bg-red-600 text-white border-red-600"
                        : "bg-violet-600 text-white border-violet-600"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {accion === "justificar" && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">Nivel de urgencia</label>
              <div className="flex gap-2">
                {[
                  { val: "alta",  label: "Alta — riesgo inminente" },
                  { val: "media", label: "Media — seguimiento activo" },
                ].map(({ val, label }) => (
                  <button
                    key={val}
                    onClick={() => setUrgencia(val)}
                    className={`flex-1 py-2 text-xs rounded-lg border font-medium transition-colors ${
                      urgencia === val
                        ? "bg-violet-600 text-white border-violet-600"
                        : "border-gray-200 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {accion && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {descartar ? "Motivo del descarte" : "Justificación"}
              </label>
              <textarea
                value={justificacion}
                onChange={(e) => setJustificacion(e.target.value)}
                rows={4}
                placeholder={
                  descartar
                    ? "Explica por qué se descarta la remisión definitivamente…"
                    : "Describe por qué este caso requiere atención psicosocial: antecedentes, conductas identificadas, riesgo observado en seguimientos…"
                }
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
              />
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-end">
          <button
            onClick={onCerrar}
            className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            disabled={!puedeConfirmar}
            onClick={() => onConfirmar({ justificacion, urgencia, descartar })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${
              descartar ? "bg-red-600 hover:bg-red-700" : "bg-violet-600 hover:bg-violet-700"
            }`}
          >
            {descartar ? "Descartar remisión" : "Enviar justificación"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaRemisionRechazada({ onDescartar }) {
  const [estado, setEstado]         = useState("Pendiente");
  const [resultado, setResultado]   = useState(null);
  const [modalAbierto, setModal]    = useState(false);

  const handleConfirmar = (data) => {
    setResultado(data);
    setEstado("Completada");
    setModal(false);
    if (data.descartar) onDescartar?.();
  };

  const urgenciaLabel = { alta: "Alta", media: "Media" };
  const urgenciaBadge = {
    alta:  "bg-red-100 text-red-700 border-red-200",
    media: "bg-yellow-100 text-yellow-700 border-yellow-200",
  };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${
        estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"
      }`}>
        <span className="text-base mt-0.5 flex-shrink-0">🔁</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Justificar remisión rechazada a Psicosocial</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
              estado === "Completada"
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-yellow-100 text-yellow-700 border-yellow-200"
            }`}>
              {estado}
            </span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${urgenciaBadge[resultado.urgencia]}`}>
                Urgencia {urgenciaLabel[resultado.urgencia]}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">
            La remisión a psicosocial fue devuelta. Se requiere justificación para reconsideración.
          </p>
          {resultado ? (
            <p className="text-xs text-gray-500 italic line-clamp-2">"{resultado.justificacion}"</p>
          ) : (
            <p className="text-xs text-gray-400">Agente de Seguimiento</p>
          )}
          {resultado?.descartar && (
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full border font-medium bg-red-100 text-red-700 border-red-200">
              Remisión descartada
            </span>
          )}
        </div>

        {estado === "Pendiente" && (
          <button
            onClick={() => setModal(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Justificar
          </button>
        )}
      </div>

      {modalAbierto && (
        <ModalJustificarRemision
          onConfirmar={handleConfirmar}
          onCerrar={() => setModal(false)}
        />
      )}
    </>
  );
}

const estadoTarea = {
  "Completada": "bg-green-100 text-green-700 border-green-200",
  "Pendiente":  "bg-yellow-100 text-yellow-700 border-yellow-200",
  "En proceso": "bg-blue-100 text-blue-700 border-blue-200",
};

// ── Medidas: remisión devuelta por el Equipo Técnico para ajuste ───────────
function ModalJustificarRemisionMedidas({ onConfirmar, onCerrar }) {
  const [justificacion, setJustificacion] = useState("");
  const [descartar, setDescartar] = useState(false);
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Remisión devuelta por el Equipo Técnico</h2>
        <p className="text-sm text-gray-500 mb-4">
          El Equipo Técnico revisó esta remisión a Medidas de Emergencia y la devolvió para ajuste. Corrige o complementa la información señalada y reenvíala para una nueva revisión, o descarta la remisión si ya no aplica.
        </p>
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 mb-5 text-sm">
          <p className="font-medium text-red-700 mb-0.5">Observaciones del Equipo Técnico</p>
          <p className="text-red-600 text-xs">La información registrada no permite evidenciar con claridad el riesgo de feminicidio ni el contacto reciente con el agresor. Se requiere ajustar y complementar el registro antes de continuar con el proceso de Medidas de Emergencia.</p>
        </div>
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {descartar ? "Motivo del descarte" : "Ajuste o información complementada"}
            </label>
            <textarea value={justificacion} onChange={(e) => setJustificacion(e.target.value)} rows={4}
              placeholder={descartar ? "Explica por qué se descarta la remisión definitivamente…" : "Describe la información adicional o el ajuste realizado para que el Equipo Técnico pueda revisar nuevamente el caso…"}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none" />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={descartar} onChange={(e) => setDescartar(e.target.checked)} className="rounded accent-red-600" />
            <span className="text-xs text-red-700 font-medium">Descartar remisión definitivamente</span>
          </label>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!justificacion.trim()} onClick={() => onConfirmar({ justificacion, descartar })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${descartar ? "bg-red-600 hover:bg-red-700" : "bg-violet-600 hover:bg-violet-700"}`}>
            {descartar ? "Descartar remisión" : "Reenviar al Equipo Técnico"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaRemisionMedidasRechazada() {
  const [estado, setEstado]       = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modal, setModal]         = useState(false);
  const handleConfirmar = (data) => { setResultado(data); setEstado("Completada"); setModal(false); };
  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">🛡️</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Ajustar remisión devuelta por el Equipo Técnico</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
              estado === "Completada" ? "bg-green-100 text-green-700 border-green-200" : "bg-yellow-100 text-yellow-700 border-yellow-200"
            }`}>{estado}</span>
            {resultado?.descartar && <span className="text-xs px-2 py-0.5 rounded-full border font-medium bg-red-100 text-red-700 border-red-200">Descartada</span>}
          </div>
          <p className="text-xs text-gray-500 mb-1">El Equipo Técnico devolvió la remisión a Medidas de Emergencia para ajuste. Corrige la información señalada y reenvíala para una nueva revisión, o descarta la remisión.</p>
          {resultado?.justificacion && <p className="text-xs text-gray-500 italic line-clamp-2">"{resultado.justificacion}"</p>}
          <p className="text-xs text-gray-400">Agente de Seguimiento</p>
        </div>
        {estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
            Gestionar
          </button>
        )}
      </div>
      {modal && <ModalJustificarRemisionMedidas onConfirmar={handleConfirmar} onCerrar={() => setModal(false)} />}
    </>
  );
}

function TareaAprobarMedidasSupervisor({ onVerDetalle }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm flex items-start gap-3">
      <span className="text-base mt-0.5 flex-shrink-0">✅</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="font-medium text-gray-800 text-sm">Aprobar medidas de emergencia</p>
          <span className="text-xs px-2 py-0.5 rounded-full border font-medium bg-yellow-100 text-yellow-700 border-yellow-200">Por Aprobar</span>
        </div>
        <p className="text-xs text-gray-500 mb-1">Hay una remisión a Medidas de Emergencia pendiente de revisión y aprobación.</p>
        <p className="text-xs text-gray-400">Supervisor de Medidas</p>
      </div>
      <button onClick={() => onVerDetalle?.("MED-001")}
        className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
        Revisar
      </button>
    </div>
  );
}

// ── Agente de Seguimiento: solicitudes a la entidad sobre obligaciones pendientes ──
function ModalSolicitudesEntidad({ entidad, onConfirmar, onCerrar }) {
  const [seleccionadas, setSeleccionadas] = useState([]);
  const [descripciones, setDescripciones] = useState({});
  const [error, setError] = useState("");

  const opciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[entidad.entidad] ?? [];

  const toggleObligacion = (obligacion) => {
    setSeleccionadas((prev) =>
      prev.includes(obligacion) ? prev.filter((o) => o !== obligacion) : [...prev, obligacion]
    );
    setError("");
  };

  const handleGuardar = () => {
    if (seleccionadas.length === 0) { setError("Selecciona al menos un ítem pendiente del checklist entidad"); return; }
    const faltantes = seleccionadas.filter((o) => !descripciones[o]?.trim());
    if (faltantes.length > 0) { setError("Describe la solicitud para cada ítem seleccionado del checklist entidad"); return; }
    onConfirmar({
      solicitudes: seleccionadas.map((o) => ({ obligacion: o, descripcion: descripciones[o].trim() })),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[85vh] overflow-y-auto">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Solicitudes a {entidad.entidad}</h2>
        <p className="text-sm text-gray-500 mb-5">
          Selecciona los ítems pendientes del checklist entidad sobre los que deseas hacer una solicitud y describe cada uno.
        </p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Checklist entidad pendientes</label>
            <div className="space-y-2">
              {opciones.map((obligacion) => {
                const activo = seleccionadas.includes(obligacion);
                return (
                  <div key={obligacion}>
                    <button
                      type="button"
                      onClick={() => toggleObligacion(obligacion)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        activo
                          ? "bg-violet-600 text-white border-violet-600"
                          : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                      }`}
                    >
                      {activo ? "✓ " : ""}{obligacion}
                    </button>
                    {activo && (
                      <textarea
                        rows={2}
                        value={descripciones[obligacion] ?? ""}
                        onChange={(e) => setDescripciones((prev) => ({ ...prev, [obligacion]: e.target.value }))}
                        placeholder="Describe la solicitud para este ítem del checklist entidad..."
                        className="w-full mt-2 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
          <button onClick={handleGuardar} className="px-4 py-2 text-sm rounded-lg font-medium text-white bg-violet-600 hover:bg-violet-700 transition-colors">
            Enviar solicitudes
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaSolicitudesEntidad({ entidad }) {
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
        <span className="text-base mt-0.5 flex-shrink-0">📨</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Hacer solicitudes a {entidad.entidad}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
              estado === "Completada"
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-yellow-100 text-yellow-700 border-yellow-200"
            }`}>
              {estado}
            </span>
          </div>
          <p className="text-xs text-gray-500 mb-1">
            Selecciona ítems del checklist entidad y describe la solicitud para cada uno.
          </p>
          {resultado ? (
            <ul className="text-xs text-gray-500 space-y-0.5 mt-1">
              {resultado.solicitudes.map((s) => (
                <li key={s.obligacion} className="line-clamp-1">
                  <span className="font-medium text-gray-600">{s.obligacion}:</span> "{s.descripcion}"
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-gray-400">Agente de Seguimiento</p>
          )}
        </div>
        {estado === "Pendiente" && (
          <button
            onClick={() => setModalAbierto(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Gestionar
          </button>
        )}
      </div>

      {modalAbierto && (
        <ModalSolicitudesEntidad
          entidad={entidad}
          onConfirmar={handleConfirmar}
          onCerrar={() => setModalAbierto(false)}
        />
      )}
    </>
  );
}

export default function TabTareasCaso({ casoId, tareas = [], onVerDetalleMedida, onDescartar }) {
  const navigate = useNavigate();
  const pendientes  = tareas.filter((t) => t.estado !== "Completada");
  const completadas = tareas.filter((t) => t.estado === "Completada");
  const entidadesConObligaciones = (entidadesPorCaso[casoId] ?? [])
    .filter((e) => (ACCIONES_ADELANTADAS_POR_ENTIDAD[e.entidad] ?? []).length > 0);

  const handleVerDetalleMedida = (medidaId) => {
    if (onVerDetalleMedida) onVerDetalleMedida(medidaId);
    else navigate(`/medidas-emergencia/${medidaId}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
          Pendientes <span className="text-yellow-600">({pendientes.length + 3 + entidadesConObligaciones.length})</span>
        </p>
        <div className="space-y-3">
          <TareaRemisionRechazada onDescartar={onDescartar} />
          <TareaRemisionMedidasRechazada />
          <TareaAprobarMedidasSupervisor onVerDetalle={handleVerDetalleMedida} />
          {entidadesConObligaciones.map((entidad) => (
            <TareaSolicitudesEntidad key={entidad.id} entidad={entidad} />
          ))}
          {pendientes.map((t) => (
            <div key={t.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm flex items-start gap-3">
              <span className="text-base mt-0.5 flex-shrink-0">📌</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-gray-800 text-sm">{t.tipo}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[t.estado] ?? estadoTarea["Pendiente"]}`}>
                    {t.estado}
                  </span>
                </div>
                <p className="text-xs text-gray-500">{t.descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {completadas.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Completadas <span className="text-green-600">({completadas.length})</span>
          </p>
          <div className="space-y-3">
            {completadas.map((t) => (
              <div key={t.id} className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 shadow-sm flex items-start gap-3">
                <span className="text-base mt-0.5 flex-shrink-0">📌</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-gray-700 text-sm">{t.tipo}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea["Completada"]}`}>
                      Completada
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">{t.descripcion}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
