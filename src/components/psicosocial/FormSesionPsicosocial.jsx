import { useState } from "react";
import { SCHEMAS_POR_TIPO, SECCIONES_SESION } from "../../data/formSesionPsicosocialSchema";
import FieldRenderer from "../form/FieldRenderer";
import BadgeRiesgo from "../BadgeRiesgo";

function construirEstadoInicial(secciones) {
  const estado = {};
  secciones.forEach((sec) => {
    sec.campos.forEach((campo) => {
      if (campo.tipo === "boolean")  estado[campo.id] = null;
      else if (campo.tipo === "multiple") estado[campo.id] = [];
      else estado[campo.id] = "";
    });
  });
  return estado;
}

function evaluarCondicional(condicional, valores) {
  if (!condicional) return true;
  const val = valores[condicional.campo];
  if (condicional.operador === "incluye") return Array.isArray(val) && val.includes(condicional.valor);
  return val === condicional.valor;
}

export default function FormSesionPsicosocial({ remision, sesion, soloLectura = false, valoresIniciales = null, onVolver, onGuardar }) {
  const secciones = (() => {
    const base = (sesion?.tipo && SCHEMAS_POR_TIPO[sesion.tipo]) ?? SECCIONES_SESION;
    if (sesion?.tipo === "Seguimiento" && (sesion?.numero ?? 0) < 3) {
      return base.filter((s) => s.id !== "cierre_opcional");
    }
    return base;
  })();
  const [seccionActiva, setSeccionActiva] = useState(0);
  const [valores, setValores] = useState(valoresIniciales ?? construirEstadoInicial(secciones));
  const [enviado, setEnviado] = useState(false);

  const seccion = secciones[seccionActiva];
  const esUltima = seccionActiva === secciones.length - 1;

  const set = (id, val) => setValores((v) => ({ ...v, [id]: val }));

  const handleSiguiente = () => {
    if (!esUltima) setSeccionActiva((s) => s + 1);
    else handleEnviar();
  };

  const handleEnviar = () => {
    setEnviado(true);
    onGuardar?.({ sesionId: sesion?.id, valores });
  };

  // Campos visibles de la sección actual (filtrando condicionales)
  const camposVisibles = seccion.campos.filter(
    (c) => c.tipo !== "info" && (!c.condicional || evaluarCondicional(c.condicional, valores))
  );
  const camposInfo = seccion.campos.filter(
    (c) => c.tipo === "info" && (!c.condicional || evaluarCondicional(c.condicional, valores))
  );

  if (enviado) {
    const cerrar = valores.cerrar_remision === true;
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-3xl">✓</div>
        <h2 className="text-xl font-bold text-gray-900">Atención registrada</h2>
        <p className="text-sm text-gray-500 max-w-xs">
          {cerrar
            ? "La sesión fue registrada y la remisión ha sido cerrada."
            : `La sesión fue registrada correctamente para ${remision.caso.nombre}.`}
        </p>
        <button
          onClick={onVolver}
          className="mt-2 bg-violet-600 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-violet-700 transition-colors"
        >
          Volver a la remisión
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500 flex-wrap">
        <button onClick={onVolver} className="hover:text-violet-600 transition-colors">
          ← {remision.caso.nombre}
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium">
          Registrar atención {sesion?.numero ?? ""}
        </span>
      </div>

      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-4 mb-6 flex items-center gap-4 shadow-sm">
        <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold flex-shrink-0">
          {remision.caso.nombre.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-gray-900">{remision.caso.nombre}</p>
          <p className="text-xs text-gray-400">
            {remision.caso.docNumero} · {remision.id}
            {sesion && ` · Sesión ${sesion.numero} — ${sesion.tipo}`}
          </p>
        </div>
        <BadgeRiesgo nivel={remision.caso.nivelRiesgo} />
        {soloLectura && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-500 border border-gray-200 flex-shrink-0">
            Solo lectura
          </span>
        )}
      </div>

      <div className="flex gap-6 items-start">
        {/* Sidebar secciones */}
        <aside className="w-52 flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm sticky top-6">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Secciones</p>
          </div>
          <nav className="p-2 space-y-0.5">
            {secciones.map((sec, idx) => {
              const esActiva    = idx === seccionActiva;
              const esCompletada = idx < seccionActiva;
              return (
                <button
                  key={sec.id}
                  onClick={() => idx <= seccionActiva && setSeccionActiva(idx)}
                  disabled={idx > seccionActiva}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                    esActiva
                      ? "bg-violet-50 text-violet-700 font-semibold"
                      : esCompletada
                      ? "text-gray-600 hover:bg-gray-50 cursor-pointer"
                      : "text-gray-300 cursor-not-allowed"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    esActiva      ? "bg-violet-600 text-white"
                    : esCompletada ? "bg-green-500 text-white"
                    : "bg-gray-100 text-gray-300"
                  }`}>
                    {esCompletada ? "✓" : idx + 1}
                  </div>
                  <span className="leading-tight">{sec.titulo}</span>
                  {sec.privado && <span className="ml-auto text-xs">🔒</span>}
                </button>
              );
            })}
          </nav>

          {/* Progreso */}
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>Progreso</span>
              <span>{seccionActiva + 1} / {secciones.length}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all duration-300"
                style={{ width: `${((seccionActiva + 1) / secciones.length) * 100}%` }}
              />
            </div>
          </div>
        </aside>

        {/* Formulario */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {/* Cabecera de sección */}
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  {seccionActiva + 1}
                </div>
                <h2 className="text-base font-bold text-gray-900">{seccion.titulo}</h2>
                {seccion.privado && (
                  <span className="text-xs text-violet-500 bg-violet-50 border border-violet-100 rounded-full px-2 py-0.5 font-medium">
                    🔒 Solo equipo psicosocial
                  </span>
                )}
              </div>
              {seccion.descripcion && (
                <p className="text-sm text-gray-500 ml-8">{seccion.descripcion}</p>
              )}
            </div>

            {/* Texto informativo (ej: consentimiento) */}
            {camposInfo.length > 0 && (
              <div className="px-6 pt-5">
                {camposInfo.map((c) => (
                  <div key={c.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs text-gray-600 leading-relaxed whitespace-pre-line max-h-52 overflow-y-auto">
                    {c.label}
                  </div>
                ))}
              </div>
            )}

            {/* Campos */}
            <div className={`px-6 py-6 space-y-6 ${soloLectura ? "pointer-events-none select-none opacity-80" : ""}`}>
              {camposVisibles.map((campo) => (
                <FieldRenderer
                  key={campo.id}
                  campo={campo}
                  valor={valores[campo.id]}
                  onChange={(val) => set(campo.id, val)}
                  todosValores={valores}
                />
              ))}
            </div>

            {/* Footer navegación */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              {soloLectura ? (
                <>
                  <button
                    onClick={() => setSeccionActiva((s) => s - 1)}
                    disabled={seccionActiva === 0}
                    className="text-sm text-gray-500 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ← Anterior
                  </button>
                  {esUltima ? (
                    <button onClick={onVolver} className="text-sm border border-gray-200 text-gray-600 rounded-lg px-5 py-2 hover:bg-white transition-colors font-medium">
                      Cerrar
                    </button>
                  ) : (
                    <button onClick={() => setSeccionActiva((s) => s + 1)} className="text-sm bg-gray-100 text-gray-700 rounded-lg px-5 py-2 hover:bg-gray-200 transition-colors font-medium">
                      Siguiente →
                    </button>
                  )}
                </>
              ) : (
                <>
                  <button
                    onClick={() => setSeccionActiva((s) => s - 1)}
                    disabled={seccionActiva === 0}
                    className="text-sm text-gray-500 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    ← Anterior
                  </button>
                  <button
                    onClick={handleSiguiente}
                    className="text-sm bg-violet-600 text-white rounded-lg px-5 py-2 hover:bg-violet-700 transition-colors font-medium"
                  >
                    {esUltima ? "Guardar atención ✓" : "Siguiente →"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
