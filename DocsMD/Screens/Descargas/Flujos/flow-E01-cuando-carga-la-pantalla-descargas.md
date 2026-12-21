# E-01 · Cuando carga la pantalla «Descargas»

> Entrada a `/descargas`. Pinta el marco de la pantalla (título, pestañas y contador), pide el
> catálogo al servidor y deja lista la pantalla para el paso 1 («Elige el descargable»). Todavía
> no hay descargable elegido: no se pide nada que dependa de uno.
>
> - Prototipo: `src/components/descargas/DescargasLayout.jsx` y `Descargas.jsx`.
> - Servidor: [E-14 · catálogo](flow-E14-cuando-recibe-la-solicitud-del-catalogo.md).
> - Especificación: §3.1 (pantalla), §5.5 y DEF-28 (API), DEF-10 (máximo de 3 descargas).
> - Lo que sigue: [E-02 · elegir un descargable](flow-E02-cuando-selecciona-un-descargable.md).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando carga la pantalla «Descargas»
   Tipo: Lifecycle
   Función(es): DescargasLayout() → Descargas()      (prototipo: src/components/descargas/)
   Código: E-01
   Prerequisito: sesión iniciada y rol con el permiso de descargas (ad o sv)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: la persona entra a /descargas: ítem «Descargas» del menú lateral, URL escrita,
               botón «Nueva descarga» (desde «Mis descargas», desde la página de progreso o
               desde el estado vacío), botón «Atrás» del navegador o recarga de la página.

INPUT: {
  ruta:    /descargas                      → router del front
  sesión:  cookie de sesión                → la valida el servidor en E-14
}

FRONTEND

PASO 1 — Pintar el marco de la pantalla (DescargasLayout)
  • Título «Descargas».
  • Pestañas «Nueva descarga» (/descargas) y «Mis descargas» (/descargas/mis-descargas).
  • Contador «Descargas en progreso: X de 3». Mientras no hay respuesta se muestra «…».
  • El estado de la pantalla arranca así:
      catalogo   = cargando
      dl         = null            // descargable elegido
      valores    = {}              // valor de cada filtro
      casillas   = { borradores: false, prueba: false }
      solicitud  = null            // ventana de confirmación cerrada
      enviando   = false           // protección contra doble clic (E-06)
  // El banner del mockup y el panel «Opciones de demostración» solo existen en el prototipo.

PASO 2 — Pedir el catálogo
  GET /api/v1/descargas/catalogo
  // Sin cuerpo ni parámetros: nada viaja en la URL.
  • Mientras responde: esqueleto de las 11 tarjetas del paso 1 y botones de la barra
    deshabilitados.
  → Ver flujo: E-14 · Cuando recibe la solicitud del catálogo

PASO 3 — Según la respuesta
  SI 200:
    → Guardar la respuesta en el estado de la pantalla:
        config      = { maximoEnProgreso, vigenciaDias, umbralArchivoGrande, hoy }
        cupo        = { enProgreso, maximo }
        descargables= los 11, cada uno con sus filtros, opciones, casilla y formularios
    → Pintar el paso 1: una tarjeta (radio) por descargable con su nombre, su descripción y
      «N registros» (campo registros). El descargable 8 muestra «298 sesiones (232 con
      formulario)» (campos sesiones y sesionesConFormulario).
    → Pintar el paso 2 con el texto «Los filtros se habilitan al elegir un descargable.»
    → Actualizar el contador del marco con cupo.enProgreso y config.maximoEnProgreso:
        rojo si enProgreso == maximo; ámbar si enProgreso == maximo − 1.
    → Pintar la barra de acciones con «Limpiar filtros», «Descargar todo» y «Descargar»,
      los dos últimos deshabilitados mientras no haya descargable elegido.
    → SI cupo.enProgreso >= cupo.maximo:
        → La barra muestra «Máximo alcanzado: 3 descargas en progreso.» y el enlace
          «Ver «Mis descargas»» (lleva a /descargas/mis-descargas).
        → «Descargar» y «Descargar todo» quedan deshabilitados aunque se elija un descargable.
    → SI NO: no hay mensaje de máximo.
    → CONTINÚA FLUJO GENERAL

  SI 401:
    → La sesión venció: ir a la pantalla de inicio de sesión y volver a /descargas al ingresar.
    → TERMINAR ejecución

  SI otro error (5xx o sin conexión):
    → Mostrar el bloque «No pudimos cargar los descargables.» con el botón «Reintentar».
    → «Reintentar» repite el PASO 2.
    → TERMINAR ejecución

PASO 4 — Esperar a que la persona elija
  → La pantalla queda en reposo hasta que ocurra E-02 (elegir un descargable) o la persona
    cambie de pestaña o de pantalla.
  → Ver flujo: E-02 · Cuando selecciona un descargable

→ FIN EJECUCIÓN ✓
```

## Qué se construye y qué no

| Del prototipo | En la plataforma |
| :--- | :--- |
| Datos de `src/data/descargasData.js` (generados desde la especificación) | Vienen del catálogo (E-14), con la misma forma de datos. |
| Contador calculado en el navegador | Viene de `cupo` (catálogo y lista). |
| Banner del mockup, «Opciones de demostración», «Atajos de rango» | No se construyen (solo existen en el prototipo). |

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Distinguir «sin sesión» de «sin permiso». Hoy `CheckPermission` responde 401 en ambos casos; el front necesita saber cuál es para no mandar a iniciar sesión a quien ya la tiene. Propuesta: 403 para la falta de permiso y el mensaje «No tienes permiso para descargar datos». | PASO 3 |
| Texto del estado de carga y del error del catálogo: no están en el prototipo (los de este flujo son propuestos). | PASO 2 y 3 |
| Si la persona entra con el máximo de descargas, el prototipo la deja configurar filtros y solo bloquea los botones. Confirmar que es lo deseado. | PASO 3 |
| Pestaña abierta mucho tiempo: los conteos por opción del catálogo pueden quedar viejos. Propuesta: no recargar; el conteo exacto se pide de nuevo en E-15. | PASO 3 |
| Tiempo de la primera respuesta del catálogo (≈ 69 filtros con conteo por opción): caché y precálculo en el servidor (ver E-14). | PASO 2 |
