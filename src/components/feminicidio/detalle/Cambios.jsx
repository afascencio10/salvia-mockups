// Lista de cambios «antes → después» que acompaña a los eventos de la trazabilidad.

import { useState } from "react";

export default function Cambios({ cambios, rotulo = "cambio" }) {
  const [abierto, setAbierto] = useState(false);
  if (!cambios?.length) return null;
  return (
    <div className="mt-1.5">
      <button type="button" onClick={() => setAbierto((a) => !a)} aria-expanded={abierto} className="text-xs text-violet-600 hover:text-violet-800">
        {abierto ? "Ocultar" : "Ver"} {cambios.length} {rotulo}{cambios.length === 1 ? "" : "s"}
      </button>
      {abierto && (
        <div className="mt-1.5 border border-gray-200 rounded-lg overflow-hidden bg-white">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 text-gray-400 uppercase tracking-wide text-[10px]">
              <tr><th className="text-left font-semibold px-3 py-1.5 w-2/5">Dato</th><th className="text-left font-semibold px-3 py-1.5">Antes</th><th className="text-left font-semibold px-3 py-1.5">Después</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cambios.map((c, i) => (
                <tr key={`${c.campo}-${i}`} className="align-top">
                  <td className="px-3 py-1.5 text-gray-700">{c.etiqueta}</td>
                  <td className="px-3 py-1.5 text-gray-400 break-words">{c.antes || "—"}</td>
                  <td className="px-3 py-1.5 text-gray-900 break-words">{c.despues || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
