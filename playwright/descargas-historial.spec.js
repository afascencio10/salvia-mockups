// Pantalla «Descargas» — «Mis descargas» con el historial de ejemplo.
//   · arranca con datos: 8 solicitudes de días anteriores (5 listas, 1 fallida y 2 expiradas), ninguna en progreso
//   · solo se puede descargar (simulado): «Descargar» en las listas y ningún «Ejecutar de nuevo» en toda la pantalla
//   · «Ver progreso» abre la página de cada solicitud con el mensaje de su estado
//   · lo nuevo se suma arriba y todo se conserva al recargar; el panel de demostración vacía o restaura el historial
//
// Las filas esperadas están escritas a mano (no se calculan con el código de la pantalla); además se comprueba que el
// historial sea coherente con el catálogo de descargables y filtros de src/data/descargasData.js.
//
// Ejecutar:  npx playwright test playwright/descargas-historial.spec.js --trace off
import { HISTORIAL_DEMO } from "../src/data/descargasHistorialDemo.js";
import { CORREO_NOTIFICACION } from "../src/components/descargas/descargasSimulacion.js";
import { FORMULARIOS_PSICOSOCIALES, UMBRAL_ARCHIVO_GRANDE, VIGENCIA_DIAS } from "../src/data/descargasData.js";
import { HOY, abrirDemo, abrirDescargas, descargable, elegirDescargable, esperadoTodo, expect, filtrosDe, fmtFecha, test } from "./descargas-helpers.js";

// Con `historialDemo: true` no se escribe nada en el almacenamiento: la pantalla arranca como la verá el equipo de Salvia.
test.use({ historialDemo: true, locale: "es-CO" });

const UUID = /\/descargas\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const idDeLaUrl = (page) => new URL(page.url()).pathname.split("/").pop();
const contador = (page) => page.getByTestId("contador-progreso");
const filas = (page) => page.getByTestId("fila-trabajo");
const fila = (page, id) => page.locator(`[data-trabajo="${id}"]`);

async function abrirMisDescargas(page) {
  await page.goto("/descargas/mis-descargas");
  await expect(page.getByTestId("mis-descargas")).toBeVisible();
}

// Pide y confirma «Descargar todo» del descargable `id`; deja la página en la URL de esa descarga.
async function pedirDescargaTodo(page, id) {
  await elegirDescargable(page, id);
  await page.getByTestId("btn-descargar-todo").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByTestId("btn-confirmar").click();
  await expect(page).toHaveURL(UUID);
  return idDeLaUrl(page);
}

