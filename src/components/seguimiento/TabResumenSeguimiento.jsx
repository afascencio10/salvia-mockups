const Campo = ({ label, valor }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800">{valor || "—"}</p>
  </div>
);

const Seccion = ({ titulo, children }) => (
  <div>
    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{titulo}</h3>
    {children}
  </div>
);

const equipoConfig = {
  "Medidas de Emergencia": { icono: "🛡️", color: "bg-red-50 text-red-700 border-red-200" },
  "Atención Psicosocial":  { icono: "🧠", color: "bg-blue-50 text-blue-700 border-blue-200" },
  "Estabilización":        { icono: "💼", color: "bg-green-50 text-green-700 border-green-200" },
};

const sectorColor = {
  "Salud":      "bg-blue-50 text-blue-700 border-blue-200",
  "Justicia":   "bg-purple-50 text-purple-700 border-purple-200",
  "Protección": "bg-orange-50 text-orange-700 border-orange-200",
};

export default function TabResumenSeguimiento({ seguimiento, nivelRiesgoOriginal }) {
  const v = seguimiento.valores;
  if (!v) return (
    <p className="text-sm text-gray-400 text-center py-8">Sin datos registrados para este seguimiento.</p>
  );

  const tieneBarreras   = Array.isArray(v.barreras_list) && v.barreras_list.length > 0;
  const tieneDerivacion = v.necesidades_derivacion === true && Array.isArray(v.equipos_derivacion) && v.equipos_derivacion.length > 0;
  const tieneEmpalme    = v.realiza_empalme === true;

  return (
    <div className="space-y-6">

      {/* ── Inicio del seguimiento ── */}
      <Seccion titulo="Inicio del seguimiento">
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 grid grid-cols-2 gap-x-8 gap-y-4">
          <Campo label="Equipo" valor={v.equipo_atencion} />
          <Campo label="Profesional" valor={v.nombre_profesional} />
          <Campo label="Efectividad de la llamada" valor={v.efectividad_llamada} />
          <Campo label="Nº de seguimiento" valor={v.numero_seguimiento} />
          <Campo label="Nivel de riesgo en el registro" valor={v.nivel_riesgo_registro} />
        </div>
      </Seccion>

      {/* ── Valoración del riesgo ── */}
      <Seccion titulo="Valoración del riesgo">
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3">
          <Campo label="Respondiente del seguimiento" valor={v.respondiente} />
          <Campo
            label="¿Nuevos hechos de violencia?"
            valor={v.nuevos_hechos_violencia === true ? "Sí" : v.nuevos_hechos_violencia === false ? "No" : "—"}
          />
          {v.nuevos_hechos_violencia === true && v.descripcion_hechos_violencia && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Descripción de hechos (Tiempo/Modo/Lugar)</p>
              <p className="text-sm text-gray-700">{v.descripcion_hechos_violencia}</p>
            </div>
          )}
        </div>
      </Seccion>

      {/* ── Seguimiento del caso ── */}
      <Seccion titulo="Seguimiento del caso">
        <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-4">
          {v.info_psicosocial && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Información psicosocial</p>
              <p className="text-sm text-gray-700">{v.info_psicosocial}</p>
            </div>
          )}
          {v.gestion_realizada && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Gestión realizada</p>
              <p className="text-sm text-gray-700">{v.gestion_realizada}</p>
            </div>
          )}
          <div className={`rounded-xl p-3 border flex items-start gap-3 ${v.variacion_riesgo ? "bg-orange-50 border-orange-200" : "bg-gray-100 border-gray-200"}`}>
            <span className="text-base">{v.variacion_riesgo ? "⚠️" : "✅"}</span>
            <div>
              <p className="text-xs font-semibold text-gray-600">
                {v.variacion_riesgo ? "Hubo variación en el nivel de riesgo" : "Sin variación en el nivel de riesgo"}
              </p>
              {v.variacion_riesgo && v.descripcion_variacion_riesgo && (
                <p className="text-sm text-orange-800 mt-1">{v.descripcion_variacion_riesgo}</p>
              )}
            </div>
          </div>
          {v.ajuste_plan_accion && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Ajuste del plan de acción</p>
              <p className="text-sm text-gray-700">{v.ajuste_plan_accion}</p>
            </div>
          )}
        </div>
      </Seccion>

      {/* ── Derivaciones ── */}
      {tieneDerivacion && (
        <Seccion titulo="Derivaciones generadas">
          <div className="border border-gray-200 bg-white rounded-xl overflow-hidden">
            <div className="px-4 py-3 flex flex-wrap gap-2 border-b border-gray-100">
              {v.equipos_derivacion.map((eq) => {
                const cfg = equipoConfig[eq] ?? { icono: "•", color: "bg-gray-100 text-gray-600 border-gray-200" };
                return (
                  <span key={eq} className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border ${cfg.color}`}>
                    {cfg.icono} {eq}
                  </span>
                );
              })}
            </div>
            {Array.isArray(v.medidas_emergencia) && v.medidas_emergencia.length > 0 && (
              <div className="px-4 py-3">
                <p className="text-xs text-gray-400 mb-2">Medidas de emergencia solicitadas</p>
                <div className="flex flex-wrap gap-1.5">
                  {v.medidas_emergencia.map((m) => (
                    <span key={m} className="text-xs bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-lg font-medium">{m}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Seccion>
      )}

      {/* ── Barreras ── */}
      {tieneBarreras && (
        <Seccion titulo="Barreras identificadas">
          <div className="border border-orange-200 bg-orange-50 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-orange-200">
              <span>⚠️</span>
              <span className="text-sm font-semibold text-orange-800">Barreras registradas</span>
              <span className="ml-auto text-xs text-orange-400">{v.barreras_list.length}</span>
            </div>
            <div className="divide-y divide-orange-100">
              {v.barreras_list.map((b, i) => (
                <div key={i} className="px-4 py-3 space-y-1.5">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg border ${sectorColor[b.sector] ?? "bg-gray-100 text-gray-600 border-gray-200"}`}>
                    {b.sector}
                  </span>
                  {Array.isArray(b.barreras_sector) && b.barreras_sector.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {b.barreras_sector.map((item, j) => (
                        <span key={j} className="text-xs bg-white border border-orange-200 text-orange-800 px-2 py-0.5 rounded">{item}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </Seccion>
      )}

      {/* ── Empalme ── */}
      {tieneEmpalme && (
        <Seccion titulo="Empalme de seguimiento">
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 grid grid-cols-2 gap-x-8 gap-y-3">
            <Campo label="Riesgo inminente" valor={v.riesgo_inminente} />
            <Campo label="Fecha y hora de acción" valor={v.fecha_hora_accion?.replace("T", "  ")} />
            <Campo label="Equipo para empalme" valor={v.equipo_empalme} />
            <Campo label="Profesional para empalme" valor={v.profesional_empalme} />
          </div>
        </Seccion>
      )}

    </div>
  );
}
