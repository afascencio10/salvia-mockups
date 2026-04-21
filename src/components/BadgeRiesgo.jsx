export default function BadgeRiesgo({ nivel }) {
  const estilos = {
    Crítico: "bg-red-100 text-red-800 border border-red-300",
    Alto: "bg-orange-100 text-orange-800 border border-orange-300",
    Medio: "bg-yellow-100 text-yellow-800 border border-yellow-300",
    Bajo: "bg-green-100 text-green-800 border border-green-300",
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${estilos[nivel] ?? "bg-gray-100 text-gray-700"}`}>
      {nivel}
    </span>
  );
}
