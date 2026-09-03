import BadgeRiesgo from "../BadgeRiesgo";
import BadgeEstado from "../BadgeEstado";
import Collapsible from "../Collapsible";
import SeccionInfoCompleta from "./SeccionInfoCompleta";
import { intervinientesPorCaso } from "../../data/intervinientesData";

const Campo = ({ label, valor }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800">{valor ?? "—"}</p>
  </div>
);

export default function TabInfoGeneral({ caso, remisionPsiDescartada }) {
  const intervinientes = intervinientesPorCaso[caso.id] ?? [];

  return (
    <div className="space-y-6">
      {remisionPsiDescartada && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <span className="text-base">🧠</span>
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-800">Remisión Psicosocial descartada</p>
            <p className="text-xs text-red-600 mt-0.5">La remisión fue descartada definitivamente por el agente de seguimiento.</p>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full border font-medium bg-red-100 text-red-700 border-red-200">
            Descartada
          </span>
        </div>
      )}

      {/* Header riesgo */}
      <div className="flex items-center gap-3 p-4 rounded-xl border border-gray-100 bg-gray-50">
        <div className="flex-1">
          <p className="text-xs text-gray-400 mb-1">Nivel de riesgo</p>
          <BadgeRiesgo nivel={caso.nivelRiesgo} />
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-400 mb-1">Estado del caso</p>
          <BadgeEstado estado={caso.estadoCaso} />
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-400 mb-1">Denuncias anteriores</p>
          <p className="text-2xl font-bold text-gray-800">{caso.denunciasAnteriores}</p>
        </div>
        <div className="flex-1">
          <p className="text-xs text-gray-400 mb-1">Agente responsable</p>
          <p className="text-sm font-semibold text-violet-700">{caso.responsable}</p>
        </div>
      </div>

      {/* Datos personales */}
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Datos de la víctima</h3>
        <div className="grid grid-cols-3 gap-x-8 gap-y-4">
          <Campo label="Nombre completo" valor={caso.nombre} />
          <Campo label="Edad" valor={`${caso.edad} años`} />
          <Campo label="Tiene hijos" valor={caso.tieneHijos ? "Sí" : "No"} />
          <Campo label="Municipio" valor={caso.municipio} />
          <Campo label="Departamento" valor={caso.departamento} />
          <Campo label="Tipo de agresor" valor={caso.agresor} />
          <Campo label="Fecha de reporte" valor={caso.fechaReporte} />
          <Campo label="ID del caso" valor={caso.id} />
        </div>
      </div>

      {/* Intervinientes */}
      <div>
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Intervinientes</h3>
        {intervinientes.length === 0 ? (
          <p className="text-sm text-gray-400 italic">Aún no hay usuarios de Salvia registrados en este caso</p>
        ) : (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Usuario</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Rol</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Notas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {intervinientes.map((it) => (
                  <tr key={it.id}>
                    <td className="px-4 py-3 font-medium text-gray-800 align-top whitespace-nowrap">{it.usuario}</td>
                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">{it.rol}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-600 align-top">{it.notas}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Información completa del caso */}
      <Collapsible title="Información completa del caso" icon="📁" defaultOpen={false}>
        <SeccionInfoCompleta caso={caso} />
      </Collapsible>
    </div>
  );
}
