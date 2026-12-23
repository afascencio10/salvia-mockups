// Reglas de presentación de los campos (fichas o lista, ancho en la rejilla).

export const usaFichas = (opciones) => opciones.length > 0 && opciones.length <= 6 && Math.max(...opciones.map((o) => o.length)) <= 42;

/** Los campos largos o con muchas opciones ocupan las dos columnas. */
export function anchoCampo(campo, opciones = []) {
  if (campo.tipo === "multiple" || campo.largo || campo.recordatorio) return "md:col-span-2";
  if (campo.tipo === "single" && usaFichas(opciones)) return opciones.length > 3 || campo.label.length > 60 ? "md:col-span-2" : "";
  if (campo.label.length > 80) return "md:col-span-2";
  return "";
}

/** Aplica un cambio de respuesta y vacía las preguntas que dependen de ella (p. ej. el municipio al cambiar el departamento). */
export function aplicarCambio(campos, valores, id, valor) {
  const out = { ...valores, [id]: valor };
  for (const c of campos) {
    if (c.depende === id) delete out[c.id];
    if (c.opcionesDinamicas?.campoDependiente === id) delete out[c.id];
  }
  return out;
}
