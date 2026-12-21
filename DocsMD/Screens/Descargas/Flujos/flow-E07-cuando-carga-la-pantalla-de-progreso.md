# E-07 · Cuando carga la pantalla de progreso

> Entrada a `/descargas/:id`, la dirección única de una descarga. Empieza a consultar el estado
> del trabajo (sondeo o *polling*) y pinta lo que corresponda: cargando, no existe, error, en
> cola, en ejecución, listo, fallido o expirado.
>
> Este flujo contiene el **sub-flujo A «Consultar y publicar»**, que usan también
> [E-08](flow-E08-cuando-vence-el-temporizador-de-consulta.md),
> [E-09](flow-E09-cuando-presiona-actualizar-ahora.md) y
> [E-10](flow-E10-cuando-cambia-la-visibilidad-de-la-pestana.md), y el **sub-flujo B «Qué muestra
> cada estado»**.
>
> - Prototipo: `DescargaProgreso.jsx`, `sondeoDescarga.js` (`crearSondeo`, `usePollingDescarga`),
>   `descargasApi.js` (`consultarDescarga`), `BadgeEstado.jsx`, `PasosDescarga.jsx`.
>   El panel «Opciones de demostración» (`PanelDemoSeguimiento.jsx`) es solo del prototipo.
> - Servidor: [E-17 · consulta de estado](flow-E17-cuando-recibe-la-consulta-de-estado.md).
> - Especificación: §3.2, §4.1, DEC-04, DEC-05, DEC-19, DEF-32, DEF-37 y DEF-39.

