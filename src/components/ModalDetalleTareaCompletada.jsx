import { useEffect } from "react";
import LecturaFormMecanismo from "./LecturaFormMecanismo";

const TITULO_TIPO = {
  gestion_llamada:    { titulo: "Gestión de Llamada",       icono: "📞" },
  proyectar_oficio:   { titulo: "Proyectar Oficio",          icono: "📄" },
  comite_caso:        { titulo: "Decisiones de la Mesa Técnica", icono: "👥" },
  "Corregir oficio":  { titulo: "Corregir Oficio",           icono: "✏️" },
  gestion_propia:     { titulo: "Gestión Propia",            icono: "🙋" },
  llenar_form_mecanismo: { titulo: "Llenar Form de Mecanismo", icono: "📋" },
  llevar_form_mecanismo: { titulo: "Llevar Form al Mecanismo", icono: "📤" },
  registrar_compromisos_mecanismo: { titulo: "Registrar Compromisos del Mecanismo", icono: "🗒️" },
  cumplir_compromiso_mecanismo: { titulo: "Cumplir Compromiso del Mecanismo", icono: "🎯" },
  atender_solicitud_enlace: { titulo: "Solicitud del Comité", icono: "📮" },
  solicitud_entidad:  { titulo: "Solicitud a la Entidad",    icono: "📨" },
  respuesta_entidad:  { titulo: "Respuesta de la Entidad",   icono: "✅" },
};

const Campo = ({ label, valor }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800">{valor ?? "—"}</p>
  </div>
);

