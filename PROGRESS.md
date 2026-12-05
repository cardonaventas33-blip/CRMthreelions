# Progreso del proyecto — CRM Distrifiltros (antes CRM Three Lions SAS)

> Si en otra sesión escribes "continúa", Claude lee este archivo y `docs/PLANO.md` y sigue desde aquí.

## Carpeta "Cartera" en el menú (4-dic-2026, pedido del dueño) — LISTA, falta publicar (con tu permiso)
- [x] Pedido: "cartera panel aparezca abajo de Tareas, que sea carpeta". El dueño eligió **Por cobrar y Pagos
  reportados**. En el menú: Comercial → **Cartera** (Por cobrar, Pagos reportados) → Gestiones (Catálogo, Despachos)
  → Administración.
- [x] **Por cobrar** = la página `/cartera` de siempre, con pestañas arriba (Por cobrar | Pagos reportados) para
  cambiar sin abrir el menú en el celular. Se quitó "Pagos reportados hace poco" (ahora tiene su propia página) y
  queda un enlace "Míralo en Pagos reportados".
- [x] **Pagos reportados** (`/cartera/pagos`, nueva): todos los abonos del mes por fecha de pago (`?mes=AAAA-MM`,
  botones Anterior / Este mes / Siguiente, sin pasar del mes de hoy), total del mes, total por banco y la lista por
  día (total del día; cliente, banco, quién lo reportó, comentario, monto, Comprobante y Anular para el admin o quien
  lo reportó). Datos en `listarPagos` de `src/lib/cartera/datos.ts`.
- [x] El menú marca solo la opción más precisa (en `/cartera/pagos` no se marca también "Por cobrar").
- [x] Probado en computador y celular con el cliente "PRUEBA Cliente pagos" (4 abonos en dic. y nov., mes vacío,
  meses inválidos o futuros, un abono de $150.000 con comprobante: el enlace abre la imagen; Anular desde la página
  nueva borra el abono y su comprobante). Datos de prueba borrados. Tipos, lint y compilación sin errores.

## Cartera en la ficha del cliente y abonos "Reportar pago" (4-dic-2026, pedido del dueño) — PUBLICADOS (4-dic-2026), con permiso del dueño
- [x] Publicado en Vercel: la versión nueva quedó en línea y `/cartera` y `/pedidos/nuevo` piden sesión. Por dentro no se
  pudo ver (el panel de Claude no tenía sesión en la página publicada); se probó completo en el computador.
- [x] El dueño mandó capturas de Rexion (pestaña "Cartera" con "Estado de cuenta" y la ventana "Reportar pago" con
  banco, monto, comprobante y comentario) y pidió: "cuando entre en un cliente (ej. Pedro Pérez), al lado de Pedidos" y
  que la cartera aparezca al hacer el pedido. No eligió entre las opciones de pagos; se hizo la recomendada: **abonos
  como Rexion** (se puede pagar por partes), que reemplaza el "Registrar pago" pedido por pedido.
- [x] Migración `20261205020000_abonos.sql` (aplicada): tabla `client_payments` (cliente, monto, banco, fecha del pago,
  comprobante en el almacén privado `clientes/<cliente>/pagos/…`, comentario, quién lo reportó). Todo el equipo los ve
  y los reporta a su nombre; los anula quien lo reportó o un admin; no se editan. 9 de 9 pruebas OK.
- [x] Saldo = pedidos entregados − abonos. Los abonos pagan primero los pedidos que vencen antes (vencen según el
  plazo del cliente desde la entrega); si sobra, queda "a favor". Cálculo en `src/lib/cartera/opciones.ts`
  (`aplicarAbonos`) y datos en `src/lib/cartera/datos.ts` (`estadoDeCuenta`, `listarCartera`).
- [x] Ficha del cliente: pestaña **Cartera** al lado de Pedidos (dice cuánto debe, ej. "Cartera ($ 30.000)"): Debe,
  Vencido, Abonado; **Reportar pago** (banco de la lista u otro, monto "150.000", fecha, comprobante foto o PDF de
  hasta 10 MB — opcional en efectivo —, comentario); Recordar por WhatsApp; pedidos por pagar (con "Abonado X de Y");
  pagos reportados con enlace al comprobante y **Anular**; pedidos ya pagados. Las pestañas bajan a otra línea si no
  caben (antes salía una barra de desplazamiento).
- [x] **Aviso de cartera** al crear el pedido (al elegir el cliente) y en la página de cada pedido: "Este cliente debe
  $X, y $Y ya está vencido · Ver su cartera" (o "Cartera al día"). En el despacho del pedido entregado: "Abonado…;
  falta…" o "Pagado con los abonos del cliente".
- [x] `/cartera`: por cobrar, vencida y al día (con abonos), cada cliente con sus pedidos pendientes, Reportar pago,
  Recordar por WhatsApp y "Pagos reportados hace poco" (con comprobante y Anular).
- [x] Probado en computador y celular con el cliente de prueba "PRUEBA Pedro Pérez" (abono de $120.000 con
  comprobante, $30.000 en efectivo, anular, montos inválidos, sin comprobante). Datos y comprobantes de prueba
  borrados; el siguiente pedido sigue siendo el #9. Tipos, lint y compilación sin errores.
- Limpieza pendiente (después de publicar): las columnas `orders.paid_at` y `orders.payment_note` (de la versión
  anterior de Cartera) quedaron sin uso y vacías; se pueden quitar con una migración y dejar `private.validar_pedido`
  como antes (un pedido completado no cambia nunca).

## Dorado, Cartera y sin Llantas en el Inicio (4-dic-2026, pedidos del dueño) — PUBLICADOS (4-dic-2026), con permiso del dueño
- [x] Revisado en la página publicada: el botón "Entrar" ya es dorado y `/cartera` pide sesión; por dentro no se pudo
  ver (el panel de Claude no tenía sesión en la página publicada). Probado completo en el computador.
- [x] **Color dorado** (el dueño aceptó cambiar el rojo por un dorado como el del logo). En `globals.css`, `brand` pasa a
  dorado (claro `#8c6420` con letra blanca; oscuro `#d4af61` con letra oscura) y se crea `danger` (el rojo de antes)
  solo para avisos: errores, tareas vencidas, prioridad alta, botones de borrar o quitar, "Agotado", baja en ventas,
  documentos que faltan, la barra de "compró hace poco" y el numerito del menú. Probado en modo claro y oscuro.
