import { useState, useMemo } from "react";
import FieldRenderer from "../form/FieldRenderer";
import BadgeRiesgo from "../BadgeRiesgo";
import ParrafoSintesis from "./ParrafoSintesis";
import {
  MODULOS_REGISTRO,
  MODULOS_TRIADA,
  CAMPOS_POR_MODULO,
  CAMPOS_TAMIZAJE_COMUNES,
  CAMPOS_TAMIZAJE_PAREJA,
  CAMPOS_TAMIZAJE_NO_PAREJA,
  NIVEL_RIESGO_LABELS,
  calcularNivelRiesgoRegistro,
  REQ_LABEL,
} from "../../data/registroSalviaSchema";

const REQ_PILL = {
  C1: "bg-violet-100 text-violet-800",
  C2: "bg-sky-100 text-sky-800",
  D: "bg-gray-100 text-gray-600",
};

function campoVisible(campo, todosValores) {
  if (!campo.condicional) return true;
  const { campo: campoCond, valor: valorCond, operador } = campo.condicional;
  const valorActual = todosValores[campoCond];
  if (operador === "incluye") {
    return Array.isArray(valorActual) && valorActual.includes(valorCond);
  }
  return valorActual === valorCond;
}

function campoRespondido(valor) {
  if (Array.isArray(valor)) return valor.length > 0;
  return valor !== "" && valor !== null && valor !== undefined;
}

// Observación #13: "Nombres y apellidos admite una entrada de solo números" —
// se rechaza (muestra error, no bloquea el guardado) cuando el valor completo
// es puramente numérico.
const SOLO_NUMEROS = /^\d+$/;

