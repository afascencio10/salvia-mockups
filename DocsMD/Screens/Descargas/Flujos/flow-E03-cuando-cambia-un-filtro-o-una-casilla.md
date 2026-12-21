# E-03 · Cuando cambia un filtro o una casilla

> Cualquier cambio en los valores de los filtros: se valida, se limpian las opciones ligadas a
> una casilla, se actualizan los chips «Filtros activos» y se vuelve a contar los registros.
>
> - Prototipo: `cambiarValor(idFiltro, valor)`, `cambiarCasilla(clave, marcada)` y
>   `limpiarFiltros()` en `Descargas.jsx`; `validar`, `erroresRango`, `filtroActivo`,
>   `limpiarOpcionesLigadas` y `textoFiltro` en `descargasLogica.js`; controles en
>   `FiltroControles.jsx`.
> - Servidor: [E-15 · conteo](flow-E15-cuando-recibe-la-solicitud-de-conteo.md), que repite las
>   mismas validaciones (DEF-38).
> - Especificación: §3.1 (paso 2), §3.4, §8.1 (reglas 3, 4, 7, 12 y 21), DEF-13.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando cambia un filtro o una casilla
   Tipo: User Interaction
   Función(es): cambiarValor() · cambiarCasilla() · limpiarFiltros()   (Descargas.jsx)
   Código: E-03
   Prerequisito: E-02 (hay un descargable elegido)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por (todos terminan cambiando los valores de la pantalla):
  a) la persona cambia el control de un filtro            → cambiarValor(id, valor)
  b) marca o desmarca una casilla                          → cambiarCasilla(clave, marcada)
  c) pulsa la «×» de una etiqueta de «Filtros activos»     → cambiarValor(id, valorInicial(f))
     (si la etiqueta es la de una casilla                  → cambiarCasilla(clave, false))
  d) pulsa «Limpiar filtros»                               → limpiarFiltros()

INPUT: {
  idFiltro, valor:  el filtro cambiado y su valor nuevo        → control (caso a y c)
  clave, marcada:   la casilla y su estado nuevo               → casilla (caso b y c)
  valores, casillas: estado actual de la pantalla              → guardado en E-02
}

FRONTEND

PASO 1 — Aplicar el cambio al estado
  SEGÚN el origen:
    CASO a (control): valores[idFiltro] = valor
        rango    { desde, hasta }  dos fechas ISO AAAA-MM-DD; "" = sin límite
        multi    lista de opciones marcadas (O entre ellas); «(Sin dato)» es una opción más
        busqueda lista de opciones elegidas con un buscador que ignora tildes y mayúsculas
        unica    una opción o ""
        sino     "todos" | "si" | "no"
        cascada  { dep, muns }: al cambiar el departamento, muns = []
    CASO b (casilla): casillas[clave] = marcada
        → valores = limpiarOpcionesLigadas(dl, valores, casillas)
          // Quita de los filtros las opciones que solo valen con la casilla marcada:
          // «Borrador» (D3-02, casilla «Incluir borradores») y «seed-rme» (D6-06, casilla
          // «Incluir datos de prueba»). Esas opciones salen deshabilitadas mientras la casilla
          // esté desmarcada.
    CASO c (×): igual que a) con el valor inicial del filtro, o que b) con marcada = false
    CASO d (Limpiar filtros):
        valores = valoresIniciales(dl)      // último mes en el rango obligatorio (E-02, PASO 2)
        casillas = { borradores: false, prueba: false }
        // En el descargable 8 el tipo de formulario vuelve a «sin elegir».

PASO 2 — Recalcular los chips «Filtros activos»
  chips = filtros que no son obligatorios y están activos (filtroActivo) + el de la casilla
          marcada, si hay una.
  // Un filtro está activo cuando: rango con «desde» o «hasta»; lista no vacía; unica distinta
  // de ""; sino distinto de "todos"; cascada con departamento.
  // El texto de cada chip es textoFiltro(f, valor): rango «dd/mm/aaaa – dd/mm/aaaa»; listas
  // unidas con «, »; sino «Sí» o «No»; cascada «Departamento (todos los municipios)» o
  // «Departamento · municipios».
  SI no hay chips:
    → Mostrar «ninguno (además del rango de fechas)».