// Lo que debe verse en cada fila, de la más reciente a la más antigua. Las cifras salen de la tabla de datos de
// demostración y del tamaño aproximado (≈ 1,4 KB por fila); las fechas, de «hoy» simulado (18/12/2026).
const ESPERADO = [
  {
    id: "5d0c7e4a-1b3f-4a86-9e27-c48f6a1b2d93",
    fecha: "17/12/2026 16:42",
    nombre: "Registro · Formulario 2",
    filtros: "Fecha de creación del caso: 17/11/2026 – 17/12/2026 (+1)",
    estado: "Listo",
    registros: "315 filas · 441 KB",
    hasta: "22/12/2026",
    archivo: "registro_formulario2_20261217_164210.csv",
  },
  {
    id: "a91f3b6c-72e4-4d18-b5a0-3e6c9d84f201",
    fecha: "17/12/2026 09:05",
    nombre: "Notificaciones",
    filtros: "Descargar todo",
    estado: "Listo",
    registros: "235 filas · 329 KB",
    hasta: "22/12/2026",
    archivo: "notificaciones_20261217_090533.csv",
  },
  {
    id: "e47b2a95-0c6d-4f3a-8b19-d52a7f6c0e48",
    fecha: "16/12/2026 15:22",
    nombre: "Reporte",
    filtros: "Fecha de creación del reporte: 01/12/2026 – 14/12/2026 (+1)",
    estado: "Listo",
    registros: "19 filas · 27 KB",
    hasta: "21/12/2026",
    archivo: "reporte_20261216_152208.csv",
  },
  {
    id: "2c86d1f0-a5b9-47e3-9d64-1f0b8a3c7e55",
    fecha: "16/12/2026 10:48",
    nombre: "Formularios psicosociales",
    formulario: "Primer Contacto Psicosocial",
    filtros: "Fecha de creación de la sesión: 01/10/2026 – 15/12/2026",
    estado: "Listo",
    registros: "40 filas · 56 KB",
    hasta: "21/12/2026",
    archivo: "formulario_primer_contacto_20261216_104851.csv",
  },
  {
    id: "f03a9c58-6e21-4b7d-a4c0-7b19e5d3a862",
    fecha: "15/12/2026 11:48",
    nombre: "Remisiones a Psicosocial",
    filtros: "Fecha de la remisión: 01/11/2026 – 15/12/2026 (+1)",
    estado: "Fallido",
    registros: "—",
    hasta: "—",
  },
  {
    id: "7be5140d-93fa-4c2e-8a6b-e0d4c91f3b17",
    fecha: "14/12/2026 17:30",
    nombre: "Registro · Formulario 1",
    filtros: "Descargar todo",
    estado: "Listo",
    registros: "14.168 filas · 19,4 MB",
    hasta: "19/12/2026",
    archivo: "registro_formulario1_20261214_173002.csv",
  },
  {
    id: "c1d8a7e3-4f56-4093-b2a8-96e3f0b5d71c",
    fecha: "10/12/2026 10:15",
    nombre: "Medidas de emergencia concretas",
    filtros: "Fecha de creación de la medida: 01/11/2026 – 10/12/2026 (+1)",
    estado: "Expirado",
    registros: "—",
    hasta: "15/12/2026",
  },
  {
    id: "94a60f2b-d3c8-4e71-a059-b8e12c7d4f36",
    fecha: "09/12/2026 14:02",
    nombre: "Seguimiento V.4",
    filtros: "Descargar todo",
    estado: "Expirado",
    registros: "—",
    hasta: "14/12/2026",
  },
];

const LISTAS = ESPERADO.filter((e) => e.estado === "Listo");

