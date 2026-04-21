import { useState, useMemo } from "react";
import { seguimientosArea as dataInicial, agentesEquipo } from "../data/seguimientosAreaData";
import BadgeRiesgo from "./BadgeRiesgo";

const HOY = "2026-03-30";

function enSemanaActual(fecha) {
  const d = new Date(fecha);
  const hoy = new Date(HOY);
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  return d >= lunes && d <= domingo;
}

// ── Modal reasignación en lote ───────────────────────────────────────────────
function ModalReasignarLote({ cantidad, onConfirmar, onCerrar }) {
  const [agenteNuevo, setAgenteNuevo] = useState("");
  const [motivo, setMotivo]           = useState("");
  const [error, setError]             = useState("");

  const handleConfirmar = () => {
    if (!agenteNuevo) { setError("Selecciona un agente"); return; }
    onConfirmar({ agenteNuevo, motivo });
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
            <div>
              <h2 className="text-base font-bold text-gray-900">Reasignar en lote</h2>
              <p className="text-xs text-gray-400 mt-0.5">{cantidad} seguimiento{cantidad !== 1 ? "s" : ""} seleccionado{cantidad !== 1 ? "s" : ""}</p>
            </div>
            <button onClick={onCerrar} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 transition-colors">✕</button>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Nuevo agente <span className="text-red-400">*</span>
              </label>
              <select
                value={agenteNuevo}
                onChange={(e) => { setAgenteNuevo(e.target.value); setError(""); }}
                className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white ${error ? "border-red-300" : "border-gray-200"}`}
              >
                <option value="">Selecciona un agente...</option>
                {agentesEquipo.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Motivo (opcional)</label>
              <textarea
                rows={3}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Razón de la reasignación..."
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
              />
            </div>
          </div>
          <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <button onClick={onCerrar} className="flex-1 text-sm text-gray-600 border border-gray-200 rounded-lg py-2 hover:bg-white transition-colors">Cancelar</button>
            <button onClick={handleConfirmar} className="flex-1 text-sm bg-violet-600 text-white rounded-lg py-2 hover:bg-violet-700 transition-colors font-medium">
              Confirmar reasignación
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function SeguimientosArea() {
  const [datos, setDatos]               = useState(dataInicial);
  const [seleccionados, setSeleccionados] = useState(new Set());
  const [modalReasignar, setModalReasignar] = useState(false);
  const [toast, setToast]               = useState(null);

  // Filtros rápidos
  const [filtroRapido, setFiltroRapido] = useState("semana");

  // Fecha específica (para el chip "Por fecha")
  const [fechaEspecifica, setFechaEspecifica] = useState(HOY);

  // Filtros específicos
  const [fechaDesde, setFechaDesde]     = useState("");
  const [fechaHasta, setFechaHasta]     = useState("");
  const [filtroEstado, setFiltroEstado] = useState("todos");
  const [filtroAgente, setFiltroAgente] = useState("todos");

  // Ordenamiento
  const [ordenCol, setOrdenCol]         = useState("fecha");
  const [ordenDir, setOrdenDir]         = useState("asc");

  const mostrarToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // ── Carga por agente en la fecha específica ────────────────────────────────
  const cargaPorAgente = useMemo(() => {
    if (filtroRapido !== "fecha") return [];
    const fecha = fechaEspecifica;
    return agentesEquipo.map((agente) => {
      const total    = datos.filter((s) => s.agente === agente && s.fecha === fecha).length;
      const pendiente = datos.filter((s) => s.agente === agente && s.fecha === fecha && !s.ejecutado).length;
      return { agente, total, pendiente };
    }).filter((a) => a.total > 0); // solo muestra agentes con seguimientos ese día
  }, [datos, filtroRapido, fechaEspecifica]);

  // ── Filtrado ───────────────────────────────────────────────────────────────
  const datosFiltrados = useMemo(() => {
    let result = [...datos];

    if (filtroRapido === "fecha") {
      result = result.filter((s) => s.fecha === fechaEspecifica);
      result.sort((a, b) => a.hora.localeCompare(b.hora));
    } else if (filtroRapido === "historico") {
      result = result.filter((s) => s.ejecutado);
      result.sort((a, b) => b.fecha.localeCompare(a.fecha) || b.hora.localeCompare(a.hora));
    } else if (filtroRapido === "por_hacer") {
      result = result.filter((s) => !s.ejecutado);
      result.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));
    } else if (filtroRapido === "semana") {
      result = result.filter((s) => enSemanaActual(s.fecha));
      result.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora));
    }

    // Filtros específicos
    if (fechaDesde) result = result.filter((s) => s.fecha >= fechaDesde);
    if (fechaHasta) result = result.filter((s) => s.fecha <= fechaHasta);
    if (filtroEstado !== "todos") result = result.filter((s) => filtroEstado === "ejecutado" ? s.ejecutado : !s.ejecutado);
    if (filtroAgente !== "todos") result = result.filter((s) => s.agente === filtroAgente);

    // Ordenamiento manual (solo cuando no hay filtro rápido con orden propio)
    if (!["historico", "por_hacer", "semana", "fecha"].includes(filtroRapido)) {
      result.sort((a, b) => {
        let va = a[ordenCol] ?? "";
        let vb = b[ordenCol] ?? "";
        if (typeof va === "boolean") { va = va ? 1 : 0; vb = vb ? 1 : 0; }
        if (va < vb) return ordenDir === "asc" ? -1 : 1;
        if (va > vb) return ordenDir === "asc" ? 1 : -1;
        return 0;
      });
    }

    return result;
  }, [datos, filtroRapido, fechaEspecifica, fechaDesde, fechaHasta, filtroEstado, filtroAgente, ordenCol, ordenDir]);

  // ── Selección ──────────────────────────────────────────────────────────────
  const pendientesFiltrados = datosFiltrados.filter((s) => !s.ejecutado);
  const todosSeleccionados  = pendientesFiltrados.length > 0 && pendientesFiltrados.every((s) => seleccionados.has(s.id));

  const toggleTodos = () => {
    if (todosSeleccionados) setSeleccionados(new Set());
    else setSeleccionados(new Set(pendientesFiltrados.map((s) => s.id)));
  };

  const toggleFila = (id, ejecutado) => {
    if (ejecutado) return;
    setSeleccionados((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleOrden = (col) => {
    if (ordenCol === col) setOrdenDir((d) => d === "asc" ? "desc" : "asc");
    else { setOrdenCol(col); setOrdenDir("asc"); }
  };

  const iconOrden = (col) => ordenCol === col
    ? <span className="text-violet-500 ml-1">{ordenDir === "asc" ? "↑" : "↓"}</span>
    : <span className="text-gray-300 ml-1">↕</span>;

  // ── Reasignación en lote ───────────────────────────────────────────────────
  const handleReasignarLote = ({ agenteNuevo }) => {
    setDatos((prev) =>
      prev.map((s) => seleccionados.has(s.id) ? { ...s, agente: agenteNuevo } : s)
    );
    const n = seleccionados.size;
    setSeleccionados(new Set());
    setModalReasignar(false);
    mostrarToast(`${n} seguimiento${n !== 1 ? "s" : ""} reasignado${n !== 1 ? "s" : ""} a ${agenteNuevo}`);
  };

  // ── Color de carga ─────────────────────────────────────────────────────────
  // Ayuda visual: más seguimientos pendientes = más cargado
  const maxPendiente = Math.max(...cargaPorAgente.map((a) => a.pendiente), 1);
  const colorCarga = (pendiente) => {
    const ratio = pendiente / maxPendiente;
    if (ratio >= 0.8) return { bg: "bg-red-50",    border: "border-red-200",    text: "text-red-700",    badge: "bg-red-100 text-red-700"    };
    if (ratio >= 0.5) return { bg: "bg-orange-50", border: "border-orange-200", text: "text-orange-700", badge: "bg-orange-100 text-orange-700" };
    return              { bg: "bg-green-50",  border: "border-green-200",  text: "text-green-700",  badge: "bg-green-100 text-green-700"  };
  };

  const FILTROS_RAPIDOS = [
    { id: "fecha",     label: "Por fecha" },
    { id: "semana",    label: "Esta semana" },
    { id: "por_hacer", label: "Por hacer" },
    { id: "historico", label: "Histórico" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Seguimientos del área</h1>
          <p className="text-sm text-gray-500 mt-0.5">Vista supervisora · Todos los agentes del equipo</p>
        </div>
        {seleccionados.size > 0 && (
          <button
            onClick={() => setModalReasignar(true)}
            className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            🔄 Reasignar {seleccionados.size} seguimiento{seleccionados.size !== 1 ? "s" : ""}
          </button>
        )}
      </div>

      {/* ── Panel de carga por agente (solo en modo "Por fecha") ── */}
      {filtroRapido === "fecha" && (
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Carga por agente ·</p>
            <input
              type="date"
              value={fechaEspecifica}
              onChange={(e) => setFechaEspecifica(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 font-medium text-gray-700"
            />
          </div>

          {cargaPorAgente.length === 0 ? (
            <div className="bg-gray-50 border border-gray-200 rounded-xl px-5 py-4 text-sm text-gray-400">
              Sin seguimientos registrados para esa fecha.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {cargaPorAgente.map(({ agente, total, pendiente }) => {
                const c = colorCarga(pendiente);
                return (
                  <div
                    key={agente}
                    onClick={() => setFiltroAgente(filtroAgente === agente ? "todos" : agente)}
                    className={`${c.bg} border ${c.border} rounded-lg px-3 py-2 cursor-pointer transition-all hover:shadow-sm flex items-center gap-3 ${filtroAgente === agente ? "ring-2 ring-violet-400" : ""}`}
                  >
                    <p className="text-xs font-semibold text-gray-600 whitespace-nowrap">{agente}</p>
                    <span className={`text-sm font-bold ${c.text}`}>{total}</span>
                    {pendiente > 0 && (
                      <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${c.badge} whitespace-nowrap`}>
                        {pendiente} pend.
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        {/* Barra de filtros */}
        <div className="px-5 py-4 border-b border-gray-100 space-y-3">

          {/* Filtros rápidos */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-gray-400 mr-1">Vista rápida:</span>
            {FILTROS_RAPIDOS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFiltroRapido(f.id)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-colors ${
                  filtroRapido === f.id
                    ? "bg-violet-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Filtros específicos */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-semibold text-gray-400 mr-1">Filtros:</span>
            {/* Rango de fechas — solo cuando NO estamos en modo "Por fecha" */}
            {filtroRapido !== "fecha" && (
              <div className="flex items-center gap-1.5">
                <input
                  type="date"
                  value={fechaDesde}
                  onChange={(e) => setFechaDesde(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
                <span className="text-gray-300 text-xs">→</span>
                <input
                  type="date"
                  value={fechaHasta}
                  onChange={(e) => setFechaHasta(e.target.value)}
                  className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400"
                />
              </div>
            )}
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            >
              <option value="todos">Todos los estados</option>
              <option value="pendiente">Pendiente</option>
              <option value="ejecutado">Ejecutado</option>
            </select>
            <select
              value={filtroAgente}
              onChange={(e) => setFiltroAgente(e.target.value)}
              className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            >
              <option value="todos">Todos los agentes</option>
              {agentesEquipo.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            {(fechaDesde || fechaHasta || filtroEstado !== "todos" || filtroAgente !== "todos") && (
              <button
                onClick={() => { setFechaDesde(""); setFechaHasta(""); setFiltroEstado("todos"); setFiltroAgente("todos"); }}
                className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
              >
                ✕ Limpiar
              </button>
            )}
            <span className="ml-auto text-xs text-gray-400">{datosFiltrados.length} resultado{datosFiltrados.length !== 1 ? "s" : ""}</span>
          </div>
        </div>

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={todosSeleccionados}
                    onChange={toggleTodos}
                    className="rounded accent-violet-600 cursor-pointer"
                    title="Seleccionar todos los pendientes"
                  />
                </th>
                {[
                  { key: "casoNombre",  label: "Caso"   },
                  { key: "nivelRiesgo", label: "Riesgo" },
                  { key: "agente",      label: "Agente" },
                  { key: "fecha",       label: "Fecha"  },
                  { key: "hora",        label: "Hora"   },
                  { key: "ejecutado",   label: "Estado" },
                ].map(({ key, label }) => (
                  <th
                    key={key}
                    onClick={() => toggleOrden(key)}
                    className="px-4 py-3 font-semibold text-gray-600 whitespace-nowrap cursor-pointer hover:bg-gray-100 select-none"
                  >
                    {label}{iconOrden(key)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {datosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    No hay seguimientos con los filtros aplicados
                  </td>
                </tr>
              ) : (
                datosFiltrados.map((seg) => {
                  const seleccionado = seleccionados.has(seg.id);
                  return (
                    <tr
                      key={seg.id}
                      onClick={() => toggleFila(seg.id, seg.ejecutado)}
                      className={`transition-colors ${
                        seg.ejecutado
                          ? "opacity-60 cursor-default"
                          : seleccionado
                          ? "bg-violet-50 cursor-pointer"
                          : "hover:bg-gray-50 cursor-pointer"
                      }`}
                    >
                      <td className="px-4 py-3">
                        {!seg.ejecutado && (
                          <input
                            type="checkbox"
                            checked={seleccionado}
                            onChange={() => toggleFila(seg.id, seg.ejecutado)}
                            onClick={(e) => e.stopPropagation()}
                            className="rounded accent-violet-600 cursor-pointer"
                          />
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{seg.casoNombre}</p>
                        <p className="text-xs text-gray-400">{seg.casoId}</p>
                      </td>
                      <td className="px-4 py-3"><BadgeRiesgo nivel={seg.nivelRiesgo} /></td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{seg.agente}</td>
                      <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{seg.fecha}</td>
                      <td className="px-4 py-3 text-gray-500">{seg.hora}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          seg.ejecutado
                            ? "bg-green-100 text-green-700"
                            : "bg-orange-100 text-orange-700"
                        }`}>
                          {seg.ejecutado ? "Ejecutado" : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer selección */}
        {seleccionados.size > 0 && (
          <div className="flex items-center justify-between px-5 py-3 bg-violet-50 border-t border-violet-200">
            <p className="text-sm text-violet-700 font-medium">
              {seleccionados.size} seguimiento{seleccionados.size !== 1 ? "s" : ""} seleccionado{seleccionados.size !== 1 ? "s" : ""}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setSeleccionados(new Set())}
                className="text-xs text-violet-500 hover:text-violet-700 font-medium"
              >
                Limpiar selección
              </button>
              <button
                onClick={() => setModalReasignar(true)}
                className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors font-medium"
              >
                🔄 Reasignar seleccionados
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalReasignar && (
        <ModalReasignarLote
          cantidad={seleccionados.size}
          onConfirmar={handleReasignarLote}
          onCerrar={() => setModalReasignar(false)}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-3 rounded-xl shadow-xl z-50 flex items-center gap-2">
          <span className="text-green-400">✓</span> {toast}
        </div>
      )}
    </div>
  );
}
