# Notas del producto · Módulo Familiares de víctimas de feminicidio

Registro de las decisiones y aclaraciones que da el equipo de producto mientras se especifica el módulo.
Es la base para construir el prototipo. Cada nota conserva lo dicho por el equipo; lo que se deduce de ello
va aparte, en «Implicaciones», y lo que falta por definir va en «Preguntas abiertas».

- **Diagramas de referencia:** tablero de Miro, frame «SALVIA · Módulo Familiares de víctimas de feminicidio»
  (procesos P0–P17 y requerimientos RQ-01 a RQ-47). Se ajustó el 2026-12-23 para reflejar las notas N-01 a N-07 (ver A-02);
  la nota N-08 todavía no se refleja allí.
- **Diagrama de precedencias:** tablero de Miro, frame «Familiares de víctimas de feminicidio — precedencias entre las
  secciones del registro lineal y acumulativo» (análisis A-01).
- **Convención:** `N-01`, `N-02`… identifican las notas; cada una indica la fecha en que se dio. `A-01`… son análisis del
  equipo de desarrollo (no son decisiones) y `Q-01`… son preguntas abiertas.
- **Estado de una nota:** `Decidido` (lo dijo el equipo) · `Por confirmar` (lo interpreté y falta validarlo).

---

## Pantallas del prototipo identificadas hasta ahora
| Pantalla | Quién la usa | Nota |
|---|---|---|
| Formulario de **reporte** (posible caso) | Por definir. En el prototipo: Agente Integral, supervisión de familiares y enlace territorial (deducido, A-03) | N-02 |
| Formulario de **registro** (apertura oficial del caso) | Agente Integral | N-02 |
| **Tabla de casos de feminicidio** (desde aquí se valida y se asigna el caso) | Supervisión de familiares (deducido en el prototipo, A-03; el pedido explícito es que el supervisor asigna) | N-01, N-07 |
| **Lista de casos de feminicidio** | Agentes de feminicidio (agentes de familiares) | N-03 |
| **Detalle del caso de feminicidio** (contiene cada sección de preguntas, con modo de edición) | Agentes de feminicidio (agentes de familiares) | N-03, N-04 |
| **Formulario de seguimiento** (repetitivo: se llena en cada llamada, dentro del detalle del caso) | Agentes de feminicidio (agentes de familiares) | N-05 |

---

## N-01 · Entrada de casos: formulario de registro y tabla de casos de feminicidio
**Fecha:** 2026-12-15 · **Estado:** Decidido

**Nota del equipo**
1. Habrá un **formulario de registro de casos de feminicidio**.
2. Al completar el formulario, el caso **queda en la tabla de casos de feminicidio**.
3. Desde esa tabla, el caso **debe ser asignado a un agente de familiares**.

**Flujo resultante (entrada de un caso)**
1. Se diligencia el formulario de registro de casos de feminicidio.
2. Al terminarlo, el caso aparece en la tabla de casos de feminicidio.
3. Alguien lo asigna a un agente de familiares.
4. El agente de familiares recibe el caso y continúa con el registro con la familia (Módulo 0, proceso P2).

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- El caso se abre por **captura en un formulario de registro**, no por una integración automática con la
  Línea 155, PQRS o remisiones (requerimiento RQ-22; proceso P1). *Ver N-02: el registro es el segundo paso; antes hay un reporte.*
- ~~La «tabla de casos de feminicidio» corresponde a «Casos reportados».~~ **Revisado con N-02:** esa tabla guarda los
  casos ya registrados (abiertos oficialmente). «Casos reportados» podría ser la bandeja de reportes previos al registro.
- La asignación a un agente de familiares coincide con la del proceso P1, donde la hacía el/la supervisor/a de familiares.

**Preguntas abiertas**
- ~~¿Quién diligencia el formulario?~~ **Resuelta en N-02:** el Agente Integral.
- ¿Quién asigna el caso desde la tabla: el/la supervisor/a de familiares u otro rol?
- ¿Qué campos tiene el formulario? ¿Son los «datos mínimos iniciales» (empezando por el documento de la víctima)
  o el registro completo?
- ¿Con qué criterios se asigna (territorio, carga de trabajo)? ¿Qué pasa si el caso no procede?
- ¿La tabla muestra todos los casos del módulo o solo los pendientes de asignar? ¿Qué columnas y acciones tiene?
- ¿Qué pasa con el canal por el que llegó el reporte (Línea 155, PQRS, remisión)? ¿Es un campo del formulario?

---

## N-02 · Dos formularios en la entrada: primero el reporte, luego el registro
**Fecha:** 2026-12-15 · **Estado:** Decidido

**Nota del equipo**
1. El **reporte** es un paso previo: notifica a SALVIA que hay un **posible caso** de feminicidio.
2. El **registro** es un paso posterior al reporte y es la **apertura oficial del caso**.
3. El formulario de registro lo llena el **Agente Integral**.
4. Son **dos formularios diferentes**: primero el reporte, luego el registro.