```text
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🟢 EVENTO: Cuando carga la pantalla de progreso
   Tipo: Lifecycle
   Función(es): DescargaProgreso() → SeguimientoDescarga({ id }) → usePollingDescarga(id)
                → crearSondeo(id).iniciar()                         (prototipo)
   Código: E-07
   Prerequisito: sesión iniciada; si no la hay, se pide ingresar y se vuelve a esta dirección
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Disparado por: la persona entra a /descargas/:id: al confirmar una descarga (E-06), con «Ver
               progreso» en «Mis descargas» (E-12), con el enlace del correo, con una dirección
               guardada o escrita, o al recargar. Si cambia el :id con la pantalla abierta, todo
               empieza de cero (key = id).

INPUT: {
  id:  identificador del trabajo (uuid)      → parte final de la URL
}

FRONTEND

PASO 1 — Dejar el estado del sondeo en blanco para este id
  fase = "cargando"        // cargando | ok | no-existe | error
  descarga = null, consultando = true, fallos = 0, error = null
  ultimaOk = null, proxima = null, pausada = false

PASO 2 — Pintar «cargando»
  → Esqueleto con el texto «Consultando el estado de la descarga…» (role status, aria-busy).

PASO 3 — Iniciar el sondeo (iniciar())
  • generacion += 1; vivo = true; activo = true; enVuelo = false; pendiente = false
  • Suscribirse al evento visibilitychange del documento (ver E-10).
  • Arrancar un reloj de 1 s que solo refresca los textos «hace N s» y «próxima consulta en
    N s»; no consulta nada.
  • Consultar ahora → SUB-FLUJO A

PASO 4 — Pintar según la fase que publique el sub-flujo A
  → Ver SUB-FLUJO B: Qué muestra cada estado

PASO 5 — Al salir de la pantalla (cambio de ruta o cierre de la pestaña)
  detener():
    • generacion += 1; vivo = false
    • Cancelar el temporizador pendiente y parar el reloj de 1 s.
    • Abortar la consulta en vuelo (AbortController).
    • Quitar el listener de visibilitychange.
  // Las respuestas que lleguen después ya no cuentan: se descartan por la generación.

→ FIN EJECUCIÓN ✓


┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO A: Consultar y publicar                           │
└─────────────────────────────────────────────────────────────┘
  Lo ejecutan E-07 (primera consulta), E-08 (temporizador), E-09 («Actualizar ahora» y
  «Reintentar ahora») y E-10 (la pestaña vuelve a ser visible).

  A1. SI vivo == false:
        → Salir.
  A2. Cancelar el temporizador pendiente, si lo hay.
  A3. SI la pestaña está oculta (document.visibilityState == "hidden"):
        → Publicar { pausada: true, proxima: null }
        → Salir (E-10 retoma al volver a ser visible)
      SI NO:
        → CONTINÚA en A4
  A4. SI hay una consulta en vuelo (enVuelo == true):
        → pendiente = true; salir. // Una consulta a la vez: nunca se encimen.
        // Al terminar la que está en vuelo se lanza otra (paso A9).
      SI NO:
        → CONTINÚA en A5
  A5. enVuelo = true; gen = generacion; crear un AbortController.
      Publicar { consultando: true, proxima: null, pausada: false }
  A6. Pedir el estado:
      GET /api/v1/descargas/{id}
      // Sin parámetros ni cuerpo. Credenciales de la sesión; sin caché del navegador.
      // El servidor responde solo si el trabajo es de quien consulta.
      → Ver flujo: E-17 · Cuando recibe la consulta de estado
  A7. SI vivo == false, o gen != generacion, o la consulta fue abortada:
        → Ignorar la respuesta y salir.
  A8. SEGÚN la respuesta:
      CASO 200 { estado, progreso, … }:
        → fallos = 0
        → activo = estado ∈ { "en_cola", "en_ejecucion" }
        → Publicar { fase: "ok", descarga, consultando: false, error: null, ultimaOk: ahora }
        → SI activo: programar la próxima consulta en 3 s (A10)
        → SI NO activo: parar el reloj de 1 s; no se vuelve a consultar.
      CASO 404 { error }:
        → activo = false; parar el reloj.
        → Publicar { fase: "no-existe", descarga: null, consultando: false, ultimaOk: ahora }
        // Es el mismo 404 si el trabajo no existe o si es de otra persona (DEC-05, DEF-32).
      CASO 401:
        → Ir al inicio de sesión y volver a esta dirección; detener el sondeo.
      CASO error de red, 5xx o tiempo agotado:
        → fallos += 1
        → espera = [3, 6, 12, 24, 30][min(fallos − 1, 4)] segundos   // el último se repite
        → Publicar { fase: (hay descarga previa ? "ok" : "error"), consultando: false,
                     fallos, error: { mensaje } }
        // Con datos previos se conservan en pantalla y aparece el aviso «No pudimos actualizar
        // el estado».
        → programar la próxima consulta en «espera» (A10)
  A9. (siempre, al terminar) SI gen == generacion:
        → enVuelo = false
        → SI pendiente == true y vivo == true: pendiente = false; volver a A1.
  A10. programar(ms):
        → Cancelar el temporizador pendiente.
        → SI la pestaña está oculta: Publicar { pausada: true, proxima: null }; no programar.
        → SI NO: Publicar { proxima: ahora + ms, pausada: false } y armar el temporizador.
        → Cuando vence: Ver flujo: E-08 · Cuando vence el temporizador de consulta
  → FIN SUB-FLUJO


┌─────────────────────────────────────────────────────────────┐
│  SUB-FLUJO B: Qué muestra cada estado                        │
└─────────────────────────────────────────────────────────────┘
  La pantalla se vuelve a pintar sola cada vez que el sondeo publica (el re-render es parte de
  este mismo flujo). Para lectores de pantalla, un texto oculto anuncia solo el estado: «Estado
  de la descarga: {etiqueta}.» (aria-live polite), de modo que no se repite con cada consulta.

  SEGÚN la fase publicada:

  CASO cargando:
    → Esqueleto «Consultando el estado de la descarga…».

  CASO no-existe:
    → Título «No encontramos esta descarga».
    → «Esta dirección no corresponde a ninguna descarga tuya: puede estar mal escrita o ser de
      otra persona (por seguridad no distinguimos los dos casos).»
    → «Dejamos de consultar: una dirección que no existe no cambia sola.»
    → Botones «Nueva descarga» (a /descargas) y «Ver «Mis descargas»».
    → No se muestra el detalle de la solicitud ni el indicador del sondeo.
    // La frase «Si la pediste en otra sesión de la demostración…» es solo del prototipo.

  CASO error (falló la primera consulta y aún no hay datos):
    → Título «No pudimos consultar el estado de la descarga» (alerta).
    → «Hubo un problema de conexión con el servidor. Tu descarga no se pierde: sigue en el
      servidor. Reintentamos automáticamente.»
    → «Consultando…» o «Intento N sin respuesta · próximo reintento en N s».
    → Botón «Reintentar ahora» (E-09), deshabilitado mientras consulta.

  CASO ok: se pinta según descarga.estado. En todos hay etiqueta (BadgeEstado: «En cola»,
  «En ejecución», «Listo», «Fallido», «Expirado»), título, detalle, barra, pasos, bloque del
  archivo, aviso del correo, indicador del sondeo, salidas y «Detalle de la solicitud».

    ▸ en_cola
        Título:   «Tu descarga está en cola»
        Detalle:  «Está esperando su turno y en unos segundos empezará a generarse. Puedes salir
                  de esta página: la dirección sigue activa.»
        Barra:    indeterminada: «Esperando turno…» · «Todavía no empieza a escribirse el
                  archivo»
        Pasos:    Solicitada ✓ · En cola (actual) · Generando archivo · Lista
        Correo:   aviso pendiente · Sondeo: activo · Salidas: «Volver a «Descargas»» y
                  «Ver «Mis descargas»» (principal)

    ▸ en_ejecucion
        Título:   «Estamos generando tu archivo»
        Detalle:  «Las filas se escriben en el archivo CSV a medida que se leen. Puedes cambiar
                  de pestaña, cerrar sesión y volver a esta dirección: el trabajo sigue en el
                  servidor.»
        Barra:    pct = min(99, floor(progreso × 100)) → «{pct} % generado» ·
                  «{procesados} de {total} registros (estimado)»
        Pasos:    Solicitada ✓ · En cola ✓ · Generando archivo (actual) · Lista
        Correo:   aviso pendiente · Sondeo: activo · Salidas: igual que en cola

    ▸ listo
        Título:   «Tu archivo está listo»
        Detalle:  «El archivo CSV se generó completo y ya puedes descargarlo.»
        Barra:    100 % → «100 % completado» · «{total} de {total} registros» (verde)
        Pasos:    los cuatro completados
        Archivo:  nombre del archivo; «CSV · {total} registros · {tamaño}»; botón «Descargar
                  archivo» (E-11); «El archivo estará disponible hasta el DD/MM/AAAA (5 días).»;
                  «Puedes descargarlo varias veces mientras el archivo exista.»; aviso ámbar «El
                  archivo incluye datos personales y sensibles. Guárdalo y compártelo solo según
                  la política de protección de datos.»
        Correo:   aviso enviado · Sondeo: detenido · Salidas: igual que en cola

    ▸ fallido
        Título:   «No se pudo generar el archivo»
        Detalle:  «Algo falló mientras se generaba. El detalle técnico queda en el registro de la
                  plataforma. Si todavía necesitas los datos, haz una solicitud nueva.»
        Barra:    no hay · Pasos: Solicitada ✓ · En cola ✓ · Generando archivo (con error) · Lista
        Correo:   no se muestra · Sondeo: detenido
        Salidas:  «Nueva descarga» (principal) y «Ver «Mis descargas»»
        // El mensaje de error técnico (columna error) NO llega a la pantalla.

    ▸ expirado
        Título:   «El archivo ya no está disponible»
        Detalle:  «Los archivos se conservan 5 días. Si todavía necesitas los datos, haz una
                  solicitud nueva.»
        Barra, pasos y correo: no se muestran · Sondeo: detenido
        Salidas:  «Nueva descarga» (principal) y «Ver «Mis descargas»»

    Aviso del correo (DEC-19):
      • Pendiente (en_cola y en_ejecucion): «Te avisaremos por correo cuando el archivo esté
        completo» y «Enviaremos la notificación a {correo}, el correo de tu cuenta, con el
        enlace a esta página. Puedes cerrar esta página o seguir trabajando: la descarga
        continúa en segundo plano y también la encuentras en «Mis descargas».»
      • Enviado (listo): «Te enviamos el aviso de que el archivo está completo a {correo} el
        DD/MM/AAAA a las HH:MM.» (fecha y hora de notified_at).
      • Listo con envío pendiente, fallido o sin correo en la cuenta: ver GAPS.

    «Detalle de la solicitud» («Es lo que pediste al confirmar y no se puede cambiar. Para otro
    conjunto de datos, crea una descarga nueva.»):
      Descargable · Filtros · Registros · Archivo · Solicitada · Inicio · Fin · Disponible hasta
      · Identificador. Reglas de cada fila:
        Descargable:      nombre y, si lo hay, « · {formulario}».
        Filtros:          «Todos los registros del descargable (sin rango de fechas ni filtros
                          avanzados)» si pidió todo; «Sin filtros» si no hay ninguno; si no, una
                          línea «{etiqueta}: {texto}» por filtro y una por casilla.
        Registros:        «{N} · {tamaño}» si está listo; «≈ {N}» en los demás estados.
        Inicio:           fecha y hora; «Aún no empieza» si está en cola; «—» si no hay.
        Fin:              fecha y hora, o «—».
        Disponible hasta: listo → «DD/MM/AAAA HH:MM»; expirado → «Venció el DD/MM/AAAA»;
                          fallido → «—»; en cola o en ejecución → «5 días después de terminar».
        Identificador:    el id y «Solo quien la solicitó puede abrir esta dirección.»

    Indicador del sondeo (siempre visible con datos; los modos son excluyentes):
      • Estado final (listo, fallido, expirado): «Actualización automática detenida: el estado de
        la descarga ya no va a cambiar.»
      • Consultando: «Consultando el estado…» con un giro.
      • Pestaña oculta: «En pausa: esta pestaña está en segundo plano. Al volver se actualiza al
        instante.»
      • Con fallos: «Sin conexión · reintento N en N s».
      • Normal: «Se actualiza solo cada 3 s · Última actualización: hace N s · Próxima consulta
        en N s».
      • Botón «Actualizar ahora» (E-09): solo en progreso y sin fallos; deshabilitado mientras
        consulta.
      • Con fallos (datos previos en pantalla): aviso rojo «No pudimos actualizar el estado.
        Perdimos la conexión con el servidor; lo que ves es lo último que supimos. La descarga
        sigue su curso y seguimos intentando solos.» con el botón «Reintentar ahora» (E-09).
  → FIN SUB-FLUJO
```

