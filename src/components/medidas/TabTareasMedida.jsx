import { useState } from "react";

const estadoTarea = {
  "Completada": "bg-green-100 text-green-700 border-green-200",
  "Pendiente":  "bg-yellow-100 text-yellow-700 border-yellow-200",
  "Devuelto":   "bg-amber-100 text-amber-800 border-amber-200",
};

const OPCIONES_MEDIDAS = [
  "Alojamiento temporal",
  "Transporte de emergencia",
  "Kit de alimentación",
  "Kit de vestuario",
  "Atención en salud",
  "Medida de protección urgente",
];

// Causales de conclusión una vez hay contacto (la falta de contacto como tal se
// gestiona aparte, en el bloque 3x3 — ver Bloque3x3Medidas).
const MOTIVOS_CONCLUSION_TEMPRANA = [
  "Desistimiento de la ciudadana",
  "No hay riesgo de feminicidio y tiene rutas de atención activas",
];

const MAX_INTENTOS = 3;

// Agrupa los intentos de contacto por fecha, preservando el orden de registro.
function agruparIntentosPorFecha(intentos) {
  const grupos = [];
  const indicePorFecha = new Map();
  intentos.forEach((intento) => {
    if (!indicePorFecha.has(intento.fecha)) {
      indicePorFecha.set(intento.fecha, grupos.length);
      grupos.push({ fecha: intento.fecha, items: [] });
    }
    grupos[indicePorFecha.get(intento.fecha)].items.push(intento);
  });
  return grupos;
}

