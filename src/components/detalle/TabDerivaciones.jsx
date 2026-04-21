const estadoColor = {
  Activo:       "bg-blue-100 text-blue-700",
  "En proceso": "bg-yellow-100 text-yellow-700",
  Completado:   "bg-green-100 text-green-700",
  Articulando:  "bg-orange-100 text-orange-700",
  Resuelto:     "bg-gray-100 text-gray-600",
};

const BadgeEstadoDerivacion = ({ estado }) => (
  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${estadoColor[estado] ?? "bg-gray-100 text-gray-600"}`}>
    {estado}
  </span>
);

const headerColor = {
  "Medidas de Emergencia":         "bg-red-50   border-red-200   text-red-800",
  "Psicosocial":                   "bg-blue-50  border-blue-200  text-blue-800",
  "Estabilización Socioeconómica": "bg-green-50 border-green-200 text-green-800",
};

const countColor = {
  "Medidas de Emergencia":         "text-red-400",
  "Psicosocial":                   "text-blue-400",
  "Estabilización Socioeconómica": "text-green-400",
};

const SeccionDerivacion = ({ titulo, icono, items }) => (
  <div className={`border rounded-xl overflow-hidden ${headerColor[titulo] ?? "border-gray-100"}`}>
    <div className={`flex items-center gap-2 px-4 py-3 border-b ${headerColor[titulo] ?? "bg-gray-50 border-gray-100"}`}>
      <span className="text-base">{icono}</span>
      <h3 className="text-sm font-semibold">{titulo}</h3>
      <span className={`ml-auto text-xs font-medium ${countColor[titulo] ?? "text-gray-400"}`}>
        {items.length} registro{items.length !== 1 ? "s" : ""}
      </span>
    </div>
    {items.length === 0 ? (
      <p className="text-sm text-gray-400 px-4 py-4 italic">Sin registros</p>
    ) : (
      <div className="divide-y divide-gray-50">
        {items.map((item) => (
          <div key={item.id} className="px-4 py-3 flex items-start gap-3">
            <div className="flex-1">
              <p className="text-sm text-gray-800">{item.descripcion}</p>
              <p className="text-xs text-gray-400 mt-1">{item.fecha}</p>
            </div>
            <BadgeEstadoDerivacion estado={item.estado} />
          </div>
        ))}
      </div>
    )}
  </div>
);

export default function TabDerivaciones({ derivaciones }) {
  return (
    <div className="space-y-4">
      <SeccionDerivacion titulo="Medidas de Emergencia"         icono="🛡️" items={derivaciones.medidasEmergencia} />
      <SeccionDerivacion titulo="Psicosocial"                   icono="🧠" items={derivaciones.psicosocial} />
      <SeccionDerivacion titulo="Estabilización Socioeconómica" icono="💼" items={derivaciones.estabilizacionSocioeconomica} />
    </div>
  );
}