PASO 3 — Validar
  errores = validar(dl, valores)
  Validar formulario:
    • rango obligatorio: faltan las dos fechas   → «Elige el rango de fechas: es obligatorio.»
    • rango obligatorio: falta «Desde»           → «Falta la fecha «Desde».»
    • rango obligatorio: falta «Hasta»           → «Falta la fecha «Hasta».»
    • desde posterior a hasta                    → «La fecha «Desde» no puede ser posterior a
                                                    «Hasta».»
    • «Hasta» posterior a hoy                    → «La fecha «Hasta» no puede ser posterior a hoy
                                                    (dd/mm/aaaa).»
    • «Desde» posterior a hoy                    → «La fecha «Desde» no puede ser posterior a hoy
                                                    (dd/mm/aaaa).»
    • D8-02 (solo descargable 8)                 → «Elige el tipo de formulario: es obligatorio y
                                                    define el archivo.»
    • los rangos opcionales aplican las mismas reglas de orden y de hoy, sin ser obligatorios
    • los demás controles no tienen errores (solo se puede elegir lo que existe)

  SI hay errores:
    → Mostrar el mensaje debajo del filtro afectado.
    → La barra de acciones muestra el primer mensaje como motivo («Descargar» deshabilitado).
    → «Descargar todo» solo se deshabilita por el D8-02 (validarTodo): el rango no cuenta.
    → No se pide el conteo y la barra deja de mostrar «≈ N».
    → TERMINAR ejecución

  SI NO hay errores:
    → CONTINÚA FLUJO GENERAL

PASO 4 — Esperar a que la persona termine de cambiar (retraso)
  → Esperar 400 ms sin nuevos cambios antes de pedir el conteo.
  → Cada cambio nuevo reinicia la espera.

PASO 5 — Pedir el conteo
  POST /api/v1/descargas/conteo
  {
    "descargable": dl,        // estado: descargable elegido
    "todo":        false,
    "filtros":     valores,   // estado: solo los filtros activos (los vacíos no se envían)
    "casillas":    casillas   // estado: { borradores, prueba }
  }
  • Antes de enviar: cancelar la petición de conteo anterior que siga en vuelo
    (AbortController) y numerar la nueva; solo se pinta la respuesta de la última.
  • Mientras responde: la barra muestra «Calculando…» en lugar de «≈ N».
  → Ver flujo: E-15 · Cuando recibe la solicitud de conteo

PASO 6 — Pintar el resultado
  SI 200 con registros > 0:
    → «Registros esperados con estos filtros ≈ N».
    → Actualizar el cupo del marco con cupo.enProgreso (lo devuelve el conteo).
    → CONTINÚA FLUJO GENERAL
  SI 200 con registros == 0:
    → La barra muestra el aviso «Con estos filtros no hay registros. Amplía el rango de fechas,
      quita algún filtro o usa «Descargar todo».»
    → «Descargar» sigue habilitado: la ventana de confirmación dirá que no hay registros (E-04).
  SI 400:
    → Mostrar los mensajes de cada filtro de «campos» (el servidor repite la validación).
  SI 401:
    → Ir al inicio de sesión (se pierden los filtros; ver GAPS).
  SI error de red, 5xx o tiempo agotado:
    → La barra muestra «No pudimos calcular los registros esperados.» con el botón «Reintentar»
      (repite el PASO 5). Los botones «Descargar» y «Descargar todo» siguen habilitados porque el
      número es solo informativo; el conteo exacto se vuelve a pedir en E-04.

PASO 7 — Estado del máximo de descargas
  SI cupo.enProgreso >= cupo.maximo:
    → La barra muestra «Máximo alcanzado: 3 descargas en progreso.» y el enlace «Ver «Mis
      descargas»»; los dos botones de descarga quedan deshabilitados.
  SI NO:
    → Los botones se habilitan según los errores de los PASOS 3 y 6.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Espera antes de pedir el conteo (se propone 400 ms) y tiempo máximo de la petición. | PASO 4 y 5 |
| Textos «Calculando…» y «No pudimos calcular los registros esperados.»: no están en el prototipo. | PASO 5 y 6 |
| El prototipo calcula el número en el navegador con cada cambio; la plataforma hace una petición por cambio de valor. Cuidado con el costo en la base (pool de 2 conexiones): ver E-15 (cancelar al desconectarse, tiempo máximo y límite de conteos simultáneos por persona). | PASO 5 |
| Con la sesión vencida (401) se perderían los filtros elegidos. Propuesta: guardar el borrador de filtros en `sessionStorage` y restaurarlo al volver. | PASO 6 |
| El buscador de las listas largas (control `busqueda`, p. ej. entidades): ¿se filtra en el navegador con todas las opciones del catálogo o se consulta al servidor? El prototipo filtra en el navegador. | PASO 1 |
| Los «Atajos de rango» del prototipo («Último mes», «Últimos 3 meses», «Últimos 6 meses» y «Este año») no están en la especificación; no se construyen salvo decisión de producto. | PASO 1 |