// ── Bloque 3×3: intentos de contacto fallidos ───────────────────────────────
function ModalRegistrarIntentoMedidas({ onGuardar, onCerrar }) {
  const [contesto, setContesto] = useState(null);
  const [nota, setNota] = useState("");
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
                    contesto === v ? "bg-emerald-600 text-white border-emerald-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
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
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={contesto === null} onClick={() => onGuardar({ contesto, nota })}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40">
            Guardar
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalCerrarRemisionMedidas({ onConfirmar, onCerrar }) {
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

function Bloque3x3Medidas({ intentos, contactoLogrado, cerrada, esAgenteMedidas, onRegistrar, onCerrarRemision }) {
  const agotado   = intentos.length >= MAX_INTENTOS;
  const bloqueado = agotado || contactoLogrado || cerrada;
  const [modalCierre, setModalCierre] = useState(false);
  const grupos = agruparIntentosPorFecha(intentos);

  return (
    <>
      <div className={`border rounded-xl p-4 ${
        cerrada ? "bg-gray-50 border-gray-200"
        : agotado && !contactoLogrado ? "bg-red-50 border-red-200"
        : contactoLogrado ? "bg-green-50 border-green-200"
        : "bg-white border-gray-200"
      }`}>
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-gray-800">Intentos de contacto fallidos (3×3)</span>
            <div className="flex items-center gap-1">
              {Array.from({ length: MAX_INTENTOS }).map((_, i) => {
                const it = intentos[i];
                return <div key={i} className={`w-2.5 h-2.5 rounded-full ${it ? (it.contesto ? "bg-green-500" : "bg-orange-400") : "bg-gray-200"}`} />;
              })}
            </div>
            <span className="text-xs text-gray-400">{intentos.length}/{MAX_INTENTOS}</span>
          </div>
          <div className="flex items-center gap-2">
            {esAgenteMedidas && !bloqueado && (
              <button onClick={onRegistrar}
                className="text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
                Registrar intento fallido
              </button>
            )}
            {cerrada && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-200 text-gray-600 border border-gray-300">Remisión cerrada sin contacto</span>
            )}
            {!cerrada && agotado && !contactoLogrado && (
              <>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-100 text-red-700 border border-red-200">Ciclo agotado</span>
                {esAgenteMedidas && (
                  <button onClick={() => setModalCierre(true)}
                    className="text-xs font-medium px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors">
                    Cerrar remisión por no contacto
                  </button>
                )}
              </>
            )}
            {contactoLogrado && (
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700 border border-green-200">Contacto logrado</span>
            )}
          </div>
        </div>
        {grupos.length === 0 ? (
          <p className="text-xs text-gray-400 italic">Sin intentos registrados.</p>
        ) : (
          <div className="space-y-3">
            {grupos.map((grupo) => (
              <div key={grupo.fecha}>
                <p className="text-xs font-medium text-gray-500 mb-1">📅 {grupo.fecha}</p>
                <div className="space-y-1.5 pl-4">
                  {grupo.items.map((it) => (
                    <div key={it.id} className="flex items-center gap-2 text-xs">
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${it.contesto ? "bg-green-500" : "bg-orange-400"}`} />
                      <span className="text-gray-400">{it.hora}</span>
                      <span className={it.contesto ? "text-green-600 font-medium" : "text-orange-600"}>
                        {it.contesto ? "Contestó" : "No contestó"}
                      </span>
                      {it.nota && <span className="text-gray-400">— {it.nota}</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {modalCierre && (
        <ModalCerrarRemisionMedidas
          onConfirmar={() => { setModalCierre(false); onCerrarRemision?.(); }}
          onCerrar={() => setModalCierre(false)}
        />
      )}
    </>
  );
}

function ModalGestionarCaso({ remision, fechaContacto, onCerrar, onConfirmar }) {
  const [paso, setPaso] = useState(1); // 1: continuar o concluir · 2a: motivo conclusión · 2: consentimiento · 2b: sin consentimiento · 3: entrevista
  const [motivoConclusion, setMotivoConclusion] = useState("");
  const [notaConclusion, setNotaConclusion] = useState("");
  const [hallazgos, setHallazgos] = useState("");
  const [medidasRequeridas, setMedidasRequeridas] = useState(remision.medidasSolicitadas);
  const [planAccion, setPlanAccion] = useState("");
  const [urlCruzRoja, setUrlCruzRoja] = useState("");
  const [urlDeclaracionJurada, setUrlDeclaracionJurada] = useState("");

  const toggleMedida = (m) => {
    setMedidasRequeridas((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  };

  const confirmarConclusion = () => {
    onConfirmar({ tipo: "concluida", fecha: fechaContacto, motivo: motivoConclusion, nota: notaConclusion });
  };

  const confirmarSinConsentimiento = () => {
    onConfirmar({ tipo: "sin_consentimiento", fecha: fechaContacto, nota: notaConclusion });
  };

  const confirmarEntrevista = () => {
    onConfirmar({
      tipo: "entrevista",
      fecha: fechaContacto,
      hallazgos,
      medidasRequeridas,
      planAccion,
      urlCruzRoja,
      urlDeclaracionJurada,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Gestionar caso — Medidas de Emergencia</h2>
        <p className="text-sm text-gray-500 mb-5">
          Caso <span className="font-medium text-gray-700">{remision.caso.nombre}</span> · {remision.caso.id}
        </p>

        {/* Paso 1 — contacto ya confirmado por el bloque 3x3 */}
        <div className="mb-5">
          <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3 mb-4 text-sm text-green-700">
            ✓ Contacto efectivo confirmado el {fechaContacto}.
          </div>
          <label className="block text-xs font-medium text-gray-700 mb-2">¿Cómo continúa el caso?</label>
          <div className="flex gap-3">
            <button onClick={() => setPaso(2)}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${paso === 2 || paso === "2b" || paso === 3 ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
              Continuar con consentimiento informado
            </button>
            <button onClick={() => setPaso("2a")}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${paso === "2a" ? "border-red-400 bg-red-50 text-red-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
              ✕ Concluir gestión
            </button>
          </div>
        </div>

        {/* Paso 2a — conclusión temprana (sin contacto o no cumple criterios) */}
        {paso === "2a" && (
          <div className="border-t border-gray-100 pt-5 mb-5">
            <p className="text-xs font-medium text-gray-700 mb-2">Motivo de conclusión</p>
            <div className="flex flex-col gap-2 mb-4">
              {MOTIVOS_CONCLUSION_TEMPRANA.map((m) => (
                <button key={m} type="button" onClick={() => setMotivoConclusion(m)}
                  className={`text-left px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    motivoConclusion === m ? "bg-red-600 text-white border-red-600" : "bg-white text-gray-600 border-gray-200 hover:border-red-300 hover:bg-red-50"
                  }`}>
                  {m}
                </button>
              ))}
            </div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Observación</label>
            <textarea value={notaConclusion} onChange={(e) => setNotaConclusion(e.target.value)} rows={3}
              placeholder="Describe lo ocurrido en el intento de contacto o por qué el caso no cumple criterios de ME…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none mb-5" />
            <div className="flex gap-2 justify-end">
              <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
              <button disabled={!fechaContacto || !motivoConclusion || !notaConclusion.trim()} onClick={confirmarConclusion}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-40">
                Registrar conclusión
              </button>
            </div>
          </div>
        )}

        {/* Paso 2 — consentimiento informado */}
        {paso === 2 && (
          <div className="border-t border-gray-100 pt-5 mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-2">¿La víctima otorga el consentimiento informado para la entrevista de caracterización?</label>
            <div className="flex gap-3 mb-4">
              <button onClick={() => setPaso(3)} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-medium text-gray-500 hover:border-green-400 hover:bg-green-50 hover:text-green-700 transition-colors">
                ✓ Otorga consentimiento
              </button>
              <button onClick={() => setPaso("2b")} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-sm font-medium text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700 transition-colors">
                ✕ No otorga consentimiento
              </button>
            </div>
            <div className="flex gap-2 justify-end">
              <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
            </div>
          </div>
        )}

        {/* Paso 2b — no otorga consentimiento */}
        {paso === "2b" && (
          <div className="border-t border-gray-100 pt-5 mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-1">Observación</label>
            <textarea value={notaConclusion} onChange={(e) => setNotaConclusion(e.target.value)} rows={3}
              placeholder="Describe el contexto por el que la víctima no otorga el consentimiento informado…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none mb-5" />
            <div className="flex gap-2 justify-end">
              <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
              <button disabled={!fechaContacto || !notaConclusion.trim()} onClick={confirmarSinConsentimiento}
                className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-40">
                Registrar
              </button>
            </div>
          </div>
        )}

        {/* Paso 3 — entrevista de caracterización */}
        {paso === 3 && (
          <div className="border-t border-gray-100 pt-5">
            <p className="text-sm font-semibold text-gray-800 mb-3">Entrevista de caracterización (consentimiento informado otorgado)</p>

            <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3 mb-4 text-xs text-blue-800">
              <p className="font-medium mb-1">📋 Pendiente por construir: entrevista completa</p>
              <p>
                Aquí van las <strong>8 secciones con las 20 preguntas nuevas</strong> de la entrevista de caracterización
                (I. Datos generales · II. Información familiar · III. Apoyo para alojamiento · IV. Movilización y
                transporte · V. Alimentación · VI. Atención Psicojurídica · VII. Vestuario · VIII. Otras necesidades),
                según el Guion Funcional y la hoja "Entrevista caracterización ME". Los 30 campos restantes (de 50 en
                total) se autocompletan desde lo ya registrado en SALVIA. Por ahora este paso usa una versión
                simplificada (hallazgos + medidas + plan de acción) mientras se confirma el instrumento Kobo de
                referencia.
              </p>
            </div>

            <label className="block text-xs font-medium text-gray-700 mb-1">Hallazgos de la entrevista</label>
            <textarea value={hallazgos} onChange={(e) => setHallazgos(e.target.value)} rows={3}
              placeholder="Información adicional identificada durante la entrevista sobre la situación de riesgo de feminicidio…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none mb-4" />

            <label className="block text-xs font-medium text-gray-700 mb-2">Medidas requeridas</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {OPCIONES_MEDIDAS.map((m) => (
                <button key={m} type="button" onClick={() => toggleMedida(m)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                    medidasRequeridas.includes(m) ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-gray-600 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50"
                  }`}>
                  {m}
                </button>
              ))}
            </div>

            <label className="block text-xs font-medium text-gray-700 mb-1">Plan de acción</label>
            <textarea value={planAccion} onChange={(e) => setPlanAccion(e.target.value)} rows={3}
              placeholder="Medidas, atenciones, remisiones y acciones requeridas por los equipos de SALVIA de acuerdo con las necesidades identificadas…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none mb-4" />

            <div className="grid grid-cols-1 gap-3 mb-5">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Enlace — remisión a Cruz Roja</label>
                <input type="url" value={urlCruzRoja} onChange={(e) => setUrlCruzRoja(e.target.value)}
                  placeholder="https://…"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Enlace — declaración jurada</label>
                <input type="url" value={urlDeclaracionJurada} onChange={(e) => setUrlDeclaracionJurada(e.target.value)}
                  placeholder="https://…"
                  className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
              <button disabled={!hallazgos.trim() || medidasRequeridas.length === 0 || !planAccion.trim() || !urlCruzRoja.trim() || !urlDeclaracionJurada.trim()}
                onClick={confirmarEntrevista}
                className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40">
                Guardar entrevista
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const RESULTADO_TAREA_GESTION = {
  entrevista:          { label: "✓ Entrevista registrada",   className: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  concluida:           { label: "✕ Concluida sin ME",        className: "bg-red-100 text-red-700 border-red-200" },
  sin_consentimiento:  { label: "✕ Sin consentimiento",      className: "bg-red-100 text-red-700 border-red-200" },
};

function TareaEntrevistaCaracterizacion({ esAgenteMedidas, remision, fechaContacto, onCompletada }) {
  const [estado, setEstado] = useState("Pendiente");
  const [resultado, setResultado] = useState(null);
  const [modal, setModal] = useState(false);

  const handleConfirmar = (data) => { setResultado(data); setEstado("Completada"); setModal(false); onCompletada?.(data); };

  const notaResultado = resultado?.nota || resultado?.hallazgos;

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">📝</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Contactar víctima y realizar entrevista de caracterización</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
            {resultado && (
              <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${RESULTADO_TAREA_GESTION[resultado.tipo].className}`}>
                {RESULTADO_TAREA_GESTION[resultado.tipo].label}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-1">
            {fechaContacto
              ? "Registrar consentimiento informado y, si se otorga, completar la entrevista de caracterización (hallazgos, medidas requeridas, plan de acción y anexos)."
              : "Se habilita una vez el bloque de arriba registre un contacto efectivo."}
          </p>
          {resultado?.tipo === "concluida" && <p className="text-xs text-red-600 italic line-clamp-1">{resultado.motivo}</p>}
          {notaResultado && <p className="text-xs text-gray-500 italic line-clamp-1">"{notaResultado}"</p>}
          <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Agente de Medidas"}</p>
        </div>
        {esAgenteMedidas && estado === "Pendiente" && fechaContacto && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Gestionar
          </button>
        )}
      </div>
      {modal && <ModalGestionarCaso remision={remision} fechaContacto={fechaContacto} onCerrar={() => setModal(false)} onConfirmar={handleConfirmar} />}
    </>
  );
}

// ── Riesgo inminente — Vía A/Vía B: decisión del Supervisor ME ─────────────
function ModalDecisionRiesgoInminente({ onCerrar, onConfirmar }) {
  const [viaA, setViaA] = useState(false);
  const [viaB, setViaB] = useState(false);
  const puedeConfirmar = viaA || viaB;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">🔥 Decidir vía de atención — Riesgo Inminente</h2>
        <p className="text-sm text-gray-500 mb-5">Puedes elegir una opción o solicitar la gestión simultánea de ambas.</p>
        <div className="space-y-3 mb-6">
          <label className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50">
            <input type="checkbox" checked={viaA} onChange={(e) => setViaA(e.target.checked)} className="mt-0.5 rounded accent-red-600" />
            <span>
              <span className="block text-sm font-medium text-gray-800">Vía A — Asignación inmediata a Agente de Medidas</span>
              <span className="block text-xs text-gray-500">El agente prioriza contacto y entrevista de caracterización de inmediato.</span>
            </span>
          </label>
          <label className="flex items-start gap-3 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50">
            <input type="checkbox" checked={viaB} onChange={(e) => setViaB(e.target.checked)} className="mt-0.5 rounded accent-red-600" />
            <span>
              <span className="block text-sm font-medium text-gray-800">Vía B — Derivar a Supervisión del Convenio</span>
              <span className="block text-xs text-gray-500">Escala a Cruz Roja para entrega inmediata (hotel/transporte), sin esperar caracterización.</span>
            </span>
          </label>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!puedeConfirmar} onClick={() => onConfirmar({ viaA, viaB })}
            className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-40">
            Confirmar decisión
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaDecisionRiesgoInminente({ esSupervisorME, resultado, onResultado }) {
  const [modal, setModal] = useState(false);
  const estado = resultado ? "Completada" : "Pendiente";
  return (
    <>
      <div className={`border-2 rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-red-50 border-red-300"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">🔥</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Decidir vía de atención — Riesgo Inminente</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">
            Alerta automática por riesgo inminente. Decide si se asigna de inmediato a un Agente ME, se deriva a Supervisión del Convenio, o ambas simultáneamente.
          </p>
          {resultado && (
            <p className="text-xs text-gray-500">
              {resultado.viaA && "✓ Vía A: asignación inmediata"}{resultado.viaA && resultado.viaB && " · "}{resultado.viaB && "✓ Vía B: derivado a Supervisión del Convenio"}
            </p>
          )}
          <p className="text-xs text-gray-400">Supervisor de Medidas</p>
        </div>
        {esSupervisorME && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors">
            Decidir
          </button>
        )}
      </div>
      {modal && <ModalDecisionRiesgoInminente onCerrar={() => setModal(false)} onConfirmar={(data) => { onResultado(data); setModal(false); }} />}
    </>
  );
}

// ── Riesgo inminente — Vía B, paso 1: Supervisión del Convenio escala ───────
function TareaEscalarConvenio({ esConvenio, resultado, onResultado }) {
  const estado = resultado ? "Completada" : "Pendiente";
  return (
    <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
      <span className="text-base mt-0.5 flex-shrink-0">📣</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="font-medium text-gray-800 text-sm">Escalar a Cruz Roja (riesgo inminente)</p>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
        </div>
        <p className="text-xs text-gray-500 mb-1">Derivar el caso a Cruz Roja para entrega inmediata de la medida, sin esperar caracterización completa.</p>
        <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Supervisión del Convenio"}</p>
      </div>
      {esConvenio && estado === "Pendiente" && (
        <button onClick={() => onResultado({ fecha: new Date().toISOString().split("T")[0] })}
          className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors">
          Escalar a Cruz Roja
        </button>
      )}
    </div>
  );
}

// ── Riesgo inminente — Vía B, paso 2: Cruz Roja entrega sin caracterización ─
function ModalEntregaInmediata({ medidas, onCerrar, onConfirmar }) {
  const [medidasEntregadas, setMedidasEntregadas] = useState([]);
  const [comentarios, setComentarios] = useState("");
  const toggle = (m) => setMedidasEntregadas((prev) => prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]);
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Entregar medida inmediata</h2>
        <p className="text-sm text-gray-500 mb-4">Riesgo inminente: entrega sin esperar caracterización completa ni declaración jurada.</p>
        <label className="block text-xs font-medium text-gray-700 mb-2">Medidas entregadas</label>
        <div className="flex flex-wrap gap-2 mb-4">
          {medidas.map((m) => (
            <button key={m} type="button" onClick={() => toggle(m)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                medidasEntregadas.includes(m) ? "bg-pink-600 text-white border-pink-600" : "bg-white text-gray-600 border-gray-200 hover:border-pink-300 hover:bg-pink-50"
              }`}>
              {m}
            </button>
          ))}
        </div>
        <label className="block text-xs font-medium text-gray-700 mb-1">Comentarios</label>
        <textarea value={comentarios} onChange={(e) => setComentarios(e.target.value)} rows={3}
          placeholder="Ej: Hotel asignado en zona segura, traslado realizado el mismo día…"
          className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none mb-5" />
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={medidasEntregadas.length === 0}
            onClick={() => onConfirmar({ medidasEntregadas, comentarios, fecha: new Date().toISOString().split("T")[0] })}
            className="px-4 py-2 text-sm rounded-lg bg-pink-600 text-white font-medium hover:bg-pink-700 transition-colors disabled:opacity-40">
            Registrar entrega
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaEntregaInmediata({ esCruzRoja, medidas, resultado, onResultado }) {
  const [modal, setModal] = useState(false);
  const estado = resultado ? "Completada" : "Pendiente";
  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">🏨</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Entregar medida inmediata (sin caracterización previa)</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">Entregar hotel/transporte de emergencia para sacar a la persona del contexto de riesgo.</p>
          {resultado?.comentarios && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.comentarios}"</p>}
          <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Operador Cruz Roja"}</p>
        </div>
        {esCruzRoja && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-700 text-white transition-colors">
            Registrar entrega
          </button>
        )}
      </div>
      {modal && <ModalEntregaInmediata medidas={medidas} onCerrar={() => setModal(false)} onConfirmar={(data) => { onResultado(data); setModal(false); }} />}
    </>
  );
}

// ── Riesgo inminente — Vía B, paso 3: confirmar persona segura ──────────────
function TareaConfirmarSeguridad({ esAgenteMedidas, resultado, onConfirmar }) {
  const estado = resultado ? "Completada" : "Pendiente";
  return (
    <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
      <span className="text-base mt-0.5 flex-shrink-0">🛡️</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <p className="font-medium text-gray-800 text-sm">Confirmar que la persona está en lugar seguro</p>
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
        </div>
        <p className="text-xs text-gray-500 mb-1">Una vez confirmado, el caso retoma el curso normal: caracterización, declaración jurada y el resto del proceso.</p>
        <p className="text-xs text-gray-400">{resultado ? resultado.fecha : "Agente de Medidas"}</p>
      </div>
      {esAgenteMedidas && estado === "Pendiente" && (
        <button onClick={() => onConfirmar({ fecha: new Date().toISOString().split("T")[0] })}
          className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
          Confirmar seguridad
        </button>
      )}
    </div>
  );
}

function TareaContactoVictima({ esAgenteMedidas, remision, onEntrevistaCompletada }) {
  const [intentos, setIntentos] = useState([]);
  const [cerrada, setCerrada] = useState(false);
  const [modalIntento, setModalIntento] = useState(false);

  const intentoExitoso = intentos.find((i) => i.contesto);
  const contactoLogrado = Boolean(intentoExitoso);

  const handleIntento = ({ contesto, nota }) => {
    setIntentos((prev) => [...prev, {
      id: prev.length + 1,
      fecha: new Date().toISOString().split("T")[0],
      hora: new Date().toTimeString().slice(0, 5),
      contesto, nota,
    }]);
    setModalIntento(false);
  };

  return (
    <div className="space-y-3">
      <Bloque3x3Medidas
        intentos={intentos}
        contactoLogrado={contactoLogrado}
        cerrada={cerrada}
        esAgenteMedidas={esAgenteMedidas}
        onRegistrar={() => setModalIntento(true)}
        onCerrarRemision={() => setCerrada(true)}
      />
      <TareaEntrevistaCaracterizacion
        esAgenteMedidas={esAgenteMedidas}
        remision={remision}
        fechaContacto={intentoExitoso?.fecha ?? null}
        onCompletada={onEntrevistaCompletada}
      />
      {modalIntento && (
        <ModalRegistrarIntentoMedidas onGuardar={handleIntento} onCerrar={() => setModalIntento(false)} />
      )}
    </div>
  );
}

// ── Revisión de la caracterización por el Supervisor de Medidas ─────────────
function ModalRevisionCaracterizacion({ entrevista, onCerrar, onConfirmar }) {
  const [resultado, setResultado] = useState(null); // "aprobado" | "devuelto"
  const [nota, setNota] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Revisar caracterización</h2>
        <p className="text-sm text-gray-500 mb-4">Verifica que la información y los documentos cargados estén completos, consistentes y con la calidad requerida.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-5 space-y-2 text-xs">
          <p><span className="font-medium text-gray-700">Hallazgos:</span> {entrevista.hallazgos}</p>
          <p><span className="font-medium text-gray-700">Medidas requeridas:</span> {entrevista.medidasRequeridas.join(", ")}</p>
          <p><span className="font-medium text-gray-700">Plan de acción:</span> {entrevista.planAccion}</p>
          <p className="truncate"><span className="font-medium text-gray-700">Remisión Cruz Roja:</span> {entrevista.urlCruzRoja}</p>
          <p className="truncate"><span className="font-medium text-gray-700">Declaración jurada:</span> {entrevista.urlDeclaracionJurada}</p>
        </div>
        <div className="flex gap-3 mb-5">
          <button onClick={() => { setResultado("aprobado"); setNota(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === "aprobado" ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            ✓ Aprobado por ME
          </button>
          <button onClick={() => { setResultado("devuelto"); setNota(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === "devuelto" ? "border-red-400 bg-red-50 text-red-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            ✕ Devuelto para ajuste
          </button>
        </div>
        {resultado === "devuelto" && (
          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-1">Observaciones para el Agente de Medidas</label>
            <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3}
              placeholder="Describe qué información o documento falta ajustar…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
        )}
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!resultado || (resultado === "devuelto" && !nota.trim())} onClick={() => onConfirmar({ resultado, nota })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${resultado === "devuelto" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            {resultado === "devuelto" ? "Devolver para ajuste" : "Aprobar y enviar a Supervisión del Convenio"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaRevisionCaracterizacion({ esSupervisorME, esAgenteMedidas, entrevista, resultado, onResultado, onReenviar }) {
  const [modal, setModal] = useState(false);
  const estado = !resultado ? "Pendiente" : resultado.resultado === "aprobado" ? "Completada" : "Devuelto";

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${
        estado === "Completada" ? "bg-gray-50 border-gray-200" : estado === "Devuelto" ? "bg-amber-50 border-amber-200" : "bg-white border-gray-200"
      }`}>
        <span className="text-base mt-0.5 flex-shrink-0">🔍</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Revisar caracterización del caso</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">Verificar que la información y los documentos cargados estén completos, consistentes y con calidad para continuar el proceso.</p>
          {resultado?.nota && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.nota}"</p>}
          <p className="text-xs text-gray-400">Supervisor de Medidas</p>
        </div>
        {esSupervisorME && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Revisar
          </button>
        )}
        {esAgenteMedidas && estado === "Devuelto" && (
          <button onClick={onReenviar} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
            Reenviar para revisión
          </button>
        )}
      </div>
      {modal && (
        <ModalRevisionCaracterizacion entrevista={entrevista} onCerrar={() => setModal(false)}
          onConfirmar={(data) => { onResultado(data); setModal(false); }} />
      )}
    </>
  );
}

// ── Revisión de trazabilidad por Supervisión del Convenio ───────────────────
function ModalRevisionTrazabilidad({ entrevista, onCerrar, onConfirmar }) {
  const [resultado, setResultado] = useState(null); // "preaprobado" | "devuelto"
  const [nota, setNota] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Revisar trazabilidad del caso</h2>
        <p className="text-sm text-gray-500 mb-4">Verifica que la información de beneficiarios y la gestión del caso sea suficiente para continuar con el otorgamiento.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-5 space-y-2 text-xs">
          <p><span className="font-medium text-gray-700">Medidas requeridas:</span> {entrevista.medidasRequeridas.join(", ")}</p>
          <p><span className="font-medium text-gray-700">Plan de acción:</span> {entrevista.planAccion}</p>
        </div>
        <div className="flex gap-3 mb-5">
          <button onClick={() => { setResultado("preaprobado"); setNota(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === "preaprobado" ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            ✓ Preaprobado — enviar a Cruz Roja
          </button>
          <button onClick={() => { setResultado("devuelto"); setNota(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === "devuelto" ? "border-red-400 bg-red-50 text-red-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            ✕ Devolver a Medidas de Emergencia
          </button>
        </div>
        {resultado === "devuelto" && (
          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-1">Observaciones para Medidas de Emergencia</label>
            <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3}
              placeholder="Ej: Información de beneficiarios insuficiente, falta nombre/edad/documento…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
        )}
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!resultado || (resultado === "devuelto" && !nota.trim())} onClick={() => onConfirmar({ resultado, nota })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${resultado === "devuelto" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            {resultado === "devuelto" ? "Devolver a ME" : "Preaprobar y enviar a Cruz Roja"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaRevisionTrazabilidad({ esConvenio, esSupervisorME, entrevista, resultado, onResultado, onReenviar }) {
  const [modal, setModal] = useState(false);
  const estado = !resultado ? "Pendiente" : resultado.resultado === "preaprobado" ? "Completada" : "Devuelto";

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${
        estado === "Completada" ? "bg-gray-50 border-gray-200" : estado === "Devuelto" ? "bg-amber-50 border-amber-200" : "bg-white border-gray-200"
      }`}>
        <span className="text-base mt-0.5 flex-shrink-0">📂</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Revisar trazabilidad del caso</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">Validar que la información de beneficiarios sea suficiente antes de solicitar cotizaciones a Cruz Roja.</p>
          {resultado?.nota && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.nota}"</p>}
          <p className="text-xs text-gray-400">Supervisión del Convenio</p>
        </div>
        {esConvenio && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Revisar
          </button>
        )}
        {esSupervisorME && estado === "Devuelto" && (
          <button onClick={onReenviar} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
            Reenviar a Supervisión del Convenio
          </button>
        )}
      </div>
      {modal && (
        <ModalRevisionTrazabilidad entrevista={entrevista} onCerrar={() => setModal(false)}
          onConfirmar={(data) => { onResultado(data); setModal(false); }} />
      )}
    </>
  );
}

// ── Cotizaciones — Cruz Roja ─────────────────────────────────────────────────
function ModalCargarCotizaciones({ medidas, onCerrar, onConfirmar }) {
  const [valores, setValores] = useState(() => Object.fromEntries(medidas.map((m) => [m, ""])));
  const completo = medidas.every((m) => valores[m] && Number(valores[m]) > 0);
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Cargar cotizaciones</h2>
        <p className="text-sm text-gray-500 mb-5">Registra el valor cotizado para cada medida, de acuerdo con la Resolución 860 de 2024.</p>
        <div className="space-y-3 mb-6">
          {medidas.map((m) => (
            <div key={m}>
              <label className="block text-xs font-medium text-gray-700 mb-1">{m}</label>
              <input type="number" min={0} value={valores[m]} onChange={(e) => setValores((v) => ({ ...v, [m]: e.target.value }))}
                placeholder="Valor cotizado (COP)"
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white" />
            </div>
          ))}
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!completo} onClick={() => onConfirmar(medidas.map((m) => ({ medida: m, valor: Number(valores[m]) })))}
            className="px-4 py-2 text-sm rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-40">
            Enviar cotizaciones
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaCargarCotizaciones({ esCruzRoja, medidas, cotizaciones, onGuardar }) {
  const [modal, setModal] = useState(false);
  const estado = cotizaciones ? "Completada" : "Pendiente";

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${estado === "Completada" ? "bg-gray-50 border-gray-200" : "bg-white border-gray-200"}`}>
        <span className="text-base mt-0.5 flex-shrink-0">💰</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Cargar cotizaciones de las medidas</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">Registrar el valor cotizado para cada medida, según la Resolución 860 de 2024.</p>
          {cotizaciones && (
            <div className="mt-1 space-y-0.5">
              {cotizaciones.map((c) => (
                <p key={c.medida} className="text-xs text-gray-500">{c.medida}: ${c.valor.toLocaleString("es-CO")}</p>
              ))}
            </div>
          )}
          <p className="text-xs text-gray-400">Operador Cruz Roja</p>
        </div>
        {esCruzRoja && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Cargar cotizaciones
          </button>
        )}
      </div>
      {modal && (
        <ModalCargarCotizaciones medidas={medidas} onCerrar={() => setModal(false)}
          onConfirmar={(detalle) => { onGuardar(detalle); setModal(false); }} />
      )}
    </>
  );
}

// ── Aprobación de cotizaciones — Supervisión del Convenio ───────────────────
function ModalAprobarCotizaciones({ cotizaciones, onCerrar, onConfirmar }) {
  const [resultado, setResultado] = useState(null); // "aprobadas" | "no_cumple"
  const [nota, setNota] = useState("");
  const total = cotizaciones.reduce((acc, c) => acc + c.valor, 0);
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Revisar y aprobar cotizaciones</h2>
        <p className="text-sm text-gray-500 mb-4">Verifica que los valores cotizados por Cruz Roja se ajusten a la Resolución 860 de 2024.</p>
        <div className="bg-gray-50 rounded-xl p-4 mb-5 text-xs">
          {cotizaciones.map((c) => (
            <div key={c.medida} className="flex justify-between py-0.5">
              <span className="text-gray-600">{c.medida}</span>
              <span className="font-medium text-gray-800">${c.valor.toLocaleString("es-CO")}</span>
            </div>
          ))}
          <div className="flex justify-between border-t border-gray-200 pt-1.5 mt-1.5 font-semibold text-gray-800">
            <span>Total</span>
            <span>${total.toLocaleString("es-CO")}</span>
          </div>
        </div>
        <div className="flex gap-3 mb-5">
          <button onClick={() => { setResultado("aprobadas"); setNota(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === "aprobadas" ? "border-green-500 bg-green-50 text-green-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            ✓ Aprobar cotizaciones
          </button>
          <button onClick={() => { setResultado("no_cumple"); setNota(""); }}
            className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${resultado === "no_cumple" ? "border-red-400 bg-red-50 text-red-700" : "border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            ✕ No cumple
          </button>
        </div>
        {resultado === "no_cumple" && (
          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-1">Observaciones para Cruz Roja</label>
            <textarea value={nota} onChange={(e) => setNota(e.target.value)} rows={3}
              placeholder="Explica qué valores no se ajustan a la Resolución 860 de 2024…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-400 bg-white resize-none" />
          </div>
        )}
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button disabled={!resultado || (resultado === "no_cumple" && !nota.trim())} onClick={() => onConfirmar({ resultado, nota })}
            className={`px-4 py-2 text-sm rounded-lg font-medium text-white transition-colors disabled:opacity-40 ${resultado === "no_cumple" ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"}`}>
            {resultado === "no_cumple" ? "Devolver a Cruz Roja" : "Aprobar cotizaciones"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TareaAprobarCotizaciones({ esConvenio, esCruzRoja, cotizaciones, resultado, onResultado, onReenviar }) {
  const [modal, setModal] = useState(false);
  const estado = !resultado ? "Pendiente" : resultado.resultado === "aprobadas" ? "Completada" : "Devuelto";

  return (
    <>
      <div className={`border rounded-xl px-4 py-3 shadow-sm flex items-start gap-3 ${
        estado === "Completada" ? "bg-gray-50 border-gray-200" : estado === "Devuelto" ? "bg-amber-50 border-amber-200" : "bg-white border-gray-200"
      }`}>
        <span className="text-base mt-0.5 flex-shrink-0">✅</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <p className="font-medium text-gray-800 text-sm">Revisar y aprobar cotizaciones</p>
            <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${estadoTarea[estado]}`}>{estado}</span>
          </div>
          <p className="text-xs text-gray-500 mb-1">Validar que las cotizaciones de Cruz Roja se ajusten a la Resolución 860 de 2024.</p>
          {resultado?.nota && <p className="text-xs text-gray-500 italic line-clamp-1">"{resultado.nota}"</p>}
          <p className="text-xs text-gray-400">Supervisión del Convenio</p>
        </div>
        {esConvenio && estado === "Pendiente" && (
          <button onClick={() => setModal(true)} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors">
            Revisar
          </button>
        )}
        {esCruzRoja && estado === "Devuelto" && (
          <button onClick={onReenviar} className="flex-shrink-0 text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors">
            Recotizar
          </button>
        )}
      </div>
      {modal && (
        <ModalAprobarCotizaciones cotizaciones={cotizaciones} onCerrar={() => setModal(false)}
          onConfirmar={(data) => { onResultado(data); setModal(false); }} />
      )}
      {resultado?.resultado === "aprobadas" && (
        <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 text-sm text-green-700">
          ✓ Cotizaciones aprobadas — las medidas quedan listas para su entrega.
        </div>
      )}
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
  const esSupervisorME  = rol === "Supervisor Medidas";
  const esConvenio      = rol === "Supervisión del Convenio";
  const esCruzRoja      = rol === "Cruz Roja";

  const esRiesgoInminente = remision.urgencia === "Riesgo inminente";

  const [decisionRiesgoInminente, setDecisionRiesgoInminente] = useState(null);
  const [escalamientoConvenio, setEscalamientoConvenio] = useState(null);
  const [entregaInmediata, setEntregaInmediata] = useState(null);
  const [personaSegura, setPersonaSegura] = useState(null);

  const [entrevista, setEntrevista] = useState(null);
  const [revisionCaracterizacion, setRevisionCaracterizacion] = useState(null);
  const [revisionTrazabilidad, setRevisionTrazabilidad] = useState(null);
  const [cotizaciones, setCotizaciones] = useState(null);
  const [aprobacionCotizaciones, setAprobacionCotizaciones] = useState(null);

  const handleEntrevistaCompletada = (data) => {
    if (data.tipo === "entrevista") setEntrevista(data);
  };

  // Vía A (asignación inmediata) habilita el contacto de una vez. Si solo se
  // eligió la Vía B (derivar a Convenio/Cruz Roja), el contacto/entrevista de
  // caracterización espera hasta confirmar que la persona está en lugar seguro
  // — ahí el caso "retoma su curso normal" (Roles funciones.docx).
  const puedeIniciarContacto = !esRiesgoInminente || decisionRiesgoInminente?.viaA || Boolean(personaSegura);

  // Los "reenvíos" reabren el paso previo en el rol correspondiente, siguiendo
  // los condicionales documentados (Guion Funcional / flujograma Miro):
  // Supervisor ME devuelve → Agente ME ajusta y reenvía.
  // Supervisión del Convenio devuelve → vuelve a pasar por Supervisor ME.
  // Supervisión del Convenio no aprueba cotizaciones → Cruz Roja recotiza.
  const handleReenviarCaracterizacion = () => setRevisionCaracterizacion(null);
  const handleReenviarTrazabilidad = () => { setRevisionCaracterizacion(null); setRevisionTrazabilidad(null); };
  const handleReenviarCotizaciones = () => { setCotizaciones(null); setAprobacionCotizaciones(null); };

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Ciclo de gestión de la medida</p>

      {esRiesgoInminente && (
        <div className="bg-red-50 border-2 border-red-300 rounded-xl px-4 py-3 mb-1 flex items-center gap-2">
          <span className="text-red-600">🔥</span>
          <p className="text-sm text-red-700 font-medium">Caso marcado como Riesgo Inminente — se prioriza sobre el flujo normal.</p>
        </div>
      )}

      {esRiesgoInminente && (
        <TareaDecisionRiesgoInminente
          esSupervisorME={esSupervisorME}
          resultado={decisionRiesgoInminente}
          onResultado={setDecisionRiesgoInminente}
        />
      )}

      {esRiesgoInminente && decisionRiesgoInminente?.viaB && (
        <TareaEscalarConvenio
          esConvenio={esConvenio}
          resultado={escalamientoConvenio}
          onResultado={setEscalamientoConvenio}
        />
      )}

      {esRiesgoInminente && escalamientoConvenio && (
        <TareaEntregaInmediata
          esCruzRoja={esCruzRoja}
          medidas={remision.medidasSolicitadas}
          resultado={entregaInmediata}
          onResultado={setEntregaInmediata}
        />
      )}

      {esRiesgoInminente && entregaInmediata && (
        <TareaConfirmarSeguridad
          esAgenteMedidas={esAgenteMedidas}
          resultado={personaSegura}
          onConfirmar={setPersonaSegura}
        />
      )}

      {puedeIniciarContacto && (
        <TareaContactoVictima esAgenteMedidas={esAgenteMedidas} remision={remision} onEntrevistaCompletada={handleEntrevistaCompletada} />
      )}

      {entrevista && (
        <TareaRevisionCaracterizacion
          esSupervisorME={esSupervisorME}
          esAgenteMedidas={esAgenteMedidas}
          entrevista={entrevista}
          resultado={revisionCaracterizacion}
          onResultado={setRevisionCaracterizacion}
          onReenviar={handleReenviarCaracterizacion}
        />
      )}

      {revisionCaracterizacion?.resultado === "aprobado" && (
        <TareaRevisionTrazabilidad
          esConvenio={esConvenio}
          esSupervisorME={esSupervisorME}
          entrevista={entrevista}
          resultado={revisionTrazabilidad}
          onResultado={setRevisionTrazabilidad}
          onReenviar={handleReenviarTrazabilidad}
        />
      )}

      {revisionTrazabilidad?.resultado === "preaprobado" && (
        <TareaCargarCotizaciones
          esCruzRoja={esCruzRoja}
          medidas={entrevista.medidasRequeridas}
          cotizaciones={cotizaciones}
          onGuardar={setCotizaciones}
        />
      )}

      {cotizaciones && (
        <TareaAprobarCotizaciones
          esConvenio={esConvenio}
          esCruzRoja={esCruzRoja}
          cotizaciones={cotizaciones}
          resultado={aprobacionCotizaciones}
          onResultado={setAprobacionCotizaciones}
          onReenviar={handleReenviarCotizaciones}
        />
      )}

      <TareaGestionarTerritorio esEnlace={esEnlace} />
      <TareaMarcarOtorgada esCruzRoja={esCruzRoja} remision={remision} />
    </div>
  );
}
