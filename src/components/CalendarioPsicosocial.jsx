import { useState, useRef, useEffect } from "react";
import { PSICOLOGAS, TRABAJADORAS_SOCIALES, remisiones } from "../data/remisionesPsicosocialData";
import { SESIONES_CALENDARIO, PACIENTES_AUTOCOMPLETE } from "../data/calendarioData";
import BadgeRiesgo from "./BadgeRiesgo";
import FormSesionPsicosocial from "./psicosocial/FormSesionPsicosocial";

// ── Helpers de fecha ──────────────────────────────────────────────────────────

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MESES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const HORAS = Array.from({ length: 11 }, (_, i) => `${(i + 8).toString().padStart(2, "0")}:00`); // 08:00–18:00

function isoFecha(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

function inicioSemana(d) {
  const dia = new Date(d);
  const dow = (dia.getDay() + 6) % 7; // lunes=0
  dia.setDate(dia.getDate() - dow);
  return dia;
}

function diasDelMes(year, month) {
  const primero = new Date(year, month, 1);
  const ultimo  = new Date(year, month + 1, 0);
  const inicio  = new Date(primero);
  inicio.setDate(1 - ((primero.getDay() + 6) % 7)); // retroceder al lunes
  const celdas = [];
  const cur = new Date(inicio);
  while (cur <= ultimo || celdas.length % 7 !== 0) {
    celdas.push(new Date(cur));
    cur.setDate(cur.getDate() + 1);
    if (celdas.length > 42) break;
  }
  return celdas;
}

const colorRiesgo = {
  "Crítico":  "bg-red-500",
  "Alto":     "bg-orange-400",
  "Moderado": "bg-yellow-400",
  "Bajo":     "bg-green-400",
};

const colorRiesgoText = {
  "Crítico":  "text-red-700 bg-red-50 border-red-200",
  "Alto":     "text-orange-700 bg-orange-50 border-orange-200",
  "Moderado": "text-yellow-700 bg-yellow-50 border-yellow-200",
  "Bajo":     "text-green-700 bg-green-50 border-green-200",
};

// ── Modales ───────────────────────────────────────────────────────────────────

function ModalProgramar({ fechaInicial, horaInicial, psicologaId, onGuardar, onCerrar }) {
  const [busqueda, setBusqueda] = useState("");
  const [sugerencias, setSugerencias] = useState([]);
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null);
  const [fecha, setFecha] = useState(fechaInicial ?? "");
  const [hora, setHora] = useState(horaInicial ?? "");
  const inputRef = useRef(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleBusqueda = (val) => {
    setBusqueda(val);
    setPacienteSeleccionado(null);
    if (val.length < 2) { setSugerencias([]); return; }
    const filtro = PACIENTES_AUTOCOMPLETE.filter(
      (p) =>
        (psicologaId ? p.psicologaId === psicologaId : true) &&
        (p.docNumero.includes(val) || p.paciente.toLowerCase().includes(val.toLowerCase()))
    );
    setSugerencias(filtro.slice(0, 5));
  };

  const seleccionarPaciente = (p) => {
    setPacienteSeleccionado(p);
    setBusqueda(p.docNumero);
    setSugerencias([]);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Registrar contacto</h2>
        <p className="text-sm text-gray-500 mb-5">Busca a la paciente por número de identificación o nombre.</p>

        {/* Autocomplete */}
        <div className="relative mb-4">
          <label className="block text-xs font-medium text-gray-700 mb-1">Paciente</label>
          <input
            ref={inputRef}
            value={busqueda}
            onChange={(e) => handleBusqueda(e.target.value)}
            placeholder="Número de identidad o nombre…"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
          {sugerencias.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden">
              {sugerencias.map((p) => (
                <button
                  key={p.remisionId}
                  onClick={() => seleccionarPaciente(p)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-violet-50 text-left transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">
                    {p.paciente.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{p.paciente}</p>
                    <p className="text-xs text-gray-400">{p.docNumero}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${colorRiesgoText[p.nivelRiesgo]}`}>
                    {p.nivelRiesgo}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {pacienteSeleccionado && (
          <div className="flex items-center gap-2 mb-4 bg-violet-50 border border-violet-100 rounded-lg px-3 py-2">
            <div className="w-6 h-6 rounded-full bg-violet-200 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">
              {pacienteSeleccionado.paciente.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-violet-800">{pacienteSeleccionado.paciente}</p>
              <p className="text-xs text-violet-500">{pacienteSeleccionado.remisionId}</p>
            </div>
            <button onClick={() => { setPacienteSeleccionado(null); setBusqueda(""); }} className="text-violet-400 hover:text-violet-600 text-sm">✕</button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Fecha</label>
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Hora</label>
            <input type="time" value={hora} onChange={(e) => setHora(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={!pacienteSeleccionado || !fecha || !hora}
            onClick={() => onGuardar({ paciente: pacienteSeleccionado, fecha, hora })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            Programar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal reunión grupal ──────────────────────────────────────────────────────

function ModalReunionGrupal({ fechaInicial, horaInicial, onGuardar, onCerrar }) {
  const [tema, setTema]       = useState("");
  const [fecha, setFecha]     = useState(fechaInicial ?? "");
  const [hora, setHora]       = useState(horaInicial ?? "");
  const [psiSel, setPsiSel]   = useState(new Set());
  const [tsSel, setTsSel]     = useState(new Set());

  const togglePsi = (id) => setPsiSel((prev) => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const toggleTs  = (id) => setTsSel((prev)  => { const s = new Set(prev); s.has(id) ? s.delete(id) : s.add(id); return s; });

  const totalParticipantes = psiSel.size + tsSel.size;
  const puedeGuardar = tema.trim() && fecha && hora && totalParticipantes >= 1;

  const handleGuardar = () => {
    const participantes = [
      ...PSICOLOGAS.filter((p) => psiSel.has(p.id)).map((p) => ({ nombre: p.nombre, rol: "Psicóloga" })),
      ...TRABAJADORAS_SOCIALES.filter((t) => tsSel.has(t.id)).map((t) => ({ nombre: t.nombre, rol: "Trab. Social" })),
    ];
    const participantesIds = [...psiSel];
    onGuardar({ tema, fecha, hora, participantes, participantesIds });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Programar reunión grupal</h2>
        <p className="text-sm text-gray-500 mb-5">Selecciona los participantes y define fecha y hora.</p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Tema de la reunión</label>
            <input
              value={tema}
              onChange={(e) => setTema(e.target.value)}
              placeholder="Ej. Coordinación semanal de casos críticos…"
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Psicólogas <span className="text-gray-400 font-normal">({psiSel.size} seleccionadas)</span>
            </label>
            <div className="space-y-1.5">
              {PSICOLOGAS.map((p) => (
                <label key={p.id} className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => togglePsi(p.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                      psiSel.has(p.id) ? "bg-indigo-600 border-indigo-600" : "border-gray-300 group-hover:border-indigo-400"
                    }`}
                  >
                    {psiSel.has(p.id) && <span className="text-white text-[10px] leading-none">✓</span>}
                  </div>
                  <div className="w-6 h-6 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-[10px] font-bold flex-shrink-0">
                    {p.nombre.charAt(0)}
                  </div>
                  <span className="text-sm text-gray-700" onClick={() => togglePsi(p.id)}>{p.nombre}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Trabajadoras Sociales <span className="text-gray-400 font-normal">({tsSel.size} seleccionadas)</span>
            </label>
            <div className="space-y-1.5">
              {TRABAJADORAS_SOCIALES.map((t) => (
                <label key={t.id} className="flex items-center gap-2.5 cursor-pointer group">
                  <div
                    onClick={() => toggleTs(t.id)}
                    className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                      tsSel.has(t.id) ? "bg-indigo-600 border-indigo-600" : "border-gray-300 group-hover:border-indigo-400"
                    }`}
                  >
                    {tsSel.has(t.id) && <span className="text-white text-[10px] leading-none">✓</span>}
                  </div>
                  <div className="w-6 h-6 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 text-[10px] font-bold flex-shrink-0">
                    {t.nombre.charAt(0)}
                  </div>
                  <span className="text-sm text-gray-700" onClick={() => toggleTs(t.id)}>{t.nombre}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Fecha</label>
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Hora</label>
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white" />
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={!puedeGuardar}
            onClick={handleGuardar}
            className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors disabled:opacity-40"
          >
            Programar reunión
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal nueva atención (supervisor) ─────────────────────────────────────────

function ModalNuevaAtencion({ fechaInicial, horaInicial, onGuardar, onCerrar }) {
  const [psicologaId, setPsicologaId]         = useState("");
  const [busqueda, setBusqueda]               = useState("");
  const [sugerencias, setSugerencias]         = useState([]);
  const [pacienteSeleccionado, setPaciente]   = useState(null);
  const [fecha, setFecha]                     = useState(fechaInicial ?? "");
  const [hora, setHora]                       = useState(horaInicial ?? "");
  const inputRef = useRef(null);

  useEffect(() => { if (psicologaId) inputRef.current?.focus(); }, [psicologaId]);

  const handleBusqueda = (val) => {
    setBusqueda(val);
    setPaciente(null);
    if (!psicologaId || val.length < 2) { setSugerencias([]); return; }
    const filtro = PACIENTES_AUTOCOMPLETE.filter(
      (p) => p.psicologaId === psicologaId &&
        (p.docNumero.includes(val) || p.paciente.toLowerCase().includes(val.toLowerCase()))
    );
    setSugerencias(filtro.slice(0, 5));
  };

  const seleccionarPaciente = (p) => { setPaciente(p); setBusqueda(p.docNumero); setSugerencias([]); };

  const handleCambiarPsi = (id) => { setPsicologaId(id); setBusqueda(""); setPaciente(null); setSugerencias([]); };

  const puedeGuardar = psicologaId && pacienteSeleccionado && fecha && hora;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Nueva atención</h2>
        <p className="text-sm text-gray-500 mb-5">Asigna una nueva atención a una psicóloga.</p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Psicóloga</label>
            <select
              value={psicologaId}
              onChange={(e) => handleCambiarPsi(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
            >
              <option value="">Selecciona una psicóloga…</option>
              {PSICOLOGAS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>

          <div className="relative">
            <label className="block text-xs font-medium text-gray-700 mb-1">Paciente</label>
            <input
              ref={inputRef}
              value={busqueda}
              onChange={(e) => handleBusqueda(e.target.value)}
              disabled={!psicologaId}
              placeholder={psicologaId ? "Número de identidad o nombre…" : "Selecciona primero una psicóloga"}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white disabled:bg-gray-50 disabled:text-gray-400"
            />
            {sugerencias.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden">
                {sugerencias.map((p) => (
                  <button key={p.remisionId} onClick={() => seleccionarPaciente(p)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-violet-50 text-left transition-colors">
                    <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">
                      {p.paciente.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{p.paciente}</p>
                      <p className="text-xs text-gray-400">{p.docNumero}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${colorRiesgoText[p.nivelRiesgo]}`}>
                      {p.nivelRiesgo}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {pacienteSeleccionado && (
            <div className="flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-lg px-3 py-2">
              <div className="w-6 h-6 rounded-full bg-violet-200 flex items-center justify-center text-violet-700 text-xs font-bold flex-shrink-0">
                {pacienteSeleccionado.paciente.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-violet-800">{pacienteSeleccionado.paciente}</p>
                <p className="text-xs text-violet-500">{pacienteSeleccionado.remisionId}</p>
              </div>
              <button onClick={() => { setPaciente(null); setBusqueda(""); }} className="text-violet-400 hover:text-violet-600 text-sm">✕</button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Fecha</label>
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Hora</label>
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)}
                className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
            </div>
          </div>
        </div>

        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={!puedeGuardar}
            onClick={() => onGuardar({ paciente: pacienteSeleccionado, psicologaId, fecha, hora })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >
            Crear atención
          </button>
        </div>
      </div>
    </div>
  );
}

function ModalAccionSesion({ sesion, onCancelar, onReprogramar, onRegistrar, onCerrar }) {
  const [modo, setModo] = useState("menu"); // "menu" | "cancelar" | "reprogramar"
  const [nuevaFecha, setNuevaFecha] = useState(sesion.fecha);
  const [nuevaHora, setNuevaHora]  = useState(sesion.hora);
  const [motivoCancelacion, setMotivoCancelacion] = useState("");

  if (modo === "cancelar") return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Cancelar sesión</h2>
        <p className="text-sm text-gray-500 mb-4">{sesion.paciente} · {sesion.tipo}</p>
        <div className="mb-5">
          <label className="block text-xs font-medium text-gray-700 mb-1">Motivo de cancelación</label>
          <textarea value={motivoCancelacion} onChange={(e) => setMotivoCancelacion(e.target.value)}
            rows={3} placeholder="Ej: La paciente no pudo atender la llamada…"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-300 bg-white resize-none" />
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setModo("menu")} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Atrás</button>
          <button disabled={!motivoCancelacion.trim()} onClick={() => onCancelar(sesion.id, motivoCancelacion)}
            className="px-4 py-2 text-sm rounded-lg bg-red-600 text-white font-medium hover:bg-red-700 transition-colors disabled:opacity-40">
            Confirmar cancelación
          </button>
        </div>
      </div>
    </div>
  );

  if (modo === "reprogramar") return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Reprogramar sesión</h2>
        <p className="text-sm text-gray-500 mb-5">{sesion.paciente} · {sesion.tipo}</p>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nueva fecha</label>
            <input type="date" value={nuevaFecha} onChange={(e) => setNuevaFecha(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nueva hora</label>
            <input type="time" value={nuevaHora} onChange={(e) => setNuevaHora(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={() => setModo("menu")} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Atrás</button>
          <button disabled={!nuevaFecha || !nuevaHora} onClick={() => onReprogramar(sesion.id, nuevaFecha, nuevaHora)}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40">
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-gray-900">{sesion.tipo}</h2>
            <p className="text-sm text-gray-600 mt-0.5">{sesion.paciente}</p>
            <p className="text-xs text-gray-400 mt-0.5">{sesion.fecha} · {sesion.hora} · {sesion.remisionId}</p>
          </div>
          <button onClick={onCerrar} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
        </div>
        <div className="flex items-center gap-2 mb-5">
          <BadgeRiesgo nivel={sesion.nivelRiesgo} />
          <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
            sesion.estado === "Realizada" ? "bg-green-100 text-green-700 border-green-200" : "bg-blue-100 text-blue-700 border-blue-200"
          }`}>{sesion.estado}</span>
        </div>
        {sesion.estado === "Programada" && (
          <div className="flex flex-col gap-2">
            <button onClick={() => onRegistrar(sesion)}
              className="w-full py-2.5 text-sm rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors text-left px-4">
              ✏️ Registrar atención
            </button>
            <button onClick={() => setModo("reprogramar")}
              className="w-full py-2.5 text-sm rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 font-medium transition-colors text-left px-4">
              🔄 Reprogramar sesión
            </button>
            <button onClick={() => setModo("cancelar")}
              className="w-full py-2.5 text-sm rounded-xl border border-red-100 text-red-600 hover:bg-red-50 font-medium transition-colors text-left px-4">
              ✕ Cancelar sesión
            </button>
          </div>
        )}
        {sesion.estado === "Realizada" && (
          <p className="text-sm text-gray-400 text-center py-2">Esta sesión ya fue realizada.</p>
        )}
      </div>
    </div>
  );
}

// ── Vista mensual ─────────────────────────────────────────────────────────────

function VistaMes({ year, month, sesiones, hoy, onClickDia, onClickSesion }) {
  const celdas = diasDelMes(year, month);

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      {/* Cabecera días */}
      <div className="grid grid-cols-7 border-b border-gray-100">
        {DIAS_SEMANA.map((d) => (
          <div key={d} className="py-2 text-center text-xs font-semibold text-gray-400 uppercase tracking-wide">{d}</div>
        ))}
      </div>

      {/* Celdas */}
      <div className="grid grid-cols-7">
        {celdas.map((dia, idx) => {
          const iso = isoFecha(dia);
          const esMesActual = dia.getMonth() === month;
          const esHoy = iso === isoFecha(hoy);
          const sesionesDia = sesiones.filter((s) => s.fecha === iso);

          return (
            <div
              key={idx}
              onClick={() => onClickDia(iso)}
              className={`min-h-[100px] border-b border-r border-gray-100 p-2 cursor-pointer hover:bg-violet-50/40 transition-colors ${
                !esMesActual ? "bg-gray-50/50" : ""
              } ${idx % 7 === 6 ? "border-r-0" : ""}`}
            >
              <div className={`text-xs font-semibold mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                esHoy ? "bg-violet-600 text-white" : esMesActual ? "text-gray-700" : "text-gray-300"
              }`}>
                {dia.getDate()}
              </div>
              <div className="space-y-1">
                {sesionesDia.slice(0, 3).map((s) => (
                  <button
                    key={s.id}
                    onClick={(e) => { e.stopPropagation(); onClickSesion(s); }}
                    className={`w-full text-left text-xs px-1.5 py-0.5 rounded font-medium truncate flex items-center gap-1 transition-colors ${
                      s.esReunion
                        ? "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
                        : s.estado === "Realizada"
                          ? "bg-gray-100 text-gray-500"
                          : "bg-violet-100 text-violet-700 hover:bg-violet-200"
                    }`}
                  >
                    {s.esReunion
                      ? <span className="text-[10px]">👥</span>
                      : <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${colorRiesgo[s.nivelRiesgo]}`} />
                    }
                    <span className="truncate">{s.hora} {s.esReunion ? s.tema?.split(" ")[0] : s.paciente.split(" ")[0]}</span>
                  </button>
                ))}
                {sesionesDia.length > 3 && (
                  <p className="text-xs text-gray-400 pl-1">+{sesionesDia.length - 3} más</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Vista semanal ─────────────────────────────────────────────────────────────

function VistaSemana({ inicioSem, sesiones, hoy, onClickSlot, onClickSesion }) {
  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(inicioSem);
    d.setDate(d.getDate() + i);
    return d;
  });

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
      {/* Cabecera */}
      <div className="grid grid-cols-[3.5rem_repeat(7,1fr)] border-b border-gray-100">
        <div className="py-3" />
        {dias.map((d, i) => {
          const iso = isoFecha(d);
          const esHoy = iso === isoFecha(hoy);
          return (
            <div key={i} className={`py-3 text-center border-l border-gray-100 ${esHoy ? "bg-violet-50" : ""}`}>
              <p className={`text-xs font-semibold uppercase tracking-wide ${esHoy ? "text-violet-600" : "text-gray-400"}`}>
                {DIAS_SEMANA[i]}
              </p>
              <p className={`text-lg font-bold mt-0.5 w-8 h-8 mx-auto flex items-center justify-center rounded-full ${
                esHoy ? "bg-violet-600 text-white" : "text-gray-800"
              }`}>
                {d.getDate()}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filas horarias */}
      <div className="overflow-y-auto max-h-[600px]">
        {HORAS.map((hora) => (
          <div key={hora} className="grid grid-cols-[3.5rem_repeat(7,1fr)] border-b border-gray-50 min-h-[72px]">
            <div className="py-2 pr-2 text-right text-xs text-gray-400 font-medium flex-shrink-0 pt-2">{hora}</div>
            {dias.map((d, i) => {
              const iso = isoFecha(d);
              const esHoy = iso === isoFecha(hoy);
              const sesioneSlot = sesiones.filter((s) => s.fecha === iso && s.hora === hora);
              return (
                <div
                  key={i}
                  onClick={() => onClickSlot(iso, hora)}
                  className={`border-l border-gray-100 p-1 cursor-pointer hover:bg-violet-50/30 transition-colors relative ${esHoy ? "bg-violet-50/20" : ""}`}
                >
                  {sesioneSlot.map((s) => (
                    <button
                      key={s.id}
                      onClick={(e) => { e.stopPropagation(); onClickSesion(s); }}
                      className={`w-full text-left text-xs rounded-lg px-2 py-1.5 mb-1 font-medium transition-colors ${
                        s.esReunion
                          ? "bg-indigo-600 text-white hover:bg-indigo-700"
                          : s.estado === "Realizada"
                            ? "bg-gray-100 text-gray-500 border border-gray-200"
                            : "bg-violet-600 text-white hover:bg-violet-700"
                      }`}
                    >
                      {s.esReunion ? (
                        <>
                          <div className="flex items-center gap-1 mb-0.5">
                            <span className="text-[10px]">👥</span>
                            <span className="truncate font-semibold">{s.tema?.split(" ")[0]}</span>
                          </div>
                          <p className="truncate opacity-80">{s.participantes?.length} participantes</p>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center gap-1 mb-0.5">
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                              s.estado === "Realizada" ? "bg-gray-400" : colorRiesgo[s.nivelRiesgo]
                            }`} />
                            <span className="truncate font-semibold">{s.paciente.split(" ")[0]}</span>
                          </div>
                          <p className="truncate opacity-80">{s.tipo}</p>
                        </>
                      )}
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────────────────────

const ROLES = ["Psicóloga", "Supervisor"];

export default function CalendarioPsicosocial() {
  const hoy = new Date(2026, 5, 19); // 19 jun 2026 (mock "hoy")

  const [rol, setRol]               = useState("Psicóloga");
  const [vista, setVista]           = useState("semana");
  const [psicologaActiva, setPsi]   = useState(PSICOLOGAS[0]);
  const [fechaNav, setFechaNav]     = useState(new Date(hoy));
  const [sesiones, setSesiones]     = useState(SESIONES_CALENDARIO);

  const [modalProgramar,  setModalProgramar]  = useState(null); // { fecha, hora } | null
  const [modalReunion,    setModalReunion]    = useState(null); // { fecha, hora } | null
  const [modalAtencion,   setModalAtencion]   = useState(null); // { fecha, hora } | null
  const [modalAccion,     setModalAccion]     = useState(null); // sesion | null
  const [sesionEnForm,    setSesionEnForm]    = useState(null); // { sesion, remision } | null

  const esSupervisor = rol === "Supervisor";
  const psiId = psicologaActiva.id;

  // Si el form está activo, reemplaza toda la vista
  if (sesionEnForm) {
    return (
      <FormSesionPsicosocial
        remision={sesionEnForm.remision}
        sesion={sesionEnForm.sesion}
        onVolver={() => setSesionEnForm(null)}
        onGuardar={() => setSesionEnForm(null)}
      />
    );
  }

  const handleRegistrarSesion = (sesion) => {
    const remision = remisiones.find((r) => r.id === sesion.remisionId) ?? {
      id: sesion.remisionId,
      caso: { id: "", nombre: sesion.paciente, docNumero: sesion.docNumero, telefono: "", nivelRiesgo: sesion.nivelRiesgo, municipio: "" },
    };
    setModalAccion(null);
    setSesionEnForm({ sesion, remision });
  };

  const sesionesVisibles = sesiones.filter((s) => {
    if (s.esReunion) return esSupervisor || (s.participantesIds?.includes(psiId) ?? false);
    return s.psicologaId === psiId;
  });

  // Navegación
  const irAnterior = () => {
    const d = new Date(fechaNav);
    if (vista === "mes")    d.setMonth(d.getMonth() - 1);
    else                    d.setDate(d.getDate() - 7);
    setFechaNav(d);
  };
  const irSiguiente = () => {
    const d = new Date(fechaNav);
    if (vista === "mes")    d.setMonth(d.getMonth() + 1);
    else                    d.setDate(d.getDate() + 7);
    setFechaNav(d);
  };
  const irHoy = () => setFechaNav(new Date(hoy));

  const tituloNav = vista === "mes"
    ? `${MESES[fechaNav.getMonth()]} ${fechaNav.getFullYear()}`
    : (() => {
        const ini = inicioSemana(fechaNav);
        const fin = new Date(ini); fin.setDate(fin.getDate() + 6);
        return `${ini.getDate()} – ${fin.getDate()} ${MESES[ini.getMonth()]} ${ini.getFullYear()}`;
      })();

  // Acciones
  const handleProgramar = ({ paciente, fecha, hora }) => {
    const nueva = {
      id: Date.now(),
      remisionId: paciente.remisionId,
      paciente:   paciente.paciente,
      docNumero:  paciente.docNumero,
      psicologaId: psiId,
      fecha, hora,
      tipo: "Sesión",
      estado: "Programada",
      nivelRiesgo: paciente.nivelRiesgo,
    };
    setSesiones((prev) => [...prev, nueva]);
    setModalProgramar(null);
  };

  const handleProgramarReunion = ({ tema, fecha, hora, participantes, participantesIds }) => {
    const nueva = {
      id: Date.now(),
      esReunion: true,
      tema,
      participantes,
      participantesIds,
      psicologaId: null,
      fecha, hora,
      tipo: "Reunión grupal",
      estado: "Programada",
      nivelRiesgo: null,
    };
    setSesiones((prev) => [...prev, nueva]);
    setModalReunion(null);
  };

  const handleNuevaAtencion = ({ paciente, psicologaId, fecha, hora }) => {
    const nueva = {
      id: Date.now(),
      remisionId: paciente.remisionId,
      paciente:   paciente.paciente,
      docNumero:  paciente.docNumero,
      psicologaId,
      fecha, hora,
      tipo: "Atención",
      estado: "Programada",
      nivelRiesgo: paciente.nivelRiesgo,
    };
    setSesiones((prev) => [...prev, nueva]);
    setModalAtencion(null);
  };

  const handleCancelar = (id, motivo) => {
    setSesiones((prev) => prev.map((s) => s.id === id ? { ...s, estado: "Cancelada" } : s));
    setModalAccion(null);
  };

  const handleReprogramar = (id, fecha, hora) => {
    setSesiones((prev) => prev.map((s) => s.id === id ? { ...s, fecha, hora } : s));
    setModalAccion(null);
  };

  return (
    <div>
      {/* Título */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Calendario de sesiones</h1>
        <p className="text-sm text-gray-500 mt-0.5">Gestiona y programa las sesiones de atención psicosocial</p>
      </div>

      {/* Controles superiores */}
      <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
        {/* Rol (prototipo) + selector psicóloga */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5">
            <span className="text-xs text-gray-400">Rol:</span>
            <select value={rol} onChange={(e) => setRol(e.target.value)}
              className="text-sm font-medium text-gray-700 focus:outline-none bg-transparent">
              {ROLES.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>

          {esSupervisor ? (
            <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5">
              <span className="text-xs text-gray-400">Psicóloga:</span>
              <select
                value={psicologaActiva.id}
                onChange={(e) => setPsi(PSICOLOGAS.find((p) => p.id === e.target.value))}
                className="text-sm font-medium text-gray-700 focus:outline-none bg-transparent"
              >
                {PSICOLOGAS.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-violet-50 border border-violet-100 rounded-lg px-3 py-1.5">
              <div className="w-5 h-5 rounded-full bg-violet-200 flex items-center justify-center text-violet-700 text-xs font-bold">
                {psicologaActiva.nombre.charAt(0)}
              </div>
              <span className="text-sm font-medium text-violet-800">{psicologaActiva.nombre}</span>
            </div>
          )}
        </div>

        {/* Navegación + vista */}
        <div className="flex items-center gap-3">
          {/* Toggle vista */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            {["mes", "semana"].map((v) => (
              <button key={v} onClick={() => setVista(v)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors capitalize ${
                  vista === v ? "bg-white text-violet-700 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}>
                {v === "mes" ? "Mes" : "Semana"}
              </button>
            ))}
          </div>

          {/* Navegación fecha */}
          <div className="flex items-center gap-1 bg-white border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={irAnterior} className="px-3 py-2 text-gray-600 hover:bg-gray-50 text-sm transition-colors border-r border-gray-200">←</button>
            <button onClick={irHoy} className="px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">Hoy</button>
            <button onClick={irSiguiente} className="px-3 py-2 text-gray-600 hover:bg-gray-50 text-sm transition-colors border-l border-gray-200">→</button>
          </div>

          <h2 className="text-base font-semibold text-gray-800 min-w-[180px] text-center">{tituloNav}</h2>

          {/* Acciones según rol */}
          {esSupervisor ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setModalAtencion({ fecha: isoFecha(hoy), hora: "09:00" })}
                className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                + Nueva atención
              </button>
              <button
                onClick={() => setModalReunion({ fecha: isoFecha(hoy), hora: "09:00" })}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                👥 Reunión grupal
              </button>
            </div>
          ) : (
            <button
              onClick={() => setModalProgramar({ fecha: isoFecha(hoy), hora: "09:00" })}
              className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              + Registrar contacto
            </button>
          )}
        </div>
      </div>

      {/* Leyenda */}
      <div className="flex items-center gap-4 mb-4 text-xs text-gray-500">
        {Object.entries(colorRiesgo).map(([nivel, cls]) => (
          <div key={nivel} className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${cls}`} />
            {nivel}
          </div>
        ))}
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-gray-300" />
          Realizada
        </div>
      </div>

      {/* Calendario */}
      {vista === "mes" ? (
        <VistaMes
          year={fechaNav.getFullYear()}
          month={fechaNav.getMonth()}
          sesiones={sesionesVisibles.filter((s) => s.estado !== "Cancelada")}
          hoy={hoy}
          onClickDia={(iso) => setModalProgramar({ fecha: iso, hora: "09:00" })}
          onClickSesion={setModalAccion}
        />
      ) : (
        <VistaSemana
          inicioSem={inicioSemana(fechaNav)}
          sesiones={sesionesVisibles.filter((s) => s.estado !== "Cancelada")}
          hoy={hoy}
          onClickSlot={(fecha, hora) => {
            if (!esSupervisor) setModalProgramar({ fecha, hora });
          }}
          onClickSesion={setModalAccion}
        />
      )}

      {/* Modales */}
      {modalProgramar && !esSupervisor && (
        <ModalProgramar
          fechaInicial={modalProgramar.fecha}
          horaInicial={modalProgramar.hora}
          psicologaId={psiId}
          onGuardar={handleProgramar}
          onCerrar={() => setModalProgramar(null)}
        />
      )}
      {modalReunion && (
        <ModalReunionGrupal
          fechaInicial={modalReunion.fecha}
          horaInicial={modalReunion.hora}
          onGuardar={handleProgramarReunion}
          onCerrar={() => setModalReunion(null)}
        />
      )}
      {modalAtencion && (
        <ModalNuevaAtencion
          fechaInicial={modalAtencion.fecha}
          horaInicial={modalAtencion.hora}
          onGuardar={handleNuevaAtencion}
          onCerrar={() => setModalAtencion(null)}
        />
      )}
      {modalAccion && (
        <ModalAccionSesion
          sesion={modalAccion}
          onCancelar={handleCancelar}
          onReprogramar={handleReprogramar}
          onRegistrar={handleRegistrarSesion}
          onCerrar={() => setModalAccion(null)}
        />
      )}
    </div>
  );
}
