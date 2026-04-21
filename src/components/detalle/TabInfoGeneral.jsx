import BadgeRiesgo from "../BadgeRiesgo";
import BadgeEstado from "../BadgeEstado";

const Campo = ({ label, valor }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800">{valor ?? "—"}</p>
  </div>
);

export default function TabInfoGeneral({ caso }) {
  return (
    <div className="space-y-6">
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
    </div>
  );
}
