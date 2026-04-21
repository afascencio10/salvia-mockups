import { useState, useEffect } from "react";

const NIVELES = ["Municipal", "Departamental", "Nacional"];

const AVISOS = {
  "Por proyectar":
    "Redacta el oficio asociado a la barrera y agrega abajo la ruta al oficio en el Koffan. Notificaremos a un agente de Notificaciones para que inicie la revisión del oficio.",
  "En corrección (proyección)":
    "Marca el oficio como corregido después de ajustar según los comentarios del área jurídica.",
  "Para revisar":
    "Al marcar como revisado este oficio pasa a etapa de aprobación Jurídica.",
  "En aprobación jurídica":
    "Marca el oficio como aprobado y el agente de notificaciones lo radicará.",
  "Para corregir (Notificaciones)":
    "Marca el oficio como corregido después de ajustar según los comentarios del área jurídica.",
};

const TITULOS = {
  "Por proyectar":              "Proyectar oficio",
  "En corrección (proyección)": "Corregir oficio",
  "Para revisar":               "Revisar oficio",
  "En aprobación jurídica":     "Aprobar oficio",
  "Para corregir (Notificaciones)": "Corregir oficio",
  "Para radicar":               "Radicar oficio",
  "Radicado":                   "Registrar respuesta",
};

const SIGUIENTE_ESTADO = {
  "Por proyectar":              "Para revisar",
  "En corrección (proyección)": "Para revisar",
  "Para revisar":               "En aprobación jurídica",
  "En aprobación jurídica":     "Para radicar",
  "Para corregir (Notificaciones)": "En aprobación jurídica",
  "Para radicar":               "Radicado",
  "Radicado":                   "Respondido",
};

const LABEL_BOTON = {
  "Por proyectar":              "Registrar",
  "En corrección (proyección)": "Marcar oficio como corregido",
  "Para revisar":               "Marcar oficio como revisado",
  "En aprobación jurídica":     "Marcar oficio como aprobado",
  "Para corregir (Notificaciones)": "Marcar oficio como corregido",
  "Para radicar":               "Marcar oficio como radicado",
  "Radicado":                   "Registrar respuesta",
};

