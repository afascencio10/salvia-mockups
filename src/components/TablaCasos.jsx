import { useState } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import BadgeEstado from "./BadgeEstado";

const COLUMNAS = [
  { key: "id", label: "ID" },
  { key: "nombre", label: "Nombre" },
  { key: "edad", label: "Edad" },
  { key: "municipio", label: "Municipio" },
  { key: "departamento", label: "Departamento" },
  { key: "fechaReporte", label: "Fecha reporte" },
  { key: "nivelRiesgo", label: "Nivel de riesgo" },
  { key: "estadoCaso", label: "Estado" },
  { key: "agresor", label: "Tipo agresor" },
  { key: "denunciasAnteriores", label: "Denuncias" },
  { key: "responsable", label: "Responsable" },
];

export default function TablaCasos({ datos, onVerCaso }) {
  const [busqueda, setBusqueda] = useState("");
  const [filtroRiesgo, setFiltroRiesgo] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [ordenCol, setOrdenCol] = useState("fechaReporte");
  const [ordenDir, setOrdenDir] = useState("desc");

  const filtrados = datos
    .filter((c) => {
      const texto = busqueda.toLowerCase();
      const coincideTexto =
        c.nombre.toLowerCase().includes(texto) ||
        c.municipio.toLowerCase().includes(texto) ||
        c.id.toLowerCase().includes(texto) ||
        c.responsable.toLowerCase().includes(texto);
      const coincideRiesgo = filtroRiesgo === "Todos" || c.nivelRiesgo === filtroRiesgo;
      const coincideEstado = filtroEstado === "Todos" || c.estadoCaso === filtroEstado;
      return coincideTexto && coincideRiesgo && coincideEstado;
    })
    .sort((a, b) => {
      let valA = a[ordenCol];
      let valB = b[ordenCol];
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();
      if (valA < valB) return ordenDir === "asc" ? -1 : 1;
      if (valA > valB) return ordenDir === "asc" ? 1 : -1;
      return 0;
    });

  const toggleOrden = (col) => {
    if (ordenCol === col) {
      setOrdenDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setOrdenCol(col);
      setOrdenDir("asc");
    }
  };

  const iconOrden = (col) => {
    if (ordenCol !== col) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="text-violet-600 ml-1">{ordenDir === "asc" ? "↑" : "↓"}</span>;
  };

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            type="text"
            placeholder="Buscar por nombre, municipio, ID..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
        </div>

        <select
          value={filtroRiesgo}
          onChange={(e) => setFiltroRiesgo(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
        >
          <option value="Todos">Todos los riesgos</option>
          <option value="Crítico">Crítico</option>
          <option value="Alto">Alto</option>
          <option value="Medio">Medio</option>
          <option value="Bajo">Bajo</option>
        </select>

        <select
          value={filtroEstado}
          onChange={(e) => setFiltroEstado(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400"
        >
          <option value="Todos">Todos los estados</option>
          <option value="Activo">Activo</option>
          <option value="En seguimiento">En seguimiento</option>
          <option value="Cerrado">Cerrado</option>
        </select>

        <span className="text-sm text-gray-500 ml-auto">
          {filtrados.length} caso{filtrados.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {COLUMNAS.map((col) => (
                <th
                  key={col.key}
                  onClick={() => toggleOrden(col.key)}
                  className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap cursor-pointer hover:bg-gray-100 select-none"
                >
                  {col.label}
                  {iconOrden(col.key)}
                </th>
              ))}
              <th className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={COLUMNAS.length + 1} className="text-center py-10 text-gray-400">
                  No se encontraron casos con los filtros aplicados.
                </td>
              </tr>
            ) : (
              filtrados.map((caso) => (
                <tr key={caso.id} className="hover:bg-violet-50 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">{caso.id}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{caso.nombre}</td>
                  <td className="px-4 py-3 text-gray-700">{caso.edad}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{caso.municipio}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{caso.departamento}</td>
                  <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{caso.fechaReporte}</td>
                  <td className="px-4 py-3">
                    <BadgeRiesgo nivel={caso.nivelRiesgo} />
                  </td>
                  <td className="px-4 py-3">
                    <BadgeEstado estado={caso.estadoCaso} />
                  </td>
                  <td className="px-4 py-3 text-gray-700">{caso.agresor}</td>
                  <td className="px-4 py-3 text-center text-gray-700">{caso.denunciasAnteriores}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{caso.responsable}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button onClick={() => onVerCaso(caso)} className="text-xs text-violet-600 hover:underline font-medium mr-3">Ver</button>
                    <button className="text-xs text-gray-500 hover:underline font-medium">Editar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
