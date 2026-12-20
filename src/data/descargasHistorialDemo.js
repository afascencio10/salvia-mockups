// Historial de demostración de «Mis descargas».
//
// La primera vez que se abre el mockup (sin nada guardado en el navegador) la lista arranca con estas solicitudes de
// días anteriores, para poder revisar la pantalla con datos. Son todas del pasado (cinco listas, una fallida y dos
// expiradas): ninguna está en progreso, así que el contador de descargas en progreso empieza en 0.
//
// Las fechas se calculan a partir del «hoy» simulado (HOY_DEMO) y las cifras son de demostración: no hay datos de
// ninguna persona. La más reciente va primero, igual que en la lista.
import { HOY_DEMO, UMBRAL_ARCHIVO_GRANDE, VIGENCIA_DIAS } from "./descargasData.js";

// Fecha aaaa-mm-dd que cae `diasAntes` días antes del «hoy» simulado.
function dia(diasAntes) {
  const t = new Date(`${HOY_DEMO}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() - diasAntes);
  return t.toISOString().slice(0, 10);
}

const compacto = (texto) => texto.replaceAll("-", "").replaceAll(":", "");

function solicitud({ dl, nombre, formulario = null, archivo, todo = false, filtros = [], registros, fecha, creado }) {
  return {
    dl,
    nombre,
    formulario,
    todo,
    filtros,
    casillas: [],
    registros,
    grande: registros > UMBRAL_ARCHIVO_GRANDE,
    vacio: false,
    patron: `${archivo}_AAAAMMDD_HHMMSS.csv`,
    nombreArchivo: `${archivo}_${compacto(fecha)}_${compacto(creado)}.csv`,
  };
}

// Un trabajo ya terminado. Los tiempos siguen las reglas de la simulación (unos 5 s en cola y de 15 a 45 s generando).
// «Disponible hasta» es el día en que terminó + la vigencia de los archivos; un trabajo fallido no tiene archivo.
function trabajo({ id, estado, diasAntes, creado, inicio, fin, ...datos }) {
  const fecha = dia(diasAntes);
  return {
    id,
    estado,
    origen: "persona",
    creadoEn: `${fecha}T${creado}`,
    creadoMs: Date.parse(`${fecha}T${creado}`),
    iniciadoEn: `${fecha}T${inicio}`,
    terminadoEn: `${fecha}T${fin}`,
    venceEn: estado === "fallido" ? null : dia(diasAntes - VIGENCIA_DIAS),
    progreso: estado === "fallido" ? 0.4 : 1,
    solicitud: solicitud({ ...datos, fecha, creado }),
  };
}

export const HISTORIAL_DEMO = [
  trabajo({
    id: "5d0c7e4a-1b3f-4a86-9e27-c48f6a1b2d93",
    estado: "listo",
    diasAntes: 1,
    creado: "16:42:10",
    inicio: "16:42:15",
    fin: "16:42:31",
    dl: 3,
    nombre: "Registro · Formulario 2",
    archivo: "registro_formulario2",
    filtros: [
      { id: "D3-01", etiqueta: "Fecha de creación del caso", texto: "17/11/2026 – 17/12/2026" },
      { id: "D3-02", etiqueta: "Estado del caso", texto: "Enrutado aprobado" },
    ],
    registros: 315,
  }),
  trabajo({
    id: "a91f3b6c-72e4-4d18-b5a0-3e6c9d84f201",
    estado: "listo",
    diasAntes: 1,
    creado: "09:05:33",
    inicio: "09:05:38",
    fin: "09:05:54",
    dl: 7,
    nombre: "Notificaciones",
    archivo: "notificaciones",
    todo: true,
    registros: 235,
  }),
  trabajo({
    id: "e47b2a95-0c6d-4f3a-8b19-d52a7f6c0e48",
    estado: "listo",
    diasAntes: 2,
    creado: "15:22:08",
    inicio: "15:22:13",
    fin: "15:22:28",
    dl: 1,
    nombre: "Reporte",
    archivo: "reporte",
    filtros: [
      { id: "D1-01", etiqueta: "Fecha de creación del reporte", texto: "01/12/2026 – 14/12/2026" },
      { id: "D1-02", etiqueta: "Estado del reporte", texto: "Válido" },
    ],
    registros: 19,
  }),
  trabajo({
    id: "2c86d1f0-a5b9-47e3-9d64-1f0b8a3c7e55",
    estado: "listo",
    diasAntes: 2,
    creado: "10:48:51",
    inicio: "10:48:56",
    fin: "10:49:11",
    dl: 8,
    nombre: "Formularios psicosociales",
    formulario: "Primer Contacto Psicosocial",
    archivo: "formulario_primer_contacto",
    filtros: [{ id: "D8-01", etiqueta: "Fecha de creación de la sesión", texto: "01/10/2026 – 15/12/2026" }],
    registros: 40,
  }),
  trabajo({
    id: "f03a9c58-6e21-4b7d-a4c0-7b19e5d3a862",
    estado: "fallido",
    diasAntes: 3,
    creado: "11:48:20",
    inicio: "11:48:25",
    fin: "11:48:47",
    dl: 5,
    nombre: "Remisiones a Psicosocial",
    archivo: "remisiones_psicosocial",
    filtros: [
      { id: "D5-01", etiqueta: "Fecha de la remisión", texto: "01/11/2026 – 15/12/2026" },
      { id: "D5-03", etiqueta: "Estado de la remisión", texto: "En gestión" },
    ],
    registros: 7,
  }),
  trabajo({
    id: "7be5140d-93fa-4c2e-8a6b-e0d4c91f3b17",
    estado: "listo",
    diasAntes: 4,
    creado: "17:30:02",
    inicio: "17:30:07",
    fin: "17:30:43",
    dl: 2,
    nombre: "Registro · Formulario 1",
    archivo: "registro_formulario1",
    todo: true,
    registros: 14168,
  }),
  trabajo({
    id: "c1d8a7e3-4f56-4093-b2a8-96e3f0b5d71c",
    estado: "expirado",
    diasAntes: 8,
    creado: "10:15:27",
    inicio: "10:15:32",
    fin: "10:15:48",
    dl: 9,
    nombre: "Medidas de emergencia concretas",
    archivo: "medidas_emergencia",
    filtros: [
      { id: "D9-01", etiqueta: "Fecha de creación de la medida", texto: "01/11/2026 – 10/12/2026" },
      { id: "D9-02", etiqueta: "Tipo de medida", texto: "Alojamiento" },
    ],
    registros: 15,
  }),
  trabajo({
    id: "94a60f2b-d3c8-4e71-a059-b8e12c7d4f36",
    estado: "expirado",
    diasAntes: 9,
    creado: "14:02:10",
    inicio: "14:02:15",
    fin: "14:02:30",
    dl: 4,
    nombre: "Seguimiento V.4",
    archivo: "seguimiento_v4",
    todo: true,
    registros: 174,
  }),
];
