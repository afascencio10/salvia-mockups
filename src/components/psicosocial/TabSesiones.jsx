import { useState } from "react";

const MAX_INTENTOS = 3;

// ── Modal: Registrar contacto ─────────────────────────────────────────────────
function ModalRegistrarContacto({ proximaSesion, onGuardar, onCerrar }) {
  const [fecha,       setFecha]       = useState("");
  const [hora,        setHora]        = useState("");
  const [resultado,   setResultado]   = useState(null);
  const [nota,        setNota]        = useState("");
  const [sesionFecha, setSesionFecha] = useState("");
  const [sesionHora,  setSesionHora]  = useState("");
  const [sesionTipo,  setSesionTipo]  = useState("Primera atención");

  const puedeGuardar = fecha && hora && resultado && (
    resultado === "contacto_simple" ||
    resultado === "sesion_realizada" ||
    (resultado === "sesion_agendada" && sesionFecha && sesionHora)
  );

  const handleGuardar = () => {
    const contacto = {
      id: Date.now(),
      fecha, hora, resultado,
      ...(resultado === "contacto_simple"
        ? { nota }
        : { sesionNumero: proximaSesion, sesionTipo,
            ...(resultado === "sesion_agendada" ? { sesionFecha, sesionHora } : {}) }),
    };
    onGuardar(contacto);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Registrar contacto</h2>
        <p className="text-sm text-gray-500 mb-5">Registra lo que ocurrió en este contacto con la paciente.</p>

        <div className="space-y-4 mb-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Fecha del contacto</label>
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Hora</label>
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">¿Qué ocurrió en este contacto?</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { val: "contacto_simple", icono: "💬", label: "Solo contacto" },
                { val: "sesion_agendada",  icono: "📅", label: "Agendé sesión" },
                { val: "sesion_realizada", icono: "✅", label: "Realicé sesión" },
              ].map(({ val, icono, label }) => (
                <button key={val} onClick={() => setResultado(val)}
                  className={`py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                    resultado === val
                      ? val === "sesion_realizada" ? "border-green-500 bg-green-50 text-green-700"
                      : val === "sesion_agendada"  ? "border-violet-500 bg-violet-50 text-violet-700"
                      : "border-blue-400 bg-blue-50 text-blue-700"
                      : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                  }`}>
                  {icono} {label}
                </button>
              ))}
            </div>
          </div>

          {resultado === "contacto_simple" && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Nota</label>
              <textarea value={nota} onChange={(e) => setNota(e.target.value)}
                placeholder="Ej: Llamada breve para confirmar cita, paciente reporta estar bien..."
                rows={2}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white resize-none" />
            </div>
          )}

          {resultado && resultado !== "contacto_simple" && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Tipo de sesión</label>
              <select value={sesionTipo} onChange={(e) => setSesionTipo(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white">
                <option value="Primer contacto">Primer contacto</option>
                <option value="Primera atención">Primera atención</option>
                <option value="Seguimiento">Seguimiento</option>
                <option value="Cierre">Cierre</option>
              </select>
            </div>
          )}

          {resultado === "sesion_agendada" && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Fecha de la sesión</label>
                <input type="date" value={sesionFecha} onChange={(e) => setSesionFecha(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Hora de la sesión</label>
                <input type="time" value={sesionHora} onChange={(e) => setSesionHora(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!puedeGuardar} onClick={handleGuardar}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal: Registrar intento 3×3 ─────────────────────────────────────────────
function ModalRegistrarIntento({ onGuardar, onCerrar }) {
  const [contesto, setContesto] = useState(null);
  const [nota,     setNota]     = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Registrar intento de contacto</h2>
        <p className="text-sm text-gray-500 mb-5">Protocolo 3×3 — registra el resultado del intento.</p>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">¿Contestó?</label>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <button key={String(v)} onClick={() => setContesto(v)}
                  className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-colors ${
                    contesto === v ? "bg-violet-600 text-white border-violet-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}>
                  {v ? "Sí" : "No"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nota</label>
            <input value={nota} onChange={(e) => setNota(e.target.value)}
              placeholder="Ej: No contesta, fuera de área..."
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={contesto === null} onClick={() => onGuardar({ contesto, nota })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal: Cerrar remisión ────────────────────────────────────────────────────
function ModalCerrarRemision({ onConfirmar, onCerrar }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Cerrar remisión sin contacto</h2>
        <p className="text-sm text-gray-500 mb-5">
          Se agotaron los 3 intentos del ciclo 3×3 sin lograr contacto. La remisión pasará a estado{" "}
          <span className="font-medium text-gray-700">Cerrada sin contacto</span>.
        </p>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button onClick={onConfirmar} className="px-4 py-2 text-sm rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors">
            Cerrar remisión
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Bloque 3×3 ───────────────────────────────────────────────────────────────
function Bloque3x3({ intentos, esPsicologo, onRegistrar, onCerrarRemision }) {
  const agotado         = intentos.length >= MAX_INTENTOS;
  const contactoLogrado = intentos.some((i) => i.contesto);
  const bloqueado       = agotado || contactoLogrado;
  const [modalCierre, setModalCierre] = useState(false);

  return (
    <>
      <div className={`border rounded-xl p-4 ${
        agotado && !contactoLogrado ? "bg-red-50 border-red-200"
        : contactoLogrado ? "bg-green-50 border-green-200"
        : "bg-white border-gray-200"
      }`}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800">Intentos de contacto 3×3</span>
            <div className="flex items-center gap-1">
              {Array.from({ length: MAX_INTENTOS }).map((_, i) => {
                const it = intentos[i];
                return <div key={i} className={`w-2.5 h-2.5 rounded-full ${it ? (it.contesto ? "bg-green-500" : "bg-orange-400") : "bg-gray-200"}`} />;
              })}
            </div>
            <span className="text-xs text-gray-400">{intentos.length}/{MAX_INTENTOS}</span>
          </div>
          <div className="flex items-center gap-2">
            {esPsicologo && !bloqueado && (
              <button onClick={onRegistrar}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
                Registrar intento
              </button>
            )}
            {agotado && !contactoLogrado && (
              <>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">Ciclo agotado</span>
                {esPsicologo && (
                  <button onClick={() => setModalCierre(true)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors">
                    Cerrar remisión
                  </button>
                )}
              </>
            )}
            {contactoLogrado && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700 border border-green-200">Contacto logrado</span>
            )}
          </div>
        </div>
        {intentos.length === 0 ? (
          <p className="text-xs text-gray-400 italic">Sin intentos registrados.</p>
        ) : (
          <div className="space-y-1.5">
            {intentos.map((it, i) => (
              <div key={it.id} className="flex items-center gap-2 text-xs">
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${it.contesto ? "bg-green-500" : "bg-orange-400"}`} />
                <span className="text-gray-500 font-medium">Intento {i + 1}</span>
                <span className="text-gray-400">{it.fecha} · {it.hora}</span>
                <span className={it.contesto ? "text-green-600 font-medium" : "text-orange-600"}>
                  {it.contesto ? "Contestó" : "No contestó"}
                </span>
                {it.nota && <span className="text-gray-400">— {it.nota}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
      {modalCierre && (
        <ModalCerrarRemision
          onConfirmar={() => { setModalCierre(false); onCerrarRemision?.(); }}
          onCerrar={() => setModalCierre(false)}
        />
      )}
    </>
  );
}

// ── Modal reprogramar ─────────────────────────────────────────────────────────
function ModalReprogramar({ sesionNumero, onGuardar, onCerrar }) {
  const [fecha, setFecha] = useState("");
  const [hora,  setHora]  = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Reprogramar sesión {sesionNumero}</h2>
        <p className="text-sm text-gray-500 mb-5">Elige la nueva fecha y hora.</p>
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Hora</label>
            <input type="time" value={hora} onChange={(e) => setHora(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!fecha || !hora} onClick={() => onGuardar({ fecha, hora })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Card de contacto ──────────────────────────────────────────────────────────
function ContactoCard({ contacto, esPsicologo, sesionData, onRegistrarSesion, onVerSesion, onUpdate }) {
  const [reprogramar, setReprogramar] = useState(false);

  const esAgendada  = contacto.resultado === "sesion_agendada";
  const esRealizada = contacto.resultado === "sesion_realizada";
  const esCancelada = contacto.resultado === "sesion_cancelada";
  const esSimple    = contacto.resultado === "contacto_simple";

  const handleRegistrar = () =>
    onRegistrarSesion?.({
      id: contacto.id,
      numero: contacto.sesionNumero,
      tipo: contacto.sesionTipo,
      fecha: contacto.sesionFecha,
      hora: contacto.sesionHora,
    });

  const handleVerSesion = () =>
    onVerSesion?.({
      id: contacto.id,
      numero: contacto.sesionNumero,
      tipo: contacto.sesionTipo,
    });

  const handleCancelar = () =>
    onUpdate?.(contacto.id, { resultado: "sesion_cancelada" });

  const handleReprogramar = ({ fecha, hora }) => {
    onUpdate?.(contacto.id, { sesionFecha: fecha, sesionHora: hora });
    setReprogramar(false);
  };

  const badgeStyle = esRealizada ? "bg-green-100 text-green-700 border-green-200"
    : esCancelada ? "bg-gray-100 text-gray-500 border-gray-200"
    : esSimple    ? "bg-blue-100 text-blue-700 border-blue-200"
    : "bg-violet-100 text-violet-700 border-violet-200";

  const badgeLabel = esRealizada ? "Realizada" : esCancelada ? "Cancelada" : esSimple ? "Contacto" : "Agendada";
  const icono      = esRealizada ? "✅" : esCancelada ? "✕" : esSimple ? "💬" : "📅";
  const iconoBg    = esRealizada ? "bg-green-100" : esCancelada ? "bg-gray-100" : esSimple ? "bg-blue-100" : "bg-violet-100";

  return (
    <>
      <div className={`border rounded-xl p-4 shadow-sm ${esCancelada ? "bg-gray-50 border-gray-200 opacity-70" : "bg-white border-gray-200"}`}>
        <div className="flex items-start justify-between gap-3 mb-0">
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-base flex-shrink-0 mt-0.5 ${iconoBg}`}>
              {icono}
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">{contacto.fecha} · {contacto.hora}</p>
              {esSimple ? (
                <>
                  <p className="text-sm font-medium text-gray-800">Contacto sin sesión</p>
                  {contacto.nota && <p className="text-xs text-gray-500 mt-0.5">{contacto.nota}</p>}
                </>
              ) : (
                <>
                  <p className="text-sm font-medium text-gray-800">
                    Sesión {contacto.sesionNumero}{" "}
                    {esRealizada ? "realizada" : esCancelada ? "cancelada" : "agendada"} —{" "}
                    <span className="font-normal text-gray-600">{contacto.sesionTipo}</span>
                  </p>
                  {(esAgendada || esCancelada) && contacto.sesionFecha && (
                    <p className={`text-xs mt-0.5 font-medium ${esCancelada ? "text-gray-400 line-through" : "text-violet-600"}`}>
                      📅 {contacto.sesionFecha} a las {contacto.sesionHora}
                    </p>
                  )}
                </>
              )}
            </div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full border font-medium flex-shrink-0 ${badgeStyle}`}>
            {badgeLabel}
          </span>
        </div>

        {esPsicologo && (esAgendada || esRealizada) && (
          <div className="flex gap-2 pt-3 mt-3 border-t border-gray-100 flex-wrap">
            {esRealizada && (
              <button onClick={handleVerSesion}
                className="text-xs px-3 py-1.5 rounded-lg border border-violet-200 text-violet-700 hover:bg-violet-50 font-medium transition-colors">
                Ver sesión
              </button>
            )}
            {esAgendada && (
              <>
                <button onClick={handleRegistrar}
                  className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors">
                  Registrar sesión
                </button>
                <button onClick={() => setReprogramar(true)}
                  className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-colors">
                  Reprogramar
                </button>
                <button onClick={handleCancelar}
                  className="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 font-medium transition-colors">
                  Cancelar sesión
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {reprogramar && (
        <ModalReprogramar
          sesionNumero={contacto.sesionNumero}
          onGuardar={handleReprogramar}
          onCerrar={() => setReprogramar(false)}
        />
      )}
    </>
  );
}

// ── Tab principal ─────────────────────────────────────────────────────────────
export default function TabSesiones({
  detalle, contactos, sesionesData = {}, esPsicologo,
  onNuevoContacto, onUpdateContacto, onRegistrarSesion, onVerSesion, onCerrarRemision, onCambiarEstado,
}) {
  const [intentos,      setIntentos]      = useState(detalle.intentos ?? []);
  const [modalContacto, setModalContacto] = useState(false);
  const [modalIntento,  setModalIntento]  = useState(false);

  const proximaSesion = contactos.length > 0
    ? Math.max(...contactos.map((c) => c.sesionNumero)) + 1
    : 1;

  const handleGuardarContacto = (contacto) => {
    onNuevoContacto?.(contacto);
    const esExitoso = contacto.resultado !== "intento";
    if (esExitoso && contactos.length === 0) {
      onCambiarEstado?.("En gestión");
    }
    setModalContacto(false);
  };

  const handleIntento = ({ contesto, nota }) => {
    setIntentos((prev) => [...prev, {
      id: Date.now(),
      fecha: new Date().toISOString().split("T")[0],
      hora: new Date().toTimeString().slice(0, 5),
      contesto, nota,
    }]);
    setModalIntento(false);
  };

  return (
    <div className="space-y-4">

      {/* Bloque 3×3 */}
      <Bloque3x3
        intentos={intentos}
        esPsicologo={esPsicologo}
        onRegistrar={() => setModalIntento(true)}
        onCerrarRemision={onCerrarRemision}
      />

      {/* Encabezado lista de contactos */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
          Contactos <span className="text-gray-500 font-normal normal-case">({contactos.length})</span>
        </p>
        {esPsicologo && (
          <button onClick={() => setModalContacto(true)}
            className="text-sm font-medium px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
            + Registrar contacto
          </button>
        )}
      </div>

      {/* Lista */}
      {contactos.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl py-12 text-center text-gray-400 text-sm shadow-sm">
          No hay contactos registrados aún.
        </div>
      ) : (
        <div className="space-y-3">
          {contactos.map((c) => (
            <ContactoCard
              key={c.id}
              contacto={c}
              esPsicologo={esPsicologo}
              sesionData={sesionesData[c.id] ?? null}
              onRegistrarSesion={onRegistrarSesion}
              onVerSesion={onVerSesion}
              onUpdate={onUpdateContacto}
            />
          ))}
        </div>
      )}

      {modalContacto && (
        <ModalRegistrarContacto
          proximaSesion={proximaSesion}
          onGuardar={handleGuardarContacto}
          onCerrar={() => setModalContacto(false)}
        />
      )}
      {modalIntento && (
        <ModalRegistrarIntento
          onGuardar={handleIntento}
          onCerrar={() => setModalIntento(false)}
        />
      )}
    </div>
  );
}
