# E-10 · Cuando cambia la visibilidad de la pestaña

> La persona cambia de pestaña, minimiza el navegador o vuelve a la pantalla. Mientras la
> pestaña está oculta el sondeo no consulta (no tiene sentido gastar peticiones que nadie ve);
> al volver, consulta de inmediato.
>
> - Prototipo: `alCambiarVisibilidad()` en `crearSondeo` (`sondeoDescarga.js`).
> - La consulta es el
>   [sub-flujo A de E-07](flow-E07-cuando-carga-la-pantalla-de-progreso.md).
> - Especificación: DEF-39 («con la pestaña oculta no consulta; al volver, consulta de
>   inmediato»).

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando cambia la visibilidad de la pestaña
   Tipo: Lifecycle
   Función(es): alCambiarVisibilidad()      (listener de document «visibilitychange»)
   Código: E-10
   Prerequisito: E-07 (sondeo iniciado; el listener se registra en iniciar())
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: el navegador, cuando document.visibilityState pasa de «visible» a «hidden» o al
               revés (otra pestaña, ventana minimizada, bloqueo de pantalla).

INPUT: {
  visibilidad:  document.visibilityState        → navegador
  estado:       vivo, activo                    → estado interno del sondeo
}

FRONTEND

PASO 1 — Verificar que el sondeo sigue vivo
  SI vivo == false:
    → No hacer nada.
    → TERMINAR ejecución

  SI vivo == true:
    → CONTINÚA FLUJO GENERAL

PASO 2 — Según la nueva visibilidad
  SEGÚN document.visibilityState:

  CASO "hidden" (la pestaña pasó a segundo plano):
    → Cancelar el temporizador pendiente.
    → SI activo == true (la descarga sigue en cola o en ejecución):
        Publicar { pausada: true, proxima: null }
        // El indicador pasa a «En pausa: esta pestaña está en segundo plano. Al volver se
        // actualiza al instante.»
    → SI activo == false (ya terminó o no existe): no hay nada que pausar.
    // Si hay una consulta en vuelo, termina normalmente; al terminar, el sub-flujo A ve que la
    // pestaña está oculta y no programa otra (E-07, A10).
    → TERMINAR ejecución

  CASO "visible" (la persona volvió):
    → SI activo == true:
        Consultar ahora → Ver flujo: E-07 · SUB-FLUJO A «Consultar y publicar»
        // Publica pausada = false. Si ya hay una consulta en vuelo, queda como pendiente y se
        // lanza otra al terminar (no se encima). Después sigue el ciclo normal de 3 s (E-08).
    → SI activo == false:
        → No se consulta: el estado ya es final.
    → TERMINAR ejecución

→ FIN EJECUCIÓN ✓
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Si la pestaña estuvo oculta mucho tiempo y la sesión venció, la consulta al volver responde 401: se pide ingresar de nuevo y se regresa a esta dirección (mismo pendiente de 401 de E-07). | CASO «visible» |
| Algunos navegadores de escritorio no cambian `visibilityState` al tapar la ventana con otra; en ese caso el sondeo sigue consultando cada 3 s. No es un problema funcional. | PASO 2 |
