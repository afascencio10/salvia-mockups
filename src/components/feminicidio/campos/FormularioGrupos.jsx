// Formulario de una sola página dividido en tarjetas (el reporte y la apertura del caso).

import { RejillaCampos } from "./CampoFormulario.jsx";
import { Tarjeta } from "../ui.jsx";

export default function FormularioGrupos({ grupos, valores, onCambio, errores = {}, ctxAuto, globales }) {
  return (
    <div className="space-y-4">
      {grupos.map((g) => (
        <Tarjeta key={g.id} titulo={g.titulo} descripcion={g.descripcion}>
          <RejillaCampos campos={g.campos} valores={valores} onCambio={onCambio} errores={errores} ctxAuto={ctxAuto} globales={globales} />
        </Tarjeta>
      ))}
    </div>
  );
}
