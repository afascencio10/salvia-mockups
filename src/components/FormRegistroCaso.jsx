import { useState, useMemo } from "react";
import {
  SECCIONES_REGISTRO_CASO,
  TAMIZAJE_IDS_COMUNES,
  TAMIZAJE_IDS_PAREJA,
  TAMIZAJE_IDS_NO_PAREJA,
} from "../data/formRegistroCasoSchema";
import FieldRenderer from "./form/FieldRenderer";
import BadgeRiesgo from "./BadgeRiesgo";

const NIVEL_RIESGO_LABELS = { 1: "Bajo", 2: "Medio", 3: "Alto", 4: "Crítico" };
const EQUIPO_POR_NIVEL = { 1: "Riesgo bajo", 2: "Riesgo medio", 3: "Riesgo alto", 4: "Riesgo alto" };

function construirEstadoInicial(secciones) {
  const estado = {};
  secciones.forEach((sec) => {
    sec.campos.forEach((campo) => {
      if (campo.tipo === "boolean") estado[campo.id] = null;
      else if (campo.tipo === "multiple") estado[campo.id] = [];
      else if (campo.tipo === "info") return;
      else estado[campo.id] = "";
    });
  });
  return estado;
}

function contarSiRespuestas(valores, ids) {
  return ids.reduce((total, id) => total + (valores[id] === true ? 1 : 0), 0);
}

// Umbrales de riesgo — ver registro-caso-interface.md, sección "Lógica del tamizaje".
function calcularNivelRiesgo(score, wasPartner) {
  const umbrales = wasPartner
    ? [[4, 1], [8, 2], [15, 3], [Infinity, 4]]
    : [[2, 1], [5, 2], [8, 3], [Infinity, 4]];
  return umbrales.find(([max]) => score <= max)[1];
}

function calcularEdad(fechaISO) {
  if (!fechaISO) return "";
  const hoy = new Date();
  const nacimiento = new Date(fechaISO);
  if (Number.isNaN(nacimiento.getTime())) return "";
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const mesDiff = hoy.getMonth() - nacimiento.getMonth();
  if (mesDiff < 0 || (mesDiff === 0 && hoy.getDate() < nacimiento.getDate())) edad--;
  return edad;
}

