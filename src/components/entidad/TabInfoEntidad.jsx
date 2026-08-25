import BadgeRiesgo from "../BadgeRiesgo";
import BadgeEstado from "../BadgeEstado";
import { ACCIONES_ADELANTADAS_POR_ENTIDAD } from "../../data/entidadesData";

const sectorColor = {
  "Salud":      "bg-cyan-50 text-cyan-700",
  "Justicia":   "bg-purple-50 text-purple-700",
  "Protección": "bg-yellow-50 text-yellow-700",
};

const Campo = ({ label, valor }) => (
  <div>
    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
    <p className="text-sm font-medium text-gray-800">{valor ?? "—"}</p>
  </div>
);

export default function TabInfoEntidad({ entidad, caso }) {
  const obligaciones = ACCIONES_ADELANTADAS_POR_ENTIDAD[entidad.entidad] ?? [];
  const completadas = new Set(entidad.obligacionesCompletadas ?? []);

  return (
    <div className="space-y-5">

      {/* Card con información del caso */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Información del caso</h3>
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold flex-shrink-0">
            {caso.nombre.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-semibold text-gray-900">{caso.nombre}</p>
              <BadgeRiesgo nivel={caso.nivelRiesgo} />
              <BadgeEstado estado={caso.estadoCaso} />
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              {caso.id} &nbsp;·&nbsp; {caso.municipio}, {caso.departamento} &nbsp;·&nbsp; {caso.responsable}
            </p>
          </div>
        </div>
      </div>

      {/* Datos de la entidad */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-4">Datos de la entidad</h3>

        <div className="flex items-center gap-2 flex-wrap mb-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${sectorColor[entidad.sector] ?? "bg-gray-100 text-gray-600"}`}>
            {entidad.sector}
          </span>
          <span className="text-sm font-semibold text-gray-800">{entidad.entidad}</span>
        </div>

        <p className="text-xs text-gray-400 mb-4">
          📍 {entidad.departamento} · {entidad.ciudad} · {entidad.municipio}
        </p>

        <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm border-t border-gray-100 pt-4">
          <Campo label="Dirección" valor={entidad.direccion} />
          <Campo label="Teléfono" valor={entidad.telefono} />
          <Campo label="Correo" valor={entidad.correo} />
          <div>
            <p className="text-xs text-gray-400 mb-0.5">¿Tiene usuario en Salvia?</p>
            <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
              entidad.tieneUsuarioSalvia
                ? "bg-green-100 text-green-700 border-green-200"
                : "bg-gray-100 text-gray-500 border-gray-200"
            }`}>
              {entidad.tieneUsuarioSalvia ? "Sí" : "No"}
            </span>
          </div>
        </div>
      </div>

      {/* Objetivo con la entidad */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Objetivo con la entidad</h3>
        <p className="text-sm text-gray-700 leading-relaxed">{entidad.objetivo || "—"}</p>
      </div>

      {/* Checklist entidad */}
      {obligaciones.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">
            Checklist entidad <span className="text-gray-400 font-normal">({completadas.size}/{obligaciones.length} completadas)</span>
          </h3>
          <ul className="space-y-2">
            {obligaciones.map((obligacion) => {
              const completa = completadas.has(obligacion);
              return (
                <li key={obligacion} className="flex items-start gap-2">
                  <span className="mt-0.5 flex-shrink-0">{completa ? "✅" : "⭕"}</span>
                  <span className="text-sm text-gray-700">{obligacion}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
