import SeccionOficios from "../detalle/SeccionOficios";

export default function TabOficiosEntidad({ casoId, entidadNombre, barreras, onVerDetalleBarrera }) {
  return (
    <SeccionOficios
      casoId={casoId}
      entidadNombre={entidadNombre}
      barreras={barreras}
      onVerDetalleBarrera={onVerDetalleBarrera}
    />
  );
}
