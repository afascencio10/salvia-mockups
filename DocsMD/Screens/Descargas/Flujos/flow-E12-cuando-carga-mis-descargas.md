# E-12 · Cuando carga «Mis descargas»

> Entrada a `/descargas/mis-descargas`: la lista de las solicitudes de la persona, de la más
> reciente a la más antigua. El mismo manejador se usa al cambiar de página y al reintentar
> después de un error.
>
> - Prototipo: `MisDescargas.jsx` (tabla), `DescargasLayout.jsx` (pestañas y contador «Descargas
>   en progreso»), `BadgeEstado.jsx`. Los datos del prototipo viven en el navegador
>   (`descargasTrabajos.js`); en la plataforma salen de E-19.
> - Servidor: [E-19 · consulta de la lista](flow-E19-cuando-recibe-la-consulta-de-la-lista.md).
> - Especificación: §3.3, DEC-05, DEC-12, DEC-18, DEF-10.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando carga «Mis descargas»
   Tipo: Lifecycle
   Función(es): MisDescargas() → cargarPagina(pagina)         (cargarPagina es nueva)
   Código: E-12
   Prerequisito: sesión iniciada con el permiso de descargas
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por:
  a) La persona entra a /descargas/mis-descargas (pestaña «Mis descargas»).
  b) La persona cambia de página con la paginación (propuesta, ver GAPS) → mismo manejador con
     otro número de página.
  c) La persona presiona «Reintentar» después de un error de carga.

INPUT: {
  pagina:     número de página, empieza en 1               → parámetro ?pagina de la URL
  porPagina:  filas por página (propuesta: 20)             → constante de la pantalla
}

FRONTEND

PASO 1 — Mostrar «cargando»
  estado = "cargando"
  → Filas de esqueleto en la tabla (si ya había filas de otra página, se dejan atenuadas).
  → El título «Mis solicitudes» y el contador se mantienen.

PASO 2 — Pedir la página
  GET /api/v1/descargas?pagina={pagina}&por_pagina={porPagina}
  // pagina y por_pagina son números; no hay datos personales en la URL.
  // Si hay una petición anterior de esta pantalla en vuelo, se cancela (AbortController).
  → Ver flujo: E-19 · Cuando recibe la consulta de la lista

PASO 3 — Según la respuesta
  SEGÚN el resultado:

  CASO 200 { items, total, pagina, porPagina, cupo }:
    → Contador: «En progreso: {cupo.enProgreso} de {cupo.maximo}». El marco también actualiza
      «Descargas en progreso: X de 3».
    SI total == 0:
      → Estado vacío: «Aún no has pedido descargas.» y «Cuando confirmes una, aparecerá aquí
        con su estado.» con el botón «Nueva descarga» (a /descargas). Sin paginación.
    SI total > 0 pero items está vacío (la página pedida está más allá de la última):
      → Pedir la última página: pagina = ceil(total / porPagina) y volver al PASO 2.
    SI items tiene filas:
      → Pintar la tabla (PASO 4) y la paginación (PASO 5).

  CASO 401:
    → Ir al inicio de sesión (vuelve a «Mis descargas» al ingresar).

  CASO error de red o 5xx:
    → «No pudimos cargar tus descargas.» con el botón «Reintentar» (vuelve al PASO 1).
    → Si ya había filas de una carga anterior, se conservan debajo del aviso.

PASO 4 — Pintar cada fila (items, ya ordenados de la más reciente a la más antigua)
  Columnas, en este orden:
    «Fecha de solicitud»   → requestedAt: DD/MM/AAAA HH:MM, hora de Colombia
    «Descargable»          → nombre; en el descargable 8, debajo, el formulario
    «Filtros»              → resumen corto (regla abajo)
    «Estado»               → etiqueta: «En cola», «En ejecución», «Listo», «Fallido», «Expirado»
    «Registros y tamaño»   → «{N} filas · {tamaño}» si está listo; «—» en los demás
    «Disponible hasta»     → fecha DD/MM/AAAA de vencimiento, o «—»
    «Acciones»             → «Ver progreso» y, solo si está listo, «Descargar»

  Resumen corto de «Filtros» (lista = un texto «{etiqueta}: {texto}» por filtro + cada casilla):
    SI todo == true:           «Descargar todo»
    SI la lista está vacía:    «Sin filtros»
    SI hay un solo elemento:   ese elemento
    SI hay más:                el primero + « (+{n − 1})»

  Acciones de la fila:
    «Ver progreso»  → enlace a /descargas/{id}  → Ver flujo: E-07 · Cuando carga la pantalla de
                      progreso
    «Descargar»     → solo estado «listo». aria-label «Descargar {nombreArchivo}».
                      → Ver flujo: E-13 · Cuando presiona «Descargar» en una fila
    // No existe «Ejecutar de nuevo» (DEC-18): lo fallido o expirado se pide otra vez desde
    // «Descargas».

PASO 5 — Paginación (propuesta)
  SI totalPaginas > 1 (totalPaginas = ceil(total / porPagina)):
    → Mostrar «Página {pagina} de {totalPaginas}», «Anterior» y «Siguiente» (deshabilitados en
      los extremos). Al usarlos: pagina cambia y se vuelve a este flujo desde el PASO 1.
  SI NO:
    → No se muestra.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Paginación: la especificación dice «con paginación» (§3.3) pero no define el tamaño ni el control. El prototipo muestra todo. Propuesta: 20 por página, «Anterior» / «Siguiente», máximo 100 por petición (E-19). | PASO 2 y 5 |
| Actualización automática: la lista no se refresca sola; un trabajo «En ejecución» muestra el estado de cuando se cargó. Opciones: (a) nada en v1: se entra a «Ver progreso» para el detalle; (b) refrescar al volver a enfocar la pestaña; (c) sondeo cada 10–15 s mientras haya filas en progreso. Propuesta: (a) más (b). | PASO 3 |
| «Disponible hasta»: §3.3 dice «fecha y hora de vencimiento»; el prototipo muestra solo la fecha. Se propone mostrar solo la fecha en la lista y la fecha con hora en el detalle (E-07). | PASO 4 |
| El estado «Expirado» puede aparecer en la lista aunque el trabajo siga «listo» en la tabla: E-19 lo calcula al consultar (vencimiento pasado o archivo ausente). | PASO 4 |
| Textos «No pudimos cargar tus descargas.» y «Reintentar», el control de paginación y el estado «cargando» no existen en el prototipo; son propuesta de este flujo. | PASO 1, 3 y 5 |
| Solo del prototipo (se quitan): la nota «Datos de demostración…», el aviso «Descarga simulada…» y las «Opciones de demostración» para vaciar o restaurar el historial. | PASO 4 |