export default function ModalGestionarOficio({ oficio, onCerrar, onGuardar }) {
  const estado = oficio.estado;

  // Campos compartidos
  const [rutaKoffan, setRutaKoffan]   = useState(oficio.rutaKoffan ?? "");
  const [asunto, setAsunto]           = useState(oficio.asunto ?? "");

  // Proyectar
  const [nivel, setNivel]             = useState("");
  const [entidad, setEntidad]         = useState("");

  // Radicar
  const [correoEntidad, setCorreoEntidad]   = useState(oficio.correoEntidad ?? "");
  const [numeroRadicado, setNumeroRadicado] = useState("");

  // Respuesta
  const [fechaRespuesta, setFechaRespuesta]     = useState("");
  const [correoRemitente, setCorreoRemitente]   = useState("");
  const [asuntoRespuesta, setAsuntoRespuesta]   = useState("");
  const [revisadaPor, setRevisadaPor]           = useState("");

  const [errores, setErrores] = useState({});

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onCerrar(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onCerrar]);

  const validar = () => {
    const e = {};
    if (estado === "Por proyectar") {
      if (!nivel) e.nivel = "Selecciona el nivel";
      if (!entidad.trim()) e.entidad = "Ingresa la entidad";
      if (!rutaKoffan.trim()) e.rutaKoffan = "Ingresa la ruta en el Koffan";
    }
    if (["En corrección (proyección)", "Para revisar", "Para corregir (Notificaciones)"].includes(estado)) {
      if (!rutaKoffan.trim()) e.rutaKoffan = "Ingresa la ruta en el Koffan";
    }
    if (estado === "En aprobación jurídica") {
      if (!asunto.trim()) e.asunto = "El asunto no puede estar vacío";
      if (!rutaKoffan.trim()) e.rutaKoffan = "Ingresa la ruta en el Koffan";
    }
    if (estado === "Para radicar") {
      if (!asunto.trim()) e.asunto = "El asunto no puede estar vacío";
      if (!correoEntidad.trim()) e.correoEntidad = "Ingresa el correo de la entidad";
      if (!numeroRadicado.trim()) e.numeroRadicado = "Ingresa el número radicado";
      if (!rutaKoffan.trim()) e.rutaKoffan = "Ingresa la ruta en el Koffan";
    }
    if (estado === "Radicado") {
      if (!fechaRespuesta) e.fechaRespuesta = "Ingresa la fecha de respuesta";
      if (!correoRemitente.trim()) e.correoRemitente = "Ingresa el correo del remitente";
      if (!asuntoRespuesta.trim()) e.asuntoRespuesta = "Ingresa el asunto de la respuesta";
      if (!revisadaPor.trim()) e.revisadaPor = "Ingresa quién revisó la respuesta";
    }
    return e;
  };

  const handleGuardar = () => {
    const e = validar();
    if (Object.keys(e).length > 0) { setErrores(e); return; }
    onGuardar({
      oficioId: oficio.id,
      nuevoEstado: SIGUIENTE_ESTADO[estado] ?? estado,
      rutaKoffan,
      asunto,
      nivel: nivel || null,
      entidad: entidad || null,
      correoEntidad: correoEntidad || null,
      numeroRadicado: numeroRadicado || null,
      fechaRespuesta: fechaRespuesta || null,
      correoRemitente: correoRemitente || null,
      asuntoRespuesta: asuntoRespuesta || null,
      revisadaPor: revisadaPor || null,
      fecha: new Date().toISOString().split("T")[0],
    });
    onCerrar();
  };

  const inp = (error) =>
    `w-full text-sm border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 ${error ? "border-red-300 bg-red-50" : "border-gray-200"}`;

  const Field = ({ label, error, children }) => (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1.5">
        {label} <span className="text-red-400">*</span>
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );

  const tieneAviso = Boolean(AVISOS[estado]);

  return (
    <>
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40" onClick={onCerrar} />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md pointer-events-auto max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 flex-shrink-0">
            <div>
              <h2 className="text-base font-bold text-gray-900">{TITULOS[estado] ?? "Gestionar oficio"}</h2>
              <p className="text-xs text-gray-400 mt-0.5 leading-snug max-w-xs">{oficio.asunto}</p>
            </div>
            <button
              onClick={onCerrar}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors text-lg ml-4 flex-shrink-0"
            >
              ✕
            </button>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-5 overflow-y-auto">

            {/* Aviso informativo */}
            {tieneAviso && (
              <div className="bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-xs text-violet-700 leading-relaxed">
                {AVISOS[estado]}
              </div>
            )}

            {/* ── Por proyectar ── */}
            {estado === "Por proyectar" && (
              <>
                <Field label="Nivel" error={errores.nivel}>
                  <select value={nivel} onChange={(e) => { setNivel(e.target.value); setErrores((p) => ({ ...p, nivel: undefined })); }} className={`${inp(errores.nivel)} bg-white`}>
                    <option value="">Selecciona el nivel...</option>
                    {NIVELES.map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </Field>
                <Field label="Entidad" error={errores.entidad}>
                  <input type="text" value={entidad} onChange={(e) => { setEntidad(e.target.value); setErrores((p) => ({ ...p, entidad: undefined })); }} placeholder="Ej: Defensoría del Pueblo" className={inp(errores.entidad)} />
                </Field>
              </>
            )}

            {/* ── Aprobar: editar asunto ── */}
            {estado === "En aprobación jurídica" && (
              <Field label="Asunto" error={errores.asunto}>
                <input type="text" value={asunto} onChange={(e) => { setAsunto(e.target.value); setErrores((p) => ({ ...p, asunto: undefined })); }} className={inp(errores.asunto)} />
              </Field>
            )}

            {/* ── Radicar ── */}
            {estado === "Para radicar" && (
              <>
                <Field label="Asunto" error={errores.asunto}>
                  <input type="text" value={asunto} onChange={(e) => { setAsunto(e.target.value); setErrores((p) => ({ ...p, asunto: undefined })); }} className={inp(errores.asunto)} />
                </Field>
                <Field label="Correo entidad" error={errores.correoEntidad}>
                  <input type="email" value={correoEntidad} onChange={(e) => { setCorreoEntidad(e.target.value); setErrores((p) => ({ ...p, correoEntidad: undefined })); }} placeholder="correo@entidad.gov.co" className={inp(errores.correoEntidad)} />
                </Field>
                <Field label="Número radicado" error={errores.numeroRadicado}>
                  <input type="text" value={numeroRadicado} onChange={(e) => { setNumeroRadicado(e.target.value); setErrores((p) => ({ ...p, numeroRadicado: undefined })); }} placeholder="Ej: 2026-FGN-00412" className={inp(errores.numeroRadicado)} />
                </Field>
              </>
            )}

            {/* ── Ruta Koffan (todos excepto Respuesta) ── */}
            {estado !== "Radicado" && (
              <Field label="Ruta del oficio en el Koffan" error={errores.rutaKoffan}>
                <input type="text" value={rutaKoffan} onChange={(e) => { setRutaKoffan(e.target.value); setErrores((p) => ({ ...p, rutaKoffan: undefined })); }} placeholder="Ej: Oficios/2026/Justicia/OF-001" className={inp(errores.rutaKoffan)} />
              </Field>
            )}

            {/* ── Respuesta (Radicado) ── */}
            {estado === "Radicado" && (
              <>
                <Field label="Fecha de respuesta" error={errores.fechaRespuesta}>
                  <input type="date" value={fechaRespuesta} onChange={(e) => { setFechaRespuesta(e.target.value); setErrores((p) => ({ ...p, fechaRespuesta: undefined })); }} className={inp(errores.fechaRespuesta)} />
                </Field>
                <Field label="Correo del remitente" error={errores.correoRemitente}>
                  <input type="email" value={correoRemitente} onChange={(e) => { setCorreoRemitente(e.target.value); setErrores((p) => ({ ...p, correoRemitente: undefined })); }} placeholder="remitente@entidad.gov.co" className={inp(errores.correoRemitente)} />
                </Field>
                <Field label="Asunto de la respuesta" error={errores.asuntoRespuesta}>
                  <input type="text" value={asuntoRespuesta} onChange={(e) => { setAsuntoRespuesta(e.target.value); setErrores((p) => ({ ...p, asuntoRespuesta: undefined })); }} className={inp(errores.asuntoRespuesta)} />
                </Field>
                <Field label="Respuesta revisada por" error={errores.revisadaPor}>
                  <input type="text" value={revisadaPor} onChange={(e) => { setRevisadaPor(e.target.value); setErrores((p) => ({ ...p, revisadaPor: undefined })); }} placeholder="Nombre del agente" className={inp(errores.revisadaPor)} />
                </Field>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl flex-shrink-0">
            <button onClick={onCerrar} className="text-sm text-gray-600 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors">
              Cancelar
            </button>
            <button onClick={handleGuardar} className="text-sm bg-violet-600 text-white rounded-lg px-4 py-2 hover:bg-violet-700 transition-colors font-medium">
              {LABEL_BOTON[estado] ?? "Guardar"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
