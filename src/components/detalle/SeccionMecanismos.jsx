import { useState } from "react";
import { mecanismosPorCaso } from "../../data/mecanismosData";
import ModalAgregarMecanismo from "../ModalAgregarMecanismo";

const nivelColor = {
  Municipal: "bg-cyan-50 text-cyan-700",
  Departamental: "bg-blue-50 text-blue-700",
  Nacional: "bg-purple-50 text-purple-700",
};

function MecanismoCard({ mecanismo }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-2.5">
      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg ${nivelColor[mecanismo.nivelTexto] ?? "bg-gray-100 text-gray-600"}`}>
          {mecanismo.nivelTexto}
        </span>
        {mecanismo.mecanismo && (
          <span className="text-sm font-semibold text-gray-800">{mecanismo.mecanismo}</span>
        )}
      </div>

      {mecanismo.ubicacionMecanismoMunicipal && (
        <p className="text-xs text-gray-400">
          📍 {mecanismo.ubicacionMecanismoMunicipal.municipio}, {mecanismo.ubicacionMecanismoMunicipal.ciudad} ({mecanismo.ubicacionMecanismoMunicipal.departamento})
        </p>
      )}

      <div>
        <p className="text-xs text-gray-500 mb-0.5">Compromiso de Salvia</p>
        {mecanismo.ultimoCompromisoSalvia ? (
          <p className="text-sm text-gray-700">{mecanismo.ultimoCompromisoSalvia}</p>
        ) : (
          <p className="text-xs text-gray-400 italic">Aún no se ha registrado un compromiso</p>
        )}
      </div>

      <div>
        <p className="text-xs text-gray-500 mb-1">
          Comentarios del mecanismo <span className="text-gray-400">({mecanismo.comentarios.length})</span>
        </p>
        {mecanismo.comentarios.length === 0 ? (
          <p className="text-xs text-gray-400 italic">Sin comentarios aún</p>
        ) : (
          <div className="space-y-1.5">
            {mecanismo.comentarios.map((c, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                <p className="text-xs text-gray-700">{c.texto}</p>
                <p className="text-xs text-gray-400 mt-0.5">{c.fecha}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function SeccionMecanismos({ casoId }) {
  const [mecanismos, setMecanismos] = useState(mecanismosPorCaso[casoId] ?? []);
  const [modalAgregarAbierto, setModalAgregarAbierto] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end">
        <button
          onClick={() => setModalAgregarAbierto(true)}
          className="text-sm bg-violet-600 text-white rounded-lg px-3 py-2 hover:bg-violet-700 transition-colors font-medium"
        >
          + Agregar mecanismo
        </button>
      </div>

      {mecanismos.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-3xl mb-2">⚖️</p>
          <p className="text-sm">Este caso no ha sido escalado a ningún mecanismo articulador</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mecanismos.map((mecanismo) => (
            <MecanismoCard key={mecanismo.id} mecanismo={mecanismo} />
          ))}
        </div>
      )}

      {modalAgregarAbierto && (
        <ModalAgregarMecanismo
          onCerrar={() => setModalAgregarAbierto(false)}
          onGuardar={(nuevo) => setMecanismos((prev) => [...prev, nuevo])}
        />
      )}
    </div>
  );
}
