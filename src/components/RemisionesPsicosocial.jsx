import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import BadgeRiesgo from "./BadgeRiesgo";
import { remisiones as remisionesIniciales, ESTADOS_REMISION, PSICOLOGAS, TRABAJADORAS_SOCIALES, DUPLAS } from "../data/remisionesPsicosocialData";

const subtipoBadge = {
  Ideación:  "bg-orange-100 text-orange-700 border-orange-200",
  Amenaza:   "bg-red-100 text-red-700 border-red-200",
  Intento:   "bg-red-200 text-red-800 border-red-300",
};

const STATS = [
  { label: "Total remisiones",     key: "total",       color: "text-gray-800",   bg: "bg-white" },
  { label: "Pendiente asignación", key: "pendiente",   color: "text-yellow-700", bg: "bg-yellow-50" },
  { label: "Abiertos",             key: "abierto",     color: "text-blue-700",   bg: "bg-blue-50" },
  { label: "En gestión",           key: "en_gestion",  color: "text-indigo-700", bg: "bg-indigo-50" },
  { label: "En devolución",        key: "devuelta",    color: "text-orange-700", bg: "bg-orange-50" },
  { label: "Conclusión del ciclo", key: "conclusion",  color: "text-green-700",  bg: "bg-green-50" },
];

function calcStats(list) {
  return {
    total:      list.length,
    pendiente:  list.filter((r) => r.estado === "Pendiente asignación").length,
    abierto:    list.filter((r) => r.estado === "Abierto").length,
    en_gestion: list.filter((r) => r.estado === "En gestión").length,
    devuelta:   list.filter((r) => r.estado === "En devolución").length,
    conclusion: list.filter((r) => r.estado === "Conclusión del ciclo" || r.estado === "Conclusión sin contacto (3×3)" || r.estado === "Descartada").length,
  };
}

const MAX_SESIONES = 6;

function PuntosSesiones({ completadas }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: MAX_SESIONES }).map((_, i) => (
        <div
          key={i}
          className={`w-2 h-2 rounded-full transition-colors ${
            i < completadas ? "bg-violet-500" : "bg-gray-200"
          }`}
        />
      ))}
      <span className="text-xs text-gray-500 ml-1">{completadas} realizada{completadas !== 1 ? "s" : ""}</span>
    </div>
  );
}

