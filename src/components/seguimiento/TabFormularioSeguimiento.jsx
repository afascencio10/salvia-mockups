import { useState } from "react";
import { SECCIONES_FORM } from "../../data/formSeguimientoSchema";
import FieldRenderer from "../form/FieldRenderer";

export default function TabFormularioSeguimiento({ valores: valoresIniciales }) {
  const [editando, setEditando] = useState(false);
  const [valores, setValores] = useState(valoresIniciales ?? {});
  const [seccionActiva, setSeccionActiva] = useState(0);

  const set = (id, val) => setValores((v) => ({ ...v, [id]: val }));

  if (!valoresIniciales) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-2xl mb-2">📋</p>
        <p className="text-sm">No hay datos del formulario para este seguimiento.</p>
      </div>
    );
  }

  return (
    <div className="flex gap-6 items-start">
      {/* Sidebar secciones */}
      <aside className="w-48 flex-shrink-0 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm sticky top-6">
        <div className="px-4 py-3 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Secciones</p>
        </div>
        <nav className="p-2 space-y-0.5">
          {SECCIONES_FORM.map((sec, idx) => (
            <button
              key={sec.id}
              onClick={() => setSeccionActiva(idx)}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-left transition-colors ${
                idx === seccionActiva
                  ? "bg-violet-50 text-violet-700 font-semibold"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                idx === seccionActiva ? "bg-violet-600 text-white" : "bg-gray-100 text-gray-400"
              }`}>
                {idx + 1}
              </div>
              <span className="leading-tight">{sec.titulo}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Contenido */}
      <div className="flex-1 min-w-0">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {/* Cabecera sección + toggle edición */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                {seccionActiva + 1}
              </div>
              <h2 className="text-sm font-bold text-gray-900">{SECCIONES_FORM[seccionActiva].titulo}</h2>
            </div>
            <button
              onClick={() => setEditando((e) => !e)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${
                editando
                  ? "bg-violet-600 text-white border-violet-600"
                  : "text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {editando ? "✓ Guardando cambios" : "✏️ Editar respuestas"}
            </button>
          </div>

          {/* Campos */}
          <div className="px-6 py-6 space-y-6">
            {SECCIONES_FORM[seccionActiva].campos.map((campo) => {
              // Verificar condicional
              if (campo.condicional) {
                const { campo: campoCond, valor: valorCond } = campo.condicional;
                if (valores[campoCond] !== valorCond) return null;
              }

              if (editando) {
                return (
                  <FieldRenderer
                    key={campo.id}
                    campo={campo}
                    valor={valores[campo.id]}
                    onChange={(val) => set(campo.id, val)}
                    todosValores={valores}
                  />
                );
              }

              // Modo lectura
              return (
                <CampoLectura key={campo.id} campo={campo} valor={valores[campo.id]} />
              );
            })}
          </div>

          {/* Navegación entre secciones */}
          <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-between">
            <button
              onClick={() => setSeccionActiva((s) => Math.max(0, s - 1))}
              disabled={seccionActiva === 0}
              className="text-sm text-gray-500 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Anterior
            </button>
            <button
              onClick={() => setSeccionActiva((s) => Math.min(SECCIONES_FORM.length - 1, s + 1))}
              disabled={seccionActiva === SECCIONES_FORM.length - 1}
              className="text-sm text-gray-500 border border-gray-200 rounded-lg px-4 py-2 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Siguiente →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function CampoLectura({ campo, valor }) {
  const formatValor = () => {
    if (valor === null || valor === undefined || valor === "") return <span className="text-gray-300">—</span>;
    if (valor === true) return <span className="text-green-600 font-medium">Sí</span>;
    if (valor === false) return <span className="text-red-500 font-medium">No</span>;
    if (Array.isArray(valor)) {
      if (valor.length === 0) return <span className="text-gray-300">—</span>;
      if (typeof valor[0] === "object") {
        // Repeater items
        return (
          <div className="space-y-2 mt-1">
            {valor.map((item, i) => (
              <div key={i} className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-2 text-sm text-gray-700">
                {Object.entries(item).map(([k, v]) => (
                  <span key={k} className="mr-3"><span className="text-gray-400">{k}:</span> {String(v)}</span>
                ))}
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="flex flex-wrap gap-2 mt-1">
          {valor.map((v) => (
            <span key={v} className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">{v}</span>
          ))}
        </div>
      );
    }
    return <span className="text-gray-800 font-medium">{String(valor)}</span>;
  };

  return (
    <div className="border-b border-gray-50 pb-4 last:border-0 last:pb-0">
      <p className="text-xs text-gray-400 mb-1">{campo.label}</p>
      <div className="text-sm">{formatValor()}</div>
    </div>
  );
}