**Flujo resultante (entrada de un caso)**
1. Se hace el **reporte** (formulario de reporte): SALVIA queda notificada de un posible caso.
2. El **Agente Integral** diligencia el **registro** (formulario de registro): el caso queda abierto oficialmente.
3. El caso aparece en la **tabla de casos de feminicidio** (N-01).
4. El caso se **asigna a un agente de familiares** (N-01).
5. El agente de familiares continúa con la familia: Módulo 0, consentimiento (proceso P2).

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- Hay que distinguir entre **posible caso** (tras el reporte) y **caso** (tras el registro). Antes del registro no hay caso oficial.
- El proceso P1 del tablero de Miro mezcla ambos pasos. En él, el Agente Integral solo diligencia datos mínimos cuando no
  hay agentes de familiares disponibles; con esta nota el registro lo hace siempre el Agente Integral, así que esa decisión
  del P1 probablemente desaparece.
- La pantalla **«Casos reportados»** de la especificación funcional podría ser la bandeja de reportes que esperan registro.
- Los «datos mínimos iniciales» del Agente Integral (punto abierto del P1) podrían ser los del formulario de registro.

**Preguntas abiertas**
- ¿Quién hace el reporte y cómo? ¿Lo diligencia quien reporta (Línea 155, PQRS, entidad remitente) o lo captura un
  funcionario en SALVIA? ¿Qué datos pide el reporte?
- ¿Dónde se ven los reportes que esperan registro y quién puede verlos (¿«Casos reportados»?)?
- ¿Qué pasa con un reporte que no procede (no es feminicidio, está duplicado)? ¿Se descarta o queda en un estado?
- ¿El registro precarga los datos del reporte?
- ¿Cuándo se genera el número de caso y la fecha de apertura: en el reporte o en el registro?

---

## N-03 · Pantallas de lista de casos y de detalle del caso
**Fecha:** 2026-12-15 · **Estado:** Decidido

**Nota del equipo**
1. Se necesita una **pantalla de lista de casos de feminicidio** para los agentes de feminicidio.
2. Se necesita una **pantalla de detalle del caso de feminicidio**.

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- Se entiende que «agentes de feminicidio» son los **agentes de familiares** del módulo.
- La lista corresponde a la pantalla **«Lista de casos»** de la especificación: tarjeta resumen de cada caso, alertas
  (por ejemplo, módulos pendientes del registro) y botones de acción. Aparece en los procesos P1 y P8.
- El detalle corresponde al **«Detalle del Caso»** de la especificación: vista consolidada del caso, con recordatorios y
  línea de tiempo. Su contenido exacto no está definido en la documentación (requerimiento RQ-47).
- Esta lista del agente parece distinta de la **tabla de casos de feminicidio** de N-01, que es donde se asigna el caso.

**Preguntas abiertas**
- ¿La lista de casos muestra solo los casos asignados al agente que la abre, o todos los del módulo? *(Probable respuesta en N-06: solo los asignados. Por confirmar.)*
- ¿La tabla de N-01 y esta lista son dos pantallas distintas, o una sola con filtros según el rol?
- ¿Qué muestra la tarjeta de cada caso y qué botones tiene?
- ¿Qué secciones tiene el detalle del caso y desde dónde se llega a él?

---

## N-04 · Las secciones de preguntas viven en el detalle del caso, con modo de edición
**Fecha:** 2026-12-15 · **Estado:** Decidido

**Nota del equipo**
1. **Cada sección de preguntas** va a estar en el **detalle del caso**.
2. En el detalle se podrá **activar un modo de edición**, **editar** y **guardar**.
3. Se **registrará cuándo se editó** alguna sección con información del caso.

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- El detalle del caso (N-03) pasa a ser el lugar donde el agente de familiares diligencia y corrige los módulos del
  registro (Módulos 0 a 5 del «Registro de Caso»). Esto afecta a los procesos P2 a P8 del tablero de Miro.
- Retoma el requerimiento **RQ-42** (historial de cambios de lo registrado y actualizado) y fija una parte del
  contenido del detalle que la documentación dejaba abierto (**RQ-47**).
- El guardado explícito por sección convive con el **preguardado continuo** de la especificación, que guarda
  borradores sin exigir los campos obligatorios. Falta decidir cómo se combinan.

**Preguntas abiertas**
- *(Parcialmente resuelta en N-05: el registro y el seguimiento son dos tipos de formulario distintos.)* ¿«Cada sección de preguntas» son solo los módulos del registro (0 a 5) o también las secciones de seguimiento
  (psicosocial, rutas, barreras, medidas de emergencia, acción simbólica, seguimiento del caso y conclusión)?
- ¿Qué se guarda de cada edición: solo la fecha y hora, o también quién editó, qué cambió (valor anterior y nuevo) y el motivo?
- ¿La edición se registra por sección o por campo? ¿El usuario ve algo como «última edición» en cada sección?
- ¿Quién puede activar el modo de edición: solo el agente asignado, también supervisión o el Agente Integral?
- ¿Se puede editar un caso con el ciclo de atención concluido? ¿Hay campos que no se pueden editar, como el consentimiento?
- ¿El primer diligenciamiento de una sección también pasa por el modo de edición, o solo las correcciones posteriores?