export default function FormularioRegistro({
  valores,
  onChange,
  caso,
  registro,
  modo,
  onFinalizar,
  onGuardarYSalir,
  onAlertaInminente,
}) {
  const [moduloActivo, setModuloActivo] = useState("CI");
  const [alertaConfirmada, setAlertaConfirmada] = useState(false);

  const esPareja = ["Pareja", "Expareja"].includes(valores.relacion_agresor);

  const camposTamizaje = useMemo(
    () => [...CAMPOS_TAMIZAJE_COMUNES, ...CAMPOS_TAMIZAJE_PAREJA, ...CAMPOS_TAMIZAJE_NO_PAREJA],
    []
  );

  // Observación #15: las preguntas de rama del tamizaje (pareja/no pareja)
  // solo se despliegan si al menos una de las 5 comunes se respondió "Sí".
  const algunaComunAfirmativa = CAMPOS_TAMIZAJE_COMUNES.some((c) => valores[c.id] === true);
  // Flag sintético para subtipo_violencia (ver nota en registroSalviaSchema.js).
  const hayTipoViolenciaSeleccionado = (valores.tipo_violencia || []).length > 0;

  const todosValores = {
    ...valores,
    esPareja,
    hayTipoViolenciaSeleccionado,
    tamizajeParejaAbierto: esPareja && algunaComunAfirmativa,
    tamizajeNoParejaAbierto: !esPareja && algunaComunAfirmativa,
  };

  const camposDeModulo = (modId) => {
    if (modId === "TZ") return camposTamizaje;
    return CAMPOS_POR_MODULO[modId] || [];
  };

  // Progreso por módulo — % de obligatorias 1er contacto (C1) respondidas,
  // más el conteo "1er contacto X/Y" que se ve en cada barra lateral.
  const progreso = (modId) => {
    const campos = camposDeModulo(modId).filter((c) => campoVisible(c, todosValores));
    const c1 = campos.filter((c) => c.req === "C1");
    const c1ok = c1.filter((c) => campoRespondido(valores[c.id])).length;
    const total = campos.filter((c) => c.req !== "D");
    const ok = total.filter((c) => campoRespondido(valores[c.id])).length;
    return {
      c1: c1.length,
      c1ok,
      c1pct: c1.length ? Math.round((c1ok / c1.length) * 100) : 100,
      total: total.length,
      ok,
      pct: total.length ? Math.round((ok / total.length) * 100) : 100,
    };
  };

  const triadaCompleta = MODULOS_TRIADA.every((m) => progreso(m).c1pct === 100);

  const bloqueado = (modId) => {
    const m = MODULOS_REGISTRO.find((x) => x.id === modId);
    return !!m?.secuencial && !triadaCompleta;
  };

  // Tamizaje
  const tamizajeItems = camposTamizaje.filter((c) => campoVisible(c, todosValores));
  const tamizajeResp = tamizajeItems.filter((c) => campoRespondido(valores[c.id])).length;
  const tamizajePuntaje = tamizajeItems.filter((c) => valores[c.id] === true).length;
  const tamizajeCompleto = tamizajeItems.length > 0 && tamizajeResp === tamizajeItems.length;
  const nivelNum = tamizajePuntaje > 0 || tamizajeCompleto ? calcularNivelRiesgoRegistro(tamizajePuntaje, esPareja) : 0;
  const nivelLabel = nivelNum ? NIVEL_RIESGO_LABELS[nivelNum] : null;

  const puedeFinalizar = triadaCompleta && progreso("TZ").c1pct === 100 && progreso("GS").c1pct === 100;

  const nombreMostrado = `${valores.nombres || ""} ${valores.apellidos || ""}`.trim() || "Nuevo registro";
  const moduloInfo = MODULOS_REGISTRO.find((m) => m.id === moduloActivo);
  const idxActivo = MODULOS_REGISTRO.findIndex((m) => m.id === moduloActivo);

  const irModulo = (id) => {
    if (bloqueado(id)) return;
    setModuloActivo(id);
  };
  const anterior = () => idxActivo > 0 && setModuloActivo(MODULOS_REGISTRO[idxActivo - 1].id);
  const siguiente = () => {
    if (idxActivo < MODULOS_REGISTRO.length - 1) {
      const next = MODULOS_REGISTRO[idxActivo + 1];
      if (!bloqueado(next.id)) setModuloActivo(next.id);
    }
  };

  return (
    <div>
      {/* Cabezote del Registro */}
      <div className="rounded-xl border border-violet-200 overflow-hidden mb-5">
        <div className="bg-violet-50 px-5 py-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-500">
              Registros SALVIA · {modo === "actualizar" ? "Actualizar Caso" : modo === "retomar" ? "Retomar Borrador" : "Nuevo Caso"}
            </p>
            <p className="text-lg text-violet-950 font-bold leading-tight mt-0.5">{nombreMostrado}</p>
            <p className="text-xs text-gray-500 mt-1">
              {caso.origenReporte && <span>ID_Reporte origen: <b className="font-mono">{caso.origenReporte}</b></span>}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-1 text-xs">
              <span className={`px-2 py-0.5 rounded border font-bold ${registro.estado === "Completo" ? "bg-emerald-50 text-emerald-700 border-emerald-300" : "bg-amber-50 text-amber-700 border-amber-300"}`}>
                Registro {registro.estado} <span className="font-mono font-normal">{registro.idRegistro || ""}</span>
              </span>
              <span className={`px-2 py-0.5 rounded border font-bold ${caso.estado === "Iniciado" ? "bg-blue-50 text-blue-700 border-blue-300" : caso.estado === "Terminado" ? "bg-violet-50 text-violet-700 border-violet-300" : "bg-gray-100 text-gray-600 border-gray-300"}`}>
                Caso {caso.estado} <span className="font-mono font-normal">{caso.id || caso.borradorId || ""}</span>
              </span>
            </div>
            {/* Observación #16: botón de Alerta inminente — siempre visible y
                habilitado (no depende de la tríada ni del módulo activo),
                porque una emergencia no puede esperar a que avance el
                formulario. Ubicación provisional: el criterio de activación
                queda "pendiente" según el propio PDF de observaciones. */}
            <button
              onClick={() => {
                setAlertaConfirmada(true);
                onAlertaInminente?.();
              }}
              disabled={alertaConfirmada}
              className="text-xs font-bold px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
              title="Activa una alerta inmediata a coordinación — no espera a que termine el formulario. Criterio de activación pendiente de precisar."
            >
              🚨 {alertaConfirmada ? "Alerta activada" : "Alerta inminente"}
            </button>
          </div>
        </div>
        {tamizajeCompleto && ["Alto", "Crítico"].includes(nivelLabel) && (
          <div className="px-5 py-2 text-sm bg-red-50 border-t border-red-200 text-red-800">
            <b>Alerta por riesgo {nivelLabel}:</b> se sugiere activar remisión a Medidas de emergencia sin esperar a que termine el formulario.
          </div>
        )}
        {alertaConfirmada && (
          <div className="px-5 py-2 text-sm bg-red-100 border-t border-red-300 text-red-900 font-semibold">
            🚨 Alerta inminente activada — se notificó a coordinación y equipo psicosocial.
          </div>
        )}
      </div>

      <div className="flex gap-5 items-start">
        {/* Sidebar de módulos */}
        <aside className="w-64 flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm sticky top-6">
          <div className="p-3">
            {MODULOS_REGISTRO.map((m, i) => {
              const prev = MODULOS_REGISTRO[i - 1];
              const nuevoGrupo = i === 0 || prev.grupo !== m.grupo;
              const p = progreso(m.id);
              const lock = bloqueado(m.id);
              return (
                <div key={m.id}>
                  {nuevoGrupo && (
                    <p className="text-xs font-bold text-violet-900 mt-2 mb-1">{m.grupo}. {m.grupoLabel}</p>
                  )}
                  <button
                    onClick={() => irModulo(m.id)}
                    disabled={lock}
                    className={`w-full text-left rounded-lg px-2.5 py-2 mb-1 transition-colors ${
                      moduloActivo === m.id ? "bg-violet-50" : lock ? "cursor-not-allowed" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex justify-between items-center text-[13px]">
                      <span className={lock ? "text-gray-400" : "text-gray-700"}>
                        {m.letra}. {m.label} {lock && <span title="Se habilita al completar la tríada obligatoria">🔒</span>}
                      </span>
                      <span className={`font-mono text-xs font-bold ${p.pct === 100 ? "text-emerald-700" : "text-gray-400"}`}>{p.pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-200 rounded mt-1 overflow-hidden">
                      <div
                        className={`h-full rounded transition-all ${p.pct === 100 ? "bg-emerald-500" : "bg-violet-400"}`}
                        style={{ width: `${p.pct}%` }}
                      />
                    </div>
                    <p className="text-[10px] text-gray-400 mt-0.5">1er contacto {p.c1ok}/{p.c1}</p>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="border-t border-gray-100 p-3 text-xs space-y-1.5">
            <p className="text-gray-500">
              Tríada víctima-hecho-agresor:{" "}
              <b className={triadaCompleta ? "text-emerald-700" : "text-amber-700"}>{triadaCompleta ? "Completa" : "Incompleta"}</b>
            </p>
            {tamizajeResp > 0 && (
              <p className="text-gray-500 flex items-center gap-1.5">
                Tamizaje: {nivelLabel ? <BadgeRiesgo nivel={nivelLabel} /> : <span className="text-gray-400">—</span>} {tamizajePuntaje} pts {!tamizajeCompleto && "(parcial)"}
              </p>
            )}
          </div>
          {/* Observación #17: botones de módulos transversales (Rutas, Barreras,
              Notificaciones) — su conexión exacta con las preguntas de Gestión
              Salvia queda pendiente de precisar (pregunta abierta en el PDF de
              observaciones), por eso aquí son solo un acceso visible, no una
              integración funcional con el resto de módulos. */}
          <div className="border-t border-gray-100 p-3">
            <p className="text-xs font-bold text-violet-900 mb-1.5">3. Registro de gestión</p>
            <div className="flex flex-wrap gap-1">
              {["Rutas", "Barreras", "Notificaciones"].map((t) => (
                <button
                  key={t}
                  onClick={() => window.alert(`"${t}" — módulo transversal. Pendiente de precisar su conexión con las preguntas de Gestión Salvia (Observación #17).`)}
                  className="text-xs border border-gray-200 rounded px-2 py-1 hover:bg-gray-50 transition-colors"
                >
                  {t} ↗
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Contenido del módulo */}
        <section className="flex-1 min-w-0 bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
              {moduloInfo.letra}
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">{moduloInfo.grupo}{moduloInfo.letra}. {moduloInfo.label}</h3>
              <p className="text-[11px] text-gray-400">Entidad: {moduloInfo.entidad}</p>
            </div>
          </div>

          {bloqueado(moduloActivo) ? (
            <div className="p-10 text-center text-gray-500">
              <p className="text-3xl mb-2">🔒</p>
              <p className="font-semibold text-gray-700">Módulo habilitado secuencialmente</p>
              <p className="text-sm mt-1 max-w-sm mx-auto">
                Se habilita cuando están diligenciadas las variables obligatorias de Víctima, Hechos y Características
                del agresor (tríada del Caso).
              </p>
            </div>
          ) : (
            <>
              {/* Observación #18: párrafo síntesis al llegar a Gestión Salvia. */}
              {moduloActivo === "GS" && (
                <div className="px-6 pt-6">
                  <ParrafoSintesis valores={valores} />
                </div>
              )}

              <div className="px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                {moduloActivo === "TZ" && (
                  <div className="md:col-span-2 border-2 rounded-lg p-3 text-xs mb-1" style={{ borderColor: nivelLabel ? undefined : "#e5e7eb" }}>
                    <p className="text-gray-500">
                      Instrumento aplicado:{" "}
                      <b>{esPareja ? "Tamizaje riesgo pareja/expareja" : "Tamizaje riesgo no pareja"}</b> — según la
                      relación con el agresor registrada en el módulo Agresor.
                    </p>
                  </div>
                )}
                {camposDeModulo(moduloActivo)
                  .filter((c) => campoVisible(c, todosValores))
                  .map((c) => {
                    const pendiente = c.req !== "D" && !campoRespondido(valores[c.id]);
                    // Observación #13: Nombres/Apellidos (y campos marcados soloLetras)
                    // no deberían aceptar una entrada puramente numérica.
                    const errorSoloLetras = c.soloLetras && typeof valores[c.id] === "string" && SOLO_NUMEROS.test(valores[c.id].trim());
                    return (
                      <div
                        key={c.id}
                        className={["text", "multiple"].includes(c.tipo) && (c.multiline || (c.opciones || []).length > 4) ? "md:col-span-2" : ""}
                      >
                        <div className="flex flex-wrap items-center gap-1 mb-1">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${REQ_PILL[c.req]}`}>{REQ_LABEL[c.req]}</span>
                          {pendiente && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">Pendiente</span>
                          )}
                        </div>
                        <FieldRenderer
                          campo={{ ...c, requerido: c.req !== "D" }}
                          valor={valores[c.id] ?? (c.tipo === "multiple" ? [] : c.tipo === "boolean" ? null : "")}
                          onChange={(val) => onChange(c.id, val)}
                          todosValores={todosValores}
                        />
                        {errorSoloLetras && (
                          <p className="text-xs text-red-600 mt-1">Este campo no debería ingresarse solo con números.</p>
                        )}
                      </div>
                    );
                  })}
                {camposDeModulo(moduloActivo).filter((c) => campoVisible(c, todosValores)).length === 0 && (
                  <p className="md:col-span-2 text-sm text-gray-400 italic">No hay preguntas visibles con las respuestas actuales.</p>
                )}
              </div>

              {moduloActivo === "TZ" && tamizajeCompleto && (
                <div className="mx-6 mb-6 border-2 rounded-lg p-4 text-sm" style={{ borderColor: "currentColor" }}>
                  <div className="flex items-center gap-3">
                    <BadgeRiesgo nivel={nivelLabel} />
                    <span>
                      <b>{tamizajePuntaje} puntos</b> · {tamizajeResp}/{tamizajeItems.length} preguntas respondidas
                    </span>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Navegación inferior */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex flex-wrap items-center justify-between gap-2">
            <button
              onClick={anterior}
              disabled={idxActivo === 0}
              className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
            >
              ← Sección anterior
            </button>
            <button
              onClick={onGuardarYSalir}
              className="px-4 py-2 rounded-lg text-sm border border-gray-200 hover:bg-white transition-colors"
              title="Guarda automáticamente y deja el Caso disponible en el Cabezote"
            >
              Finalizar llamada (guardar y salir)
            </button>
            {moduloActivo !== "GS" ? (
              <button onClick={siguiente} className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                Siguiente sección →
              </button>
            ) : (
              <button
                onClick={onFinalizar}
                disabled={!puedeFinalizar}
                title={puedeFinalizar ? "" : "Requiere tríada completa, tamizaje y gestión diligenciados"}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Finalizar registro y enrutar a Seguimiento ✓
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
