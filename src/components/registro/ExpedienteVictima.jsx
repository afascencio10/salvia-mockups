import Collapsible from "../Collapsible";

function BadgeEstadoRegistro({ estado }) {
  const estilos = {
    Completo: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Incompleto: "bg-amber-50 text-amber-700 border-amber-200",
    Iniciado: "bg-blue-50 text-blue-700 border-blue-200",
    Terminado: "bg-violet-50 text-violet-700 border-violet-200",
    Borrador: "bg-gray-100 text-gray-600 border-gray-300",
    Cerrado: "bg-gray-50 text-gray-500 border-gray-200",
  };
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded border font-bold uppercase ${estilos[estado] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {estado}
    </span>
  );
}

// R4: Expediente de víctima (mockup línea 1042) — vista consolidada por
// persona, no por caso: perfil, personas relacionadas, todos los Casos
// asociados (colapsables) y la trazabilidad completa.
export default function ExpedienteVictima({ registro, caso, valores, log, onVolver }) {
  const nombreCompleto = `${valores.nombres || ""} ${valores.apellidos || ""}`.trim();

  return (
    <div>
      <button onClick={onVolver} className="text-sm text-gray-500 hover:text-violet-600 hover:underline mb-4 transition-colors">
        ← Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-4">
          <div className="border border-gray-200 rounded-xl p-4 bg-white">
            <p className="text-[11px] font-bold uppercase text-violet-500">Perfil de la víctima</p>
            <p className="text-lg text-violet-950 font-bold">{nombreCompleto || valores.nombre_identitario || "Sin nombre"}</p>
            <p className="text-xs font-mono text-gray-500">{registro.idRegistro || "Registro Incompleto"}</p>
            <dl className="mt-3 text-xs space-y-1.5">
              {[
                ["Documento", valores.numero_documento],
                ["Teléfono", valores.telefono],
                ["Departamento", valores.departamento_residencia],
                ["Municipio", valores.municipio_residencia],
                ["Identidad de género", valores.identidad_genero],
                ["Nacionalidad", valores.nacionalidad],
              ].filter(([, v]) => v).map(([label, value]) => (
                <div key={label} className="flex justify-between gap-2 border-b border-gray-100 pb-1">
                  <dt className="text-gray-500">{label}</dt>
                  <dd className="font-semibold text-right">{Array.isArray(value) ? value.join(", ") : value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="border border-gray-200 rounded-xl p-4 bg-white">
            <p className="text-[11px] font-bold uppercase text-violet-500 mb-2">Personas relacionadas</p>
            {valores.contacto_nombres && (
              <p className="text-sm"><b>Contacto de apoyo:</b> {valores.contacto_nombres} ({valores.contacto_parentesco || "—"})</p>
            )}
            {valores.nombres_agresor && (
              <p className="text-sm mt-1"><b>Presunto agresor</b> (Caso {caso.id || caso.borradorId}): {valores.nombres_agresor} · {valores.relacion_agresor}</p>
            )}
            {!valores.contacto_nombres && !valores.nombres_agresor && (
              <p className="text-sm text-gray-400">Sin personas relacionadas registradas.</p>
            )}
            <p className="text-[11px] text-gray-400 mt-2">Ventana por persona: permite identificar agresores reincidentes.</p>
          </div>

          <div className="border border-gray-200 rounded-xl p-4 bg-white">
            <p className="text-[11px] font-bold uppercase text-violet-500 mb-2">Reportes de origen</p>
            {caso.origenReporte ? (
              <p className="text-sm font-mono">{caso.origenReporte} <span className="text-xs text-gray-400 font-sans">→ Caso {caso.id || caso.borradorId} (solo lectura)</span></p>
            ) : (
              <p className="text-sm text-gray-400">Ningún Caso proviene de un Reporte web.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <Collapsible title={`Casos asociados (1)`} defaultOpen>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span>
                <span className="font-mono font-semibold text-sm">{caso.id ? `Caso ${caso.id}` : `Borrador ${caso.borradorId}`}</span>
                <span className="ml-2"><BadgeEstadoRegistro estado={caso.estado} /></span>
              </span>
              <span className="text-xs text-gray-400">Canal: {caso.canal}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="border border-gray-200 rounded-lg p-3">
                <p className="text-xs font-bold text-gray-700 mb-1">Hechos de violencia</p>
                {valores.tipo_violencia?.length ? (
                  <p className="text-[11px] text-gray-600">Tipo: {valores.tipo_violencia.join(", ")}</p>
                ) : <p className="text-xs text-gray-400">Sin información.</p>}
                {valores.escenario_violencia && <p className="text-[11px] text-gray-600">Escenario: {valores.escenario_violencia}</p>}
              </div>
              <div className="border border-gray-200 rounded-lg p-3">
                <p className="text-xs font-bold text-gray-700 mb-1">Características del agresor</p>
                {valores.relacion_agresor ? (
                  <p className="text-[11px] text-gray-600">Relación: {valores.relacion_agresor}</p>
                ) : <p className="text-xs text-gray-400">Sin información.</p>}
                {valores.proximidad_agresor && <p className="text-[11px] text-gray-600">Proximidad: {valores.proximidad_agresor}</p>}
              </div>
              <div className="border border-gray-200 rounded-lg p-3 md:col-span-2">
                <p className="text-xs font-bold text-gray-700 mb-1">Gestión Salvia</p>
                {valores.plan_accion?.length ? (
                  <p className="text-[11px] text-gray-600">Plan de acción: {valores.plan_accion.join(", ")}</p>
                ) : <p className="text-xs text-gray-400">Sin información.</p>}
                {valores.requiere_remision && valores.procesos_remision?.length > 0 && (
                  <p className="text-[11px] text-gray-600">Remisiones: {valores.procesos_remision.join(", ")}</p>
                )}
              </div>
            </div>
          </Collapsible>

          <div className="border border-gray-200 rounded-xl p-4 bg-white">
            <p className="text-[11px] font-bold uppercase text-violet-500 mb-2">Trazabilidad (log)</p>
            <div className="max-h-64 overflow-y-auto text-xs space-y-1">
              {!log.length ? (
                <p className="text-gray-400">Sin registros.</p>
              ) : (
                log.map((l, i) => (
                  <div key={i} className="border-b border-gray-100 py-1">
                    <span className="font-mono text-gray-400">{l.ts}</span> · <b>{l.agente}</b> · {l.texto}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