---

## N-05 · Modo edición ligado a la llamada; registro lineal y seguimiento repetitivo
**Fecha:** 2026-12-15 · **Estado:** Decidido

**Nota del equipo**
1. Es como si, **cuando llamaran a la víctima, pudieran tomar el caso y activar el modo edición** del caso.
2. Esa activación ocurre **porque están en la llamada**: el agente de familiares va llenando cada una de las **secciones o
   módulos**, que son **formularios que van completando el registro del caso**.
3. Además hay **preguntas genéricas de seguimiento**, que **se repiten en cada llamada**.
4. Por un lado, un **proceso lineal**: llamada tras llamada se completan secciones que, unidas, componen el **registro total
   del caso**. Por otro, un **formulario repetitivo**: el de **seguimiento**.

**Modelo que resulta**
| | Registro del caso | Seguimiento |
|---|---|---|
| Naturaleza | Lineal y acumulativo | Repetitivo |
| Cómo se llena | Una sección o módulo a la vez, llamada tras llamada, hasta completar el registro total | Las mismas preguntas genéricas en cada llamada |
| Cuántas veces | Cada sección se completa una vez (y se puede editar, N-04) | Una vez por llamada |
| Dónde vive | Detalle del caso (N-04) | Detalle del caso (por confirmar) |

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- Coincide con la especificación: el seguimiento está disponible «desde el primer contacto» y cada llamada puede registrar
  aspectos psicosociales, rutas, alertas y barreras (proceso P9). Las «preguntas orientadoras generales» del seguimiento
  (por ejemplo, «¿Cómo se ha sentido la familia?») serían las preguntas genéricas de esta nota.
- «La víctima» se entiende como la **familia de la víctima** (la vocería), que es con quien habla el agente en este módulo.
- Aparece una acción nueva: **tomar el caso** al llamar. El modo edición (N-04) se activaría con ella.
- Cada llamada sería un hecho propio del caso: tendría su registro de seguimiento y los cambios hechos a las secciones.

**Preguntas abiertas**
- *(Primera parte resuelta en N-06: sí, es la misma acción.)* ¿«Tomar el caso» y «activar el modo edición» son la misma acción? ¿Hay un botón «Iniciar llamada»?
- ¿Se registra la llamada (fecha, hora, duración, resultado: contestó o no contestó)? ¿Se cierra con «Finalizar llamada»?
- ¿El modo edición solo se activa durante una llamada o también para correcciones fuera de ella (N-04)?
- ~~¿Dos agentes pueden tomar el mismo caso a la vez? ¿Cómo se bloquea la edición?~~ **Resuelta en N-06:** solo un agente de familiares tiene asignado el caso.
- ¿Qué preguntas tiene el formulario de seguimiento? ¿Es solo el seguimiento especializado (psicosocial) o también ruta,
  barreras, medidas de emergencia, acción simbólica y el cierre del seguimiento (Módulo 6)?
- ¿Qué módulos del registro se llenan en cada llamada? ¿Hay un orden sugerido o es libre?
- ¿Cómo se ve el historial de seguimientos: una lista por llamada en el detalle del caso o la línea de tiempo?

---

## N-06 · El modo edición es del registro acumulativo; un solo agente de familiares por caso
**Fecha:** 2026-12-15 · **Estado:** Decidido

**Nota del equipo**
1. **Activar el modo edición** se refiere a la parte del **proceso lineal y acumulativo**: se activa la edición sobre las
   **secciones acumulativas del caso** (N-05).
2. **Solamente un agente tiene asignado el caso**: un solo agente de familiares.

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- «Tomar el caso» y «activar el modo edición» son la misma acción.
- El modo edición aplica al **registro** (secciones acumulativas). El **formulario de seguimiento** no necesitaría modo
  edición: en cada llamada se agrega una entrada nueva.
- «Tomar el caso» no significa reclamarlo, porque ya está asignado a un solo agente: significa empezar a trabajar en él.
- Con un único agente de familiares por caso no hay edición simultánea entre agentes de familiares, así que no hace falta
  un bloqueo entre ellos.
- La **lista de casos** del agente (N-03) mostraría solo los casos que tiene asignados.
- La documentación pide al agente elegir su nombre y cargo en el Módulo 5 y en el cierre de cada seguimiento. Con un
  único agente asignado, ese dato podría completarse solo.
- La asignación de N-01 fija a un único responsable por caso.

**Preguntas abiertas**
- Si el agente asignado no está disponible (ausencia, salida, carga de trabajo), ¿se reasigna el caso? ¿Quién lo hace?
  ¿Queda historial de asignaciones?
- ¿Otros roles (supervisor/a, Agente Integral) pueden ver o editar el caso? ¿Con qué permisos?
- ¿El modo edición se activa con un botón explícito dentro del detalle o al iniciar la llamada?

---

## N-07 · La supervisión valida antes de asignar el caso
**Fecha:** 2026-12-22 · **Estado:** Decidido (la nota es la opción B de Q-03; el alcance de la validación sigue abierto)

