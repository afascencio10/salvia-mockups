# E-05 · Cuando cierra la ventana de confirmación

> La persona se arrepiente o quiere cambiar los filtros: la ventana se cierra y la pantalla queda
> exactamente como estaba. No se llama a ninguna API ni se crea nada.
>
> - Prototipo: `onCancelar` en `ModalConfirmacion.jsx` (que ejecuta `setSolicitud(null)` en
>   `Descargas.jsx`).
> - Especificación: §3.1 (paso 4).
> - Antes: [E-04](flow-E04-cuando-presiona-descargar-o-descargar-todo.md).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando cierra la ventana de confirmación
   Tipo: User Interaction
   Función(es): onCancelar() → setSolicitud(null)      (ModalConfirmacion.jsx / Descargas.jsx)
   Código: E-05
   Prerequisito: E-04 (ventana abierta)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: botón «Cancelar», tecla Escape, clic en el fondo oscuro de la ventana, o el
               botón «Volver a los filtros» de la variante «No hay registros con estos filtros».

INPUT: {
  origen:  cancelar | escape | fondo | volver     → control que se usó
  estado:  solicitud, enviando                     → estado de la pantalla (E-04 y E-06)
}

FRONTEND

PASO 1 — Verificar que se puede cerrar
  SI enviando == true (la confirmación de E-06 está en vuelo):
    → No cerrar. «Cancelar» y Escape quedan deshabilitados mientras se crea la descarga, porque
      el trabajo ya podría existir en el servidor.
    → TERMINAR ejecución

  SI enviando == false:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Cancelar el conteo pendiente
  SI el conteo de E-04 (PASO 3) sigue en vuelo:
    → Abortar la petición (AbortController) y descartar su respuesta.
  SI NO:
    → Nada que cancelar.

PASO 3 — Cerrar la ventana
  solicitud = null
  // Escape se maneja con stopPropagation: no cierra nada más de la pantalla.
  // Con el clic en el fondo se evita el desenfoque (preventDefault) para poder devolver el foco.

PASO 4 — Devolver el foco
  → El foco vuelve al elemento que lo tenía antes de abrir la ventana («Descargar» o
    «Descargar todo»).

PASO 5 — Conservar el estado de la pantalla
  → descargable, filtros, casillas y chips quedan tal cual.
  → La barra de acciones sigue mostrando el último «≈ N».
  → No se llama a ninguna API y no se crea ningún trabajo.

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Mientras la confirmación está en vuelo, el prototipo no tiene ese estado (crea el trabajo al instante). La deshabilitación de «Cancelar» y Escape es una propuesta de este flujo. | PASO 1 |