function formatearFecha(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-SV", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export default function ModalDetalleTareaCompletada({ tarea, onCerrar }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const { titulo, icono } = TITULO_TIPO[tarea.type] ?? { titulo: "Tarea completada", icono: "✅" };
  const fd = tarea.formData ?? {};

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">{icono}</span>
              <h2 className="text-base font-bold text-gray-900">{titulo}</h2>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4">
            <p className="text-sm text-gray-700">
              Completado por: <span className="font-medium text-gray-900">{tarea.assignedUserName}</span>
            </p>
            <p className="text-xs text-gray-400">Completado el {formatearFecha(tarea.completedAt)}</p>

            {tarea.description && (
              <p className="text-sm text-gray-700 leading-relaxed bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
                {tarea.description}
              </p>
            )}

            <div className="border-t border-gray-100 pt-4">
              {tarea.type === "gestion_llamada" && (
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <Campo label="Ubicación" valor={`${fd.departamentoNombre} / ${fd.ciudadNombre} / ${fd.municipioNombre}`} />
                  <Campo label="Entidad" valor={fd.entidadNombre} />
                  <Campo label="Funcionario" valor={fd.funcionario} />
                  {fd.descripcion && <Campo label="Notas" valor={fd.descripcion} />}
                  <Campo label="¿Generó oficio?" valor={fd.generaOficio ? "Sí" : "No"} />
                  {fd.generaOficio && (
                    <>
                      <Campo label="Asunto" valor={fd.asunto} />
                      <Campo label="Ruta Kofax" valor={fd.rutaKofax} />
                    </>
                  )}
                </div>
              )}

              {tarea.type === "proyectar_oficio" && (
                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                  <Campo label="Ubicación" valor={`${fd.departamentoNombre} / ${fd.ciudadNombre} / ${fd.municipioNombre}`} />
                  <Campo label="Entidad" valor={fd.entidadNombre} />
                  <Campo label="Funcionario" valor={fd.funcionario} />
                  <Campo label="Asunto" valor={fd.asunto} />
                  <Campo label="Ruta Kofax" valor={fd.rutaKofax} />
                </div>
              )}

              {tarea.type === "comite_caso" && (
                <div className="space-y-3">
                  {fd.analisisMesaTecnica && <Campo label="Análisis de la mesa técnica" valor={fd.analisisMesaTecnica} />}
                  <div className="flex flex-wrap gap-2">
                    {(fd.decisionesTexto ?? []).map((d) => (
                      <span key={d} className="text-xs font-medium px-2.5 py-1 rounded-full bg-violet-100 text-violet-700">
                        {d}
                      </span>
                    ))}
                  </div>
                  {fd.solicitudEnlace && (
                    <>
                      <Campo label="Enlace Territorial" valor={fd.enlaceSeleccionado} />
                      <Campo label="Solicitud para la enlace" valor={fd.solicitudEnlace} />
                      <Campo label="Entidad para la enlace" valor={fd.entidadEnlaceOpcionTexto} />
                      {fd.nuevaEntidadEnlace && (
                        <Campo
                          label="Nueva entidad"
                          valor={`${fd.nuevaEntidadEnlace.entidad} — ${fd.nuevaEntidadEnlace.sector} · ${fd.nuevaEntidadEnlace.ciudad}, ${fd.nuevaEntidadEnlace.municipio} (${fd.nuevaEntidadEnlace.departamento})`}
                        />
                      )}
                    </>
                  )}
                  {fd.observacionesRecomendaciones && <Campo label="Obs. recomendaciones" valor={fd.observacionesRecomendaciones} />}
                  {fd.nivelMecanismo && (
                    <>
                      <Campo label="Nivel del mecanismo" valor={fd.nivelMecanismoTexto} />
                      {fd.mecanismoNacional && <Campo label="Mecanismo Nacional" valor={fd.mecanismoNacional} />}
                      {fd.mecanismoMunicipal && (
                        <Campo
                          label="Mecanismo Municipal"
                          valor={`${fd.mecanismoMunicipal} — ${fd.ubicacionMecanismoMunicipal?.municipio}, ${fd.ubicacionMecanismoMunicipal?.ciudad} (${fd.ubicacionMecanismoMunicipal?.departamento})`}
                        />
                      )}
                      {fd.quienLlenaMecanismoTexto && <Campo label="Quién llena el formulario" valor={fd.quienLlenaMecanismoTexto} />}
                      {fd.formMecanismo && (
                        <div className="border border-gray-200 rounded-lg px-4 py-4 max-h-80 overflow-y-auto">
                          <LecturaFormMecanismo form={fd.formMecanismo} id="form-mecanismo-imprimible-comite" />
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {tarea.type === "Corregir oficio" && (
                <p className="text-sm text-gray-600 italic bg-orange-50 border border-orange-100 rounded-lg px-3 py-2.5">
                  El oficio fue corregido por el agente que lo proyectó
                </p>
              )}

              {tarea.type === "gestion_propia" && (
                <Campo label="Tipo de gestión" valor={fd.subtipo} />
              )}

              {tarea.type === "llenar_form_mecanismo" && (
                <div className="border border-gray-200 rounded-lg px-4 py-4 max-h-80 overflow-y-auto">
                  <LecturaFormMecanismo form={fd.formMecanismo} id="form-mecanismo-imprimible-llenar" />
                </div>
              )}

              {tarea.type === "llevar_form_mecanismo" && (
                <p className="text-sm text-gray-600 italic bg-cyan-50 border border-cyan-100 rounded-lg px-3 py-2.5">
                  El formulario fue entregado a la instancia del mecanismo articulador ({tarea.nivelMecanismoTexto}).
                </p>
              )}

              {tarea.type === "registrar_compromisos_mecanismo" && (
                <div className="space-y-3">
                  <Campo label="Compromisos adquiridos" valor={fd.compromisosMecanismo} />
                  <Campo label="Compromiso específico de Salvia" valor={fd.compromisoSalvia} />
                </div>
              )}

              {tarea.type === "cumplir_compromiso_mecanismo" && (
                <p className="text-sm text-gray-600 italic bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2.5">
                  El compromiso de Salvia con el mecanismo articulador ({tarea.nivelMecanismoTexto}) fue cumplido.
                </p>
              )}

              {tarea.type === "atender_solicitud_enlace" && (
                <div className="space-y-3">
                  <Campo label="Entidad" valor={tarea.entidad} />
                  {tarea.entidadDetalle && (
                    <Campo
                      label="Detalle de la nueva entidad"
                      valor={`${tarea.entidadDetalle.sector} · ${tarea.entidadDetalle.ciudad}, ${tarea.entidadDetalle.municipio} (${tarea.entidadDetalle.departamento}) · Canal: ${tarea.entidadDetalle.canalActivacion}`}
                    />
                  )}
                </div>
              )}

              {tarea.type === "solicitud_entidad" && (
                <div className="space-y-3">
                  <Campo label="Entidad" valor={fd.entidadNombre} />
                  <div>
                    <p className="text-xs text-gray-400 mb-1.5">Checklist entidad solicitado</p>
                    <div className="space-y-2">
                      {(fd.solicitudes ?? []).map((s) => (
                        <div key={s.obligacion} className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5">
                          <p className="text-xs font-semibold text-gray-600 mb-0.5">{s.obligacion}</p>
                          <p className="text-sm text-gray-700">{s.descripcion}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tarea.type === "respuesta_entidad" && (
                <div className="space-y-3">
                  <Campo label="Solicitud original" valor={fd.solicitudOriginal} />
                  <div>
                    <p className="text-xs text-gray-400 mb-0.5">Respuesta de la entidad</p>
                    <p className="text-sm text-gray-800 leading-relaxed">{fd.respuesta}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
            <button
              onClick={onCerrar}
              className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
