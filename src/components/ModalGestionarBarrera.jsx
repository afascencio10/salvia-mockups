import { useState, useEffect } from "react";
import { CATALOGO_ENTIDADES } from "../data/entidadesData";

const SECTORES = ["Salud", "Justicia", "Protección", "Educación", "Ninguna"];

const hoy = new Date().toISOString().split("T")[0];

const entidadesDelSector = (sector) =>
  !sector || sector === "Ninguna"
    ? CATALOGO_ENTIDADES
    : CATALOGO_ENTIDADES.filter((e) => e.sector === sector);

export default function ModalGestionarBarrera({ barrera, onCerrar, onGuardar }) {
  const previo = barrera.gestionData ?? null;
  const entidadCoincide = CATALOGO_ENTIDADES.some((e) => e.nombre === barrera.barreraEntidad);

  const [sector, setSector] = useState(previo?.sector ?? barrera.barreraSector ?? "");
  const [entidadContactada, setEntidadContactada] = useState(
    previo?.entidadContactada && !CATALOGO_ENTIDADES.some((e) => e.nombre === previo.entidadContactada)
      ? "otra"
      : previo?.entidadContactada ?? (entidadCoincide ? barrera.barreraEntidad : "")
  );
  const [entidadOtra, setEntidadOtra] = useState(
    previo?.entidadContactada && !CATALOGO_ENTIDADES.some((e) => e.nombre === previo.entidadContactada)
      ? previo.entidadContactada
      : ""
  );
  const [fechaContacto, setFechaContacto] = useState(previo?.fechaContacto ?? hoy);
  const [compromiso, setCompromiso] = useState(previo?.compromiso ?? "");
  const [requiereSeguimiento, setRequiereSeguimiento] = useState(previo?.requiereSeguimiento ?? null);
  const [fechaSeguimiento, setFechaSeguimiento] = useState(previo?.fechaSeguimiento ?? "");

  const [mostrarRespuesta, setMostrarRespuesta] = useState(Boolean(previo?.respuesta));
  const [respuestaInternaActiva, setRespuestaInternaActiva] = useState(Boolean(previo?.respuesta?.interna));
  const [respuestaExternaActiva, setRespuestaExternaActiva] = useState(Boolean(previo?.respuesta?.externa));
  const [resumenRespuesta, setResumenRespuesta] = useState(previo?.respuesta?.resumen ?? "");

  const [estadoGestion, setEstadoGestion] = useState(previo?.estadoGestion ?? "En Seguimiento");

  const [errores, setErrores] = useState({});

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const limpiarError = (campo) => setErrores((prev) => ({ ...prev, [campo]: undefined }));

  const handleCambiarSector = (nuevoSector) => {
    setSector(nuevoSector);
    limpiarError("sector");
    const lista = entidadesDelSector(nuevoSector);
    if (entidadContactada !== "otra" && !lista.some((e) => e.nombre === entidadContactada)) {
      setEntidadContactada("");
      limpiarError("entidadContactada");
    }
  };

  const validar = () => {
    const e = {};
    if (!sector) e.sector = "Selecciona un sector";
    if (!entidadContactada) e.entidadContactada = "Selecciona la entidad contactada";
    if (entidadContactada === "otra" && !entidadOtra.trim()) e.entidadOtra = "Escribe el nombre de la entidad";
    if (!fechaContacto) e.fechaContacto = "La fecha de contacto es requerida";
    if (!compromiso.trim()) e.compromiso = "Describe el compromiso adquirido";
    if (requiereSeguimiento === null) e.requiereSeguimiento = "Indica si el compromiso requiere seguimiento";
    if (requiereSeguimiento === true && !fechaSeguimiento) e.fechaSeguimiento = "La fecha de seguimiento es requerida";
    if (mostrarRespuesta) {
      if (!respuestaInternaActiva && !respuestaExternaActiva) {
        e.tipoRespuesta = "Selecciona respuesta interna y/o externa";
      }
      if (!resumenRespuesta.trim()) e.resumenRespuesta = "Describe el resumen de la respuesta";
    }
    if (!estadoGestion) e.estadoGestion = "Selecciona el estado de gestión";
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }

    const entidadFinal = entidadContactada === "otra" ? entidadOtra.trim() : entidadContactada;

    const gestionData = {
      sector,
      entidadContactada: entidadFinal,
      fechaContacto,
      compromiso: compromiso.trim(),
      requiereSeguimiento,
      fechaSeguimiento: requiereSeguimiento ? fechaSeguimiento : null,
      respuesta: mostrarRespuesta ? {
        interna: respuestaInternaActiva,
        externa: respuestaExternaActiva,
        resumen: resumenRespuesta.trim(),
      } : null,
      estadoGestion,
    };

    const tiposRespuesta = [];
    if (respuestaInternaActiva) tiposRespuesta.push("Interna");
    if (respuestaExternaActiva) tiposRespuesta.push("Externa");

    const resumenTexto =
      `${compromiso.trim()} — Sector: ${sector} · Entidad: ${entidadFinal}` +
      (mostrarRespuesta ? ` · Respuesta ${tiposRespuesta.join(" / ")}` : "");

    onGuardar({ barreraId: barrera.id, gestion: resumenTexto, gestionData, estadoGestion });
    onCerrar();
  };

  const inputBase = "w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";
  const errClass = (campo) => (errores[campo] ? "border-red-300 bg-red-50" : "border-gray-200");
  const listaEntidades = entidadesDelSector(sector);

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-lg pointer-events-auto max-h-[88vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl z-10">
            <div>
              <h2 className="text-base font-bold text-gray-900">Gestionar barrera</h2>
              <p className="text-xs text-gray-400 mt-0.5 leading-snug max-w-xs">
                {barrera.barreraEntidad} · {barrera.barreraDescripcion}
              </p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-5">

            {/* Sector */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Sector <span className="text-red-400">*</span>
              </label>
              <select
                value={sector}
                onChange={(ev) => handleCambiarSector(ev.target.value)}
                className={`${inputBase} ${errClass("sector")}`}
              >
                <option value="">Selecciona un sector...</option>
                {SECTORES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errores.sector && <p className="text-xs text-red-500 mt-1">{errores.sector}</p>}
            </div>

            {/* Entidad contactada */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Entidad contactada <span className="text-red-400">*</span>
              </label>
              <select
                value={entidadContactada}
                onChange={(ev) => { setEntidadContactada(ev.target.value); limpiarError("entidadContactada"); }}
                className={`${inputBase} ${errClass("entidadContactada")}`}
              >
                <option value="">Selecciona una entidad...</option>
                {listaEntidades.map((e) => <option key={e.nombre} value={e.nombre}>{e.nombre}</option>)}
                <option value="otra">Otra entidad...</option>
              </select>
              {errores.entidadContactada && <p className="text-xs text-red-500 mt-1">{errores.entidadContactada}</p>}

              {entidadContactada === "otra" && (
                <input
                  type="text"
                  value={entidadOtra}
                  onChange={(ev) => { setEntidadOtra(ev.target.value); limpiarError("entidadOtra"); }}
                  placeholder="Nombre de la entidad"
                  className={`${inputBase} mt-2 ${errClass("entidadOtra")}`}
                />
              )}
              {errores.entidadOtra && <p className="text-xs text-red-500 mt-1">{errores.entidadOtra}</p>}
            </div>

            {/* Fecha de contacto */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Fecha de contacto <span className="text-red-400">*</span>
              </label>
              <input
                type="date"
                max={hoy}
                value={fechaContacto}
                onChange={(ev) => { setFechaContacto(ev.target.value); limpiarError("fechaContacto"); }}
                className={`${inputBase} ${errClass("fechaContacto")}`}
              />
              {errores.fechaContacto && <p className="text-xs text-red-500 mt-1">{errores.fechaContacto}</p>}
            </div>

            {/* Compromiso adquirido */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                Compromiso adquirido <span className="text-red-400">*</span>
              </label>
              <textarea
                rows={3}
                value={compromiso}
                onChange={(ev) => { setCompromiso(ev.target.value); limpiarError("compromiso"); }}
                placeholder="Describe el compromiso adquirido con la entidad..."
                className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none ${errClass("compromiso")}`}
              />
              {errores.compromiso && <p className="text-xs text-red-500 mt-1">{errores.compromiso}</p>}
            </div>

            {/* ¿Requiere seguimiento? */}
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                ¿El compromiso requiere seguimiento? <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[["si", "Sí", true], ["no", "No", false]].map(([id, label, valor]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => { setRequiereSeguimiento(valor); limpiarError("requiereSeguimiento"); if (!valor) setFechaSeguimiento(""); }}
                    className={`py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                      requiereSeguimiento === valor
                        ? "border-violet-600 bg-violet-50 text-violet-700"
                        : "border-gray-200 text-gray-600 hover:border-violet-300 hover:bg-violet-50"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {errores.requiereSeguimiento && <p className="text-xs text-red-500 mt-1.5">{errores.requiereSeguimiento}</p>}
            </div>

            {/* Fecha de seguimiento — condicional */}
            {requiereSeguimiento === true && (
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                  Fecha de seguimiento al compromiso <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  min={hoy}
                  value={fechaSeguimiento}
                  onChange={(ev) => { setFechaSeguimiento(ev.target.value); limpiarError("fechaSeguimiento"); }}
                  className={`${inputBase} ${errClass("fechaSeguimiento")}`}
                />
                {errores.fechaSeguimiento && <p className="text-xs text-red-500 mt-1">{errores.fechaSeguimiento}</p>}
                <p className="text-xs text-gray-400 mt-1.5">
                  📌 Se enviará un recordatorio de seguimiento en esta fecha y se generará una tarea con este vencimiento.
                </p>
              </div>
            )}

            {/* Registro de respuesta — opcional */}
            <div className="border-t border-gray-100 pt-4">
              {!mostrarRespuesta ? (
                <button
                  type="button"
                  onClick={() => setMostrarRespuesta(true)}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg border border-violet-200 text-violet-700 hover:bg-violet-50 transition-colors"
                >
                  + Agregar registro de respuesta
                </button>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-gray-600">Registro de respuesta</p>
                    <button
                      type="button"
                      onClick={() => {
                        setMostrarRespuesta(false);
                        setRespuestaInternaActiva(false);
                        setRespuestaExternaActiva(false);
                        setResumenRespuesta("");
                      }}
                      className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                    >
                      ✕ Quitar
                    </button>
                  </div>

                  {/* Puede ser interna y/o externa a la vez */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-2">
                      Tipo de respuesta <span className="text-red-400">*</span>
                      <span className="font-normal text-gray-400 normal-case"> — interna: a Salvia (seguimiento) · externa: a la entidad, solo si la lideresa lo gestiona</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => { setRespuestaInternaActiva((v) => !v); limpiarError("tipoRespuesta"); }}
                        className={`py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                          respuestaInternaActiva
                            ? "border-violet-600 bg-violet-50 text-violet-700"
                            : "border-gray-200 text-gray-600 hover:border-violet-300 hover:bg-violet-50"
                        }`}
                      >
                        {respuestaInternaActiva ? "✓ " : ""}Interna
                      </button>
                      <button
                        type="button"
                        onClick={() => { setRespuestaExternaActiva((v) => !v); limpiarError("tipoRespuesta"); }}
                        className={`py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                          respuestaExternaActiva
                            ? "border-violet-600 bg-violet-50 text-violet-700"
                            : "border-gray-200 text-gray-600 hover:border-violet-300 hover:bg-violet-50"
                        }`}
                      >
                        {respuestaExternaActiva ? "✓ " : ""}Externa
                      </button>
                    </div>
                    {errores.tipoRespuesta && <p className="text-xs text-red-500 mt-1.5">{errores.tipoRespuesta}</p>}
                  </div>

                  {/* Resumen de la respuesta */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">
                      Resumen de la respuesta <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={resumenRespuesta}
                      onChange={(ev) => { setResumenRespuesta(ev.target.value); limpiarError("resumenRespuesta"); }}
                      placeholder="Describe brevemente la respuesta dada..."
                      className={`w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none ${errClass("resumenRespuesta")}`}
                    />
                    {errores.resumenRespuesta && <p className="text-xs text-red-500 mt-1">{errores.resumenRespuesta}</p>}
                  </div>
                </div>
              )}
            </div>

            {/* Estado de gestión de enlace */}
            <div className="border-t border-gray-100 pt-4">
              <label className="block text-xs font-semibold text-gray-600 mb-2">
                Estado de gestión de enlace <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["En Seguimiento", "Cerrado"].map((estado) => (
                  <button
                    key={estado}
                    type="button"
                    onClick={() => { setEstadoGestion(estado); limpiarError("estadoGestion"); }}
                    className={`py-2.5 rounded-xl border-2 text-sm font-medium transition-colors ${
                      estadoGestion === estado
                        ? "border-violet-600 bg-violet-50 text-violet-700"
                        : "border-gray-200 text-gray-600 hover:border-violet-300 hover:bg-violet-50"
                    }`}
                  >
                    {estado}
                  </button>
                ))}
              </div>
              {errores.estadoGestion && <p className="text-xs text-red-500 mt-1.5">{errores.estadoGestion}</p>}
              <p className="text-xs text-gray-400 mt-1.5">
                {estadoGestion === "Cerrado"
                  ? "Al cerrar, esta tarea se marcará como articulada y desaparecerá de \"Por Articular\"."
                  : "Sigue en seguimiento — la tarea permanecerá activa en \"Por Articular\"."}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
            <button
              onClick={onCerrar}
              className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleGuardar}
              className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium"
            >
              Guardar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