function ModalReasignar({ cantidad, onConfirmar, onCerrar }) {
  const [enDupla,       setEnDupla]       = useState(false);
  const [duplaId,       setDuplaId]       = useState("");
  const [profesionalId, setProfesionalId] = useState("");

  const selectBase = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";
  const puedeConfirmar = enDupla ? !!duplaId : !!profesionalId;

  const handleConfirmar = () => {
    if (enDupla) {
      const dupla = DUPLAS.find((d) => d.id === duplaId);
      onConfirmar({ tipo: "dupla", dupla });
    } else {
      const esPsi = PSICOLOGAS.some((p) => p.id === profesionalId);
      const prof  = esPsi
        ? PSICOLOGAS.find((p) => p.id === profesionalId)
        : TRABAJADORAS_SOCIALES.find((t) => t.id === profesionalId);
      onConfirmar({ tipo: "individual", prof, esPsi });
    }
  };

  const duplaSeleccionada = DUPLAS.find((d) => d.id === duplaId);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Reasignar remisiones</h2>
        <p className="text-sm text-gray-500 mb-5">
          {cantidad} remisión{cantidad !== 1 ? "es" : ""} seleccionada{cantidad !== 1 ? "s" : ""}.
        </p>

        <label className="flex items-center gap-2.5 cursor-pointer mb-5 select-none">
          <div
            onClick={() => { setEnDupla((v) => !v); setDuplaId(""); setProfesionalId(""); }}
            className={`w-9 h-5 rounded-full transition-colors relative flex-shrink-0 ${enDupla ? "bg-violet-600" : "bg-gray-200"}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${enDupla ? "translate-x-4" : "translate-x-0.5"}`} />
          </div>
          <span className="text-sm font-medium text-gray-700">Asignar en dupla</span>
        </label>

        {enDupla ? (
          <div className="mb-6">
            <label className="block text-xs font-medium text-gray-700 mb-1">Dupla</label>
            <select value={duplaId} onChange={(e) => setDuplaId(e.target.value)} className={selectBase}>
              <option value="">Seleccionar dupla…</option>
              {DUPLAS.map((d) => (
                <option key={d.id} value={d.id}>{d.nombre} — {d.psicologa.nombre} + {d.trabajadoraSocial.nombre}</option>
              ))}
            </select>
            {duplaSeleccionada && (
              <div className="mt-3 bg-violet-50 border border-violet-100 rounded-lg px-3 py-2.5 space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center text-violet-700 text-[10px] font-bold flex-shrink-0">
                    {duplaSeleccionada.psicologa.nombre.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-800 font-medium">{duplaSeleccionada.psicologa.nombre}</p>
                    <p className="text-[10px] text-gray-400">Psicóloga</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-[10px] font-bold flex-shrink-0">
                    {duplaSeleccionada.trabajadoraSocial.nombre.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-800 font-medium">{duplaSeleccionada.trabajadoraSocial.nombre}</p>
                    <p className="text-[10px] text-gray-400">Trabajadora Social</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mb-6">
            <label className="block text-xs font-medium text-gray-700 mb-1">Profesional</label>
            <select value={profesionalId} onChange={(e) => setProfesionalId(e.target.value)} className={selectBase}>
              <option value="">Seleccionar profesional…</option>
              <optgroup label="Psicólogas">
                {PSICOLOGAS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </optgroup>
              <optgroup label="Trabajadoras Sociales">
                {TRABAJADORAS_SOCIALES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
              </optgroup>
            </select>
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
            Cancelar
          </button>
          <button disabled={!puedeConfirmar} onClick={handleConfirmar}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Reasignar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RemisionesPsicosocial() {
  const navigate = useNavigate();
  const [remisiones, setRemisiones] = useState(remisionesIniciales);
  const [seleccionadas, setSeleccionadas] = useState(new Set());
  const [mostrarModal, setMostrarModal] = useState(false);

  // Filtros
  const [filtroDoc,       setFiltroDoc]       = useState("");
  const [filtroTel,       setFiltroTel]       = useState("");
  const [filtroEstado,    setFiltroEstado]    = useState("");
  const [filtroSesiones,  setFiltroSesiones]  = useState("");
  const [filtroPsi,       setFiltroPsi]       = useState("");
  const [filtroDupla,     setFiltroDupla]     = useState("");
  const [filtroRiesgo,    setFiltroRiesgo]    = useState("");
  const [filtroEquipo,    setFiltroEquipo]    = useState("");

  const remisionesFiltradas = useMemo(() => {
    return remisiones.filter((r) => {
      if (filtroDoc     && !r.caso.docNumero.includes(filtroDoc)) return false;
      if (filtroTel     && !r.caso.telefono.includes(filtroTel)) return false;
      if (filtroEstado  && r.estado !== filtroEstado) return false;
      if (filtroRiesgo  && r.caso.nivelRiesgo !== filtroRiesgo) return false;
      if (filtroEquipo  && !r.remitidoPor.equipo.toLowerCase().includes(filtroEquipo.toLowerCase())) return false;
      if (filtroDupla) {
        if (filtroDupla === "sin-dupla") { if (r.dupla) return false; }
        else { if (r.dupla?.id !== filtroDupla) return false; }
      }
      if (filtroPsi) {
        if (filtroPsi === "sin-asignar") { if (r.psicologaAsignada || r.trabajadoraSocialAsignada) return false; }
        else {
          const matchPsi = r.psicologaAsignada?.id === filtroPsi;
          const matchTs  = r.trabajadoraSocialAsignada?.id === filtroPsi;
          if (!matchPsi && !matchTs) return false;
        }
      }
      if (filtroSesiones !== "") {
        const n = parseInt(filtroSesiones, 10);
        if (!isNaN(n) && r.sesionesCompletadas !== n) return false;
      }
      return true;
    });
  }, [remisiones, filtroDoc, filtroTel, filtroEstado, filtroPsi, filtroDupla, filtroSesiones, filtroRiesgo, filtroEquipo]);

  const stats = calcStats(remisionesFiltradas);
  const todasSeleccionadas = remisionesFiltradas.length > 0 && remisionesFiltradas.every((r) => seleccionadas.has(r.id));

  const toggleSeleccion = (id) => {
    setSeleccionadas((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleTodas = () => {
    if (todasSeleccionadas) {
      setSeleccionadas(new Set());
    } else {
      setSeleccionadas(new Set(remisionesFiltradas.map((r) => r.id)));
    }
  };

  const handleReasignar = ({ tipo, dupla, prof, esPsi }) => {
    setRemisiones((prev) =>
      prev.map((r) => {
        if (!seleccionadas.has(r.id)) return r;
        const estadoNuevo = r.estado === "Pendiente asignación" ? "Abierto" : r.estado;
        if (tipo === "dupla") {
          return { ...r, dupla, psicologaAsignada: dupla.psicologa, trabajadoraSocialAsignada: dupla.trabajadoraSocial, estado: estadoNuevo };
        } else {
          return {
            ...r,
            dupla: null,
            psicologaAsignada: esPsi ? prof : null,
            trabajadoraSocialAsignada: !esPsi ? prof : null,
            estado: estadoNuevo,
          };
        }
      })
    );
    setSeleccionadas(new Set());
    setMostrarModal(false);
  };

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Remisiones Atención Psicosocial</h1>
          <p className="text-sm text-gray-500 mt-0.5">Gestión y seguimiento de remisiones al equipo psicosocial</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/remisiones-psicosocial/duplas")}
            className="flex items-center gap-2 border border-gray-200 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            <span>👥</span>
            Administrar duplas
          </button>
          {seleccionadas.size > 0 && (
            <button
              onClick={() => setMostrarModal(true)}
              className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              <span>↺</span>
              Reasignar {seleccionadas.size} seleccionada{seleccionadas.size !== 1 ? "s" : ""}
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {STATS.map((s) => (
          <div key={s.key} className={`${s.bg} border border-gray-200 rounded-xl px-4 py-2 flex items-center justify-between`}>
            <p className="text-xs text-gray-500">{s.label}</p>
            <p className={`text-2xl font-bold ${s.color}`}>{stats[s.key]}</p>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 mb-4 shadow-sm">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">Filtros</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <input
            placeholder="Número de identidad"
            value={filtroDoc}
            onChange={(e) => setFiltroDoc(e.target.value)}
            className={inputBase}
          />
          <input
            placeholder="Teléfono"
            value={filtroTel}
            onChange={(e) => setFiltroTel(e.target.value)}
            className={inputBase}
          />
          <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} className={inputBase}>
            <option value="">Estado remisión</option>
            {Object.keys(ESTADOS_REMISION).map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
          <input
            placeholder="Sesiones completadas"
            type="number"
            min="0"
            value={filtroSesiones}
            onChange={(e) => setFiltroSesiones(e.target.value)}
            className={inputBase}
          />
          <select value={filtroDupla} onChange={(e) => setFiltroDupla(e.target.value)} className={inputBase}>
            <option value="">Dupla asignada</option>
            <option value="sin-dupla">Sin dupla</option>
            {DUPLAS.map((d) => <option key={d.id} value={d.id}>{d.nombre}</option>)}
          </select>
          <select value={filtroPsi} onChange={(e) => setFiltroPsi(e.target.value)} className={inputBase}>
            <option value="">Profesional asignada</option>
            <option value="sin-asignar">Sin asignar</option>
            <optgroup label="Psicólogas">
              {PSICOLOGAS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </optgroup>
            <optgroup label="Trabajadoras Sociales">
              {TRABAJADORAS_SOCIALES.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
            </optgroup>
          </select>
          <select value={filtroRiesgo} onChange={(e) => setFiltroRiesgo(e.target.value)} className={inputBase}>
            <option value="">Nivel de riesgo</option>
            {["Crítico", "Alto", "Medio", "Bajo"].map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
          <input
            placeholder="Equipo remitente"
            value={filtroEquipo}
            onChange={(e) => setFiltroEquipo(e.target.value)}
            className={`${inputBase} col-span-2 md:col-span-1`}
          />
          <button
            onClick={() => { setFiltroDoc(""); setFiltroTel(""); setFiltroEstado(""); setFiltroSesiones(""); setFiltroPsi(""); setFiltroDupla(""); setFiltroRiesgo(""); setFiltroEquipo(""); }}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors text-left px-1"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">

        {/* Header tabla */}
        <div className="grid grid-cols-[2.5rem_1fr_1fr_1fr] gap-4 px-5 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wide">
          <div className="flex items-center justify-center">
            <input
              type="checkbox"
              checked={todasSeleccionadas}
              onChange={toggleTodas}
              className="rounded accent-violet-600 cursor-pointer"
            />
          </div>
          <span>Caso</span>
          <span>Remisión</span>
          <span>Estado y asignación</span>
        </div>

        {remisionesFiltradas.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            No hay remisiones que coincidan con los filtros.
          </div>
        ) : (
          remisionesFiltradas.map((r) => {
            const seleccionada = seleccionadas.has(r.id);
            return (
              <div
                key={r.id}
                className={`grid grid-cols-[2.5rem_1fr_1fr_1fr] gap-4 px-5 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/60 transition-colors ${seleccionada ? "bg-violet-50/40" : ""}`}
              >
                {/* Checkbox */}
                <div className="flex items-center justify-center pt-1">
                  <input
                    type="checkbox"
                    checked={seleccionada}
                    onChange={() => toggleSeleccion(r.id)}
                    className="rounded accent-violet-600 cursor-pointer"
                  />
                </div>

                {/* Columna Caso */}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 text-sm truncate">{r.caso.nombre}</span>
                    <BadgeRiesgo nivel={r.caso.nivelRiesgo} />
                  </div>
                  <p className="text-xs text-gray-400 mb-0.5">
                    {r.caso.id} · {r.caso.docNumero}
                  </p>
                  <p className="text-xs text-gray-400 mb-1">{r.caso.telefono}</p>
                  <p className="text-xs text-gray-500">{r.caso.municipio}</p>
                  <button
                    onClick={() => navigate(`/casos/${r.caso.id}`)}
                    className="text-xs text-violet-600 hover:text-violet-800 font-medium mt-1 transition-colors"
                  >
                    Ver caso →
                  </button>
                </div>

                {/* Columna Remisión */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${subtipoBadge[r.subtipo]}`}>
                      {r.motivoRemision} · {r.subtipo}
                    </span>
                    {r.requiereInterprete && (
                      <span className="text-xs px-2 py-0.5 rounded-full border bg-cyan-50 text-cyan-700 border-cyan-200 font-medium">
                        Intérprete
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-0.5">
                    <span className="font-medium text-gray-700">Remitido por:</span> {r.remitidoPor.nombre}
                  </p>
                  <p className="text-xs text-gray-500 mb-1">
                    <span className="font-medium text-gray-700">Equipo:</span> {r.remitidoPor.equipo}
                  </p>
                  <p className="text-xs text-gray-400 mb-1">{r.fechaRemision}</p>
                  <button
                    onClick={() => navigate(`/remisiones-psicosocial/${r.id}`)}
                    className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                  >
                    Ver remisión →
                  </button>
                </div>

                {/* Columna Estado y asignación */}
                <div className="min-w-0">
                  <span className={`inline-block text-xs px-2.5 py-1 rounded-full border font-medium mb-3 ${ESTADOS_REMISION[r.estado]}`}>
                    {r.estado}
                  </span>

                  {r.estado === "Descartada" ? (
                    <p className="text-xs text-gray-500 italic leading-relaxed">{r.motivoDescarte}</p>
                  ) : (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-gray-600 mb-1.5">Sesiones <span className="text-gray-400 font-normal">(4–6)</span></p>
                    <PuntosSesiones completadas={r.sesionesCompletadas} />
                  </div>
                  )}

                  {r.estado !== "Descartada" && (
                    r.dupla ? (
                    <div>
                      <span className="inline-block text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700 border border-violet-200 font-semibold mb-2">
                        {r.dupla.nombre}
                      </span>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-[10px] font-bold flex-shrink-0">
                            {r.dupla.psicologa.nombre.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-gray-700 truncate">{r.dupla.psicologa.nombre}</p>
                            <p className="text-[10px] text-gray-400">Psicóloga</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-[10px] font-bold flex-shrink-0">
                            {r.dupla.trabajadoraSocial.nombre.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-gray-700 truncate">{r.dupla.trabajadoraSocial.nombre}</p>
                            <p className="text-[10px] text-gray-400">Trab. Social</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : r.psicologaAsignada || r.trabajadoraSocialAsignada ? (
                    <div className="space-y-1.5">
                      {r.psicologaAsignada && (
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-[10px] font-bold flex-shrink-0">
                            {r.psicologaAsignada.nombre.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-gray-700 truncate">{r.psicologaAsignada.nombre}</p>
                            <p className="text-[10px] text-gray-400">Psicóloga</p>
                          </div>
                        </div>
                      )}
                      {r.trabajadoraSocialAsignada && (
                        <div className="flex items-center gap-2">
                          <div className="w-5 h-5 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-[10px] font-bold flex-shrink-0">
                            {r.trabajadoraSocialAsignada.nombre.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs text-gray-700 truncate">{r.trabajadoraSocialAsignada.nombre}</p>
                            <p className="text-[10px] text-gray-400">Trab. Social</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 italic">Sin asignar</span>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      <p className="text-xs text-gray-400 mt-3 text-right">
        {remisionesFiltradas.length} de {remisiones.length} remisiones
      </p>

      {mostrarModal && (
        <ModalReasignar
          cantidad={seleccionadas.size}
          onConfirmar={handleReasignar}
          onCerrar={() => setMostrarModal(false)}
        />
      )}
    </div>
  );
}