- [x] Pedido "agregar cartera, quitar llantas". El dueño eligió **Cartera como opción del menú** (en Gestiones) y que
  funcione con **pedidos entregados sin pagar**.
- [x] Migración `20261205010000_cartera.sql` (aplicada): en pedidos `paid_at` (cuándo se registró el pago) y
  `payment_note` (cómo pagó, opcional). Un pedido completado ya no se puede cambiar, **salvo para registrar o quitar
  su pago**; y el pago solo se registra en pedidos entregados. 7 de 7 pruebas OK (registrar, quitar, no cambiar otras
  cosas, no pagar sin entregar, nota muy larga, otro vendedor no puede y el stock no se descuenta dos veces).
- [x] `/cartera`: por cobrar, vencida y al día; cada cliente con sus pedidos entregados sin pagar (entregado el, vence
  el según su plazo — contado, 8, 15, 30… días —, "Vencido hace N días" en rojo), **Registrar pago** (con nota
  opcional), **Recordar por WhatsApp** (mensaje con los pedidos y el total) y "Pagos registrados hace poco" con
  **Quitar pago**. Registra el pago el vendedor del pedido o un administrador.
- [x] Página del pedido entregado: "Por cobrar: vence el …" o "Pagado el …". Despachos: al entregar avisa que el pedido
  queda en Cartera.
- [x] Inicio: se quitó la tarjeta **Llantas** (quedan Baterías, Plumillas y Otros productos; si se vende una llanta,
  cuenta en "Otros productos").