## ⚠️ GAPS — Información pendiente

| Variable / decisión | Paso afectado |
| :--- | :--- |
| Textos del aviso del correo cuando el trabajo está «listo» pero el envío está pendiente, falló, o la cuenta no tiene correo: el prototipo siempre muestra «enviado». Propuestas: «Estamos enviando el aviso a {correo}…», «No pudimos enviar el aviso por correo; el archivo está disponible aquí.» y ocultar el bloque. El servidor entrega `avisoEstado` (E-17). | SUB-FLUJO B |
| Intervalo de 3 s y esperas de 3, 6, 12, 24 y 30 s (DEF-39): se confirman con el equipo de infraestructura según la carga sobre la base con muchas personas mirando a la vez. | A8 y A10 |
| Tamaño del archivo: el prototipo recibe un texto («1,2 MB»). La plataforma recibe `tamanoBytes` (E-17) y el front lo formatea. | SUB-FLUJO B |
| Fechas: E-17 las entrega en ISO 8601 con zona (-05:00); el front las muestra en hora de Colombia, sin depender de la zona del navegador. | SUB-FLUJO B |
| Con la sesión vencida (401) el sondeo se detiene y se pide ingresar; al volver se retoma desde el PASO 1. Si el rol perdió el permiso, la respuesta también es 401: ver el pendiente de 401/403 de E-01. | A8 |
| Qué hacer si el servidor deja de responder durante mucho tiempo (más de 10 minutos de reintentos): el prototipo no se rinde nunca y repite cada 30 s. | A8 |
| En «fallido» el prototipo no muestra el motivo (queda en el registro). Si se quiere un texto amigable por tipo de falla (sin datos técnicos), falta definirlo. | SUB-FLUJO B |
