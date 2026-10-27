import { useState } from "react";
import { buscarRegistrosSalvia } from "../../data/registroSalviaData";

function BadgeEstadoRegistro({ estado }) {
  const estilos = {
    Completo: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Incompleto: "bg-amber-50 text-amber-700 border-amber-200",
    Iniciado: "bg-blue-50 text-blue-700 border-blue-200",
    Terminado: "bg-violet-50 text-violet-700 border-violet-200",
    Borrador: "bg-gray-100 text-gray-600 border-gray-300",
    Cerrado: "bg-gray-50 text-gray-500 border-gray-200",
  };
  return (
    <span className={`text-[11px] px-2 py-0.5 rounded border font-bold uppercase ${estilos[estado] ?? "bg-gray-50 text-gray-500 border-gray-200"}`}>
      {estado}
    </span>
  );
}

// R1: Cabezote de búsqueda — réplica del mockup (línea 669). Antes de crear un
// Registro o Caso, el agente verifica si la víctima ya existe en SALVIA para
// evitar duplicidad y preservar la continuidad de la atención.
export default function CabezoteRegistro({ onNuevoRegistro, onActualizarCaso, onNuevoCasoEnRegistro, onRetomarBorrador }) {
  const [busqueda, setBusqueda] = useState({ nombre: "", documento: "", telefono: "" });
  const [buscado, setBuscado] = useState(false);
  const [resultados, setResultados] = useState([]);

  const handleBuscar = () => {
    setResultados(buscarRegistrosSalvia(busqueda));
    setBuscado(true);
  };

  const handleLimpiar = () => {
    setBusqueda({ nombre: "", documento: "", telefono: "" });
    setResultados([]);
    setBuscado(false);
  };

  const hayCoincidencias = resultados.length > 0;

  return (
    <div>
      <div className="rounded-lg border border-violet-200 bg-violet-50 px-5 py-4 mb-4">
        <h3 className="text-xl font-bold text-violet-900">Registros SALVIA</h3>
        <p className="text-sm text-violet-700">Formulario de Ingreso Registro · hechos de violencia basada en género</p>
      </div>

      <div className="mb-4 text-sm text-orange-700 bg-orange-50 border border-orange-200 rounded-lg p-3">
        <b>Importante:</b> siempre verifique la existencia de información previa en el sistema antes de continuar;
        esto evita la duplicidad de información y garantiza la continuidad en la atención.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
        <div>
          <label className="text-xs font-semibold text-gray-600">Búsqueda por nombre y apellido</label>
          <input
            value={busqueda.nombre}
            onChange={(e) => setBusqueda((b) => ({ ...b, nombre: e.target.value }))}
            onKeyUp={(e) => e.key === "Enter" && handleBuscar()}
            placeholder="Ej: Andrea Garavito"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-600">Búsqueda por número de documento</label>
          <input
            value={busqueda.documento}
            onChange={(e) => setBusqueda((b) => ({ ...b, documento: e.target.value }))}
            onKeyUp={(e) => e.key === "Enter" && handleBuscar()}
            placeholder="Ej: 7827642"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-gray-600">Búsqueda por número de teléfono</label>
          <input
            value={busqueda.telefono}
            onChange={(e) => setBusqueda((b) => ({ ...b, telefono: e.target.value }))}
            onKeyUp={(e) => e.key === "Enter" && handleBuscar()}
            placeholder="Ej: 327 631 9734"
            className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <button onClick={handleBuscar} className="bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold px-5 py-2 rounded-lg transition-colors">
          Buscar
        </button>
        <button onClick={handleLimpiar} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors">
          Limpiar
        </button>
        <span className="text-xs text-gray-400 ml-2">Búsqueda aproximada: ignora tildes y mayúsculas.</span>
      </div>

      {!buscado && (
        <div className="text-sm text-gray-400 italic border rounded-lg p-6 text-center">
          Digite al menos un criterio y presione Buscar.
        </div>
      )}

      {buscado && (
        <>
          <h4 className="text-sm font-bold text-gray-700 uppercase mb-2">Registros de víctima y Casos asociados</h4>
          {resultados.filter((r) => r.idRegistro || r.casos.length).length === 0 && (
            <div className="text-sm text-gray-400 italic mb-4 border rounded-lg p-3">Sin Registros de víctima que coincidan.</div>
          )}
          {resultados.map((r) => (
            <div key={r.uid} className="border border-gray-200 rounded-xl mb-3 overflow-hidden bg-white shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-3">
                <div className="p-4 bg-gray-50 md:border-r border-gray-200">
                  <p className="font-bold text-violet-900">{r.nombres ? `${r.nombres} ${r.apellidos}` : "Sin nombre registrado"}</p>
                  <p className="text-xs font-mono text-gray-500">{r.docNumero || "Sin documento"} · Tel. {r.telefono || "—"}</p>
                  <p className="mt-1.5"><BadgeEstadoRegistro estado={r.estado} /> {r.idRegistro && <span className="text-[11px] font-mono text-gray-500 ml-1">{r.idRegistro}</span>}</p>
                </div>
                <div className="md:col-span-2 divide-y divide-gray-100">
                  {r.casos.map((c) => (
                    <div key={c.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm"><span className="font-mono font-semibold">Caso {c.id}</span> <span className="ml-1"><BadgeEstadoRegistro estado={c.estado} /></span></p>
                        <p className="text-xs text-gray-500">{c.resumen}</p>
                      </div>
                      {c.estado === "Iniciado" && (
                        <button
                          onClick={() => onActualizarCaso?.(r, c)}
                          className="text-xs border border-blue-300 text-blue-800 bg-blue-50 hover:bg-blue-100 rounded-lg px-3 py-1.5 font-semibold transition-colors"
                          title="Misma tríada víctima-hecho-agresor: registra el nuevo episodio dentro del Caso sin generar nuevo ID."
                        >
                          Actualizar Caso
                        </button>
                      )}
                    </div>
                  ))}
                  <div className="p-3 bg-white flex flex-wrap gap-2 justify-end">
                    <button
                      onClick={() => onNuevoCasoEnRegistro?.(r)}
                      className="text-xs bg-violet-600 hover:bg-violet-700 text-white rounded-lg px-3 py-1.5 font-semibold transition-colors"
                      title="Tríada distinta (otro agresor u otras circunstancias): arrastra el Perfil sin duplicarlo y genera un nuevo ID de Caso."
                    >
                      Nuevo Caso en Registro existente
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {resultados.some((r) => r.borradores.length > 0) && (
            <>
              <h4 className="text-sm font-bold text-gray-700 uppercase mb-2 mt-6">Borradores asociados</h4>
              {resultados.flatMap((r) => r.borradores.map((b) => (
                <div key={b.borradorId} className="border border-gray-200 rounded-xl mb-3 grid grid-cols-1 md:grid-cols-3 items-center bg-white shadow-sm">
                  <div className="p-3 md:border-r border-gray-200">
                    <p className="font-semibold text-gray-800">{r.telefono || "Sin teléfono"}</p>
                    <p className="text-xs text-gray-500">Arrastra la información básica diligenciada previamente</p>
                  </div>
                  <div className="p-3 md:border-r border-gray-200">
                    <p className="text-sm"><BadgeEstadoRegistro estado="Borrador" /> <span className="font-mono ml-1">{b.borradorId}</span></p>
                    <p className="text-xs text-gray-400">Creado {b.creado} · {b.canal}</p>
                  </div>
                  <div className="p-3 text-right">
                    <button
                      onClick={() => onRetomarBorrador?.(r, b)}
                      className="bg-violet-600 hover:bg-violet-700 text-white text-xs rounded-lg px-3 py-1.5 font-semibold transition-colors"
                    >
                      PROCEDER AL FORMULARIO
                    </button>
                  </div>
                </div>
              )))}
            </>
          )}

          <div className="mt-6 border-t border-gray-200 pt-4 flex flex-wrap items-center justify-between gap-3">
            {!hayCoincidencias ? (
              <p className="text-sm text-gray-600">Sin coincidencias por documento, nombre o teléfono de contacto.</p>
            ) : (
              <span className="text-xs text-gray-400">Si confirmó que se trata de otra persona, puede continuar con un Registro nuevo.</span>
            )}
            <button
              onClick={() => onNuevoRegistro?.(busqueda)}
              className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors"
              title="Búsqueda sin coincidencias: al guardar el primer dato se crea un Caso en Borrador y el Registro de víctima en estado Incompleto."
            >
              + Nuevo Registro
            </button>
          </div>
        </>
      )}
    </div>
  );
}
