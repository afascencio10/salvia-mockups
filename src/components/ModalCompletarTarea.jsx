import { useState, useEffect } from "react";
import { DEPARTAMENTOS_SV, CATALOGO_ENTIDADES, SECTORES_ENTIDAD, CANAL_ACTIVACION_ENTIDAD_OPCIONES } from "../data/entidadesData";
import { CIUDADES_POR_DEPARTAMENTO, MUNICIPIOS_POR_CIUDAD } from "../data/geoData";
import { casos } from "../data/casos";
import { detallesPorCaso, generarDetalleGenerico } from "../data/detalleCaso";

// Formularios por tipo de case_task, según case-task-modal-interface.md / case-task-modal-usage.md.
// "gestion_propia" no forma parte de case-task-modal en el sistema real (se crea y completa en un
// solo paso vía POST /api/v1/case-tasks/gestion-propia) — aquí se le da un formulario propio y liviano
// (solo `subtipo`) para poder completarla desde este grid, siguiendo el mismo shape de formData que ya
// espera ModalDetalleTareaCompletada.jsx.

const TITULOS = {
  gestion_llamada: "Gestión de Llamada",
  proyectar_oficio: "Proyectar Oficio",
  comite_caso: "Decisiones del Comité",
  "Corregir oficio": "Corregir Oficio",
  gestion_propia: "Gestión Propia",
  llenar_form_mecanismo: "Llenar Form de Mecanismo",
  llevar_form_mecanismo: "Llevar Form al Mecanismo",
  registrar_compromisos_mecanismo: "Registrar Compromisos del Mecanismo",
  cumplir_compromiso_mecanismo: "Cumplir Compromiso del Mecanismo",
  atender_solicitud_enlace: "Solicitud del Comité",
};

const DECISIONES_COMITE = [
  { value: "activar_enlace", label: "Activar Enlace" },
  { value: "oficio", label: "Oficio" },
  { value: "recomendaciones_agente", label: "Recomendaciones al agente" },
  { value: "mecanismo_articulador", label: "Mecanismo articulador" },
];

const NIVEL_MECANISMO_OPCIONES = [
  { value: "municipal", label: "Municipal" },
  { value: "departamental", label: "Departamental" },
  { value: "nacional", label: "Nacional" },
];

const QUIEN_LLENA_MECANISMO_OPCIONES = [
  { value: "equipo_tecnico", label: "Equipo Técnico" },
  { value: "agente_seguimiento", label: "Agente de Seguimiento del caso" },
];

const SUBTIPO_GESTION_PROPIA = ["Llamada", "Visita presencial", "Oficio a entidad", "Otra gestión"];

