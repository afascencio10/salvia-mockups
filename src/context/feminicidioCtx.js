// Contexto del módulo de feminicidio y su hook (en un archivo aparte para que el proveedor solo exporte componentes).

import { createContext, useContext } from "react";

export const Ctx = createContext(null);

export function useFem() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFem debe usarse dentro de FeminicidioProvider");
  return v;
}
