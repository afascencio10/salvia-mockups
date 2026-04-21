import FieldRenderer from "./FieldRenderer";

export default function RepeaterField({ campo, valor = [], onChange }) {
  const items = valor.length > 0 ? valor : [];

  const agregarItem = () => {
    const nuevo = {};
    campo.campos.forEach((c) => { nuevo[c.id] = ""; });
    onChange([...items, nuevo]);
  };

  const eliminarItem = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const actualizarItem = (idx, campId, val) => {
    const copia = items.map((item, i) =>
      i === idx ? { ...item, [campId]: val } : item
    );
    onChange(copia);
  };

  return (
    <div className="space-y-3">
      {items.map((item, idx) => (
        <div key={idx} className="border border-gray-200 rounded-xl p-4 bg-gray-50 space-y-3 relative">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-gray-500">
              {campo.label.replace("Barreras identificadas", "Barrera")} #{idx + 1}
            </span>
            <button
              type="button"
              onClick={() => eliminarItem(idx)}
              className="text-xs text-red-400 hover:text-red-600 transition-colors"
            >
              ✕ Eliminar
            </button>
          </div>
          {campo.campos.map((subcampo) => (
            <FieldRenderer
              key={subcampo.id}
              campo={subcampo}
              valor={item[subcampo.id] ?? ""}
              onChange={(val) => actualizarItem(idx, subcampo.id, val)}
              todosValores={item}
            />
          ))}
        </div>
      ))}

      <button
        type="button"
        onClick={agregarItem}
        className="w-full border-2 border-dashed border-violet-200 text-violet-600 text-sm font-medium rounded-xl py-3 hover:border-violet-400 hover:bg-violet-50 transition-colors"
      >
        {campo.botonAgregar ?? "+ Agregar"}
      </button>
    </div>
  );
}