**Nota del equipo**
La supervisión de familiares hace su validación **antes de asignar el caso** (lectura B de Q-03): revisa el registro que
abre el Agente Integral (N-02) y, después, el caso se asigna a un agente de familiares (N-01). Se descarta la lectura A
(validar al terminar el Módulo 5).

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- Flujo de entrada: reporte → registro (Agente Integral) → **validación** (supervisión) → asignación → trabajo del agente de
  familiares (N-05, N-06).
- Antes de asignar solo existe lo que registró el Agente Integral: los «datos mínimos iniciales» (especificación §1.2.1).
  Los módulos 0 a 5 del agente de familiares (147 preguntas) todavía no se han llenado, así que esta validación **no puede
  ser** la de completitud de esos módulos, ni la del consentimiento (0.2) ni la del plan de acción (5.2).
- La documentación no define los «datos mínimos» del Agente Integral. Ahora son lo que la supervisión revisa, así que hace
  falta definirlos.
- La **tabla de casos** (N-01) necesitaría un estado previo a la asignación, por ejemplo «pendiente de validación» →
  «validado» → «asignado». Quien valida y asigna sería la supervisión, que sería quien usa esa tabla.
- El Módulo 5 ya no termina con una validación de la supervisión: al completarlo, el agente de familiares inicia el
  seguimiento especializado. Los flujos P0 y P7 de Miro (frame del módulo) modelaban la validación al final del
  Módulo 5; se ajustaron el 2026-12-23 (ver A-02).
- La definición del rol enumera «revisión, asignación y validación» en ese orden. Con la lectura B la validación va antes
  de la asignación, o sea que no sigue el orden literal de esa lista. En Q-03 presenté ese orden como respaldo de B y era
  inexacto.

**Preguntas abiertas**
- ¿Qué revisa exactamente la supervisión sobre el registro del Agente Integral? ¿Los datos mínimos, que el caso no esté
  duplicado, otra cosa?
- ¿Con qué criterios y en qué plazo? Si no valida, ¿el caso se devuelve al Agente Integral con un comentario?
- ¿Validar y asignar son dos acciones o una sola? ¿Se puede asignar un caso que no esté validado?
- Un caso que registra directamente un agente de familiares, sin Agente Integral, ¿también pasa por la validación?

---

## N-08 · El registro del caso y el seguimiento avanzan en paralelo
**Fecha:** 2026-12-23 · **Estado:** Decidido

**Nota del equipo**
Las secciones del registro del caso se pueden ir llenando en cualquier momento, incluso mientras se está haciendo
seguimiento al caso. Desde que se crea el caso ya se puede hacer seguimiento y, en paralelo, se van llenando las secciones
del registro del caso, respetando las precedencias que hay entre las secciones lineales.

**Implicaciones sobre la documentación analizada** *(deducido, por confirmar)*
- Cambia la lectura de N-05 y A-02 en la que el registro lineal iba primero y el seguimiento después. Son **dos avances
  independientes** del mismo caso: ya no existe el paso «registro completo → seguimiento».
- El estado del caso deja de distinguir «en registro» de «en seguimiento». Tras la primera llamada efectiva el caso está
  **«En atención»** y los dos avances se muestran por separado: el registro (n de 13 secciones) y el seguimiento (realizados
  y fecha del próximo). Completar las 13 secciones ya no cambia el estado.
- Las **precedencias vigentes son las del registro** (A-01): el consentimiento (0.2) es el único bloqueo documentado y
  entre las demás secciones no hay un orden obligatorio. Lo que A-01 dejó «por decidir» sobre 5.1 y 5.2 sigue pendiente.
- «Desde que se crea el caso» se interpretó como **desde la primera llamada efectiva del agente asignado**, porque el
  seguimiento se diligencia dentro de una llamada (N-05). El modo edición sigue ligado a la llamada: en una misma llamada se
  pueden completar secciones del registro y registrar el seguimiento.
- El seguimiento no depende del registro salvo en un punto: el grupo de «huérfanas y huérfanos» del módulo 1 del seguimiento
  solo aplica cuando la sección 3 del registro tiene al menos una/o.
- Los flujos P0 y P7 del frame del módulo en Miro modelan que, al completar el Módulo 5, el agente inicia el seguimiento
  especializado. Con esta nota quedan desactualizados; no se han ajustado.

**Preguntas abiertas**
- ¿El seguimiento puede registrarse **antes** de que la familia responda el consentimiento (0.2), o solo después? El
  prototipo lo permite mientras el consentimiento no sea «No».
- ¿Cambia algo en el caso cuando se completan las 13 secciones (una alerta, un indicador, un informe)? (Q-06)
- ¿Hay un plazo para terminar el registro mientras ya se hace seguimiento?

---

## A-01 · Análisis: precedencias entre las secciones del registro lineal y acumulativo
**Fecha:** 2026-12-16 · **Estado:** Análisis del equipo de desarrollo, **no es una decisión**. Pendiente de confirmar.