// ═══════════════════════════════════════════════════════════════════════════
// 1 · Arranque con datos
// ═══════════════════════════════════════════════════════════════════════════
test.describe("«Mis descargas» · historial de ejemplo", () => {
  test("arranca con 8 solicitudes de días anteriores, la más reciente primero y ninguna en progreso", async ({ page }) => {
    await abrirMisDescargas(page);

    await expect(page.getByTestId("mis-descargas-vacio")).toHaveCount(0);
    await expect(filas(page)).toHaveCount(ESPERADO.length);
    expect(await filas(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-trabajo")))).toEqual(ESPERADO.map((e) => e.id));

    // Nada en progreso: el cupo arranca libre y no aparece el aviso del límite.
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 0 de 3");
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");
    await expect(page.getByTestId("banner-limite")).toHaveCount(0);
    await expect(page.getByTestId("tab-mis-descargas")).toContainText(String(ESPERADO.length));

    // Estados del historial: 5 listas, 1 fallida y 2 expiradas; ninguna «En cola» ni «En ejecución».
    const estados = await page.getByTestId("estado-trabajo").allTextContents();
    expect(estados.map((e) => e.trim())).toEqual(ESPERADO.map((e) => e.estado));

    // Todas son de antes del «hoy» simulado y van de la más nueva a la más antigua.
    const fechas = await filas(page).evaluateAll((els) => els.map((e) => e.querySelector("td").textContent.trim()));
    const clave = (txt) => {
      const [d, m, a, hh, mm] = txt.match(/\d+/g);
      return `${a}-${m}-${d}T${hh}:${mm}`;
    };
    expect(fechas.map(clave)).toEqual([...fechas.map(clave)].sort().reverse());
    for (const f of fechas) expect(clave(f) < `${HOY}T00:00`, `${f} debe ser anterior a ${fmtFecha(HOY)}`).toBe(true);
  });

  test("cada fila muestra fecha, descargable, filtros, estado, registros y tamaño, y hasta cuándo está disponible", async ({ page }) => {
    await abrirMisDescargas(page);
    await expect(page.getByRole("columnheader")).toHaveText([
      "Fecha de solicitud",
      "Descargable",
      "Filtros",
      "Estado",
      "Registros y tamaño",
      "Disponible hasta",
      "Acciones",
    ]);

    for (const e of ESPERADO) {
      const f = fila(page, e.id);
      const celdas = f.locator("td");
      await expect(celdas.nth(0), e.id).toHaveText(e.fecha);
      await expect(celdas.nth(1), e.id).toContainText(e.nombre);
      if (e.formulario) await expect(celdas.nth(1), e.id).toContainText(e.formulario);
      await expect(celdas.nth(2), e.id).toHaveText(e.filtros);
      await expect(celdas.nth(3), e.id).toHaveText(e.estado);
      await expect(celdas.nth(4), e.id).toHaveText(e.registros);
      await expect(celdas.nth(5), e.id).toHaveText(e.hasta);
      await expect(f.getByTestId("ver-progreso"), e.id).toHaveAttribute("href", `/descargas/${e.id}`);
    }
  });

  test("la nota de la pantalla explica que son datos de demostración", async ({ page }) => {
    await abrirMisDescargas(page);
    const nota = page.getByTestId("mis-descargas-nota-demo");
    await expect(nota).toContainText("Datos de demostración");
    await expect(nota).toContainText("solicitudes de ejemplo de días anteriores");
    await expect(page.getByText("Vista preliminar")).toHaveCount(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 2 · Solo «Descargar»: nada de «Ejecutar de nuevo»
// ═══════════════════════════════════════════════════════════════════════════
test.describe("«Mis descargas» · acciones de la lista", () => {
  test("«Descargar» está activo solo en las solicitudes listas y no existe «Ejecutar de nuevo»", async ({ page }) => {
    await abrirMisDescargas(page);

    for (const e of ESPERADO) {
      const boton = fila(page, e.id).getByTestId("btn-descargar-fila");
      if (e.estado === "Listo") {
        await expect(boton, e.id).toBeVisible();
        await expect(boton, e.id).toBeEnabled();
        await expect(boton, e.id).toHaveText("Descargar");
        await expect(boton, e.id).toHaveAccessibleName(`Descargar ${e.archivo}`);
      } else {
        await expect(boton, `${e.id} (${e.estado}) no tiene archivo`).toHaveCount(0);
      }
      await expect(fila(page, e.id).getByTestId("ver-progreso"), e.id).toHaveText("Ver progreso");
    }
    await expect(page.getByTestId("btn-descargar-fila")).toHaveCount(LISTAS.length);

    // «Ejecutar de nuevo» no existe en ninguna parte de la pantalla (ni deshabilitado).
    await expect(page.getByText(/ejecutar(la)? de nuevo/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /ejecutar/i })).toHaveCount(0);
  });

  test("«Descargar» simula la descarga: avisa qué archivo se guardaría y no sale de la lista", async ({ page }) => {
    const descargasReales = [];
    page.on("download", (d) => descargasReales.push(d.suggestedFilename()));
    await abrirMisDescargas(page);
    await expect(page.getByTestId("aviso-descarga-lista")).toHaveCount(0);

    await fila(page, LISTAS[0].id).getByTestId("btn-descargar-fila").click();
    const aviso = page.getByTestId("aviso-descarga-lista");
    await expect(aviso).toBeVisible();
    await expect(aviso).toHaveAttribute("role", "status");
    await expect(aviso).toContainText("Descarga simulada");
    await expect(aviso).toContainText(`«${LISTAS[0].archivo}»`);
    await expect(aviso).toContainText(`(${LISTAS[0].registros})`);
    await expect(aviso).toContainText("Este mockup no genera ningún archivo.");
    await expect(page).toHaveURL(/\/descargas\/mis-descargas$/);

    // Otra descarga reemplaza el aviso (no se apilan).
    await fila(page, LISTAS[1].id).getByTestId("btn-descargar-fila").click();
    await expect(aviso).toHaveCount(1);
    await expect(aviso).toContainText(`«${LISTAS[1].archivo}»`);
    await expect(aviso).not.toContainText(LISTAS[0].archivo);

    // El archivo grande dice su tamaño en MB.
    const grande = LISTAS.find((e) => e.registros.includes("MB"));
    await fila(page, grande.id).getByTestId("btn-descargar-fila").click();
    await expect(aviso).toContainText("14.168 filas · 19,4 MB");

    await page.getByTestId("cerrar-aviso-descarga").click();
    await expect(page.getByTestId("aviso-descarga-lista")).toHaveCount(0);
    await expect(filas(page)).toHaveCount(ESPERADO.length);
    expect(descargasReales, "el mockup no debe descargar ningún archivo").toEqual([]);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 3 · «Ver progreso» de cada estado del historial
// ═══════════════════════════════════════════════════════════════════════════
test.describe("«Mis descargas» · «Ver progreso» de una solicitud del historial", () => {
  test("lista: ofrece descargar el archivo y muestra el correo al que se avisó", async ({ page }) => {
    const e = ESPERADO[0];
    await abrirMisDescargas(page);
    await fila(page, e.id).getByTestId("ver-progreso").click();

    await expect(page).toHaveURL(new RegExp(`/descargas/${e.id}$`));
    await expect(page.getByRole("heading", { name: "Tu archivo está listo" })).toBeVisible();
    await expect(page.getByTestId("estado-trabajo")).toHaveText("Listo");
    await expect(page.getByTestId("listo-archivo")).toHaveText(e.archivo);
    await expect(page.getByTestId("listo-detalle")).toHaveText("CSV · 315 registros · 441 KB");
    await expect(page.getByTestId("progreso-vigencia")).toContainText("22/12/2026");
    await expect(page.getByTestId("aviso-correo")).toHaveAttribute("data-situacion", "enviado");
    await expect(page.getByTestId("correo-notificacion")).toHaveText(CORREO_NOTIFICACION);
    await expect(page.getByTestId("indicador-sondeo")).toHaveAttribute("data-modo", "detenido");
    await expect(page.getByText(/ejecutar(la)? de nuevo/i)).toHaveCount(0);

    await page.getByTestId("btn-descargar-archivo").click();
    await expect(page.getByTestId("descarga-simulada")).toContainText(e.archivo);
  });

  test("fallida: dice que no se pudo generar y manda a hacer una solicitud nueva", async ({ page }) => {
    const e = ESPERADO.find((x) => x.estado === "Fallido");
    await abrirMisDescargas(page);
    await fila(page, e.id).getByTestId("ver-progreso").click();

    await expect(page.getByRole("heading", { name: "No se pudo generar el archivo" })).toBeVisible();
    await expect(page.getByTestId("estado-trabajo")).toHaveText("Fallido");
    await expect(page.getByTestId("progreso-descargable")).toHaveText(e.nombre);
    await expect(page.getByTestId("progreso-filtros")).toContainText("Fecha de la remisión: 01/11/2026 – 15/12/2026");
    await expect(page.getByTestId("progreso-filtros")).toContainText("Estado de la remisión: En gestión");
    await expect(page.getByTestId("aviso-correo")).toHaveCount(0);
    await expect(page.getByTestId("btn-descargar-archivo")).toHaveCount(0);
    await expect(page.getByText("Si todavía necesitas los datos, haz una solicitud nueva.")).toBeVisible();
    await expect(page.getByText(/ejecutar(la)? de nuevo/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /ejecutar/i })).toHaveCount(0);

    await page.getByTestId("btn-nueva-descarga").click();
    await expect(page).toHaveURL(/\/descargas$/);
    await expect(page.getByTestId("tab-nueva")).toHaveAttribute("aria-current", "page");
  });

  for (const e of ESPERADO.filter((x) => x.estado === "Expirado")) {
    test(`expirada (${e.nombre}): el archivo ya no está disponible y se pide otra descarga desde «Descargas»`, async ({ page }) => {
      await abrirMisDescargas(page);
      await fila(page, e.id).getByTestId("ver-progreso").click();

      await expect(page.getByRole("heading", { name: "El archivo ya no está disponible" })).toBeVisible();
      await expect(page.getByTestId("estado-trabajo")).toHaveText("Expirado");
      await expect(page.getByTestId("progreso-vigencia")).toContainText(`Venció el ${e.hasta}`);
      await expect(page.getByTestId("btn-descargar-archivo")).toHaveCount(0);
      await expect(page.getByText(`Los archivos se conservan ${VIGENCIA_DIAS} días. Si todavía necesitas los datos, haz una solicitud nueva.`)).toBeVisible();
      await expect(page.getByText(/ejecutar(la)? de nuevo/i)).toHaveCount(0);
      await expect(page.getByRole("button", { name: /ejecutar/i })).toHaveCount(0);

      await page.getByTestId("btn-nueva-descarga").click();
      await expect(page).toHaveURL(/\/descargas$/);
    });
  }
});

// ═══════════════════════════════════════════════════════════════════════════
// 4 · Lo nuevo se suma al historial y todo se conserva
// ═══════════════════════════════════════════════════════════════════════════
test.describe("«Mis descargas» · el historial convive con las descargas nuevas", () => {
  test("una descarga nueva aparece arriba, cuenta en el cupo y todo se conserva al recargar", async ({ page }) => {
    await abrirDescargas(page);
    const id = await pedirDescargaTodo(page, 7);
    await page.getByTestId("tab-mis-descargas").click();

    await expect(filas(page)).toHaveCount(ESPERADO.length + 1);
    expect(await filas(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-trabajo")))).toEqual([id, ...ESPERADO.map((e) => e.id)]);
    await expect(filas(page).first().getByTestId("estado-trabajo")).toHaveText("En cola");
    await expect(filas(page).first().getByTestId("btn-descargar-fila")).toHaveCount(0); // aún no hay archivo
    await expect(filas(page).first()).toContainText("18/12/2026"); // hoy simulado
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 1 de 3");
    await expect(page.getByTestId("tab-mis-descargas")).toContainText(String(ESPERADO.length + 1));

    // Al recargar, se conserva lo guardado: la descarga nueva y el historial, sin volver a sembrarlo.
    await page.reload();
    await expect(filas(page)).toHaveCount(ESPERADO.length + 1);
    expect(await filas(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-trabajo")))).toEqual([id, ...ESPERADO.map((e) => e.id)]);
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 1 de 3");
  });

  test("el historial no ocupa cupo: se pueden pedir 3 descargas seguidas y la cuarta queda bloqueada", async ({ page }) => {
    await abrirDescargas(page);
    for (const dl of [4, 7, 5]) {
      await expect(page.getByTestId("banner-limite")).toHaveCount(0);
      await page.getByTestId("tab-nueva").click();
      await pedirDescargaTodo(page, dl);
    }
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "3");
    await page.getByTestId("tab-mis-descargas").click();
    await expect(filas(page)).toHaveCount(ESPERADO.length + 3);
    await expect(page.getByTestId("banner-limite")).toBeVisible();
    await page.getByTestId("tab-nueva").click();
    await elegirDescargable(page, 3);
    await expect(page.getByTestId("btn-descargar-todo")).toBeDisabled();
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 5 · Panel de demostración: vaciar y restaurar
// ═══════════════════════════════════════════════════════════════════════════
test.describe("«Mis descargas» · vaciar y restaurar el historial desde las opciones de demostración", () => {
  test("«Vaciar» deja la lista sin solicitudes (también al recargar) y «Restaurar» devuelve el historial de ejemplo", async ({ page }) => {
    await abrirMisDescargas(page);
    await abrirDemo(page);
    await expect(page.getByTestId("demo-restaurar-historial")).toHaveText("Restaurar historial de ejemplo");
    await expect(page.getByTestId("demo-vaciar")).toHaveText("Vaciar «Mis descargas»");

    await page.getByTestId("demo-vaciar").click();
    await expect(page.getByTestId("mis-descargas-vacio")).toBeVisible();
    await expect(filas(page)).toHaveCount(0);
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 0 de 3");
    await expect(page.getByTestId("tab-mis-descargas")).toHaveText("Mis descargas"); // sin número: no hay solicitudes

    // Una lista vaciada a propósito se respeta: no se vuelve a llenar sola con el historial.
    await page.reload();
    await expect(page.getByTestId("mis-descargas-vacio")).toBeVisible();
    await expect(filas(page)).toHaveCount(0);

    await abrirDemo(page);
    await page.getByTestId("demo-restaurar-historial").click();
    await expect(page.getByTestId("mis-descargas-vacio")).toHaveCount(0);
    await expect(filas(page)).toHaveCount(ESPERADO.length);
    expect(await filas(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-trabajo")))).toEqual(ESPERADO.map((e) => e.id));
    await page.reload();
    await expect(filas(page)).toHaveCount(ESPERADO.length);
  });

  test("«Restaurar historial de ejemplo» descarta lo pedido durante la prueba y deja el contador en 0", async ({ page }) => {
    await abrirDescargas(page);
    await pedirDescargaTodo(page, 7);
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "1");

    await page.getByTestId("tab-mis-descargas").click();
    await expect(filas(page)).toHaveCount(ESPERADO.length + 1);
    await abrirDemo(page);
    await page.getByTestId("demo-restaurar-historial").click();

    await expect(filas(page)).toHaveCount(ESPERADO.length);
    expect(await filas(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-trabajo")))).toEqual(ESPERADO.map((e) => e.id));
    await expect(contador(page)).toHaveAttribute("data-en-progreso", "0");
    await expect(page.getByTestId("mis-descargas-cupo")).toHaveText("En progreso: 0 de 3");
  });

  test("si desaparece la solicitud descargada, el aviso de «Descargar» también", async ({ page }) => {
    await abrirMisDescargas(page);
    await fila(page, LISTAS[0].id).getByTestId("btn-descargar-fila").click();
    await expect(page.getByTestId("aviso-descarga-lista")).toBeVisible();
    await abrirDemo(page);
    await page.getByTestId("demo-vaciar").click();
    await expect(page.getByTestId("mis-descargas-vacio")).toBeVisible();
    await expect(page.getByTestId("aviso-descarga-lista")).toHaveCount(0);
  });
});

// ═══════════════════════════════════════════════════════════════════════════
// 6 · Coherencia del historial con el catálogo
// ═══════════════════════════════════════════════════════════════════════════
test.describe("Historial de ejemplo · coherencia con el catálogo de descargables", () => {
  const UUID_PURO = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  const dia = (iso) => iso.slice(0, 10);
  const sumarDias = (iso, n) => {
    const d = new Date(`${iso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };

  test("los datos usan nombres, archivos, filtros y cifras reales del catálogo", () => {
    expect(HISTORIAL_DEMO).toHaveLength(ESPERADO.length);
    expect(new Set(HISTORIAL_DEMO.map((t) => t.id)).size, "identificadores únicos").toBe(HISTORIAL_DEMO.length);

    for (const t of HISTORIAL_DEMO) {
      const s = t.solicitud;
      const d = descargable(s.dl);
      expect(t.id, "identificador con forma de UUID").toMatch(UUID_PURO);
      expect(d, `descargable ${s.dl} existe`).toBeTruthy();
      expect(s.nombre, `${t.id}: nombre`).toBe(d.nombre);
      expect(t.origen).toBe("persona");
      expect(["listo", "fallido", "expirado"], `${t.id}: solo estados terminados`).toContain(t.estado);

      // Archivo: «<base>_AAAAMMDD_HHMMSS.csv» con la fecha y la hora de la solicitud; en el 8 la base depende del tipo de formulario.
      const formulario = s.formulario ? FORMULARIOS_PSICOSOCIALES.find((f) => f.etiqueta === s.formulario) : null;
      if (s.dl === 8) expect(formulario, `${t.id}: tipo de formulario existente`).toBeTruthy();
      else expect(s.formulario, `${t.id}: solo el descargable 8 tiene tipo de formulario`).toBeNull();
      const base = s.dl === 8 ? formulario.archivo : d.archivo;
      const [fecha, hora] = t.creadoEn.split("T");
      expect(s.nombreArchivo, `${t.id}: nombre del archivo`).toBe(`${base}_${fecha.replaceAll("-", "")}_${hora.replaceAll(":", "")}.csv`);
      expect(s.patron).toBe(`${base}_AAAAMMDD_HHMMSS.csv`);

      // Filtros: existen en el catálogo del descargable, con su misma etiqueta, y el tipo de formulario no va como filtro.
      for (const x of s.filtros) {
        const f = filtrosDe(s.dl).find((y) => y.id === x.id);
        expect(f, `${t.id}: filtro ${x.id} existe en el descargable ${s.dl}`).toBeTruthy();
        expect(x.etiqueta, `${t.id}: etiqueta de ${x.id}`).toBe(f.etiqueta);
        expect(x.id).not.toBe("D8-02");
        if (f.control === "multi") expect(f.opciones.map((o) => o.etiqueta), `${t.id}: opción de ${x.id}`).toContain(x.texto);
        if (f.control === "rango") expect(x.texto).toMatch(/^\d{2}\/\d{2}\/\d{4} – \d{2}\/\d{2}\/\d{4}$/);
      }
      if (s.todo) expect(s.filtros, `${t.id}: «Descargar todo» no lleva filtros`).toEqual([]);
      else expect(s.filtros.length, `${t.id}: con filtros hay al menos el rango obligatorio`).toBeGreaterThan(0);

      // Cifras: «Descargar todo» trae todo lo del descargable; con filtros, no más que el total; «grande» según el umbral.
      const topeFiltrado = s.dl === 8 ? formulario.registros : d.total;
      if (s.todo) expect(s.registros, `${t.id}: registros de «Descargar todo»`).toBe(esperadoTodo(s.dl));
      else expect(s.registros).toBeLessThanOrEqual(topeFiltrado);
      expect(s.registros).toBeGreaterThan(0);
      expect(s.grande).toBe(s.registros > UMBRAL_ARCHIVO_GRANDE);
      expect(s.vacio).toBe(false);
    }
  });

  test("las fechas son del pasado, van de la más nueva a la más antigua y la vigencia es de 5 días desde que terminó", () => {
    const inicioHoy = Date.parse(`${HOY}T00:00:00`);
    let anterior = Infinity;
    for (const t of HISTORIAL_DEMO) {
      expect(t.creadoMs, `${t.id}: creadoMs corresponde a creadoEn`).toBe(Date.parse(t.creadoEn));
      expect(t.creadoMs, `${t.id}: anterior al «hoy» simulado`).toBeLessThan(inicioHoy);
      expect(t.creadoMs, `${t.id}: de más nueva a más antigua`).toBeLessThanOrEqual(anterior);
      anterior = t.creadoMs;

      expect(Date.parse(t.iniciadoEn)).toBeGreaterThanOrEqual(t.creadoMs);
      expect(Date.parse(t.terminadoEn)).toBeGreaterThan(Date.parse(t.iniciadoEn));

      if (t.estado === "fallido") {
        expect(t.venceEn, `${t.id}: una descarga fallida no tiene archivo ni vigencia`).toBeNull();
        expect(t.progreso).toBeLessThan(1);
      } else {
        expect(t.venceEn, `${t.id}: vigencia`).toBe(sumarDias(dia(t.terminadoEn), VIGENCIA_DIAS));
        expect(t.progreso).toBe(1);
        // «Listo» sigue disponible hoy; «Expirado» ya venció.
        if (t.estado === "listo") expect(t.venceEn >= HOY, `${t.id}: lista y vencida`).toBe(true);
        else expect(t.venceEn < HOY, `${t.id}: expirada pero vigente`).toBe(true);
      }
    }
    // Hay de los tres estados terminados, para poder revisar cada pantalla.
    expect(new Set(HISTORIAL_DEMO.map((t) => t.estado))).toEqual(new Set(["listo", "fallido", "expirado"]));
  });
});
