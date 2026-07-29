import { useState } from "react";

const base =
  "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

export default function AutocompleteField({ valor, onChange, opciones, placeholder }) {
  const [sugerencias, setSugerencias] = useState([]);

  const handleChange = (val) => {
    onChange(val);
    if (val.trim().length < 1) { setSugerencias([]); return; }
    setSugerencias(
      (opciones ?? []).filter((o) => o.toLowerCase().includes(val.toLowerCase())).slice(0, 6)
    );
  };

  const seleccionar = (op) => {
    onChange(op);
    setSugerencias([]);
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={valor}
        onChange={(e) => handleChange(e.target.value)}
        placeholder={placeholder ?? "Buscar..."}
        autoComplete="off"
        className={base}
      />
      {sugerencias.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden max-h-56 overflow-y-auto">
          {sugerencias.map((op) => (
            <button
              key={op}
              type="button"
              onClick={() => seleccionar(op)}
              className="w-full px-4 py-2.5 hover:bg-violet-50 text-left text-sm text-gray-800 transition-colors"
            >
              {op}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