**Diagrama en Miro:** frame «Familiares de víctimas de feminicidio — precedencias entre las secciones del registro lineal y
acumulativo» (tablero `uXjVEG5QgZA=`, elemento `3458764693580961352`). Cada nodo es una sección o formulario del proceso
lineal (N-05). El formulario de seguimiento repetitivo queda fuera.

**Qué se analizó.** Las 13 secciones del formulario «Pantalla Registro Familias» (hojas M0 a M5) y la especificación
(§4 Registro de Caso, §1.2.1 roles). Entre paréntesis: preguntas · obligatorias · condicionales.

| Sección | Preguntas | Precedencia que se encontró |
|---|---|---|
| 0.1 Datos previos al contacto | 12 · 4 · 0 | Va antes de 0.2 por el orden de las hojas. No bloquea. |
| 0.2 Consentimiento informado | 5 · 4 · 0 | **Único bloqueo documentado.** «Sí» continúa con las siguientes secciones; «No» despliega la pregunta de limitaciones y cierra el formulario. |
| 1.1 Familiar vocero/a (repetible, máx. 2) | 18 · 7 · 0 | Depende de 0.2: si no quieren una sola vocería, el módulo 1.1 se despliega dos veces. |
| 1.2 Identificación de la víctima | 27 · 7 · 0 | Ninguna documentada. |
| 2.1 Hechos del caso | 17 · 10 · 4 | Ninguna documentada. |
| 2.2 Presunto feminicida | 11 · 2 · 1 | Ninguna documentada. |
| 2.3 Proceso judicial | 6 · 0 · 1 | Ninguna documentada. Conviene después de 2.2. |
| 3 Huérfanos y huérfanas (repetible) | 23 · 7 · 1 | Ninguna documentada. Reutiliza datos de 1.2, 2.1 y 2.2. |
| 4.1 Medidas de emergencia | 12 · 7 · 2 | Ninguna documentada. Reutiliza datos de 1.1, 1.2 y 2.1. |
| 4.1.1 Acción simbólica | 4 · 2 · 0 | Va dentro de 4.1; tiene su propia compuerta («¿se verificó la disposición emocional?»). |
| 4.2 Dependientes no huérfanas (repetible) | 9 · 4 · 0 | Se define por exclusión de 3. Conviene después de 3. |
| 5.1 Resumen y análisis profesional | 1 · 1 · 0 | La especificación lo ubica «al finalizar el registro inicial». |
| 5.2 Plan de acción general | 2 · 2 · 0 | Registra las medidas de emergencia (ME) de 4.1 que se gestionan. |

Total: **147 preguntas en 13 secciones**.

**Hallazgos**
1. **Hay un solo bloqueo documentado: el consentimiento (0.2).** Sin autorización no se habilita ninguna otra sección.
2. **Entre 1.1, 1.2, 2.1, 2.2, 2.3, 3, 4.1, 4.1.1 y 4.2 no hay precedencia documentada.** La especificación pide navegación
   no secuencial «según el flujo natural de la conversación» y preguardado. Cualquiera se puede llenar en cualquier llamada.
3. **Hay dependencias de datos, que no bloquean:**
   - 1.2 → 3: fecha del hecho y fecha de nacimiento dan la edad de la/el huérfano al momento del hecho.
   - 2.1 → 3: «¿hijas/os presenciaron?» apunta al impacto sobre las/os huérfanas/os.
   - 2.2 → 3: relación del presunto feminicida con la/el huérfano.
   - 1.1, 2.1 → 4.1: residencia y lugar del hecho definen el trayecto de traslado del cuerpo.
   - 1.2 → 4.1: «principal proveedora económica» se pregunta en las dos.
   - 4.1 → 5.2: el plan de acción registra las ME que se gestionarán.
4. **Orden sugerido, no obligatorio:** 2.2 → 2.3; 3 → 4.2; 4.1 → 4.1.1.
5. **Datos que se piden dos veces:** fecha del hecho (1.2 y 2.1), documento de la víctima (0.1 y 1.2) y «principal
   proveedora económica» (1.2 y 4.1). El prototipo podría precargar el dato en la segunda sección.

**Por decidir (propuesta del análisis)**
- Que 5.1 y 5.2 se habiliten solo cuando 1 a 4 estén completos o preguardados. La especificación dice que 5.1 va «al
  finalizar el registro inicial» y el flujo P7 parte de «termina o preguarda los módulos 0 a 4». No dice que sea bloqueante.
- Qué módulos van en cada llamada. Con las precedencias de arriba, el análisis no impone ninguna distribución: podría
  derivarse de lo que el equipo decida (por ejemplo, 0 y 1 en la primera llamada, N-05 y Q-02).

**Preguntas abiertas**
- ¿Se quiere dejar libre el orden entre 1.1, 1.2, 2.x, 3 y 4.x, o conviene fijar uno para guiar al agente?
- Las dependencias de datos (por ejemplo, 3 usa la edad de 1.2): ¿la sección dependiente se bloquea hasta tener el dato
  o solo se avisa al agente?
- ¿Qué pasa si el consentimiento es «Condicional»? La especificación lo menciona, pero la hoja solo tiene Sí y No.

---

