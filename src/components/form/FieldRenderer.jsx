import RepeaterField from "./RepeaterField";
import AutocompleteField from "./AutocompleteField";

const base =
  "w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white";

// Resuelve `opcionesDinamicas` contra el campo del que depende. Si ese campo es un
// array (ej. una pregunta `multiple` como "Tipo de violencia"), une las opciones de
// todos los valores seleccionados en vez de esperar una única llave de texto.
// `extra` (opcional) se agrega siempre al final, incluso si el campo dependiente
// no tiene opciones propias — ej. una opción "Otra" que habilita un campo de texto.
function resolveOpcionesDinamicas({ campoDependiente, mapa, extra }, todosValores) {
  const valorDependiente = todosValores?.[campoDependiente];
  const base = Array.isArray(valorDependiente)
    ? [...new Set(valorDependiente.flatMap((v) => mapa[v] ?? []))]
    : (mapa[valorDependiente] ?? []);
  return extra ? [...base, ...extra] : base;
}

export default function FieldRenderer({ campo, valor, onChange, todosValores }) {
  // Lógica condicional
  if (campo.condicional) {
    const { campo: campoCond, valor: valorCond, operador } = campo.condicional;
    const valorActual = todosValores[campoCond];
    if (operador === "incluye") {
      if (!Array.isArray(valorActual) || !valorActual.includes(valorCond)) return null;
    } else {
      if (valorActual !== valorCond) return null;
    }
  }

  const label = (
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {campo.label}
      {campo.requerido && <span className="text-red-400 ml-1">*</span>}
    </label>
  );

  switch (campo.tipo) {
    case "text":
      return (
        <div>
          {label}
          {campo.multiline ? (
            <textarea
              rows={3}
              value={valor}
              onChange={(e) => onChange(e.target.value)}
              placeholder={campo.placeholder}
              className={`${base} resize-none`}
            />
          ) : (
            <input
              type="text"
              value={valor}
              onChange={(e) => onChange(e.target.value)}
              placeholder={campo.placeholder}
              className={base}
            />
          )}
        </div>
      );

    case "number":
      return (
        <div>
          {label}
          <input
            type="number"
            min={0}
            value={valor}
            onChange={(e) => onChange(e.target.value)}
            placeholder={campo.placeholder}
            className={base}
          />
        </div>
      );

    case "date":
      return (
        <div>
          {label}
          <input
            type="date"
            value={valor}
            onChange={(e) => onChange(e.target.value)}
            className={base}
          />
        </div>
      );

    case "datetime":
      return (
        <div>
          {label}
          <input
            type="datetime-local"
            value={valor}
            onChange={(e) => onChange(e.target.value)}
            className={base}
          />
        </div>
      );

    case "dropdown": {
      const opcionesDropdown = campo.opcionesDinamicas
        ? resolveOpcionesDinamicas(campo.opcionesDinamicas, todosValores)
        : campo.opciones;
      return (
        <div>
          {label}
          {opcionesDropdown.length === 0 && (
            <p className="text-xs text-gray-400 italic">Selecciona primero la opción anterior para ver las opciones disponibles.</p>
          )}
          <select
            value={valor}
            onChange={(e) => onChange(e.target.value)}
            className={base}
            disabled={opcionesDropdown.length === 0}
          >
            <option value="">Selecciona una opción...</option>
            {opcionesDropdown.map((op) => (
              <option key={op} value={op}>{op}</option>
            ))}
          </select>
        </div>
      );
    }

    case "boolean":
      return (
        <div>
          {label}
          <div className="flex gap-3">
            {[{ val: true, label: "Sí" }, { val: false, label: "No" }].map(({ val, label: lbl }) => (
              <button
                key={lbl}
                type="button"
                onClick={() => onChange(val)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  valor === val
                    ? "bg-violet-600 text-white border-violet-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      );

    case "single":
      return (
        <div>
          {label}
          <div className="flex flex-wrap gap-2">
            {campo.opciones.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => onChange(op)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                  valor === op
                    ? "bg-violet-600 text-white border-violet-600"
                    : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                }`}
              >
                {op}
              </button>
            ))}
          </div>
        </div>
      );

    case "multiple": {
      const opciones = campo.opcionesDinamicas
        ? resolveOpcionesDinamicas(campo.opcionesDinamicas, todosValores)
        : campo.opciones;
      return (
        <div>
          {label}
          {opciones.length === 0 && (
            <p className="text-xs text-gray-400 italic">Selecciona primero la opción anterior para ver las opciones disponibles.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {opciones.map((op) => {
              const seleccionados = Array.isArray(valor) ? valor : [];
              const activo = seleccionados.includes(op);
              return (
                <button
                  key={op}
                  type="button"
                  onClick={() => {
                    const nuevos = activo
                      ? seleccionados.filter((v) => v !== op)
                      : [...seleccionados, op];
                    onChange(nuevos);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors ${
                    activo
                      ? "bg-violet-600 text-white border-violet-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-violet-300 hover:bg-violet-50"
                  }`}
                >
                  {activo ? "✓ " : ""}{op}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    case "info":
      return (
        <div className="pt-3 border-t border-gray-100">
          <p className="text-sm font-semibold text-gray-700">{campo.label}</p>
          {campo.descripcion && <p className="text-xs text-gray-400 mt-0.5">{campo.descripcion}</p>}
        </div>
      );

    case "repeater":
      return (
        <div>
          {label}
          <RepeaterField
            campo={campo}
            valor={Array.isArray(valor) ? valor : []}
            onChange={onChange}
          />
        </div>
      );

    case "autocomplete": {
      const opcionesAutocomplete = campo.opcionesDinamicas
        ? resolveOpcionesDinamicas(campo.opcionesDinamicas, todosValores)
        : campo.opciones ?? [];
      return (
        <div>
          {label}
          {campo.opcionesDinamicas && opcionesAutocomplete.length === 0 && (
            <p className="text-xs text-gray-400 italic mb-1">Selecciona primero el sector para buscar entidades.</p>
          )}
          <AutocompleteField
            valor={valor}
            onChange={onChange}
            opciones={opcionesAutocomplete}
            placeholder={campo.placeholder}
          />
        </div>
      );
    }

    default:
      return null;
  }
}
