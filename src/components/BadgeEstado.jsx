export default function BadgeEstado({ estado }) {
  const estilos = {
    Activo: "bg-blue-100 text-blue-800 border border-blue-300",
    "En seguimiento": "bg-purple-100 text-purple-800 border border-purple-300",
    Cerrado: "bg-gray-100 text-gray-600 border border-gray-300",
  };

  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${estilos[estado] ?? "bg-gray-100 text-gray-700"}`}>
      {estado}
    </span>
  );
}