## A-02 · Análisis: etapas del proceso de feminicidio y lo que falta en la parte lineal y secuencial
**Fecha:** 2026-12-23 · **Estado:** Análisis del equipo de desarrollo, **no es una decisión**. Pendiente de confirmar.

**Pregunta del equipo.** En la parte lineal y secuencial, ¿están todas las etapas del proceso de feminicidio o falta alguna?

**Qué se revisó.** Las notas N-01 a N-07, el flujograma KREIVO (seis etapas del registro), las 13 secciones M0 a M5 (A-01)
y el formulario de seguimiento (módulos 1 a 7, hoja «Final» y «Ajustes generales»).

**Respuesta corta**
- **Las etapas del registro están completas.** Las 13 secciones de M0 a M5 cubren las seis etapas del flujograma KREIVO:
  datos previos y consentimiento (0), datos iniciales (1), acceso a justicia (2), huérfanas/os (3), medidas de emergencia y
  dependientes (4), y análisis profesional con plan de acción (5).
- **Lo que falta está alrededor del registro:** la entrada, los cortes entre una etapa y la siguiente y el cierre. El
  reporte, el registro, la validación y la asignación ya están decididos (N-01, N-02, N-07), pero la documentación no define
  varios pasos intermedios (lista más abajo).
- **El modelo de N-05 se queda corto para el seguimiento.** Aparece un tercer tipo de componente, las gestiones con ciclo
  propio (más abajo).

**Mapa de etapas del caso**

| # | Etapa | Dónde se decide | Qué falta |
|---|---|---|---|
| 1 | Reporte del posible caso | N-02 | Verificar si procede o si está duplicado (Q-04) |
| 2 | Registro (Agente Integral) | N-02 | Definir los «datos mínimos» (N-07) |
| 3 | Validación (supervisión) | N-07 | Alcance, criterios, plazo y devolución (N-07) |
| 4 | Asignación a un solo agente | N-01, N-06 | Reasignación y carga de trabajo (N-06) |
| 5 | Primer contacto y consentimiento (M0) | A-01 | Intentos de contacto fallidos (Q-05); estado si no autoriza (Q-07) |
| 6 | Registro inicial (M1 a M4) | N-05 | Qué módulos van en cada llamada (Q-02) |
| 7 | Análisis y plan de acción (M5) | A-01 | Quién da por completo el registro inicial y qué habilita el seguimiento especializado (Q-06) |
| 8 | Seguimiento y gestiones (módulos 1 a 6 de seguimiento) | N-05 | Cómo se modelan las gestiones con ciclo propio (Q-08) |
| 9 | Cierre del seguimiento y conclusión del ciclo (módulos 6 y 7) | Documentación | Relación entre los módulos 6 y 7, estado final y reapertura (Q-07) |

**Etapas o cortes que la documentación no define** *(deducido, por confirmar)*
1. **Verificación o descarte del reporte.** N-02 dice que el reporte es «un posible caso», pero no hay estado «no procede» ni
   «duplicado»: hoy todo reporte pasa a registro.
2. **Intentos de contacto fallidos antes del Módulo 0.** «Pérdida de contacto» es una causal de conclusión del ciclo
   (Módulo 7), pero no hay número de intentos, campos para registrarlos ni estado para el caso que aún no se logra contactar.
3. **Fin del registro inicial.** El flujograma KREIVO tiene una flecha del Módulo 5 al seguimiento especializado, pero nadie
   confirma que el registro inicial está completo. Con N-07 la supervisión ya no lo hace al final.
4. **Estado y reapertura.** «No autoriza» cierra el formulario y la conclusión del ciclo cierra el caso, pero ninguna de las
   dos define el estado en que queda ni si el caso se puede reabrir (por ejemplo, si la familia cambia de opinión).
5. **Relación entre los módulos 6 y 7.** El Módulo 6 tiene la opción «Cierre del seguimiento» y el Módulo 7 la conclusión
   del ciclo («¿Realiza conclusión del ciclo de atención?»), pero no se dice cómo se enlazan.
6. **Valoración del riesgo.** La hoja «Ajustes generales» no la incluye en el seguimiento de familiares porque aplica solo a
   la víctima directa. No se cuenta como etapa faltante; queda anotada para que no se dé por hecha.

**Hallazgo: un tercer tipo de componente.** N-05 distingue el registro lineal y acumulativo del seguimiento repetitivo. Las
hojas de seguimiento muestran un tercer tipo: **gestiones con ciclo propio**, que se abren, avanzan por estados y se cierran.

| Módulo de seguimiento | Comportamiento | ¿Encaja en N-05? |
|---|---|---|
| 1 Seguimiento especializado (preguntas orientadoras) | Repetitivo, en cada llamada | Sí, repetitivo |
| 2 Ruta diferencial | Mapa de la ruta que se va actualizando | No |
| 3 Barreras | Bloques repetibles con estados (En gestión → Superada / No superada) | No |
| 4 Medidas de emergencia | Estados Aprobada → Finalizada; las gestiona el operador (Cruz Roja) | No |
| 5 Acción simbólica | Proceso en tres momentos, hasta tres llamadas propias, con compuertas: disposición emocional, consentimiento, concepto de viabilidad, remisión y realización | No |
| 6 Seguimiento EAIF | Repetitivo | Sí, repetitivo |
| 7 Cierre del ciclo | Terminal y condicional | No |

