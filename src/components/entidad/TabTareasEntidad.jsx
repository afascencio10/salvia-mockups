import { useState } from "react";
import { casos } from "../../data/casos";
import { ENLACES_TERRITORIALES } from "../../data/detalleEntidadData";

const estadoTarea = {
  "Completada": "bg-green-100 text-green-700 border-green-200",
  "Pendiente":  "bg-yellow-100 text-yellow-700 border-yellow-200",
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

function TareaSolicitudEntidad({ esSupervisor, esEntidad, onNuevoEvento }) {
  const [tarea, setTarea] = useState(null);
  const [modalSolicitar, setModalSolicitar] = useState(false);
  const [modalCompletar, setModalCompletar] = useState(false);

  const handleSolicitar = (data) => {
    setTarea({ ...data, estado: "Pendiente" });
    setModalSolicitar(false);
  };

  const handleCompletar = (gestion) => {
    setTarea((prev) => ({ ...prev, estado: "Completada", gestionRealizada: gestion.descripcion }));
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

function TareaComiteAlertaBarreras({ entidad, esSupervisor }) {
  const [enlaceId, setEnlaceId] = useState("");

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
                  onChange={(e) => setEnlaceId(e.target.value)}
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

function TareaLlamarEntidad({ esAgenteSeguimiento }) {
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
            <p className="font-medium text-gray-800 text-sm">Llamar a la entidad</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${resultado.resultado === "exitoso" ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}`}>
                {resultado.resultado === "exitoso" ? "✓ Exitoso" : "✕ Fallido"}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">Contactar telefónicamente a la entidad para dar seguimiento a la gestión.</p>
          {resultado?.notas && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.notas}"</p>}
          <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Agente de Seguimiento"}</p>
        </div>
        {esAgenteSeguimiento && estado === "Pendiente" && (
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

// ── Gestiones propias de la Entidad ───────────────────────────────────────────

function SeccionGestionesPropias({ esEntidad, onNuevoEvento }) {
  const [gestiones, setGestiones] = useState([]);
  const [modal, setModal] = useState(false);

  const handleRegistrar = (data) => {
    setGestiones((prev) => [...prev, { id: Date.now(), ...data, fecha: hoy }]);
    setModal(false);
    onNuevoEvento?.({
      tipo: "Gestión propia registrada",
      descripcion: `La entidad registró una gestión por iniciativa propia (${data.tipo}): ${data.descripcion}`,
      agente: "Entidad",
      color: "bg-cyan-600",
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Gestiones propias</p>
        {esEntidad && (
          <button
            onClick={() => setModal(true)}
            className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            + Registrar gestión propia
          </button>
        )}
      </div>

      {gestiones.length === 0 ? (
        <p className="text-sm text-gray-400 italic border border-dashed border-gray-200 rounded-xl px-4 py-4">
          No se han registrado gestiones propias aún.
        </p>
      ) : (
        <div className="space-y-2">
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
        </div>
      )}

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
    </div>
  );
}

// ── Tab principal ─────────────────────────────────────────────────────────────

export default function TabTareasEntidad({ entidad, rol, onNuevoEvento }) {
  const esSupervisor        = rol === "Supervisor";
  const esEntidad            = rol === "Entidad";
  const esAgenteSeguimiento = rol === "Agente de Seguimiento";

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Tareas de la entidad</p>
      <TareaSolicitudEntidad esSupervisor={esSupervisor} esEntidad={esEntidad} onNuevoEvento={onNuevoEvento} />
      <TareaComiteAlertaBarreras entidad={entidad} esSupervisor={esSupervisor} />
      <TareaLlamarEntidad esAgenteSeguimiento={esAgenteSeguimiento} />

      <div className="pt-3 border-t border-gray-100">
        <SeccionGestionesPropias esEntidad={esEntidad} onNuevoEvento={onNuevoEvento} />
      </div>
    </div>
  );
}