export default function ModalCompletarTarea({ tarea, onCerrar, onGuardar }) {
  const esUbicacion = tarea.type === "gestion_llamada" || tarea.type === "proyectar_oficio";
  const entidadPrecargada = CATALOGO_ENTIDADES.some((e) => e.nombre === tarea.entidad);
  const agenteDelCaso = casos.find((c) => c.id === tarea.casoId)?.responsable ?? null;
  const casoDeTarea = casos.find((c) => c.id === tarea.casoId);
  const detalleDeTarea = casoDeTarea ? (detallesPorCaso[casoDeTarea.id] ?? generarDetalleGenerico(casoDeTarea)) : null;
  const entidadBarreraTarea = detalleDeTarea?.derivaciones?.barreras?.find((b) => String(b.id) === String(tarea.barrierId))?.entidad ?? tarea.entidad ?? null;

  const [departamento, setDepartamento] = useState(DEPARTAMENTOS_SV.includes(tarea.casoCiudad) ? tarea.casoCiudad : "");
  const [ciudad, setCiudad] = useState("");
  const [municipio, setMunicipio] = useState("");
  const [entidadSel, setEntidadSel] = useState(entidadPrecargada ? tarea.entidad : (tarea.entidad ? "otra" : ""));
  const [entidadOtra, setEntidadOtra] = useState(entidadPrecargada ? "" : (tarea.entidad ?? ""));
  const [funcionario, setFuncionario] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [generaOficio, setGeneraOficio] = useState(false);
  const [asunto, setAsunto] = useState(tarea.entityLetterAsunto ?? "");
  const [rutaKofax, setRutaKofax] = useState("");

  const [decisiones, setDecisiones] = useState([]);
  const [observacionesOficio, setObservacionesOficio] = useState("");
  const [observacionesRecomendaciones, setObservacionesRecomendaciones] = useState("");
  const [nivelMecanismo, setNivelMecanismo] = useState("");
  const [observacionesMecanismo, setObservacionesMecanismo] = useState("");
  const [quienLlenaMecanismo, setQuienLlenaMecanismo] = useState("");
  const [archivoMecanismo, setArchivoMecanismo] = useState(null);

  const [subtipo, setSubtipo] = useState("");
  const [compromisosMecanismo, setCompromisosMecanismo] = useState("");
  const [compromisoSalvia, setCompromisoSalvia] = useState("");

  const [solicitudEnlace, setSolicitudEnlace] = useState("");
  const [entidadEnlaceOpcion, setEntidadEnlaceOpcion] = useState("");
  const [nuevaEntidadSector, setNuevaEntidadSector] = useState("");
  const [nuevaEntidadDepartamento, setNuevaEntidadDepartamento] = useState("");
  const [nuevaEntidadCiudad, setNuevaEntidadCiudad] = useState("");
  const [nuevaEntidadMunicipio, setNuevaEntidadMunicipio] = useState("");
  const [nuevaEntidadNombre, setNuevaEntidadNombre] = useState("");
  const [nuevaEntidadSugerencias, setNuevaEntidadSugerencias] = useState([]);
  const [nuevaEntidadCanal, setNuevaEntidadCanal] = useState("");

  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const ciudadesDisponibles = departamento ? (CIUDADES_POR_DEPARTAMENTO[departamento] ?? []) : [];
  const municipiosDisponibles = ciudad ? (MUNICIPIOS_POR_CIUDAD[ciudad] ?? []) : [];

  const toggleDecision = (val) => {
    setDecisiones((prev) => (prev.includes(val) ? prev.filter((d) => d !== val) : [...prev, val]));
    setError("");
  };

  const handleArchivoMecanismo = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.docx?$/i.test(file.name)) { setError("El formulario debe ser un archivo Word (.doc o .docx)."); return; }
    setArchivoMecanismo({ nombre: file.name, url: URL.createObjectURL(file) });
    setError("");
  };

  const handleBusquedaNuevaEntidad = (val) => {
    setNuevaEntidadNombre(val);
    if (val.trim().length < 1) { setNuevaEntidadSugerencias([]); return; }
    setNuevaEntidadSugerencias(
      CATALOGO_ENTIDADES.filter((e) => e.nombre.toLowerCase().includes(val.toLowerCase())).slice(0, 6)
    );
  };

  const seleccionarNuevaEntidadSugerencia = (item) => {
    setNuevaEntidadNombre(item.nombre);
    setNuevaEntidadSector((s) => s || item.sector);
    setNuevaEntidadSugerencias([]);
  };

  const handleConfirmar = () => {
    if (esUbicacion) {
      if (!departamento || !ciudad || !municipio) { setError("Completa la ubicación: departamento, ciudad y municipio."); return; }
      if (!entidadSel) { setError("Selecciona una entidad."); return; }
      if (entidadSel === "otra" && !entidadOtra.trim()) { setError("Escribe el nombre de la entidad."); return; }
      if (!funcionario.trim()) { setError("El funcionario es requerido."); return; }
      const requiereOficio = tarea.type === "proyectar_oficio" || (tarea.type === "gestion_llamada" && generaOficio);
      if (requiereOficio && (!asunto.trim() || !rutaKofax.trim())) { setError("Asunto y ruta Kofax son requeridos."); return; }

      const entidadNombre = entidadSel === "otra" ? entidadOtra.trim() : entidadSel;
      const base = {
        departamentoNombre: departamento,
        ciudadNombre: ciudad,
        municipioNombre: municipio,
        entidadNombre,
        funcionario: funcionario.trim(),
      };
      const formData = tarea.type === "gestion_llamada"
        ? {
            ...base,
            descripcion: descripcion.trim() || null,
            generaOficio,
            asunto: generaOficio ? asunto.trim() : null,
            rutaKofax: generaOficio ? rutaKofax.trim() : null,
          }
        : { ...base, asunto: asunto.trim(), rutaKofax: rutaKofax.trim() };
      onGuardar(formData);
      return;
    }

    if (tarea.type === "comite_caso") {
      if (decisiones.length === 0) { setError("Selecciona al menos una decisión del comité."); return; }
      if (decisiones.includes("activar_enlace")) {
        if (!solicitudEnlace.trim()) { setError("Describe la solicitud para la enlace."); return; }
        if (!entidadEnlaceOpcion) { setError("Indica si la enlace debe ir a la misma entidad de la barrera o a otra."); return; }
        if (entidadEnlaceOpcion === "otra") {
          if (!nuevaEntidadSector) { setError("Selecciona el sector de la nueva entidad."); return; }
          if (!nuevaEntidadDepartamento) { setError("Selecciona el departamento de la nueva entidad."); return; }
          if (!nuevaEntidadCiudad.trim()) { setError("La ciudad de la nueva entidad es requerida."); return; }
          if (!nuevaEntidadMunicipio.trim()) { setError("El municipio de la nueva entidad es requerido."); return; }
          if (!nuevaEntidadNombre.trim()) { setError("Busca y selecciona la nueva entidad."); return; }
          if (!nuevaEntidadCanal) { setError("Selecciona el canal de activación de la nueva entidad."); return; }
        }
      }
      if (decisiones.includes("mecanismo_articulador") && !nivelMecanismo) { setError("Selecciona el nivel del mecanismo articulador."); return; }
      if (decisiones.includes("mecanismo_articulador") && !quienLlenaMecanismo) { setError("Selecciona quién llena el formulario del mecanismo."); return; }
      if (decisiones.includes("mecanismo_articulador") && quienLlenaMecanismo === "equipo_tecnico" && !archivoMecanismo) { setError("Adjunta el formulario del mecanismo en Word."); return; }
      const decisionesTexto = DECISIONES_COMITE.filter((d) => decisiones.includes(d.value)).map((d) => d.label);
      const activaMecanismo = decisiones.includes("mecanismo_articulador");
      onGuardar({
        decisiones,
        decisionesTexto,
        solicitudEnlace: decisiones.includes("activar_enlace") ? solicitudEnlace.trim() : null,
        entidadEnlaceOpcion: decisiones.includes("activar_enlace") ? entidadEnlaceOpcion : null,
        entidadEnlaceOpcionTexto: decisiones.includes("activar_enlace")
          ? (entidadEnlaceOpcion === "otra" ? "Otra entidad" : "Misma entidad de la barrera")
          : null,
        nuevaEntidadEnlace: decisiones.includes("activar_enlace") && entidadEnlaceOpcion === "otra" ? {
          sector: nuevaEntidadSector,
          departamento: nuevaEntidadDepartamento,
          ciudad: nuevaEntidadCiudad.trim(),
          municipio: nuevaEntidadMunicipio.trim(),
          entidad: nuevaEntidadNombre.trim(),
          canalActivacion: nuevaEntidadCanal,
        } : null,
        observacionesOficio: decisiones.includes("oficio") ? (observacionesOficio.trim() || null) : null,
        observacionesRecomendaciones: decisiones.includes("recomendaciones_agente") ? (observacionesRecomendaciones.trim() || null) : null,
        nivelMecanismo: activaMecanismo ? nivelMecanismo : null,
        nivelMecanismoTexto: activaMecanismo
          ? NIVEL_MECANISMO_OPCIONES.find((n) => n.value === nivelMecanismo)?.label
          : null,
        observacionesMecanismo: activaMecanismo ? (observacionesMecanismo.trim() || null) : null,
        quienLlenaMecanismo: activaMecanismo ? quienLlenaMecanismo : null,
        quienLlenaMecanismoTexto: activaMecanismo
          ? QUIEN_LLENA_MECANISMO_OPCIONES.find((q) => q.value === quienLlenaMecanismo)?.label
          : null,
        archivoMecanismo: activaMecanismo && quienLlenaMecanismo === "equipo_tecnico" ? archivoMecanismo : null,
      });
      return;
    }

    if (tarea.type === "Corregir oficio") {
      onGuardar({});
      return;
    }

    if (tarea.type === "gestion_propia") {
      if (!subtipo) { setError("Selecciona el tipo de gestión."); return; }
      onGuardar({ subtipo });
      return;
    }

    if (tarea.type === "llenar_form_mecanismo") {
      if (!archivoMecanismo) { setError("Adjunta el formulario del mecanismo en Word."); return; }
      onGuardar({ archivoMecanismo });
      return;
    }

    if (tarea.type === "llevar_form_mecanismo") {
      onGuardar({});
      return;
    }

    if (tarea.type === "registrar_compromisos_mecanismo") {
      if (!compromisosMecanismo.trim()) { setError("Registra los compromisos adquiridos en la sesión."); return; }
      if (!compromisoSalvia.trim()) { setError("Registra el compromiso específico que adquirió Salvia."); return; }
      onGuardar({ compromisosMecanismo: compromisosMecanismo.trim(), compromisoSalvia: compromisoSalvia.trim() });
      return;
    }

    if (tarea.type === "cumplir_compromiso_mecanismo") {
      onGuardar({});
      return;
    }

    if (tarea.type === "atender_solicitud_enlace") {
      onGuardar({});
    }
  };

  const inputBase = "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";
  const disabledBase = "disabled:bg-gray-100 disabled:text-gray-400";
  const tituloBoton = tarea.type === "Corregir oficio"
    ? "Marcar como corregido"
    : tarea.type === "llevar_form_mecanismo"
    ? "Marcar como enviado"
    : tarea.type === "cumplir_compromiso_mecanismo"
    ? "Marcar como completado"
    : tarea.type === "atender_solicitud_enlace"
    ? "Marcar como atendida"
    : "Completar tarea";

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
            <div>
              <h2 className="text-base font-bold text-gray-900">{TITULOS[tarea.type] ?? "Completar tarea"}</h2>
              <p className="text-xs text-gray-400 mt-0.5">{tarea.casoNombre} · {tarea.casoId}</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-4">
            {esUbicacion && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Departamento <span className="text-red-400">*</span></label>
                  <select
                    value={departamento}
                    onChange={(e) => { setDepartamento(e.target.value); setCiudad(""); setMunicipio(""); }}
                    className={inputBase}
                  >
                    <option value="">Selecciona...</option>
                    {DEPARTAMENTOS_SV.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ciudad <span className="text-red-400">*</span></label>
                  <select
                    value={ciudad}
                    onChange={(e) => { setCiudad(e.target.value); setMunicipio(""); }}
                    disabled={!departamento}
                    className={`${inputBase} ${disabledBase}`}
                  >
                    <option value="">Selecciona...</option>
                    {ciudadesDisponibles.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Municipio <span className="text-red-400">*</span></label>
                  <select
                    value={municipio}
                    onChange={(e) => setMunicipio(e.target.value)}
                    disabled={!ciudad}
                    className={`${inputBase} ${disabledBase}`}
                  >
                    <option value="">Selecciona...</option>
                    {municipiosDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Entidad <span className="text-red-400">*</span></label>
                  <select value={entidadSel} onChange={(e) => setEntidadSel(e.target.value)} className={inputBase}>
                    <option value="">Selecciona...</option>
                    {CATALOGO_ENTIDADES.map((e) => <option key={e.nombre} value={e.nombre}>{e.nombre}</option>)}
                    <option value="otra">Otra entidad</option>
                  </select>
                </div>
                {entidadSel === "otra" && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nombre de la entidad <span className="text-red-400">*</span></label>
                    <input type="text" value={entidadOtra} onChange={(e) => setEntidadOtra(e.target.value)} className={inputBase} />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Funcionario <span className="text-red-400">*</span></label>
                  <input
                    type="text"
                    value={funcionario}
                    onChange={(e) => setFuncionario(e.target.value)}
                    placeholder="Nombre del funcionario que atendió"
                    className={inputBase}
                  />
                </div>

                {tarea.type === "gestion_llamada" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Descripción</label>
                      <textarea rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className={`${inputBase} resize-none`} />
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={generaOficio} onChange={(e) => setGeneraOficio(e.target.checked)} className="rounded accent-violet-600" />
                      <span className="text-sm text-gray-700">¿Genera oficio?</span>
                    </label>
                  </>
                )}

                {(tarea.type === "proyectar_oficio" || (tarea.type === "gestion_llamada" && generaOficio)) && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Asunto <span className="text-red-400">*</span></label>
                      <input type="text" value={asunto} onChange={(e) => setAsunto(e.target.value)} className={inputBase} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ruta al archivo en Kofax <span className="text-red-400">*</span></label>
                      <input
                        type="text"
                        value={rutaKofax}
                        onChange={(e) => setRutaKofax(e.target.value)}
                        placeholder="Oficios/2026/..."
                        className={inputBase}
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {tarea.type === "comite_caso" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-2">Decisiones del comité <span className="text-red-400">*</span></label>
                  <div className="flex flex-wrap gap-2">
                    {DECISIONES_COMITE.map(({ value, label }) => {
                      const activo = decisiones.includes(value);
                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => toggleDecision(value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                            activo
                              ? "bg-violet-600 text-white border-violet-600"
                              : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                          }`}
                        >
                          {activo ? "✓ " : ""}{label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {decisiones.includes("activar_enlace") && (
                  <div className="bg-violet-50 border border-violet-100 rounded-lg px-4 py-3 space-y-3">
                    <p className="text-xs font-semibold text-violet-700">Activar Enlace Territorial</p>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                        Solicitud para la enlace <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        rows={3}
                        value={solicitudEnlace}
                        onChange={(e) => { setSolicitudEnlace(e.target.value); setError(""); }}
                        placeholder="Explica la tarea que debe realizar la enlace territorial..."
                        className={`${inputBase} resize-none`}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-2">
                        ¿A qué entidad debe ir la enlace? <span className="text-red-400">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => { setEntidadEnlaceOpcion("misma"); setError(""); }}
                          className={`py-2.5 px-2 rounded-xl border-2 text-sm font-medium transition-colors ${
                            entidadEnlaceOpcion === "misma"
                              ? "border-violet-600 bg-white text-violet-700"
                              : "border-gray-200 bg-white text-gray-600 hover:border-violet-300"
                          }`}
                        >
                          Misma entidad de la barrera{entidadBarreraTarea ? ` (${entidadBarreraTarea})` : ""}
                        </button>
                        <button
                          type="button"
                          onClick={() => { setEntidadEnlaceOpcion("otra"); setError(""); }}
                          className={`py-2.5 px-2 rounded-xl border-2 text-sm font-medium transition-colors ${
                            entidadEnlaceOpcion === "otra"
                              ? "border-violet-600 bg-white text-violet-700"
                              : "border-gray-200 bg-white text-gray-600 hover:border-violet-300"
                          }`}
                        >
                          Otra entidad
                        </button>
                      </div>
                    </div>

                    {entidadEnlaceOpcion === "otra" && (
                      <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 space-y-3">
                        <p className="text-xs font-semibold text-gray-600">Nueva entidad para la enlace</p>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sector <span className="text-red-400">*</span></label>
                          <select value={nuevaEntidadSector} onChange={(e) => setNuevaEntidadSector(e.target.value)} className={inputBase}>
                            <option value="">Selecciona...</option>
                            {SECTORES_ENTIDAD.map((s) => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Departamento <span className="text-red-400">*</span></label>
                          <select value={nuevaEntidadDepartamento} onChange={(e) => setNuevaEntidadDepartamento(e.target.value)} className={inputBase}>
                            <option value="">Selecciona...</option>
                            {DEPARTAMENTOS_SV.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ciudad <span className="text-red-400">*</span></label>
                            <input type="text" value={nuevaEntidadCiudad} onChange={(e) => setNuevaEntidadCiudad(e.target.value)} className={inputBase} />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Municipio <span className="text-red-400">*</span></label>
                            <input type="text" value={nuevaEntidadMunicipio} onChange={(e) => setNuevaEntidadMunicipio(e.target.value)} className={inputBase} />
                          </div>
                        </div>
                        <div className="relative">
                          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Buscar entidad <span className="text-red-400">*</span></label>
                          <input
                            type="text"
                            value={nuevaEntidadNombre}
                            onChange={(e) => handleBusquedaNuevaEntidad(e.target.value)}
                            placeholder="Ej: Policía, Fiscalía, Hospital..."
                            autoComplete="off"
                            className={inputBase}
                          />
                          {nuevaEntidadSugerencias.length > 0 && (
                            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden">
                              {nuevaEntidadSugerencias.map((item) => (
                                <button
                                  key={item.nombre}
                                  type="button"
                                  onClick={() => seleccionarNuevaEntidadSugerencia(item)}
                                  className="w-full flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-violet-50 text-left transition-colors"
                                >
                                  <span className="text-sm text-gray-800">{item.nombre}</span>
                                  <span className="text-xs text-gray-400">{item.sector}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 mb-1.5">Canal de activación <span className="text-red-400">*</span></label>
                          <select value={nuevaEntidadCanal} onChange={(e) => setNuevaEntidadCanal(e.target.value)} className={inputBase}>
                            <option value="">Selecciona...</option>
                            {CANAL_ACTIVACION_ENTIDAD_OPCIONES.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {decisiones.includes("oficio") && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Observaciones del oficio</label>
                    <textarea rows={3} value={observacionesOficio} onChange={(e) => setObservacionesOficio(e.target.value)} className={`${inputBase} resize-none`} />
                  </div>
                )}
                {decisiones.includes("recomendaciones_agente") && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Observaciones de recomendaciones</label>
                    <textarea rows={3} value={observacionesRecomendaciones} onChange={(e) => setObservacionesRecomendaciones(e.target.value)} className={`${inputBase} resize-none`} />
                  </div>
                )}
                {decisiones.includes("mecanismo_articulador") && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nivel del mecanismo <span className="text-red-400">*</span></label>
                      <select value={nivelMecanismo} onChange={(e) => setNivelMecanismo(e.target.value)} className={inputBase}>
                        <option value="">Selecciona...</option>
                        {NIVEL_MECANISMO_OPCIONES.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-1.5">Observaciones del mecanismo</label>
                      <textarea rows={3} value={observacionesMecanismo} onChange={(e) => setObservacionesMecanismo(e.target.value)} className={`${inputBase} resize-none`} />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-600 mb-2">¿Quién llena el formulario del mecanismo? <span className="text-red-400">*</span></label>
                      <div className="flex flex-wrap gap-2">
                        {QUIEN_LLENA_MECANISMO_OPCIONES.map(({ value, label }) => {
                          const activo = quienLlenaMecanismo === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => setQuienLlenaMecanismo(value)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                                activo
                                  ? "bg-violet-600 text-white border-violet-600"
                                  : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                              }`}
                            >
                              {activo ? "✓ " : ""}{label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {quienLlenaMecanismo === "equipo_tecnico" && (
                      <div className="bg-violet-50 border border-violet-100 rounded-lg px-4 py-3 space-y-2">
                        <p className="text-xs font-semibold text-violet-700">Formulario del mecanismo articulador (Word) <span className="text-red-400">*</span></p>
                        {archivoMecanismo ? (
                          <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2">
                            <span className="text-sm text-gray-700 truncate">📎 {archivoMecanismo.nombre}</span>
                            <button type="button" onClick={() => setArchivoMecanismo(null)} className="text-xs text-red-500 hover:underline ml-2 flex-shrink-0">Quitar</button>
                          </div>
                        ) : (
                          <input
                            type="file"
                            accept=".doc,.docx"
                            onChange={handleArchivoMecanismo}
                            className="w-full text-xs text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-violet-100 file:text-violet-700 file:text-xs file:font-medium hover:file:bg-violet-200"
                          />
                        )}
                      </div>
                    )}
                    {quienLlenaMecanismo === "agente_seguimiento" && (
                      <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                        <p className="text-xs text-blue-700">
                          Se delegará a <span className="font-semibold">{agenteDelCaso ?? "el agente de seguimiento del caso"}</span> para diligenciar el formulario del mecanismo desde Mis Tareas.
                        </p>
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            {tarea.type === "Corregir oficio" && (
              <div className="space-y-3">
                {tarea.entityLetterAsunto && (
                  <div className="bg-orange-50 border border-orange-100 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-orange-700 mb-0.5">Oficio en Kofax</p>
                    <p className="text-sm text-orange-800">{tarea.entityLetterId} · {tarea.entityLetterAsunto}</p>
                  </div>
                )}
                <p className="text-sm text-gray-600">
                  Revisa el oficio en Kofax, aplica las correcciones indicadas por Notificaciones y confirma abajo.
                </p>
              </div>
            )}

            {tarea.type === "gestion_propia" && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tipo de gestión <span className="text-red-400">*</span></label>
                <select value={subtipo} onChange={(e) => setSubtipo(e.target.value)} className={inputBase}>
                  <option value="">Selecciona...</option>
                  {SUBTIPO_GESTION_PROPIA.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}

            {tarea.type === "llenar_form_mecanismo" && (
              <div className="space-y-3">
                {tarea.description && (
                  <div className="bg-indigo-50 border border-indigo-100 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-indigo-700 mb-0.5">Contexto del comité</p>
                    <p className="text-sm text-indigo-800">{tarea.description}</p>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Formulario del mecanismo articulador (Word) <span className="text-red-400">*</span></label>
                  {archivoMecanismo ? (
                    <div className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-3 py-2">
                      <span className="text-sm text-gray-700 truncate">📎 {archivoMecanismo.nombre}</span>
                      <button type="button" onClick={() => setArchivoMecanismo(null)} className="text-xs text-red-500 hover:underline ml-2 flex-shrink-0">Quitar</button>
                    </div>
                  ) : (
                    <input
                      type="file"
                      accept=".doc,.docx"
                      onChange={handleArchivoMecanismo}
                      className="w-full text-sm text-gray-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-violet-50 file:text-violet-700 file:text-xs file:font-medium hover:file:bg-violet-100"
                    />
                  )}
                </div>
              </div>
            )}

            {tarea.type === "llevar_form_mecanismo" && (
              <div className="space-y-3">
                {tarea.description && (
                  <div className="bg-cyan-50 border border-cyan-100 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-cyan-700 mb-0.5">Formulario listo para enviar</p>
                    <p className="text-sm text-cyan-800">{tarea.description}</p>
                  </div>
                )}
                {tarea.archivoMecanismo && (
                  <a
                    href={tarea.archivoMecanismo.url}
                    download={tarea.archivoMecanismo.nombre}
                    className="inline-flex items-center gap-2 text-sm font-medium text-cyan-700 bg-white border border-cyan-200 rounded-lg px-3 py-2 hover:bg-cyan-50 transition-colors"
                  >
                    ⬇️ Descargar {tarea.archivoMecanismo.nombre}
                  </a>
                )}
                <p className="text-sm text-gray-600">
                  Descarga el formulario y confirma cuando lo hayas entregado al mecanismo articulador ({tarea.nivelMecanismoTexto}).
                </p>
              </div>
            )}

            {tarea.type === "registrar_compromisos_mecanismo" && (
              <div className="space-y-3">
                {tarea.description && (
                  <div className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-amber-700 mb-0.5">Sesión del mecanismo ({tarea.nivelMecanismoTexto})</p>
                    <p className="text-sm text-amber-800">{tarea.description}</p>
                  </div>
                )}
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Compromisos adquiridos en la sesión <span className="text-red-400">*</span></label>
                  <textarea
                    rows={4}
                    value={compromisosMecanismo}
                    onChange={(e) => setCompromisosMecanismo(e.target.value)}
                    placeholder="Detalla los compromisos que adquirió cada entidad, incluida Salvia..."
                    className={`${inputBase} resize-none`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Compromiso específico de Salvia <span className="text-red-400">*</span></label>
                  <textarea
                    rows={3}
                    value={compromisoSalvia}
                    onChange={(e) => setCompromisoSalvia(e.target.value)}
                    placeholder="Lo que Salvia se comprometió a hacer en esta sesión..."
                    className={`${inputBase} resize-none`}
                  />
                </div>
              </div>
            )}

            {tarea.type === "cumplir_compromiso_mecanismo" && (
              <div className="space-y-3">
                {tarea.description && (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-emerald-700 mb-0.5">Compromiso de Salvia ({tarea.nivelMecanismoTexto})</p>
                    <p className="text-sm text-emerald-800">{tarea.description}</p>
                  </div>
                )}
                <p className="text-sm text-gray-600">
                  Confirma cuando este compromiso ya haya sido cumplido.
                </p>
              </div>
            )}

            {tarea.type === "atender_solicitud_enlace" && (
              <div className="space-y-3">
                {tarea.description && (
                  <div className="bg-violet-50 border border-violet-100 rounded-lg px-4 py-3">
                    <p className="text-xs font-semibold text-violet-700 mb-0.5">Solicitud del Comité de Caso</p>
                    <p className="text-sm text-violet-800">{tarea.description}</p>
                  </div>
                )}
                <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 space-y-1.5">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Entidad a la que debe ir</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {tarea.entidad ?? "—"}
                    {tarea.entidadEsNueva && (
                      <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">🆕 Nueva entidad</span>
                    )}
                  </p>
                  {tarea.entidadDetalle && (
                    <p className="text-xs text-gray-500">
                      {tarea.entidadDetalle.sector} · {tarea.entidadDetalle.ciudad}, {tarea.entidadDetalle.municipio} ({tarea.entidadDetalle.departamento}) · Canal: {tarea.entidadDetalle.canalActivacion}
                    </p>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  Confirma cuando hayas atendido esta solicitud.
                </p>
              </div>
            )}

            {error && <p className="text-xs text-red-500">{error}</p>}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
            <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">
              Cancelar
            </button>
            <button onClick={handleConfirmar} className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium">
              {tituloBoton}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