Para el prototipo, el detalle del caso necesitaría además de las secciones editables (N-04) y el formulario repetitivo
(N-05) un componente para estas gestiones: lista con estado, crear, actualizar y cerrar. También se solapan 4.1 (medidas de
emergencia) y 4.1.1 (acción simbólica) del registro con los módulos de seguimiento 4 y 5: el registro captura la valoración
inicial y el seguimiento las gestiona. Falta decidir si son el mismo objeto dentro del caso.

**Qué se ajustó en Miro (2026-12-23).** El frame del módulo refleja ahora N-01 a N-07. Las etapas sin definir aparecen como
recuadros rojos punteados «Por definir», no como decisiones.
- **P0** (flujo integrado): reporte → registro → validación → asignación → primer contacto y consentimiento → registro →
  seguimiento → conclusión. Se quitó la validación al final del Módulo 5 y se marcaron cuatro etapas sin definir:
  verificación del reporte, intentos de contacto, fin del registro inicial, y cierre sin consentimiento y reapertura.
- **P1:** separa el reporte, el registro del Agente Integral, la validación de la supervisión y la asignación. Reemplaza la
  decisión «¿Hay agentes de familiares disponibles?».
- **P7:** el Módulo 5 ya no termina con la validación de la supervisión.
- **P8:** llamada de registro con toma del caso, modo edición, guardado por sección, preguardado y alertas.
- **P2 y P9:** el primer contacto toma el caso (modo edición) y el formulario de seguimiento no usa modo edición.
- **Encabezado:** índice, disparadores, roles y puntos abiertos 5 y 6, más el nuevo punto 16 (etapas sin definir).
- **Requerimientos (RQ):** estados del caso, entrada de reportes, tablero de la supervisión, historial de cambios y detalle
  del caso.
- El frame de precedencias ya reflejaba N-07 desde el 2026-12-22.

**Preguntas abiertas:** Q-04 a Q-08, al final del documento.

---

## A-03 · Prototipo construido: qué se deduce y qué falta confirmar
**Fecha:** 2026-12-23 · **Estado:** Construcción del equipo de desarrollo, **no es una decisión**. Pendiente de confirmar.

**Qué se construyó.** Las pantallas navegables de todo el módulo, en este repositorio (`salvia-mockups`, rama `main`:
commit `aa00a6b`; ajustado con N-08 en `abcd406` y afinado en `e61ec22`). La guía completa está en
`PROTOTIPO_FEMINICIDIO.md`, en la raíz del repositorio.
- Entrada: **reporte** (N-02), bandeja de reportes, **apertura del caso** por el Agente Integral con datos mínimos (N-02, N-07).
- Supervisión: tabla de casos con **validar o devolver antes de asignar** (N-07) y **asignación a un único agente de
  familiares** (N-01, N-06), también de varios casos a la vez; reasignar con motivo y reabrir.
- Agente de familiares: lista de **mis casos** (N-03) y **detalle del caso** con las 13 secciones del registro lineal en
  **modo edición ligado a la llamada** (N-04, N-05), el **formulario de seguimiento repetitivo** de 7 módulos y la
  **trazabilidad** de todo lo que ocurre, con quién y en qué llamada.

**Lo que el prototipo deduce** *(nada de esto lo dijo el equipo; se pone para que se confirme o se corrija)*
- **Roles y nombres.** Tres roles: Agente Integral, Agente de familiares y Supervisión de familiares. La pantalla del Agente
  Integral se llama «Apertura del caso» y el registro de 13 secciones «Registro del caso» (Q-01).
- **Datos mínimos de la apertura** (la documentación no los lista): canal y fecha de recepción; nombre, documento, fecha y
  lugar del hecho; persona y teléfono de contacto de la familia; descripción de los hechos; y dos alertas (niñas, niños y
  adolescentes a cargo; riesgo inmediato). La supervisión revisa seis criterios sobre esos datos y avisa si el documento ya
  existe en otro caso o reporte.
- **Prioridad.** Alta si se reportó riesgo inmediato; la supervisión puede cambiarla al validar.
- **Consentimiento (sección 0.2) como única compuerta del registro.** Sin «Sí» no se habilitan las demás secciones; con «No»
  el caso se cierra («Cerrado sin consentimiento»). **Ajustado con N-08:** el seguimiento no espera ni al consentimiento ni
  al registro completo; se puede registrar desde la primera llamada efectiva y el caso queda «En atención» con los dos
  avances en paralelo. Completar las 13 secciones ya no cambia el estado (Q-06).
- **Contacto fallido.** Cada intento queda en la trazabilidad y, desde el tercero seguido, se sugiere avisar a la
  supervisión. No hay un número oficial de intentos ni un estado de pérdida de contacto (Q-05).