export default function FormRegistroCaso({ onGuardar, onVerCaso, onVolver }) {
  const [seccionActiva, setSeccionActiva] = useState(0);
  const [valores, setValores] = useState(() => construirEstadoInicial(SECCIONES_REGISTRO_CASO));
  const [casoCreado, setCasoCreado] = useState(null);

  const seccion = SECCIONES_REGISTRO_CASO[seccionActiva];
  const esUltima = seccionActiva === SECCIONES_REGISTRO_CASO.length - 1;

  const set = (id, val) => setValores((v) => ({ ...v, [id]: val }));

  // formState derivado — equivalente a los flags que el host precalcula en la
  // versión real (wasPartner, partnerKnown, hasWorkplaceScope, hasSelectedViolenceTypes,
  // hasRisk) para que el motor de condicionales los pueda leer como si fueran respuestas.
  const wasPartner = ["Pareja", "Expareja"].includes(valores.relacion_agresor);
  const partnerKnown = wasPartner;
  const hasWorkplaceScope = (valores.ambito_violencia || []).includes("Laboral");
  const hasSelectedViolenceTypes = (valores.tipo_violencia || []).length > 0;

  const riskScore = useMemo(() => {
    const idsRama = wasPartner ? TAMIZAJE_IDS_PAREJA : TAMIZAJE_IDS_NO_PAREJA;
    return contarSiRespuestas(valores, [...TAMIZAJE_IDS_COMUNES, ...idsRama]);
  }, [valores, wasPartner]);

  const hasRisk = riskScore > 0;
  const nivelRiesgoNum = hasRisk ? calcularNivelRiesgo(riskScore, wasPartner) : 0;
  const nivelRiesgoLabel = NIVEL_RIESGO_LABELS[nivelRiesgoNum] ?? null;

  const todosValores = {
    ...valores,
    wasPartner,
    partnerKnown,
    hasWorkplaceScope,
    hasSelectedViolenceTypes,
    hasRisk,
  };

  const nombreCompleto = `${valores.nombres} ${valores.apellidos}`.trim();

  const handleSiguiente = () => {
    if (!esUltima) setSeccionActiva((s) => s + 1);
    else handleGuardar();
  };

  const handleGuardar = () => {
    const nivelFinal = nivelRiesgoLabel ?? "Bajo";
    const tieneHijos = (valores.personas_a_cargo || []).some((p) => p.startsWith("Hijos"));

    const nuevo = onGuardar?.({
      nombre: nombreCompleto || "Víctima sin nombre",
      docNumero: valores.numero_documento,
      telefono: valores.telefono ? String(valores.telefono) : "",
      edad: calcularEdad(valores.fecha_nacimiento),
      departamento: valores.departamento_atencion,
      municipio: valores.municipio_atencion,
      fechaReporte: new Date().toISOString().split("T")[0],
      nivelRiesgo: nivelFinal,
      estadoCaso: "Activo",
      equipo: EQUIPO_POR_NIVEL[nivelRiesgoNum] ?? "Riesgo bajo",
      agresor: valores.relacion_agresor || "Desconocido",
      denunciasAnteriores: valores.denuncio_previamente ? 1 : 0,
      tieneHijos,
      responsable: "Agente López",
      descripcionHechos: valores.relato_hechos,
      // Respuestas completas del formulario — alimenta la sección "Información
      // completa del caso" en el tab Info General del Detalle del Caso.
      registroCompleto: { ...valores, riskScore, wasPartner },
    });

    setCasoCreado(nuevo);
  };

  if (casoCreado) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-3xl">✓</div>
        <h2 className="text-xl font-bold text-gray-900">Caso registrado exitosamente</h2>
        <p className="text-sm text-gray-500 max-w-sm">
          El caso de {casoCreado.nombre} fue registrado con el ID {casoCreado.id}
          {nivelRiesgoLabel && <> · Nivel de riesgo: <strong>{nivelRiesgoLabel}</strong></>}.
        </p>
        <button
          onClick={() => onVerCaso?.(casoCreado.id)}
          className="mt-2 bg-violet-600 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-violet-700 transition-colors"
        >
          Ver caso
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-500">
        <button onClick={onVolver} className="hover:text-violet-600 transition-colors">
          ← Casos reportados
        </button>
        <span>/</span>
        <span className="text-gray-800 font-medium">Registro de caso</span>
      </div>

      {/* Header */}
      <div className="bg-white border border-gray-200 rounded-xl px-6 py-4 mb-6 flex items-center gap-4 shadow-sm">
        <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-700 font-bold">
          {nombreCompleto ? nombreCompleto.charAt(0) : "?"}
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold text-gray-900">{nombreCompleto || "Nuevo registro de caso"}</p>
          <p className="text-xs text-gray-400">Formulario de Registro de Caso</p>
        </div>
        {nivelRiesgoLabel && <BadgeRiesgo nivel={nivelRiesgoLabel} />}
      </div>

      <div className="flex gap-6 items-start">
        {/* Sidebar de secciones */}
        <aside className="w-52 flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm sticky top-6">
          <div className="px-4 py-3 border-b border-gray-100">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Secciones</p>
          </div>
          <nav className="p-2 space-y-0.5">
            {SECCIONES_REGISTRO_CASO.map((sec, idx) => {
              const esActiva = idx === seccionActiva;
              const esCompletada = idx < seccionActiva;
              return (
                <button
                  key={sec.id}
                  onClick={() => idx <= seccionActiva && setSeccionActiva(idx)}
                  disabled={idx > seccionActiva}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                    esActiva
                      ? "bg-violet-50 text-violet-700 font-semibold"
                      : esCompletada
                      ? "text-gray-600 hover:bg-gray-50 cursor-pointer"
                      : "text-gray-300 cursor-not-allowed"
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    esActiva
                      ? "bg-violet-600 text-white"
                      : esCompletada
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 text-gray-300"
                  }`}>
                    {esCompletada ? "✓" : idx + 1}
                  </div>
                  <span className="leading-tight">{sec.titulo}</span>
                </button>
              );
            })}
          </nav>

          {/* Progreso */}
          <div className="px-4 py-3 border-t border-gray-100">
            <div className="flex justify-between text-xs text-gray-400 mb-1.5">
              <span>Progreso</span>
              <span>{seccionActiva + 1} / {SECCIONES_REGISTRO_CASO.length}</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all duration-300"
                style={{ width: `${((seccionActiva + 1) / SECCIONES_REGISTRO_CASO.length) * 100}%` }}
              />
            </div>
          </div>
        </aside>

        {/* Formulario */}
        <div className="flex-1 min-w-0">
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {/* Cabecera de sección */}
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                  {seccionActiva + 1}
                </div>
                <h2 className="text-base font-bold text-gray-900">{seccion.titulo}</h2>
              </div>
              {seccion.descripcion && (
                <p className="text-sm text-gray-500 ml-8">{seccion.descripcion}</p>
              )}
            </div>

            {/* Campos */}
            <div className="px-6 py-6 space-y-6">
              {seccion.campos.map((campo) => {
                // banner_riesgo se renderiza aparte (necesita el puntaje calculado en vivo);
                // el resto de condicionales ya los resuelve FieldRenderer internamente.
                if (campo.id === "banner_riesgo") {
                  if (!hasRisk) return null;
                  return (
                    <div key={campo.id} className="pt-3 border-t border-gray-100">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Nivel de riesgo</p>
                      <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-4 py-3">
                        <BadgeRiesgo nivel={nivelRiesgoLabel} />
                        <span className="text-sm text-gray-600">Puntaje de riesgo: <strong>{riskScore}</strong></span>
                      </div>
                    </div>
                  );
                }

                return (
                  <FieldRenderer
                    key={campo.id}
                    campo={campo}
                    valor={valores[campo.id]}
                    onChange={(val) => set(campo.id, val)}
                    todosValores={todosValores}
                  />
                );
              })}
            </div>

            {/* Footer navegación */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setSeccionActiva((s) => s - 1)}
                disabled={seccionActiva === 0}
                className="text-sm text-gray-500 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Anterior
              </button>

              <button
                type="button"
                onClick={handleSiguiente}
                className="text-sm bg-violet-600 text-white rounded-lg px-5 py-2 hover:bg-violet-700 transition-colors font-medium"
              >
                {esUltima ? "Registrar caso ✓" : "Siguiente →"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
