import { useState, useMemo } from "react";
import BadgeRiesgo from "./BadgeRiesgo";
import BadgeEstado from "./BadgeEstado";
import { detallesPorCaso, generarDetalleGenerico } from "../data/detalleCaso";
import { mecanismosPorCaso, NIVEL_MECANISMO_OPCIONES } from "../data/mecanismosData";

const RIESGO_RANK = { "Bajo": 1, "Medio": 2, "Alto": 3, "Crítico": 4 };

const nivelMecanismoColor = {
  Municipal: "bg-cyan-100 text-cyan-700",
  Departamental: "bg-blue-100 text-blue-700",
  Nacional: "bg-purple-100 text-purple-700",
};

const ORDEN_OPCIONES = [
  { id: "fecha-desc",  label: "Fecha de registro DESC" },
  { id: "fecha-asc",   label: "Fecha de registro ASC" },
  { id: "nombre-asc",  label: "Nombre (A-Z)" },
  { id: "nombre-desc", label: "Nombre (Z-A)" },
  { id: "riesgo-desc", label: "Nivel de riesgo (mayor a menor)" },
  { id: "riesgo-asc",  label: "Nivel de riesgo (menor a mayor)" },
];

const hoy = new Date();
const hace7Dias = new Date(hoy);
hace7Dias.setDate(hoy.getDate() - 7);

function formatearFecha(fechaIso) {
  if (!fechaIso) return null;
  const [y, m, d] = fechaIso.split("-");
  return `${d}/${m}/${y}`;
}

function derivarDatos(caso) {
  const detalle = detallesPorCaso[caso.id] ?? generarDetalleGenerico(caso);
  const barrerasAbiertas = detalle.derivaciones.barreras.filter((b) => b.estado !== "Resuelto");
  const sectores = [...new Set(barrerasAbiertas.map((b) => b.sector))];

  const seguimientosEjecutados = detalle.seguimientos.filter((s) => s.ejecutado).length;
  const proximoSeguimiento = detalle.seguimientos
    .filter((s) => !s.ejecutado)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))[0]?.fecha ?? null;

  const mecanismosAlcances = [...new Set((mecanismosPorCaso[caso.id] ?? []).map((m) => m.nivelTexto))];

  return {
    tieneBarrerasAbiertas: barrerasAbiertas.length > 0,
    barrerasTexto: barrerasAbiertas.length > 0 ? `Abierta → Sector: ${sectores.join(", ")}` : null,
    seguimientosEjecutados,
    proximoSeguimiento,
    mecanismosAlcances,
  };
}