- **Próximo seguimiento** sugerido a los 15 días (editable): la documentación no define la periodicidad.
- **Descartar un reporte** lo hace el Agente Integral, con un motivo de una lista corta (Q-04).
- **Cierre y reapertura.** Estados «Cerrado sin consentimiento» y «Ciclo concluido»; la supervisión puede reabrir con un
  motivo (Q-07).
- **Gestiones con ciclo propio** (ruta de atención, barreras, medidas de emergencia, acción simbólica): se actualizan desde
  el seguimiento; barreras y medidas no se borran, cambian de estado, y el detalle del caso las muestra consolidadas (Q-08).
- **Ayuda para asignar.** Muestra la carga de cada agente y si cubre el departamento. La cobertura de cada persona es
  inventada.
- **Valores de demostración.** Los catálogos que las hojas dejan como «[Lista de …]» (departamentos, municipios, pueblos,
  equipo EAIF, entidades) se llenaron con ejemplos; todas las personas, documentos y hechos son ficticios.

**Preguntas que el prototipo vuelve concretas**
- ¿Quién puede hacer un reporte: solo el Agente Integral o también la supervisión y el enlace territorial?
- ¿Son esos los datos mínimos de la apertura y esos los criterios de validación de la supervisión?
- ~~¿El seguimiento puede empezar con el consentimiento, o debe esperar a que el registro inicial esté completo (Q-06)?~~
  **Resuelta en N-08:** no espera al registro completo. Queda abierto si puede registrarse antes del consentimiento.
- ¿Cada cuánto se hace el seguimiento y quién fija la fecha del siguiente?

---

## Preguntas transversales abiertas
*Las plantea el análisis, no son notas del equipo.*

- **Q-01 · Nombres de los formularios.** La documentación llama «Registro de Caso» al formulario que llena el agente de
  familiares (Módulos 0 a 5). En N-02 «registro» es el formulario del Agente Integral que abre el caso. Conviene darles
  nombres distintos en el prototipo.
- **Q-02 · ¿El primer contacto y los datos iniciales ocurren en la misma llamada?** La documentación no lo fija.
  Lo que dice:
  - El registro «se diligencia en diferentes contactos», con alertas para completarlo en cada contacto.
  - El preguardado permite guardar sin completar los campos obligatorios «desde el primer contacto».
  - La navegación entre módulos no es secuencial y sigue «el flujo natural de la conversación».
  - El orden previsto es Módulo 0 (datos previos y consentimiento) y, con el consentimiento otorgado, Módulo 1
    (vocería y víctima). El guion los encadena: «¿Tiene alguna duda antes de que continuemos?».
  - El Módulo 1 pide la disponibilidad para recontacto y el medio preferido, lo que supone contactos posteriores.
  - Lectura probable, no confirmada: el Módulo 0 y el Módulo 1 se hacen en la primera llamada y los módulos 2 a 5 en
    llamadas posteriores. Falta que producto lo decida.
  - N-05 confirma que el registro se completa «llamada tras llamada», pero no fija qué módulos van en cada llamada.
- ~~**Q-03 · ¿En qué momento valida la supervisión de familiares?**~~ **Resuelta en N-07: antes de asignar el caso
  (lectura B).** La documentación solo dice que la/el supervisor hace la «revisión, asignación y validación de casos
  registrados» (especificación §1.2.1) y no fija cuándo. Las lecturas eran (A) al terminar el Módulo 5, como modelaban los
  flujos P0 y P7, y (B) antes de asignar el caso. Los criterios, los plazos y la devolución siguen abiertos en N-07.
- **Q-04 · ¿Todo reporte pasa a registro?** ¿Quién verifica si el reporte procede o está duplicado, y qué estado queda si no
  procede? (A-02, punto 1)
- **Q-05 · ¿Qué pasa si no se logra el primer contacto?** ¿Cuántos intentos se hacen, qué se registra en cada uno y cuándo se
  declara la pérdida de contacto? (A-02, punto 2)
- **Q-06 · ¿Qué da por completo el registro del caso?** *(La parte «qué habilita el seguimiento» se resolvió en N-08: nada,
  los dos avanzan en paralelo.)* ¿Se exige que los módulos 1 a 4 estén completos o basta con preguardarlos? ¿Quién lo
  confirma, si la supervisión ya no valida al final (N-07)? ¿Cambia algo en el caso cuando se completa? Relacionada con la
  propuesta de A-01 sobre 5.1 y 5.2. (A-02, punto 3)
- **Q-07 · ¿Qué estado queda si la familia no autoriza o si se concluye el ciclo, y se puede reabrir el caso?** Incluye cómo
  se enlazan el cierre del seguimiento (Módulo 6) y la conclusión del ciclo (Módulo 7). (A-02, puntos 4 y 5)
- **Q-08 · ¿Cómo se modelan las gestiones con ciclo propio dentro del detalle del caso?** Ruta, barreras, medidas de
  emergencia y acción simbólica: ¿lista con estado, con crear, actualizar y cerrar? ¿Los bloques 4.1 y 4.1.1 del registro son
  el mismo objeto que los módulos de seguimiento 4 y 5? (A-02, hallazgo)
