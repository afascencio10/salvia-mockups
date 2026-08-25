import { useState } from "react";
import { casos } from "../../data/casos";
import { ENLACES_TERRITORIALES } from "../../data/detalleEntidadData";
import { historialTareasPorEntidad, generarHistorialTareasGenerico } from "../../data/historialTareasEntidad";
import ModalDetalleTareaCompletada from "../ModalDetalleTareaCompletada";

const estadoTarea = {
  "Completada": "bg-green-100 text-green-700 border-green-200",
  "Pendiente":  "bg-yellow-100 text-yellow-700 border-yellow-200",
};

const ICONO_TIPO_HISTORIAL = {
  gestion_llamada:   "📞",
  proyectar_oficio:  "📄",
  comite_caso:       "👥",
  "Corregir oficio": "✏️",
  gestion_propia:    "🙋",
  solicitud_entidad: "📨",
  respuesta_entidad: "✅",
};

const hoy = new Date().toISOString().split("T")[0];

const TIPOS_GESTION_ENTIDAD = ["Llamada a la víctima", "Cita agendada", "Atención brindada", "Otra gestión"];

// ── Modal genérico: completar / registrar gestión ────────────────────────────

function ModalGestionEntidad({ titulo, subtitulo, mostrarTipo, textoConfirmar, onCerrar, onConfirmar }) {
  const [tipo, setTipo] = useState(TIPOS_GESTION_ENTIDAD[0]);
  const [descripcion, setDescripcion] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">{titulo}</h2>
        {subtitulo && <p className="text-sm text-gray-500 mb-5">{subtitulo}</p>}
        <div className="space-y-3 mb-6">
          {mostrarTipo && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de gestión</label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
              >
                {TIPOS_GESTION_ENTIDAD.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Describe la gestión realizada…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
            />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={!descripcion.trim()}
            onClick={() => onConfirmar({ tipo, descripcion: descripcion.trim() })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            {textoConfirmar ?? "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Tarea 1: Solicitud del Supervisor a la Entidad ───────────────────────────

function ModalSolicitarTarea({ onCerrar, onConfirmar }) {
  const [descripcion, setDescripcion] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Solicitar tarea a la entidad</h2>
        <p className="text-sm text-gray-500 mb-5">Define qué debe gestionar el usuario de esta entidad y para cuándo.</p>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Descripción</label>
            <textarea
              rows={3}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Agendar cita con la víctima para ampliar la denuncia"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha límite</label>
            <input
              type="date"
              min={hoy}
              value={fechaLimite}
              onChange={(e) => setFechaLimite(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={!descripcion.trim() || !fechaLimite}
            onClick={() => onConfirmar({ descripcion: descripcion.trim(), fechaLimite })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            Solicitar
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaSolicitudEntidad({ tarea, onCambiar, esSupervisor, esEntidad, onNuevoEvento }) {
  const [modalSolicitar, setModalSolicitar] = useState(false);
  const [modalCompletar, setModalCompletar] = useState(false);

  const handleSolicitar = (data) => {
    onCambiar({ ...data, estado: "Pendiente" });
    setModalSolicitar(false);
  };

  const handleCompletar = (gestion) => {
    onCambiar({ ...tarea, estado: "Completada", gestionRealizada: gestion.descripcion });
    setModalCompletar(false);
    onNuevoEvento?.({
      tipo: "Tarea completada",
      descripcion: `La entidad completó la tarea solicitada: ${gestion.descripcion}`,
      agente: "Entidad",
      color: "bg-green-500",
    });
  };

  if (!tarea) {
    return (
      <div className="border border-dashed border-gray-200 rounded-xl px-4 py-4">
        <p className="text-sm text-gray-500 mb-2">Aún no se ha solicitado ninguna tarea al usuario de esta entidad.</p>
        {esSupervisor && (
          <button
            onClick={() => setModalSolicitar(true)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            + Solicitar tarea a la entidad
          </button>
        )}
        {modalSolicitar && <ModalSolicitarTarea onCerrar={() => setModalSolicitar(false)} onConfirmar={handleSolicitar} />}
      </div>
    );
  }

  return (
    <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${tarea.estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
      <span className="text-base mt-0.5 flex-shrink-0">📌</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="font-medium text-gray-800 text-sm">Solicitud a la entidad</p>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[tarea.estado]}`}>{tarea.estado}</span>
        </div>
        <p className="text-sm text-gray-700 mb-1">{tarea.descripcion}</p>
        {tarea.estado === "Pendiente" ? (
          <p className="text-xs text-gray-400">Fecha límite: {tarea.fechaLimite}</p>
        ) : (
          <p className="text-xs text-gray-500 italic">"{tarea.gestionRealizada}"</p>
        )}
      </div>
      {esEntidad && tarea.estado === "Pendiente" && (
        <button
          onClick={() => setModalCompletar(true)}
          className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
        >
          Marcar como completada
        </button>
      )}
      {modalCompletar && (
        <ModalGestionEntidad
          titulo="Completar tarea"
          subtitulo="Describe cómo se atendió la solicitud del supervisor."
          mostrarTipo={false}
          textoConfirmar="Marcar como completada"
          onCerrar={() => setModalCompletar(false)}
          onConfirmar={handleCompletar}
        />
      )}
    </div>
  );
}

// ── Tarea 2: Comité Alerta por Barreras ──────────────────────────────────────

function TareaComiteAlertaBarreras({ entidad, esSupervisor, enlaceId, onCambiarEnlace }) {
  const casosEnDepartamento = casos.filter((c) => c.departamento === entidad.departamento);
  const requiereSeleccion = casosEnDepartamento.length > 1;

  return (
    <div className="border border-gray-200 rounded-xl px-4 py-3 shadow-sm bg-white">
      <div className="flex items-start gap-3">
        <span className="text-base mt-0.5 flex-shrink-0">🚨</span>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-800 text-sm mb-1">Comité Alerta por Barreras</p>
          <p className="text-xs text-gray-500 mb-2">
            Coordinar con el Comité de Alerta Temprana la articulación interinstitucional ante la reiteración de
            barreras en {entidad.departamento}.
          </p>

          {requiereSeleccion ? (
            <div>
              <p className="text-xs text-gray-400 mb-1.5">
                Hay {casosEnDepartamento.length} casos en {entidad.departamento} — selecciona el Enlace responsable
              </p>
              {esSupervisor ? (
                <select
                  value={enlaceId}
                  onChange={(e) => onCambiarEnlace(e.target.value)}
                  className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
                >
                  <option value="">Seleccionar Enlace...</option>
                  {ENLACES_TERRITORIALES.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                </select>
              ) : (
                <p className="text-sm text-gray-700">
                  {enlaceId
                    ? ENLACES_TERRITORIALES.find((e) => String(e.id) === enlaceId)?.nombre
                    : <span className="text-gray-400 italic">Sin enlace asignado aún</span>}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-400 italic">Solo hay un caso en este departamento — no se requiere seleccionar Enlace.</p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Tarea 3: Llamar a la entidad ─────────────────────────────────────────────

function ModalRegistrarLlamada({ onCerrar, onConfirmar }) {
  const [resultado, setResultado] = useState(null);
  const [notas, setNotas] = useState("");

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Registrar llamada a la entidad</h2>
        <p className="text-sm text-gray-500 mb-5">Registra el resultado del contacto telefónico.</p>
        <div className="flex gap-3 mb-5">
          {[["exitoso", "✓ Contacto exitoso", "border-green-500 bg-green-50 text-green-700"], ["fallido", "✕ Intento fallido", "border-red-400 bg-red-50 text-red-700"]].map(([val, label, active]) => (
            <button
              key={val}
              onClick={() => setResultado(val)}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === val ? active : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mb-6">
          <label className="block text-xs font-medium text-gray-700 mb-1">Notas</label>
          <textarea
            rows={3}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Ej: Se confirmó recepción del oficio…"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white resize-none"
          />
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={!resultado}
            onClick={() => onConfirmar({ resultado, notas: notas.trim(), fecha: hoy })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${resultado === "fallido" ? "bg-red-600 hover:bg-red-700" : "bg-violet-600 hover:bg-violet-700"}`}
          >
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaLlamarEntidad({ esAgenteSeguimiento, llamada, onCambiar }) {
  const [modal, setModal] = useState(false);

  const handleConfirmar = (data) => {
    onCambiar({ estado: "Completada", resultado: data });
    setModal(false);
  };

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${llamada.estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">📞</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Llamar a la entidad</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[llamada.estado]}`}>{llamada.estado}</span>
            {llamada.resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${llamada.resultado.resultado === "exitoso" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}`}>
                {llamada.resultado.resultado === "exitoso" ? "✓ Exitoso" : "✕ Fallido"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">Contactar telefónicamente a la entidad para dar seguimiento a la gestión.</p>
          {llamada.resultado?.notas && <p className="text-xs text-gray-500 italic line-clamp-1">"{llamada.resultado.notas}"</p>}
          <p className="text-xs text-gray-400">{llamada.resultado ? llamada.resultado.fecha : "Agente de Seguimiento"}</p>
        </div>
        {esAgenteSeguimiento && llamada.estado === "Pendiente" && (
          <button
            onClick={() => setModal(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Registrar
          </button>
        )}
      </div>
      {modal && <ModalRegistrarLlamada onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

// ── Tarea 4: Mesa Técnica (Comité) ───────────────────────────────────────────

const DECISIONES_COMITE = [
  { id: "activar_enlace",         label: "Activar Enlace" },
  { id: "oficio",                 label: "Generar Oficio" },
  { id: "recomendaciones_agente", label: "Recomendaciones al Agente" },
  { id: "mecanismo_articulador",  label: "Mecanismo Articulador" },
];

const MESA_TECNICA_TASK_ID = "b8824cdd-4f2a-4b1e-9c3d-7a8f5e6d9c02";

function ModalDecisionesComite({ onCerrar, onConfirmar }) {
  const [decisiones, setDecisiones] = useState([]);
  const [obsOficio, setObsOficio] = useState("");
  const [obsRecomendaciones, setObsRecomendaciones] = useState("");
  const [nivelMecanismo, setNivelMecanismo] = useState("");
  const [obsMecanismo, setObsMecanismo] = useState("");

  const toggleDecision = (id) => {
    setDecisiones((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const valido = decisiones.length > 0 && (!decisiones.includes("mecanismo_articulador") || nivelMecanismo);

  const handleConfirmar = () => {
    onConfirmar({
      decisionesTexto: decisiones.map((id) => DECISIONES_COMITE.find((d) => d.id === id).label),
      observacionesOficio: decisiones.includes("oficio") ? obsOficio.trim() || null : null,
      observacionesRecomendaciones: decisiones.includes("recomendaciones_agente") ? obsRecomendaciones.trim() || null : null,
      nivelMecanismo: decisiones.includes("mecanismo_articulador"),
      nivelMecanismoTexto: decisiones.includes("mecanismo_articulador") ? nivelMecanismo : null,
      observacionesMecanismo: decisiones.includes("mecanismo_articulador") ? obsMecanismo.trim() || null : null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[85vh] overflow-y-auto">
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 text-lg flex-shrink-0">👥</div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Decisiones del Comité</h2>
              <p className="text-xs text-gray-400">ID {MESA_TECNICA_TASK_ID.slice(0, 8)}...</p>
            </div>
          </div>
          <button onClick={onCerrar} className="text-gray-400 hover:text-gray-700 text-lg flex-shrink-0">✕</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Decisiones tomadas <span className="text-red-400">*</span>
            </label>
            <p className="text-sm text-gray-500 mb-3">Selecciona al menos una</p>
            <div className="space-y-2">
              {DECISIONES_COMITE.map((d) => {
                const activo = decisiones.includes(d.id);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleDecision(d.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm font-medium transition-colors text-left ${
                      activo ? "border-violet-600 bg-violet-50 text-violet-700" : "border-gray-200 text-gray-700 hover:border-violet-300"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${activo ? "bg-violet-600 border-violet-600" : "border-gray-300"}`}>
                      {activo && <span className="text-white text-xs">✓</span>}
                    </span>
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {decisiones.includes("oficio") && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Observaciones del oficio</label>
              <textarea
                rows={3}
                value={obsOficio}
                onChange={(e) => setObsOficio(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
              />
            </div>
          )}

          {decisiones.includes("recomendaciones_agente") && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Observaciones de recomendaciones</label>
              <textarea
                rows={3}
                value={obsRecomendaciones}
                onChange={(e) => setObsRecomendaciones(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
              />
            </div>
          )}

          {decisiones.includes("mecanismo_articulador") && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Nivel <span className="text-red-400">*</span>
                </label>
                <select
                  value={nivelMecanismo}
                  onChange={(e) => setNivelMecanismo(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
                >
                  <option value="">Selecciona...</option>
                  <option value="Municipal">Municipal</option>
                  <option value="Departamental">Departamental</option>
                  <option value="Nacional">Nacional</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Observaciones del mecanismo</label>
                <textarea
                  rows={3}
                  value={obsMecanismo}
                  onChange={(e) => setObsMecanismo(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">
            Cancelar
          </button>
          <button
            disabled={!valido}
            onClick={handleConfirmar}
            className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            Completar tarea
          </button>
        </div>
      </div>
    </div>
  );
}

// Ejemplo pre-completado — misma forma que espera ModalDetalleTareaCompletada (tarea.formData, etc.)
const MESA_TECNICA_INICIAL = {
  id: MESA_TECNICA_TASK_ID,
  type: "comite_caso",
  estado: "Completada",
  assignedUserName: "Comité Territorial",
  completedAt: "2026-03-08T14:00:00",
  description: "",
  formData: {
    decisionesTexto: ["Activar Enlace"],
    observacionesOficio: null,
    observacionesRecomendaciones: null,
    nivelMecanismo: false,
    nivelMecanismoTexto: null,
    observacionesMecanismo: null,
  },
};

function TareaMesaTecnicaComite({ esSupervisor, mesaComite, onCambiar, onVerDetalle }) {
  const [modal, setModal] = useState(false);
  const estado = mesaComite?.estado ?? "Pendiente";
  const fd = mesaComite?.formData;

  const handleConfirmar = (data) => {
    onCambiar({
      id: MESA_TECNICA_TASK_ID,
      type: "comite_caso",
      estado: "Completada",
      assignedUserName: "Comité Territorial",
      completedAt: new Date().toISOString(),
      description: "",
      formData: data,
    });
    setModal(false);
  };

  const contenido = (
    <>
      <span className="text-base mt-0.5 flex-shrink-0">👥</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="font-medium text-gray-800 text-sm">Mesa Técnica (Comité)</p>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
        </div>
        <p className="text-xs text-gray-500 mb-1">El comité debe tomar decisiones sobre la barrera identificada en este caso.</p>
        {fd?.decisionesTexto && (
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {fd.decisionesTexto.map((d) => (
              <span key={d} className="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 font-medium">{d}</span>
            ))}
          </div>
        )}
      </div>
    </>
  );

  if (estado === "Completada") {
    return (
      <button
        onClick={() => onVerDetalle(mesaComite)}
        className="w-full text-left border rounded-xl px-4 py-3 bg-gray-50 border-gray-200 flex items-start gap-3 hover:border-violet-300 hover:bg-white transition-colors"
      >
        {contenido}
        <span className="flex-shrink-0 text-xs text-violet-600 font-medium mt-1">Ver detalle →</span>
      </button>
    );
  }

  return (
    <>
      <div className="border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 bg-white border-gray-200">
        {contenido}
        {esSupervisor && (
          <button
            onClick={() => setModal(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            Gestionar
          </button>
        )}
      </div>
      {modal && <ModalDecisionesComite onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

// ── Gestiones propias de la Entidad ───────────────────────────────────────────

function SeccionGestionesPropias({ esEntidad, onNuevoEvento, gestiones, onAgregar }) {
  const [modal, setModal] = useState(false);

  const handleRegistrar = (data) => {
    onAgregar({ id: Date.now(), ...data, fecha: hoy });
    setModal(false);
    onNuevoEvento?.({
      tipo: "Gestión propia registrada",
      descripcion: `La entidad registró una gestión por iniciativa propia (${data.tipo}): ${data.descripcion}`,
      agente: "Entidad",
      color: "bg-cyan-600",
    });
  };

  return (
    <>
      {esEntidad && (
        <button
          onClick={() => setModal(true)}
          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-violet-200 text-violet-700 hover:bg-violet-50 transition-colors"
        >
          + Registrar gestión propia
        </button>
      )}

      {gestiones.map((g) => (
        <div key={g.id} className="border border-gray-200 rounded-xl px-4 py-3 bg-gray-50 flex items-start gap-3">
          <span className="text-base mt-0.5 flex-shrink-0">🙋</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs font-semibold text-gray-600">{g.tipo}</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">Completada</span>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-cyan-100 text-cyan-700">Iniciativa propia</span>
            </div>
            <p className="text-sm text-gray-700">{g.descripcion}</p>
            <p className="text-xs text-gray-400 mt-1">{g.fecha}</p>
          </div>
        </div>
      ))}

      {modal && (
        <ModalGestionEntidad
          titulo="Registrar gestión propia"
          subtitulo="Documenta una acción que realizaste por iniciativa propia para que la víctima cumpla el objetivo con esta entidad."
          mostrarTipo
          textoConfirmar="Registrar"
          onCerrar={() => setModal(false)}
          onConfirmar={handleRegistrar}
        />
      )}
    </>
  );
}

// ── Historial de tareas completadas (case_task) ──────────────────────────────

function SeccionHistorialTareas({ historial, onVerDetalle }) {
  return (
    <>
      {historial.map((t) => (
        <button
          key={t.id}
          onClick={() => onVerDetalle(t)}
          className="w-full text-left border rounded-xl px-4 py-3 bg-gray-50 border-gray-200 flex items-start gap-3 hover:border-violet-300 hover:bg-white transition-colors"
        >
          <span className="text-base mt-0.5 flex-shrink-0">{ICONO_TIPO_HISTORIAL[t.type] ?? "✅"}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <p className="font-medium text-gray-800 text-sm">{t.categoria}</p>
              <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-green-100 text-green-700">Completada</span>
            </div>
            <p className="text-xs text-gray-500">Completado por: {t.assignedUserName}</p>
            <p className="text-xs text-gray-400">
              {new Date(t.completedAt).toLocaleDateString("es-SV", { day: "2-digit", month: "short", year: "numeric" })}
            </p>
          </div>
          <span className="flex-shrink-0 text-xs text-violet-600 font-medium mt-1">Ver detalle →</span>
        </button>
      ))}
    </>
  );
}

// ── Tab principal ─────────────────────────────────────────────────────────────

export default function TabTareasEntidad({ entidad, casoId, rol, onNuevoEvento }) {
  const esSupervisor        = rol === "Supervisor";
  const esEntidad            = rol === "Entidad";
  const esAgenteSeguimiento = rol === "Agente de Seguimiento";

  const [tabTareas, setTabTareas] = useState("pendientes");
  const [solicitud, setSolicitud] = useState(null);
  const [enlaceId, setEnlaceId] = useState("");
  const [llamada, setLlamada] = useState({ estado: "Pendiente", resultado: null });
  const [mesaComite, setMesaComite] = useState(MESA_TECNICA_INICIAL);
  const [gestiones, setGestiones] = useState([]);
  const [tareaHistorialSeleccionada, setTareaHistorialSeleccionada] = useState(null);

  const historial = historialTareasPorEntidad[`${casoId}-${entidad.id}`] ?? generarHistorialTareasGenerico();

  const casosEnDepartamento = casos.filter((c) => c.departamento === entidad.departamento);
  const comiteResuelto = casosEnDepartamento.length <= 1 || Boolean(enlaceId);

  const solicitudPendiente = !solicitud || solicitud.estado === "Pendiente";
  const solicitudCompletada = solicitud?.estado === "Completada";
  const mesaComitePendiente = !mesaComite || mesaComite.estado === "Pendiente";
  const mesaComiteCompletada = mesaComite?.estado === "Completada";

  const countPendientes = [solicitudPendiente, !comiteResuelto, llamada.estado === "Pendiente", mesaComitePendiente].filter(Boolean).length;
  const countCompletadas = [solicitudCompletada, llamada.estado === "Completada", mesaComiteCompletada].filter(Boolean).length + gestiones.length + historial.length;

  const TABS_TAREAS = [
    { id: "pendientes",  label: "Pendientes",  count: countPendientes },
    { id: "completadas", label: "Completadas", count: countCompletadas },
  ];

  return (
    <div>
      {/* Sub-tabs */}
      <div className="flex gap-1 mb-4 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS_TAREAS.map(({ id, label, count }) => (
          <button
            key={id}
            onClick={() => setTabTareas(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tabTareas === id
                ? "bg-white text-violet-700 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${tabTareas === id ? "bg-violet-100 text-violet-700" : "bg-gray-200 text-gray-500"}`}>
              {count}
            </span>
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {tabTareas === "pendientes" ? (
          <>
            {solicitudPendiente && (
              <TareaSolicitudEntidad
                tarea={solicitud}
                onCambiar={setSolicitud}
                esSupervisor={esSupervisor}
                esEntidad={esEntidad}
                onNuevoEvento={onNuevoEvento}
              />
            )}
            {!comiteResuelto && (
              <TareaComiteAlertaBarreras
                entidad={entidad}
                esSupervisor={esSupervisor}
                enlaceId={enlaceId}
                onCambiarEnlace={setEnlaceId}
              />
            )}
            {llamada.estado === "Pendiente" && (
              <TareaLlamarEntidad esAgenteSeguimiento={esAgenteSeguimiento} llamada={llamada} onCambiar={setLlamada} />
            )}
            {mesaComitePendiente && (
              <TareaMesaTecnicaComite esSupervisor={esSupervisor} mesaComite={mesaComite} onCambiar={setMesaComite} />
            )}
            {countPendientes === 0 && (
              <p className="text-sm text-gray-400 italic text-center py-8">No hay tareas pendientes.</p>
            )}
          </>
        ) : (
          <>
            {solicitudCompletada && (
              <TareaSolicitudEntidad
                tarea={solicitud}
                onCambiar={setSolicitud}
                esSupervisor={esSupervisor}
                esEntidad={esEntidad}
                onNuevoEvento={onNuevoEvento}
              />
            )}
            {llamada.estado === "Completada" && (
              <TareaLlamarEntidad esAgenteSeguimiento={esAgenteSeguimiento} llamada={llamada} onCambiar={setLlamada} />
            )}
            {mesaComiteCompletada && (
              <TareaMesaTecnicaComite
                esSupervisor={esSupervisor}
                mesaComite={mesaComite}
                onCambiar={setMesaComite}
                onVerDetalle={setTareaHistorialSeleccionada}
              />
            )}
            <SeccionGestionesPropias
              esEntidad={esEntidad}
              onNuevoEvento={onNuevoEvento}
              gestiones={gestiones}
              onAgregar={(g) => setGestiones((prev) => [...prev, g])}
            />

            <SeccionHistorialTareas historial={historial} onVerDetalle={setTareaHistorialSeleccionada} />
          </>
        )}
      </div>

      {tareaHistorialSeleccionada && (
        <ModalDetalleTareaCompletada
          tarea={tareaHistorialSeleccionada}
          onCerrar={() => setTareaHistorialSeleccionada(null)}
        />
      )}
    </div>
  );
}
