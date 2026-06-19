import { useState } from "react";

const estadoSesion = {
  "Realizada":              { dot: "bg-green-500",  badge: "bg-green-100 text-green-700 border-green-200"   },
  "Programada":             { dot: "bg-blue-500",   badge: "bg-blue-100 text-blue-700 border-blue-200"     },
  "Cancelada":              { dot: "bg-gray-400",   badge: "bg-gray-100 text-gray-600 border-gray-200"     },
  "Intento fallido":        { dot: "bg-orange-400", badge: "bg-orange-100 text-orange-700 border-orange-200" },
};

function ModalProgramarSesion({ numero, onGuardar, onCerrar }) {
  const [fecha, setFecha] = useState("");
  const [hora,  setHora]  = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Programar sesión {numero}</h2>
        <p className="text-sm text-gray-500 mb-5">Elige fecha y hora para la sesión.</p>
        <div className="space-y-3 mb-6">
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
            disabled={!fecha || !hora}
            onClick={() => onGuardar({ fecha, hora })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >Guardar</button>
        </div>
      </div>
    </div>
  );
}

function ModalRegistrarIntento({ onGuardar, onCerrar }) {
  const [contesto, setContesto] = useState(null);
  const [nota, setNota] = useState("");
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1">Registrar intento de contacto</h2>
        <p className="text-sm text-gray-500 mb-5">Protocolo 3×3 — registra el resultado del intento.</p>
        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">¿Contestó?</label>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  onClick={() => setContesto(v)}
                  className={`flex-1 py-2 text-sm rounded-lg border font-medium transition-colors ${
                    contesto === v ? "bg-violet-600 text-white border-violet-600" : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >{v ? "Sí" : "No"}</button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Nota</label>
            <input value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ej: No contesta, fuera de área..."
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white" />
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <button onClick={onCerrar} className="px-4 py-2 text-sm rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">Cancelar</button>
          <button
            disabled={contesto === null}
            onClick={() => onGuardar({ contesto, nota })}
            className="px-4 py-2 text-sm rounded-lg bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors disabled:opacity-40"
          >Guardar</button>
        </div>
      </div>
    </div>
  );
}

export default function TabSesiones({ detalle, esPsicologo, onRegistrarSesion }) {
  const [sesiones, setSesiones] = useState(detalle.sesiones);
  const [modalProgramar, setModalProgramar] = useState(null); // numero de sesión
  const [modalIntento,   setModalIntento]   = useState(null); // id de sesión

  const handleProgramar = ({ fecha, hora }) => {
    const nueva = {
      id: Date.now(),
      numero: modalProgramar,
      tipo: modalProgramar === 1 ? "Primera atención" : "Seguimiento",
      fecha,
      hora,
      estado: "Programada",
      consentimientoTomado: false,
      intentos: [],
      notas: null,
    };
    setSesiones((prev) => [...prev, nueva]);
    setModalProgramar(null);
  };

  const handleCancelar = (id) => {
    setSesiones((prev) => prev.map((s) => s.id === id ? { ...s, estado: "Cancelada" } : s));
  };

  const handleIntento = ({ contesto, nota }) => {
    setSesiones((prev) => prev.map((s) => {
      if (s.id !== modalIntento) return s;
      const intentos = [...s.intentos, { id: Date.now(), fecha: new Date().toISOString().split("T")[0], hora: new Date().toTimeString().slice(0, 5), contesto, nota }];
      return { ...s, intentos, estado: contesto ? "Realizada" : "Intento fallido" };
    }));
    setModalIntento(null);
  };

  const proximaNum = sesiones.length > 0 ? Math.max(...sesiones.map((s) => s.numero)) + 1 : 1;

  return (
    <div className="space-y-4">

      {/* Botón nueva sesión */}
      {esPsicologo && (
        <div className="flex justify-end">
          <button
            onClick={() => setModalProgramar(proximaNum)}
            className="text-sm font-medium px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white transition-colors"
          >
            + Programar sesión {proximaNum}
          </button>
        </div>
      )}

      {sesiones.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl py-12 text-center text-gray-400 text-sm shadow-sm">
          No hay sesiones registradas aún.
        </div>
      ) : (
        sesiones.map((s) => {
          const estilos = estadoSesion[s.estado] ?? estadoSesion["Programada"];
          return (
            <div key={s.id} className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1 ${estilos.dot}`} />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">
                      Sesión {s.numero} — {s.tipo}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.fecha} · {s.hora}</p>
                  </div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full border font-medium flex-shrink-0 ${estilos.badge}`}>
                  {s.estado}
                </span>
              </div>

              {/* Intentos 3x3 */}
              {s.intentos.length > 0 && (
                <div className="pl-5 mb-3">
                  <p className="text-xs font-medium text-gray-500 mb-2">Intentos de contacto ({s.intentos.length}/3)</p>
                  <div className="space-y-1.5">
                    {s.intentos.map((it, i) => (
                      <div key={it.id} className="flex items-center gap-2 text-xs">
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${it.contesto ? "bg-green-500" : "bg-orange-400"}`} />
                        <span className="text-gray-500">Intento {i + 1} · {it.fecha} {it.hora}</span>
                        {it.nota && <span className="text-gray-400">— {it.nota}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Acciones por estado */}
              {esPsicologo && (
                <div className="flex gap-2 pl-5 pt-2 border-t border-gray-100 mt-3 flex-wrap">
                  {s.estado === "Programada" && (
                    <>
                      <button
                        onClick={() => onRegistrarSesion?.(s)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white font-medium transition-colors"
                      >
                        Registrar sesión
                      </button>
                      <button
                        onClick={() => setModalIntento(s.id)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-100 font-medium transition-colors border border-violet-200"
                      >
                        Registrar intento
                      </button>
                      <button
                        onClick={() => setModalProgramar(s.numero)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium transition-colors"
                      >
                        Reprogramar
                      </button>
                      <button
                        onClick={() => handleCancelar(s.id)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-red-100 text-red-600 hover:bg-red-50 font-medium transition-colors"
                      >
                        Cancelar sesión
                      </button>
                    </>
                  )}
                  {s.estado === "Realizada" && (
                    <button
                      onClick={() => onRegistrarSesion?.(s)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 font-medium transition-colors"
                    >
                      Ver / editar registro
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}

      {modalProgramar && (
        <ModalProgramarSesion
          numero={modalProgramar}
          onGuardar={handleProgramar}
          onCerrar={() => setModalProgramar(null)}
        />
      )}
      {modalIntento && (
        <ModalRegistrarIntento
          onGuardar={handleIntento}
          onCerrar={() => setModalIntento(null)}
        />
      )}
    </div>
  );
}
