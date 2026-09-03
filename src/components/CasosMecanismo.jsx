import { useState, useMemo } from "react";
import { casos } from "../data/casos";
import { mecanismosPorCaso as mecanismosPorCasoIniciales } from "../data/mecanismosData";
import BadgeRiesgo from "./BadgeRiesgo";
import BadgeEstado from "./BadgeEstado";
import ModalComentarioMecanismo from "./ModalComentarioMecanismo";

const nivelColor = {
  Municipal: "bg-cyan-50 text-cyan-700",
  Departamental: "bg-blue-50 text-blue-700",
  Nacional: "bg-purple-50 text-purple-700",
};

export default function CasosMecanismo({ onVerCaso }) {
  const [mecanismosPorCaso, setMecanismosPorCaso] = useState(mecanismosPorCasoIniciales);

  const mecanismosDisponibles = useMemo(() => {
    const nombres = new Set();
    Object.values(mecanismosPorCaso).forEach((lista) => lista.forEach((m) => nombres.add(m.mecanismo)));
    return [...nombres];
  }, [mecanismosPorCaso]);

  const [mecanismo, setMecanismo] = useState(mecanismosDisponibles[0] ?? "");
  const [filtroDocumento, setFiltroDocumento] = useState("");
  const [filtroCiudad, setFiltroCiudad] = useState("");
  const [casoParaComentar, setCasoParaComentar] = useState(null);

  const casosDeMecanismo = useMemo(() => {
    return Object.entries(mecanismosPorCaso).flatMap(([casoId, lista]) => {
      const caso = casos.find((c) => c.id === casoId);
      if (!caso) return [];
      return lista.filter((m) => m.mecanismo === mecanismo).map((m) => ({ ...m, caso }));
    });
  }, [mecanismo, mecanismosPorCaso]);

  const casosFiltrados = casosDeMecanismo.filter(({ caso }) => {
    const documento = !filtroDocumento || caso.docNumero.includes(filtroDocumento);
    const ciudad = !filtroCiudad || caso.municipio.toLowerCase().includes(filtroCiudad.toLowerCase());
    return documento && ciudad;
  });

  const handleGuardarComentario = (texto) => {
    const { caso, id: relId } = casoParaComentar;
    setMecanismosPorCaso((prev) => ({
      ...prev,
      [caso.id]: prev[caso.id].map((m) =>
        m.id === relId
          ? { ...m, comentarios: [...m.comentarios, { fecha: new Date().toISOString().split("T")[0], texto }] }
          : m
      ),
    }));
    setCasoParaComentar(null);
  };

  const inputBase = "text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Casos Mecanismo</h1>
          <p className="text-sm text-gray-500 mt-0.5">Casos escalados a tu instancia del mecanismo articulador</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Mecanismo (prototipo):</span>
          <select
            value={mecanismo}
            onChange={(e) => setMecanismo(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
          >
            {mecanismosDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 mb-5 grid grid-cols-2 gap-3 max-w-lg">
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Documento de identidad</label>
          <input
            type="text"
            value={filtroDocumento}
            onChange={(e) => setFiltroDocumento(e.target.value)}
            placeholder="Ej: 1023456780"
            className={`w-full ${inputBase}`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 mb-1.5">Ciudad</label>
          <input
            type="text"
            value={filtroCiudad}
            onChange={(e) => setFiltroCiudad(e.target.value)}
            placeholder="Ej: San Salvador"
            className={`w-full ${inputBase}`}
          />
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-56">Caso</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Compromiso de Salvia</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Último comentario del mecanismo</th>
              <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider w-40">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {casosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-12 text-gray-400 text-sm">
                  No hay casos que coincidan con los filtros para {mecanismo || "este mecanismo"}
                </td>
              </tr>
            ) : (
              casosFiltrados.map((rel) => {
                const { caso } = rel;
                const ultimoComentario = rel.comentarios[rel.comentarios.length - 1] ?? null;
                return (
                  <tr key={`${caso.id}-${rel.id}`} className="hover:bg-gray-50 transition-colors">
                    {/* Caso */}
                    <td className="px-5 py-4 align-top">
                      <div className="space-y-1.5">
                        <p className="font-semibold text-gray-900 leading-tight">{caso.nombre}</p>
                        <p className="text-xs text-gray-400">{caso.id} · {caso.docNumero}</p>
                        <p className="text-xs text-gray-400">📍 {caso.municipio}</p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <BadgeRiesgo nivel={caso.nivelRiesgo} />
                          <BadgeEstado estado={caso.estadoCaso} />
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-lg ${nivelColor[rel.nivelTexto] ?? "bg-gray-100 text-gray-600"}`}>
                            {rel.nivelTexto}
                          </span>
                        </div>
                        <div>
                          <button
                            onClick={() => onVerCaso?.(caso.id)}
                            className="text-xs text-violet-600 hover:text-violet-800 font-medium transition-colors"
                          >
                            Ver caso →
                          </button>
                        </div>
                      </div>
                    </td>

                    {/* Compromiso de Salvia */}
                    <td className="px-5 py-4 align-top">
                      <p className="text-xs text-gray-700 leading-snug">{rel.ultimoCompromisoSalvia || "—"}</p>
                    </td>

                    {/* Último comentario */}
                    <td className="px-5 py-4 align-top">
                      {ultimoComentario ? (
                        <>
                          <p className="text-xs text-gray-700 leading-snug">{ultimoComentario.texto}</p>
                          <p className="text-xs text-gray-400 mt-1">{ultimoComentario.fecha}</p>
                        </>
                      ) : (
                        <p className="text-xs text-gray-400 italic">Sin comentarios aún</p>
                      )}
                    </td>

                    {/* Acción */}
                    <td className="px-5 py-4 align-top">
                      <button
                        onClick={() => setCasoParaComentar(rel)}
                        className="text-xs bg-violet-600 text-white px-3 py-1.5 rounded-lg hover:bg-violet-700 transition-colors font-medium"
                      >
                        💬 Dejar comentario
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {casoParaComentar && (
        <ModalComentarioMecanismo
          caso={casoParaComentar.caso}
          onCerrar={() => setCasoParaComentar(null)}
          onGuardar={handleGuardarComentario}
        />
      )}
    </div>
  );
}