- [x] Probado en computador y celular con datos de prueba (ya borrados; el siguiente pedido sigue siendo el #9).
  Tipos, lint y compilación sin errores.

## Cambio a Distrifiltros (4-dic-2026, pedido por el dueño) — PUBLICADO (4-dic-2026), con permiso del dueño
- [x] Revisado en la página publicada: la entrada muestra el logo de Distrifiltros, la pestaña dice
  "Entrar · CRM Distrifiltros" y el favicon y el ícono del celular son los nuevos; sin errores en la consola.
- [x] El dueño mandó el logo de **DISTRIFILTROS** (escudo gris con borde dorado, corona, "DF" y laureles) y eligió
  **cambiar este mismo CRM** (mismos datos y usuarios; no un CRM aparte) y **cambiar el nombre de su cuenta de
  administrador a "Juan Zea"** (mismo correo y contraseña).
- [x] Logo: `public/brand/logo-distrifiltros.png` (escudo, fondo transparente; menú, barra del celular y "sin acceso"),
  `public/brand/logo-distrifiltros-completo.png` (escudo + nombre; pantalla de entrada), `src/app/favicon.ico`
  (16, 32 y 48 px) y `src/app/apple-icon.png` (fondo blanco). Se hicieron con `sharp` (el fondo blanco de afuera y el
  de adentro de las letras se volvió transparente). Los logos viejos de Three Lions siguen en `public/` (sin usar).
- [x] Nombre en un solo lugar: `src/lib/empresa.ts` (`EMPRESA.nombre`, `marca`, `crm`, `logo`, `logoCompleto`).
  Cambia: título de la pestaña ("CRM Distrifiltros"), menú y barra del celular ("DISTRIFILTROS"), pie del menú,
  pantalla de entrada, firmas y mensajes de WhatsApp y correo (pedido, despacho, confirmar cita) y Google Calendar.
- [x] Base de datos: el perfil de administrador "Deybis cardona" ahora se llama **"Juan Zea"** (ya se ve en la página
  publicada, porque es la misma base). El cliente "Three lions sas" no se tocó (es un dato).
- [x] Probado: pantalla de entrada en computador y celular, en modo claro y oscuro; el nombre cabe en el menú
  (126 px) y en la barra del celular (139 px). El menú con sesión no se pudo ver (el panel no tenía sesión).
  Tipos, lint y compilación sin errores.
- La dirección de la página sigue siendo https://cr-mthreelions.vercel.app (cambiarla es otro paso, en Vercel) y el
  repositorio sigue llamándose `CRMthreelions`. El color rojo de los botones no se cambió.

## Fase actual
**Fase 4: Agenda y comunicación — PUBLICADA (27-nov-2026), con permiso del dueño.**
El dueño ya creó su primera cita (sábado 28-nov, 9:30 a. m.) y quedó bien guardada. En la página publicada se revisó
que carga y que las páginas nuevas piden sesión; el panel del navegador de Claude no tenía sesión para ver más.
Siguen pendientes de la Fase 3: precios y stock (el equipo creó pedidos vacíos porque ningún producto tiene
precio) y la autorización de IMCOVALLE. Después: "sigue" para la Fase 5 (seguridad, ajustes y lanzamiento).

**Tareas y Despachos (pedido del dueño, 27-nov-2026) — PUBLICADOS (28-nov-2026), con permiso del dueño.**
**Numerito de tareas en el menú (28-nov-2026) — PUBLICADO (28-nov-2026), con permiso del dueño.**
**Prospectos (28-nov-2026) — PUBLICADOS (28-nov-2026), con permiso del dueño.**
**Agenda: vista Día y "Todo el equipo" solo para el admin (28-nov-2026) — PUBLICADA (28-nov-2026), con permiso del dueño.**
**Grupo "Gestiones" en el menú (28-nov-2026) — PUBLICADO (28-nov-2026), con permiso del dueño.**

## Menú: grupo "Gestiones" (28-nov-2026, pedido por el dueño)
- [x] El dueño pidió "crear gestiones, agregar catálogo + despacho" y eligió un **grupo nuevo en el menú**: ahora el menú
  queda Inicio · **Comercial** (Clientes, Prospectos, Agenda, Pedidos, Tareas) · **Gestiones** (Catálogo, Despachos) ·
  **Administración** (Usuarios, Configuración; solo el admin). Las direcciones no cambian (/catalogo, /despachos).
- [x] Probado en el computador (menú y página activa). Tipos, lint y compilación sin errores.
- [x] Publicado en Vercel (28-nov-2026), con permiso del dueño: la versión nueva quedó en línea (el panel de Claude no
  tenía sesión en la página publicada para mirar el menú por dentro).

## Agenda: vista Día y "Todo el equipo" solo para el administrador (28-nov-2026, pedido por el dueño)
- [x] Pedido: quitar "Mis citas" y poner "Día"; "Todo el equipo" solo para el administrador; el vendedor ve solo
  Mes, Semana y Día (con sus citas).
- [x] Vistas: **Mes | Semana | Día**. La vista **Día** ("Agenda del día") muestra las visitas en orden de hora, en
  tarjetas grandes con tipo, sede, CIUDAD - ZONA, dirección, potencial, ⭐, 🟢 y la barra de compra; arriba cuántas
  visitas hay, cuántas se hicieron y el "Total día"; abajo "Agendar visita este día". Anterior / Siguiente saltan el
  domingo. Tocar una visita abre los mismos detalles (Reprogramar, Iniciar visita…).
- [x] En Mes y Semana, el número de cada día lleva a ese día en la vista Día.
- [x] **"Todo el equipo"** es un botón solo para el administrador (prendido por defecto; si lo apaga ve solo sus citas
  y en la vista Día se ve quién va a cada visita). Los vendedores ya no tienen esa opción: siempre ven solo sus citas
  (aunque escriban `ver=equipo` en la dirección).
- [x] Probado en computador y celular (vista Día, botón del equipo, enlaces de los días, sin desbordes). Tipos, lint y
  compilación sin errores. Visto en uso real: al enviarse el pedido #8 de "parabrisa roto", pasó solo de prospecto a
  cliente pendiente.
- [x] Publicada en Vercel (28-nov-2026), con permiso del dueño. En la página publicada se revisó que la versión nueva
  está en línea y que la agenda pide sesión; por dentro no se pudo ver porque la sesión del panel de Claude se había
  cerrado (se probó completa en el computador, con la misma base de datos).

## Prospectos (28-nov-2026, pedido por el dueño) — PUBLICADOS y revisados en la página
- [x] Pedido: poder agendar a un cliente nuevo (o de una zona nueva) que no está en el CRM, creándolo con solo el
  nombre, o tener una base de "prospectos". El dueño eligió **prospecto dentro de Clientes** (no una base aparte):
  así sus citas, visitas y notas no se pierden cuando se vuelve cliente.
- [x] Migración `20261128010000_prospectos.sql` (aplicada): nuevo estado de cliente `prospecto` (antes de
  "pendiente") y regla en la base: cuando se envía el primer pedido de un prospecto, pasa solo a cliente "pendiente".
  6 de 6 pruebas OK (lo crea un vendedor, sede con zona, pasa a pendiente al enviar, un validado no cambia, reenviar
  no cambia nada y la función no se puede llamar suelta).
- [x] Agenda (nueva cita y editar cita): botón **"Cliente nuevo (no está en el CRM)"**: nombre obligatorio; celular,
  ciudad, dirección y zona opcionales (si hay dirección y ciudad se crea su "Sede principal" con la zona).
  "Crear y elegir" lo deja elegido en la cita. Enter crea el cliente (no la cita) y si se escribió un cliente nuevo
  sin crearlo, avisa antes de guardar la cita. En la lista de clientes de la cita, los prospectos dicen "(prospecto)".
- [x] Menú: **Prospectos** debajo de Clientes (`/prospectos`): formulario rápido y tarjetas con lugar (CIUDAD - ZONA),
  dirección, próxima visita (o la última cita), última visita registrada, quién lo creó, y botones Agendar visita,
  Llamar, WhatsApp y Completar datos.
- [x] Clientes: etiqueta y filtro "Prospecto". En "Completar datos" (actualizar información) un prospecto se guarda
  sin NIT ni ciudad, y tiene el botón **"Pasar a cliente (pendiente)"**. Inicio: "N prospectos" en la tarjeta de
  Clientes.
- [x] Probado en el panel del navegador (computador y celular): el dueño creó su primer prospecto real
  ("parabrisa roto", Cartago - Norte) con cita; además se probaron con datos de prueba (ya borrados) el formulario,
  los avisos, la cita con cliente nuevo, pasar a cliente y el NIT opcional. Tipos, lint y compilación sin errores.
- [x] Publicado en Vercel (28-nov-2026), con permiso del dueño. Revisado en la página publicada (el dueño entró en el
  panel): menú con Prospectos; la página Prospectos muestra "parabrisa roto"; Clientes con la etiqueta "Prospecto";
  la nueva cita trae "Cliente nuevo" y los prospectos con "(prospecto)"; sin errores en la consola. Sin sesión, las
  páginas nuevas mandan a `/login`.

## Tareas y Despachos (27/28-nov-2026, pedido por el dueño) — PUBLICADOS y revisados en la página
- [x] Decisiones del dueño: **Tareas del equipo** (qué hacer, fecha límite, responsable, cliente opcional y prioridad;
  se marca hecha; "Mis tareas" o "Todo el equipo"; las vencidas en rojo y las de hoy en el Inicio) y **Pedidos por
  despachar** (Por despachar → Despachado → Entregado; al entregar, el pedido queda completado y se descuenta el stock).
- [x] Migración `20261127110000_tareas_despachos.sql` (aplicada): tabla `tasks` con permisos (todo el equipo las ve;
  cada uno se asigna las suyas y el admin a cualquiera; las cambia el responsable, quien la creó o el admin; las borra
  quien la creó o el admin). En pedidos: `dispatched_at`, `carrier`, `tracking_number`, `dispatch_notes`,
  `delivered_at` y `received_by`, con reglas en la base (solo se despachan pedidos enviados; uno despachado no vuelve a
  borrador sin deshacer el despacho; la entrega solo se guarda con el pedido completado). 12 de 12 pruebas OK.
- [x] Menú: **Tareas** y **Despachos** debajo de Catálogo.
- [x] `/tareas`: formulario rápido (qué hacer, fecha, prioridad, cliente y, para el admin, responsable); grupos
  Vencidas (en rojo), Para hoy, Próximas y Sin fecha; círculo para marcarla hecha (o devolverla); "Hechas hace poco";
  "Mis tareas" / "Todo el equipo". `/tareas/[id]/editar` con "Borrar tarea".
- [x] Inicio: "Tareas para hoy" (las de hoy y las vencidas; el admin ve las del equipo); se marcan ahí mismo.
- [x] `/despachos`: pestañas Por despachar / Despachados / Entregados (los últimos 30). **Despachar**: transportadora
  (Servientrega, Coordinadora, Interrapidísimo, Envía, TCC, Deprisa, Entrega propia u otra), número de guía, fecha y
  notas. **Avisar por WhatsApp** con la transportadora y la guía. **Marcar entregado** (quién recibió y fecha) o
  **Deshacer despacho**. Si no alcanza el stock, dice qué producto falta.
- [x] Página del pedido: sección **Despacho** con lo mismo. Se quitó "Marcar como completado": ahora un pedido se
  completa al marcarlo entregado (así queda la transportadora, la guía y quién recibió).
- [x] Arreglo: en la página del pedido, el nombre de los productos ya no sale letra por letra en pantallas medianas.
- [x] Probado en el panel del navegador (computador y celular): crear, editar, marcar y borrar tareas; despachar,
  deshacer, despachar con entrega propia, aviso de stock insuficiente y entrega. Datos de prueba borrados (el
  siguiente pedido sigue siendo el #5). Tipos, lint y compilación sin errores.
- [x] Publicado en Vercel (28-nov-2026), con permiso del dueño. Revisado en la página publicada: el menú trae Tareas y
  Despachos; Tareas, Despachos, Inicio y un pedido cargan con sesión y sin errores en la consola; sin sesión, las
  páginas nuevas mandan a `/login`.
- [x] (28-nov) El dueño preguntó cómo hacer las tareas más visibles para el equipo. Se le explicó que su tarea
  "Mañana reunión capacitación incov" quedó a su nombre (los vendedores solo la ven en "Todo el equipo"). De las
  opciones (tarea para todo el equipo, Inicio con los próximos días, numerito en el menú, compartir por WhatsApp)
  eligió **solo el numerito**.
- [x] **Numerito rojo junto a "Tareas"** en el menú: cuántas tareas de cada persona son para hoy o están vencidas.
  En el celular también sale sobre el botón del menú, y si el grupo "Comercial" está cerrado, sale en su título.
  Se actualiza al abrir o recargar el CRM y al crear, marcar o borrar una tarea. Probado en computador y celular con
  una tarea de prueba (ya borrada). Tipos, lint y compilación sin errores.
- [x] Numerito publicado en Vercel (28-nov-2026), con permiso del dueño. Revisado en la página publicada: Tareas e
  Inicio cargan sin errores en la consola; ese día no salía número porque la única tarea pendiente era para el 29.

## Agenda como ruta de visitas (27-nov-2026, como la referencia del dueño) — PUBLICADA y revisada en la página
- [x] Decisiones del dueño: la barra de cada visita muestra **si ya le toca comprar** (días sin comprar ÷ cada cuántos
  días compra; 100 % verde = ya le toca, poco % rojo = compró hace poco); **Iniciar visita** = anotar cómo fue (queda en
  el historial como interacción "Visita"), marcarla hecha y ofrecer crear el pedido; tipos con colores
  (Tu calendario, Planificación inicial, Interacción no planeada, Seguimiento, Compromiso de pago);
  ⭐ = cliente importante (lo marca el admin) y 🟢 = visita hecha.
- [x] Migración `20261127090000_agenda_ruta_visitas.sql` (aplicada): en citas `kind` (tipo), `site_id` (sede, debe ser
  del mismo cliente) y `completed_at` (visita hecha); `zone` en sedes (Norte, Sur, Oriente, Occidente, Centro);
  `is_key` en clientes (solo el admin lo cambia); interacción tipo "visita"; vista `client_purchase_stats` (compras,
  última compra, promedio y frecuencia con pedidos enviados o completados). 9 de 9 pruebas OK.
- [x] `/agenda`: "Agenda del mes" con semanas numeradas (semana del año), lunes a sábado, tarjetas por visita (cliente,
  sede, CIUDAD - ZONA, potencial = compra promedio, ⭐, 🟢, barra), "Total día", buscador de clientes, colores por tipo,
  Anterior / Hoy / Siguiente, vista Semana, "Mis citas" o "Todo el equipo". En el celular los días van uno debajo del otro.
- [x] Ventana **Detalles de la visita**: foto, contacto con llamar y WhatsApp, historial (última compra, compra en
  promedio, frecuencia y días sin comprar), "se llevó" (productos del último pedido), dirección con "Cómo llegar"
  (Google Maps), datos de la visita, Google Calendar, **Reprogramar** e **Iniciar visita**.
- [x] **No programados**: clientes activos sin visita en el mes, primero los que ya les toca comprar, con "Agendar".
- [x] `/agenda/[id]/visita`: registrar la visita y crear el pedido de ese cliente.
- [x] Formulario de cita con tipo y sede; formulario de sede con zona; ⭐ en la ficha del cliente (botón para el admin).
- [x] Probado en el panel del navegador (computador y celular): agenda, detalle, crear cita de prueba, iniciar visita,
  punto verde, borrar cita. Datos de prueba borrados. `node scripts/probar-agenda.mjs`: 31 de 31 OK.

## Hecho en la Fase 4
- [x] Decisiones del dueño (27-nov): el correo sale **desde el correo de cada vendedor** (el botón abre Gmail/Outlook con
  el pedido escrito) y Google Calendar con un **botón** que abre la cita ya llena. Gratis y sin cuentas nuevas.
  Resend (envío automático, necesita dominio propio) y la sincronización automática con Google quedan para después.
- [x] `/agenda`: vista **Mes** (calendario de lunes a sábado con las citas de cada día) y vista **Semana**; "Mis citas" o
  "Todo el equipo" (el admin ve el equipo por defecto). Cada cita muestra hora, cliente, dirección, responsable y notas,
  con botones **Editar**, **Google Calendar** y **Confirmar por WhatsApp** (al celular del contacto comercial).
- [x] `/agenda/nueva` y `/agenda/[id]/editar`: título (con sugerencias), cliente, fecha, hora, duración, notas y,
  para el admin, el responsable. No deja agendar domingos. **Cancelar** (queda tachada), volver a la agenda o borrar.
- [x] Inicio: "Tus próximas citas" (el admin ve las del equipo), próximos 30 días.
- [x] Ficha del cliente: pestaña **Citas** con las próximas y las anteriores, y botón "Agendar cita".
- [x] Pedidos: sección **"Enviar al cliente"** con botones **WhatsApp** y **Correo** por cada contacto (primero los
  comerciales) y la empresa; el mensaje trae los productos, el total con IVA, las notas y la firma de quien envía.
- [x] `/configuracion` (solo admin): cómo está conectado el CRM (WhatsApp, correo, Google Calendar) y lo que queda
  para después.
- [x] Todo en hora de Colombia (UTC-5). Pruebas sin pantalla: `node scripts/probar-agenda.mjs` (20 de 20 OK).
- [x] Revisado: tipos, lint y registros del servidor sin errores mientras el dueño usaba la agenda. El panel del
  navegador de Claude perdió la sesión, así que las pantallas las probó el dueño en su propio navegador.

## Fase 3: Catálogo y pedidos — PUBLICADA (26-nov-2026)
Revisada en la página publicada: catálogo con las 18 categorías y las 59 plumillas IMCOV (con foto, sin precio,
stock 0), pedidos e inicio con ventas por tipo; sin errores en la consola.

## Hecho en la Fase 3
- [x] Migración `20261127030000_fase3_catalogo_pedidos.sql` (aplicada): productos con línea, medida y marca;
  reglas de estados en la base (borrador → enviado → completado; enviado puede volver a borrador; no se envía vacío;
  un pedido completado ya no cambia); al completar se descuenta el stock (si no alcanza, avisa "Stock insuficiente…"
  y no completa); almacén público `productos` (JPG/PNG/WEBP hasta 5 MB; solo el admin sube). 9 de 9 pruebas OK.
- [x] `/catalogo`: cuadrícula con foto, precio (IVA incluido) y stock; buscador por nombre, código o línea y filtro
  por categoría; páginas de 60 productos (aguanta miles). En celular, 2 columnas.
- [x] `/catalogo/nuevo` y `/catalogo/[id]/editar` (solo admin): cada medida es un producto con su SKU, precio y stock;
  si no se escribe nombre se arma con línea + medida; foto con "Usar en toda la línea"; "Borrar producto"
  (solo si nunca se usó en un pedido; si ya se usó, se desmarca "Activo" para ocultarlo).
- [x] `/pedidos`: lista con filtros (estado y "Solo los míos"); tabla en computador, tarjetas en celular.
- [x] `/pedidos/nuevo`: buscar el cliente y crear el pedido (también con "Crear pedido" en la ficha del cliente).
- [x] `/pedidos/[id]`: buscador de productos (en el servidor, máx. 30), cantidades con − / + o escribiéndolas,
  aviso si se pide más que el stock, quitar producto, total con IVA, notas, Enviar / Volver a borrador /
  Marcar como completado (pide confirmación) y Borrar borrador. Solo quien lo creó o un admin lo cambia.
- [x] Ficha del cliente: pestaña "Pedidos (N)" con sus pedidos, total completado y botón "Crear pedido".
- [x] Tablero: "Pedidos recientes"; las ventas del mes ya se llenan con pedidos enviados y completados.
- [x] Probado en computador y celular: crear producto, crear pedido, agregar (y sumar si se repite), cambiar
  cantidad, aviso de stock, notas, enviar, intento de completar sin stock (bloqueado), volver a borrador, borrar
  pedido, borrar producto (bloqueado mientras estaba en un pedido). El tablero mostró la venta mientras estuvo enviado.
- [x] Arreglo: en la ficha del cliente ya no sale una barrita de desplazamiento junto a las pestañas.
- [x] Migración `20261127050000_catalogo_categorias_busqueda.sql` (aplicada): tabla `product_categories` con 18
  categorías (las 16 de IMCOVALLE + Plumillas + Baterías de carro), cada una con su grupo para el tablero
  (llantas, baterías, plumillas u otros); `products.category` ligado a esa tabla; origen de productos copiados
  (`source`, `source_id`: solo los escribe el copiador); fotos con dirección https; búsqueda sin tildes
  (columna `search` calculada sola + índice). 11 de 11 pruebas OK.
- [x] Migración `20261127060000_pedidos_sin_precio.sql` (aplicada): un producto sin precio (0) no se puede agregar
  a un pedido; la base avisa "… todavía no tiene precio". 2 de 2 pruebas OK.
- [x] Catálogo: filtro con las 18 categorías; búsqueda sin tildes y por palabras ("bateria akt" encuentra
  "Batería … AKT"); "Sin precio" en vez de $ 0; para el admin, aviso de cuántos productos no tienen precio y casilla
  "Solo productos sin precio". En el formulario el precio es opcional (vacío = sin precio).
- [x] Pedidos: el buscador muestra "Sin precio" y no deja agregar esos productos.
- [x] Tablero: ventas por tipo de producto (Llantas, Baterías, Plumillas y Otros productos).
- [x] **Plumillas IMCOV montadas (59)** con `scripts/cargar-plumillas.mjs`: Multiacople Trasera 10" a 16",
  y Multiacople Delantera, Metálica, Aerodinámica De Lujo y Siliconada de 14" a 26" (cada pulgada). Códigos
  `PLU-MAT-10`, `PLU-MAD-14`, `PLU-MET-14`, `PLU-AER-14`, `PLU-SIL-14`…; foto por línea en el almacén
  `productos/lineas/`; marca IMCOV; descripción con los milímetros; sin precio y stock 0.
- [x] Copiador de IMCOVALLE listo (`scripts/imcovalle.mjs`). Probado leyendo 1 página y cargando 3 productos
  inventados (`datos/prueba/productos.json`), que luego se borraron. **No se ha copiado nada de IMCOVALLE.**

## Modo claro / oscuro (26-nov-2026, pedido por el dueño)
- [x] En el menú, abajo ("Apariencia"): **Claro** (el normal), **Oscuro** y **Automático** (sigue al celular o
  computador). Se guarda en cada aparato (navegador), no en la cuenta. Sin destello blanco al abrir.
- [x] Colores del modo oscuro en `src/app/globals.css` (`:root.dark`): los mismos nombres (paper, ink, line, mist,
  brand…) con valores para fondo oscuro. El rojo se aclara (#f25a72) para leerse sobre negro; por eso la letra de los
  botones rojos usa el color nuevo `on-brand` (blanca en claro, oscura en oscuro).
- [x] Probado en computador y celular: inicio, catálogo con fotos, agenda, formularios, menú del celular y el modo
  Automático (cambia solo cuando el aparato cambia). Sin errores en la consola.
- [x] Publicado en Vercel (26-nov-2026), con permiso del dueño, y revisado en la página publicada.

## Pendiente de la Fase 3
- [x] Publicada en Vercel (26-nov-2026), con permiso del dueño.
- [ ] Autorización escrita de IMCOVALLE. Con ella: `node scripts/imcovalle.mjs copiar --autorizado`
  (unos 15–20 minutos) y después `node scripts/imcovalle.mjs cargar` (primero se puede usar `--simular`).
- [ ] El dueño pone precios y stock (hoy todo dice "Sin precio" y "Agotado").

## Catálogo de IMCOVALLE (revisado el 26-nov-2026; NO se ha copiado nada)
- El dueño dijo que el catálogo es de IMCOVALLE (https://imcovalle.com), "Importadora y Comercializadora del Valle",
  Cali, y que vende todo. Decidió copiarlo de la página, **sin precios ni existencias** (los pone él).
- Sus términos (punto 6, Propiedad Intelectual) prohíben reproducir textos e imágenes sin autorización escrita.
  El dueño la va a pedir; el copiador no copia sin la palabra `--autorizado`.
- `robots.txt` deja leer las páginas públicas pero no `/api/`; el copiador solo usa páginas públicas y el mapa del sitio.
- 17.610 productos (mapa del sitio) en 16 categorías: llantas-moto, llantas-carro, rines, baterias-moto, aceites,
  aditivos, kits-arrastre, frenos, amortiguadores, luces, repuestos-motor, repuestos-honda, accesorios, maleteros,
  en-tienda (para recoger en Cali, 1.880) y otros (4.415). No tiene plumillas.
- Cómo copia: recorre `/productos?sort=name_asc&page=N` (24 por página, unas 734 páginas, de a 2 con pausas) y lee
  los datos que cada página trae escondidos (`self.__next_f`): código interno, nombre, categoría y foto. Luego
  revisa el mapa del sitio y completa uno por uno los que falten.
- Al cargar: código `IMC-` + comienzo de su código interno; fotos mostradas desde su página (no se copian a nuestro
  almacén); **los productos que ya están en el CRM no se tocan** (ni nombre, ni categoría, ni precio, ni stock).

## Fase 2: Clientes y documentos — TERMINADA (26-nov-2026)
El dueño creó su primer cliente real en la página publicada y le subió RUT, Cámara de Comercio (PDF) y foto (JPG);
también registró un contacto y una interacción. Todo quedó en la base y en el almacén privado.

## Hecho en la Fase 2 (el dueño pidió que fuera como su referencia: otro CRM comercial)
- [x] Migración `20261127010000_fase2_clientes_sedes_contactos.sql` (aplicada): datos nuevos de la empresa
  (nombre comercial, ciudad, tipo de negocio, empleados, plazo de pago, estado pendiente/validado/inactivo,
  Tratamiento de datos), NIT/cédula único, tablas `client_sites` (sedes) y `client_contacts` (contactos),
  y almacén privado `clientes` (máx. 10 MB, PDF o fotos; carpeta por cliente). 12 de 12 pruebas de permisos OK.
- [x] `/clientes`: lista con buscador (razón social, nombre comercial o NIT) y filtros (ciudad, plazo, estado).
  En computador es tabla como la referencia (estado, sedes, contactos, docs CC/RUT/TD, plazo,
  "Actualizar información"); en celular son tarjetas.
- [x] `/clientes/nuevo`: formulario de la empresa; al crear lleva a "Actualizar información".
- [x] `/clientes/[id]/editar` ("Actualizar información"): datos de la empresa, documentos (Cámara de Comercio,
  RUT, Tratamiento de datos y foto: subir, ver, cambiar, quitar), sedes (dirección, ciudad, tráfico, horario,
  empleados, m², días de atención, productos que vende, foto), contactos (cargo, sede, comercial/cartera) y
  validación (lista de lo que falta + marcar validado / pendiente / inactivo).
- [x] `/clientes/[id]` (ficha): pestañas Datos / Interacciones / Pedidos. Contactos con botón de llamar y WhatsApp.
  Interacciones: registrar llamada, reunión o correo con fecha y nota; historial con autor.
- [x] Tablero (`/`) como la referencia: ventas, unidades, baterías, llantas y plumillas del mes en curso
  comparadas con los mismos días del mes anterior, resumen de clientes y últimos clientes.
- [x] Probado en el computador con una empresa de prueba (creada y borrada).
- [x] Publicada en Vercel (26-nov-2026), con permiso del dueño.
- [x] El dueño creó su primer cliente real y le subió documentos en la página publicada (comprobado en la base:
  1 cliente, RUT + Cámara de Comercio + foto en el almacén, 1 contacto, 1 interacción).

## Fase 1: Autenticación y estructura de datos — TERMINADA (26-nov-2026)
El dueño entró con su usuario administrador en la página publicada (https://cr-mthreelions.vercel.app).

## Hecho en la Fase 1
- [x] Conector de Supabase conectado a Claude: crea tablas, revisa la seguridad y lee los registros.
- [x] Migraciones en `supabase/migrations/` (ya aplicadas en Supabase):
  - `20261126170000_fase1_usuarios_tablas_permisos.sql`: perfiles con rol y 7 tablas
    (profiles, clients, interactions, products, orders, order_items, appointments), permisos RLS por rol,
    privilegios por columna, precio y total de pedidos calculados por la base de datos, función `cambiar_rol`.
  - `20261126173000_fase1_permisos_lectura.sql`: permisos de lectura explícitos (Supabase ya no los da solo).
- [x] 23 de 23 pruebas de permisos OK (se simulan admin, vendedores, pendiente y anónimo; la prueba se deshace sola).
- [x] Pantalla `/login` (correo y contraseña). El middleware protege todas las páginas; sin sesión manda a `/login`.
- [x] Cuentas "pendiente" ven "Tu cuenta aún no tiene acceso".
- [x] Menú con el usuario (iniciales, rol, enlace a Mi cuenta) y "Cerrar sesión". "Administración" solo la ve el admin.
- [x] `/usuarios` (solo admin): crear cuentas con contraseña temporal, cambiar el rol, dar una contraseña nueva.
- [x] `/cuenta`: cada persona cambia su nombre y su contraseña.
- [x] Usuario administrador del dueño creado (con `scripts/crear-admin.ps1`) y probado en el computador.
- [x] Registro abierto apagado en Supabase: solo el administrador crea cuentas.
- [x] Las 3 claves agregadas en Vercel (Settings → Environment Variables), para todos los entornos.
- [x] Página publicada funcionando con las claves de Vercel: el dueño entró con su usuario administrador.
- [x] Crear usuarios desde la página publicada funciona: primer vendedor creado (26-nov-2026) con su rol correcto.

## Hecho en la Fase 0
- [x] Proyecto Next.js 15 (TypeScript + Tailwind + App Router) en `C:\Users\cardo\OneDrive\Documentos\Proyectos\crm-three-lions`.
- [x] Plano guardado en `docs/PLANO.md`.
- [x] Logo recortado en `public/brand/logo-three-lions.png`; íconos de pestaña y de celular con el león.
- [x] Código en GitHub (privado): https://github.com/cardonaventas33-blip/CRMthreelions
- [x] Publicado en Vercel: https://cr-mthreelions.vercel.app (cada envío a GitHub vuelve a publicar).
- [x] Claves de Supabase en `.env.local` (guardar: `scripts\guardar-claves.ps1`; comprobar: `npm run verificar:supabase`).
- [x] Menú lateral (Inicio · Comercial · Administración) y Agenda con calendario de lunes a sábado.
- [x] Carpeta `fotos-catalogo/` con 5 fotos de plumillas (no se sube a GitHub).

## Para decidir (28-nov-2026)
- **Facturación:** hoy el CRM no manda los pedidos a ninguna parte para facturar (el dueño preguntó el 28-nov).
  Propuesta: paso "Por facturar" (quien factura ve los pedidos enviados, hace la factura electrónica en su programa y
  anota el número de factura en el CRM). Otra opción: conectar el CRM con el programa de facturación (depende de cuál
  usen; más trabajo y puede costar).
- **Copias de seguridad (para la Fase 5):** Supabase está en el plan gratis, que no guarda copias diarias para
  recuperar (eso es de los planes pagos, desde Pro, unos 25 USD al mes). Las copias de la base tampoco incluyen las
  fotos ni los documentos. Hacer un respaldo propio gratis (datos + archivos) a una carpeta del computador, o pasar a Pro.

## Pendiente de tu parte
- Ponerle la **zona** a las sedes de tus clientes (Norte, Sur…) y marcar con ⭐ los clientes importantes.
- **Poner precios** (y stock) a los productos que tu equipo vende: sin precio no pueden armar pedidos
  (hay pedidos vacíos en borrador por eso). Sin stock, en Despachos no se puede marcar un pedido como entregado.
- Decidir qué hacer con el producto de prueba **"PRUEBA Producto despacho (se borra)"** (código 44300S94-003):
  le pusiste foto, línea y precio, así que no lo borré. ¿Se borra o se vuelve producto real (cambiándole el nombre)?
- Pedir a IMCOVALLE la autorización escrita (un correo sirve) para copiar su catálogo. Si te dan un Excel, mejor.
- Poner precios y stock a los productos (empezando por las 59 plumillas).
- Cuando quieras: crear las cuentas de tu equipo de ventas desde "Usuarios".
- Más adelante: fotos de llantas y baterías en sus carpetas de `fotos-catalogo/`.

## Decisiones tomadas
- **Cuentas (Fase 1, elegido por el dueño):** las crea el administrador desde "Usuarios"; no hay registro público.
  Si alguien olvida su contraseña, el administrador le pone una nueva. La recuperación por correo queda para la Fase 4 (Resend).
- **Roles:** `pendiente` (sin acceso), `vendedor`, `admin`, guardados en `profiles.role`. Un perfil nace "pendiente"
  y el servidor le pone el rol justo después (Supabase guarda `app_metadata` un instante después de crear el usuario).
- `cambiar_rol` es SECURITY DEFINER a propósito. El revisor de Supabase lo avisa; está revisado: comprueba que quien
  la usa es administrador y no deja que alguien se quite su propio rol de administrador.
- **Catálogo (Fase 3, elegido por el dueño):** cada medida es un producto con su propio SKU, precio y stock
  (agrupados por línea). Los precios del catálogo ya incluyen IVA. Al completar un pedido, el stock se descuenta solo.
- **Catálogo sin precio (26-nov):** el catálogo se monta sin precios y con stock 0; el dueño los pone después.
  Sin precio no se puede pedir. "Sin precio" = precio 0 en la base.
- **Categorías:** viven en la tabla `product_categories` (no en el código). Cada una tiene un grupo para el tablero.
- **Copiador:** solo agrega productos nuevos; nunca cambia lo que ya está en el CRM (el dueño organiza a su gusto).
- **Pedidos:** número consecutivo automático (#1, #2…). Las ventas del tablero cuentan pedidos enviados y completados.
  Un vendedor ve todos los pedidos, pero solo cambia los suyos; el admin cambia todos.
- **Despachos (28-nov):** un pedido se completa solo al marcarlo entregado en Despachos (o en la sección Despacho del
  pedido). Lo despacha y lo entrega su vendedor o un admin. Fecha de despacho o entrega: si es hoy, la hora de ese
  momento; si fue otro día, ese día al mediodía (no se aceptan fechas futuras).
- **Prospectos (28-nov):** son clientes con estado "prospecto" (misma tabla de clientes). Se crean con solo el
  nombre; pasan a "pendiente" solos al enviarse su primer pedido, o a mano con "Pasar a cliente". Mientras son
  prospectos, el NIT y la ciudad son opcionales.
- **Tareas (28-nov):** cada vendedor se asigna las suyas; el admin puede asignarlas a cualquiera. El admin ve por
  defecto las del equipo y cada vendedor las suyas (los dos pueden cambiar la vista).
- Carpeta del proyecto: `Documentos\Proyectos\crm-three-lions`. Repositorio: `CRMthreelions` (cuenta cardonaventas33-blip). Rama: `main`.
- Pantallas internas en `src/app/(app)/` (con menú); `/login` va fuera, sin menú.
- Nombres de las claves: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (pública por diseño) y
  `SUPABASE_SECRET_KEY` (solo servidor). Supabase usa las claves nuevas `sb_publishable_` y `sb_secret_`.
- **Colores:** fondo blanco, letras negras y **dorado** de acento como el logo de Distrifiltros (desde el 4-dic-2026;
  antes era el rojo `#c8102e` de Three Lions). El rojo quedó solo para avisos (`danger`).
  En el código: `bg-paper`, `text-ink`, `text-ink-soft`, `border-line`, `bg-mist`, `bg-brand`, `bg-brand-dark`, `bg-brand-soft`, `text-ok`,
  y para avisos `text-danger`, `bg-danger`, `bg-danger-soft`.
  Letra sobre los botones dorados: `text-on-brand`; sobre el rojo: `text-on-danger` (nunca `text-white`). No usar colores
  fijos (white, black, gray-…): así el modo oscuro funciona solo. Excepción: el velo detrás del menú del celular (`bg-black/50`).
- **Modo oscuro:** opcional; por defecto el CRM se ve claro (como lo diseñó el dueño).
- **Navegación:** menú lateral con íconos y grupos (como la referencia del dueño), sin carpetas.
- **Agenda:** lunes a sábado, sin domingos.
- **Fotos del catálogo:** en `fotos-catalogo/`, fuera de GitHub; se suben al almacén `productos` de Supabase.
- **Hosting:** Vercel Hobby (gratis) mientras se construye; es solo para uso no comercial. Antes de la Fase 5,
  decidir entre Vercel Pro (unos 20 USD al mes) u otro servicio que permita uso comercial gratis.
- **Publicar:** antes de subir cambios a GitHub (y por lo tanto a la página pública), Claude pregunta al dueño.

## Líneas de plumillas del dueño (marca IMCOV) — ya están en el catálogo
Cada medida es un producto distinto (cada pulgada del rango, 59 en total):

| Línea | Medidas | Foto |
|---|---|---|
| Plumilla Multiacople Trasera | 10" a 16" | `plumilla-multiacople-trasera.jpg` |
| Plumilla Multiacople Delantera | 14" a 26" | `plumilla-multiacople-delantera.jpg` |
| Plumilla Metálica | 14" a 26" | `plumilla-metalica.jpg` |
| Plumilla Aerodinámica (De Lujo) | 14" a 26" | `plumilla-aerodinamica-de-lujo.jpg` |
| Plumilla Siliconada | 14" a 26" | `plumilla-siliconada.jpg` |

**30-nov-2026: el dueño pidió quitar las imágenes de las plumillas.** Se les quitó la foto a las 59 (en el catálogo
salen con el ícono gris de "sin foto"). Los 5 archivos **no se borraron**: siguen en el almacén `productos/lineas/`
(los nombres de la tabla de arriba) y en la carpeta `fotos-catalogo/` del computador. Para volver a ponerlas: en
Catálogo, editar una plumilla de la línea → subir la foto → "Usar en toda la línea" (o pedírselo a Claude).

## Notas técnicas
- Supabase: proyecto `ucqieorrhxxysrckpsrn` (región us-west-2, Postgres 17). Las tablas nuevas NO reciben permisos
  automáticos: cada migración debe dar los GRANT necesarios.
- Probar permisos: bloque `do $$ ... $$` que crea usuarios de prueba, usa `set local role authenticated` con
  `request.jwt.claims`, y termina con `raise exception` para que todo se deshaga.
- La numeración de pedidos usa una secuencia: las pruebas que se deshacen igual gastan números. Si la tabla `orders`
  está vacía, se reinicia con `select setval(pg_get_serial_sequence('public.orders', 'number'), 1, false);`.
- La computadora y la página publicada usan la MISMA base de datos: los datos de prueba se borran al terminar.
- Acciones del servidor que terminan con `redirect()` llamadas desde un botón (no un formulario): el botón solo
  muestra el mensaje si hay `error`; si sale bien, la página cambia sola.
- Revisor de seguridad de Supabase: avisa que está apagada la "protección de contraseñas filtradas". Revisarlo en la
  Fase 5 (puede requerir plan de pago).
- Si faltan las claves en Vercel, el middleware responde 503 "Falta configurar las claves de Supabase".
- En Vercel, las claves van en el PROYECTO: proyecto → Settings → Environment Variables → pestaña **"Proyecto"**,
  botón "Agregar variable de entorno". NO en la página del equipo ni en la pestaña "Compartido" (esas no llegan al
  proyecto si no se conectan). El buscador de arriba no guarda nada. Revisar que los nombres no pierdan la primera letra.
  Después de cambiarlas hay que volver a publicar.
- Claves secretas de Supabase: `default` la usa el computador (`.env.local`) y `vercel` la usa la página publicada
  (se creó aparte porque copiar la `default` a mano falló dos veces). Si Supabase rechaza la clave del servidor,
  el aviso de "Usuarios" dice la forma de la clave (largo, prefijo, puntos ocultos) sin mostrar su valor.
- Diagnóstico útil: en los registros de Supabase (`edge_logs`) se ve cada intento contra `/auth/v1/admin/users`
  con su código (401 = clave rechazada) y una pista (`unauthorized_hint`).
- Subir a GitHub: la cuenta está guardada en este computador. Si vuelve a pedir inicio de sesión, usar
  `git credential-manager github login --device` en el panel Terminal.
- Pegar claves o contraseñas: lo que funciona con el dueño es una ventana de PowerShell aparte
  (`scripts\guardar-claves.ps1`, `scripts\crear-admin.ps1`). El portapapeles a veces queda bloqueado en Windows.
- Antes de `npm run build` hay que detener el servidor de desarrollo (ambos usan `.next`). Después de compilar,
  el servidor de desarrollo a veces se cierra con "EINVAL … readlink" (OneDrive y la carpeta `.next`):
  basta con arrancarlo otra vez. Si es `npm run build` el que falla con "EINVAL … readlink" en algún archivo de `.next`
  (y repetir no sirve), se borra la carpeta generada con `cmd /c "rmdir /s /q .next"` y se compila otra vez (Next la
  crea sola; no tiene datos del dueño). Pasó el 28-nov y el 4-dic.
- Programas con la clave secreta (leen `.env.local` sin mostrarla): `scripts/cargar-plumillas.mjs` y
  `scripts/imcovalle.mjs`. Ambos se pueden correr varias veces sin repetir productos; `--simular` no cambia nada.
- Búsqueda: la columna `products.search` se calcula sola (nombre + código + línea + medida + marca, sin tildes).
  En el código, `palabrasDeBusqueda()` limpia lo que escribe la persona igual que la base.
- En Windows, los scripts de Node que se conectan a internet terminan con `process.exitCode`, no con `process.exit()`.
- Componentes del navegador que cambian de estado después de un `redirect()` a la misma página (por ejemplo
  `AccionesDespacho`): se les pone `key` con el estado para que no quede abierto el formulario anterior.
- Filas que dependen del ancho de su caja y no de la pantalla: `@container` en la caja y `@lg:` en los hijos
  (Tailwind v4). Así se arregló la lista de productos del pedido junto a la columna derecha.

## Limpieza pendiente (con tu permiso)
- Archivos de ejemplo de Next.js en `public/` (`next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg`).
- Variable vieja "Crmthreelions" en Vercel: no se usa.