export default function TablaCasos({ datos, onVerCaso }) {
  const [soloNuevos, setSoloNuevos] = useState(false);
  const [filtroRiesgo, setFiltroRiesgo] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroEquipo, setFiltroEquipo] = useState("Todos");
  const [filtroSeguimientos, setFiltroSeguimientos] = useState("Todos");
  const [filtroPersona, setFiltroPersona] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [filtroBarreras, setFiltroBarreras] = useState("Todos");
  const [filtroMecanismo, setFiltroMecanismo] = useState("Todos");
  const [orden, setOrden] = useState("fecha-desc");

  const conDerivados = useMemo(
    () => datos.map((caso) => ({ ...caso, ...derivarDatos(caso) })),
    [datos]
  );

  const equiposDisponibles = useMemo(
    () => [...new Set(datos.map((c) => c.equipo).filter(Boolean))],
    [datos]
  );

  const filtrados = conDerivados
    .filter((c) => {
      const texto = busqueda.trim().toLowerCase();
      const coincideTexto =
        !texto ||
        c.docNumero?.toLowerCase().includes(texto) ||
        c.telefono?.toLowerCase().includes(texto) ||
        c.nombre.toLowerCase().includes(texto);
      const coincideRiesgo = filtroRiesgo === "Todos" || c.nivelRiesgo === filtroRiesgo;
      const coincideEstado = filtroEstado === "Todos" || c.estadoCaso === filtroEstado;
      const coincideEquipo = filtroEquipo === "Todos" || c.equipo === filtroEquipo;
      const coincidePersona = !filtroPersona.trim() || c.responsable.toLowerCase().includes(filtroPersona.trim().toLowerCase());
      const coincideBarreras =
        filtroBarreras === "Todos" ||
        (filtroBarreras === "con" && c.tieneBarrerasAbiertas) ||
        (filtroBarreras === "sin" && !c.tieneBarrerasAbiertas);
      const coincideSeguimientos =
        filtroSeguimientos === "Todos" ||
        (filtroSeguimientos === "0" && c.seguimientosEjecutados === 0) ||
        (filtroSeguimientos === "1-2" && c.seguimientosEjecutados >= 1 && c.seguimientosEjecutados <= 2) ||
        (filtroSeguimientos === "3+" && c.seguimientosEjecutados >= 3);
      const coincideNuevo = !soloNuevos || new Date(c.fechaReporte) >= hace7Dias;
      const coincideMecanismo = filtroMecanismo === "Todos" || c.mecanismosAlcances.includes(filtroMecanismo);
      return (
        coincideTexto && coincideRiesgo && coincideEstado && coincideEquipo &&
        coincidePersona && coincideBarreras && coincideSeguimientos && coincideNuevo && coincideMecanismo
      );
    })
    .sort((a, b) => {
      switch (orden) {
        case "fecha-asc":   return new Date(a.fechaReporte) - new Date(b.fechaReporte);
        case "fecha-desc":  return new Date(b.fechaReporte) - new Date(a.fechaReporte);
        case "nombre-asc":  return a.nombre.localeCompare(b.nombre);
        case "nombre-desc": return b.nombre.localeCompare(a.nombre);
        case "riesgo-asc":  return (RIESGO_RANK[a.nivelRiesgo] ?? 0) - (RIESGO_RANK[b.nivelRiesgo] ?? 0);
        case "riesgo-desc": return (RIESGO_RANK[b.nivelRiesgo] ?? 0) - (RIESGO_RANK[a.nivelRiesgo] ?? 0);
        default: return 0;
      }
    });

  const inputBase = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";
  const labelBase = "block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5";

  return (
    <div className="space-y-4">
      {/* Filtros — fila 1 */}
      <div className="flex flex-wrap items-end gap-3">
        <button
          type="button"
          onClick={() => setSoloNuevos((v) => !v)}
          className={`px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${
            soloNuevos ? "bg-violet-600 border-violet-600 text-white" : "border-violet-300 text-violet-700 hover:bg-violet-50"
          }`}
        >
          Casos nuevos
        </button>

        <div className="w-40">
          <label className={labelBase}>Nivel de riesgo</label>
          <select value={filtroRiesgo} onChange={(e) => setFiltroRiesgo(e.target.value)} className={inputBase}>
            <option value="Todos">Todos / Todas</option>
            <option value="Crítico">Crítico</option>
            <option value="Alto">Alto</option>
            <option value="Medio">Medio</option>
            <option value="Bajo">Bajo</option>
          </select>
        </div>

        <div className="w-44">
          <label className={labelBase}>Estado del caso</label>
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={inputBase}>
            <option value="Todos">Todos / Todas</option>
            <option value="Activo">Activo</option>
            <option value="En seguimiento">En seguimiento</option>
            <option value="Cerrado">Cerrado</option>
          </select>
        </div>

        <div className="w-40">
          <label className={labelBase}>Por equipo</label>
          <select value={filtroEquipo} onChange={(e) => setFiltroEquipo(e.target.value)} className={inputBase}>
            <option value="Todos">Todos / Todas</option>
            {equiposDisponibles.map((eq) => <option key={eq} value={eq}>{eq}</option>)}
          </select>
        </div>

        <div className="w-48">
          <label className={labelBase}>Seguimientos ejecutados</label>
          <select value={filtroSeguimientos} onChange={(e) => setFiltroSeguimientos(e.target.value)} className={inputBase}>
            <option value="Todos">Todos / Todas</option>
            <option value="0">0</option>
            <option value="1-2">1 - 2</option>
            <option value="3+">3 o más</option>
          </select>
        </div>

        <div className="w-44">
          <label className={labelBase}>Persona asignada</label>
          <input
            type="text"
            value={filtroPersona}
            onChange={(e) => setFiltroPersona(e.target.value)}
            placeholder="Persona asignada"
            className={inputBase}
          />
        </div>
      </div>

      {/* Filtros — fila 2 */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex-1 min-w-[240px]">
          <label className={labelBase}>Buscar por documento o teléfono</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por documento o teléfono"
              className={`${inputBase} pl-9`}
            />
          </div>
        </div>

        <div className="w-44">
          <label className={labelBase}>Barreras</label>
          <select value={filtroBarreras} onChange={(e) => setFiltroBarreras(e.target.value)} className={inputBase}>
            <option value="Todos">Todos / Todas</option>
            <option value="con">Con barreras abiertas</option>
            <option value="sin">Sin barreras abiertas</option>
          </select>
        </div>

        <div className="w-48">
          <label className={labelBase}>Alcance del mecanismo</label>
          <select value={filtroMecanismo} onChange={(e) => setFiltroMecanismo(e.target.value)} className={inputBase}>
            <option value="Todos">Todos / Todas</option>
            {NIVEL_MECANISMO_OPCIONES.map((n) => <option key={n.value} value={n.label}>{n.label}</option>)}
          </select>
        </div>

        <div className="w-64 ml-auto">
          <label className={labelBase}>Ordenar por</label>
          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
            className={`${inputBase} border-violet-300 text-violet-700 font-medium`}
          >
            {ORDEN_OPCIONES.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </div>
      </div>

      <p className="text-sm text-gray-500">
        {filtrados.length} caso{filtrados.length !== 1 ? "s" : ""}
      </p>

      {/* Tabla */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="bg-violet-50 border-b border-violet-100">
            <tr>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Víctima</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Estado caso</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Fecha de registro</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Nivel de riesgo</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Equipo</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Persona asignada</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Barreras</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Mecanismo</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Próximo seguimiento</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Seguimientos ejecutados</th>
              <th className="px-4 py-3 font-semibold text-gray-600 uppercase text-xs tracking-wide whitespace-nowrap">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtrados.length === 0 ? (
              <tr>
                <td colSpan={11} className="text-center py-10 text-gray-400">
                  No se encontraron casos con los filtros aplicados.
                </td>
              </tr>
            ) : (
              filtrados.map((caso) => (
                <tr key={caso.id} className="hover:bg-violet-50/60 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <p className="font-semibold text-gray-900">{caso.nombre}</p>
                    <p className="text-xs text-gray-400">Doc: {caso.docNumero} · Tel: {caso.telefono}</p>
                  </td>
                  <td className="px-4 py-3">
                    <BadgeEstado estado={caso.estadoCaso} />
                  </td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{formatearFecha(caso.fechaReporte)}</td>
                  <td className="px-4 py-3">
                    <BadgeRiesgo nivel={caso.nivelRiesgo} />
                  </td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{caso.equipo ?? "—"}</td>
                  <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{caso.responsable}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {caso.barrerasTexto ? (
                      <span className="text-orange-600 font-medium text-xs">{caso.barrerasTexto}</span>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {caso.mecanismosAlcances.length > 0 ? (
                      <div className="flex gap-1 flex-wrap">
                        {caso.mecanismosAlcances.map((alcance) => (
                          <span key={alcance} className={`text-xs font-semibold px-2 py-0.5 rounded-full ${nivelMecanismoColor[alcance] ?? "bg-gray-100 text-gray-600"}`}>
                            {alcance}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800 whitespace-nowrap">
                    {formatearFecha(caso.proximoSeguimiento) ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-700">{caso.seguimientosEjecutados}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <button
                      onClick={() => onVerCaso(caso)}
                      className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold px-3 py-2 rounded-full transition-colors"
                    >
                      📚 Detalle del caso
                    </button>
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
