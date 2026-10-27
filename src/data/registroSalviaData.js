// Datos de ejemplo para el Cabezote de búsqueda de "Registro SALVIA" — simula
// Registros de víctima ya existentes (con sus Casos y Borradores) para poder
// demostrar la detección de duplicidad sin conectar a ningún backend real.
// Ver MockUps Andres/Mockup_Reportes_Registro (1).html, R1 (línea 669).

export const REGISTROS_SALVIA_DEMO = [
  {
    uid: "reg-1",
    idRegistro: "REG-CC-7827642",
    estado: "Completo",
    nombres: "Andrea",
    apellidos: "Garavito Peña",
    docTipo: "Cédula de Ciudadanía",
    docNumero: "7827642",
    telefono: "327 631 9734",
    casos: [
      {
        id: "2026.09.11.047",
        estado: "Iniciado",
        creado: "11/09/2026",
        canal: "Línea 155",
        resumen: "Violencia física y psicológica · pareja actual · riesgo Alto",
        origenReporte: null,
      },
      {
        id: "2025.12.21.320",
        estado: "Cerrado",
        creado: "21/12/2025",
        canal: "Línea 155",
        resumen: "Violencia económica · expareja · cerrado por remisión completada",
        origenReporte: null,
      },
    ],
    borradores: [],
  },
  {
    uid: "reg-2",
    idRegistro: "REG-CC-1045678912",
    estado: "Completo",
    nombres: "Luz Marina",
    apellidos: "Cortés Rendón",
    docTipo: "Cédula de Ciudadanía",
    docNumero: "1045678912",
    telefono: "300 456 7891",
    casos: [
      {
        id: "2025.03.02.118",
        estado: "Cerrado",
        creado: "02/03/2025",
        canal: "Página web",
        resumen: "Violencia sexual · tercero reportante · derivado a Medidas de emergencia",
        origenReporte: "REP_20250301_77",
      },
    ],
    borradores: [],
  },
  {
    uid: "reg-3",
    idRegistro: null,
    estado: "Incompleto",
    nombres: "",
    apellidos: "",
    docTipo: "",
    docNumero: "",
    telefono: "315 220 9981",
    casos: [],
    borradores: [
      { borradorId: "2026.10.088", creado: "08/10/2026", canal: "Línea 155" },
    ],
  },
];

export function normalizarTexto(texto) {
  return (texto || "")
    .toString()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export function buscarRegistrosSalvia({ nombre, documento, telefono }) {
  const nombreNorm = normalizarTexto(nombre);
  const docNorm = normalizarTexto(documento);
  const telNorm = normalizarTexto(telefono);

  if (!nombreNorm && !docNorm && !telNorm) return [];

  return REGISTROS_SALVIA_DEMO.filter((r) => {
    const nombreCompleto = normalizarTexto(`${r.nombres} ${r.apellidos}`);
    const coincideNombre = nombreNorm && nombreCompleto.includes(nombreNorm);
    const coincideDoc = docNorm && normalizarTexto(r.docNumero).includes(docNorm);
    const coincideTel = telNorm && normalizarTexto(r.telefono).replace(/\s/g, "").includes(telNorm.replace(/\s/g, ""));
    return coincideNombre || coincideDoc || coincideTel;
  });
}
