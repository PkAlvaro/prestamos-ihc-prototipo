# Préstamos · Prototipo IHC

Prototipo de interfaz del **módulo de Préstamos** del Centro de Alumnos de Ingeniería UC, preparado
para el curso de Interacción Humano-Computador. Es una copia de la interfaz real que funciona
**completamente en el navegador, sin servidor y con datos ficticios**. Las siete decisiones de
diseño del informe ya están integradas: son la base sobre la que se trabajan las próximas
propuestas.

## Qué incluye

- **Panel de staff** (`#/prestamos/...`): lo que usa el equipo del mesón.
  - *Nuevo préstamo*: escanear TUC/RUT, armar el préstamo (artículos y combos), registrar
    estudiantes nuevos con consentimiento, entregar insumos.
  - *Activos* y *Vencidos*: devolver (de a uno o en lote), multas, transferir préstamos.
  - *Stock*: artículos, combos e insumos.
  - *Historial*, *Estudiantes*, *Análisis* (gráficos por carrera), *Mailing* y *Contabilidad*.
- **Autorregistro del estudiante** (`#/prestamos/autorregistro`): el formulario que el
  estudiante abre desde su celular escaneando el QR del mesón.

## Decisiones de diseño integradas (curso IHC)

La numeración es la misma del informe.

### Decisión 1. Retomar los registros pendientes de verificación
Si quien está en el mesón tiene que esperar (el código de verificación de su correo, fue a buscar
la credencial…), el operador pulsa **Poner en espera**, elige el motivo con un toque y atiende a la
siguiente persona. La atención (estudiante, carrito y registro a medio llenar) queda en la bandeja
**En espera** con el motivo, hace cuánto espera y, si aplica, cuándo vence el código. **Retomar** la
vuelve a poner en pantalla; si había otra atención en curso, esa pasa a la bandeja en su lugar. El
contador en *Nuevo préstamo* recuerda que hay gente esperando aunque se esté en otra pestaña, y la
bandeja sobrevive a un recargo de página.

Código: `components/AtencionesEnEspera.jsx`, handlers en `hooks/usePrestamosActions.js`
(sección *Atenciones en espera*), estado en `context/EscaneoContext.jsx`.

### Decisión 2. Encontrar materiales usando nombres habituales y sinónimos
El operador no necesita saber cómo se llama cada cosa en el inventario: buscar **bata** sugiere los
**delantales**, **calcu** o **casio** las calculadoras, **zapatilla** el alargador. Cada sugerencia
explica por qué aparece («bata» = delantal). Hay dos fuentes:

- un diccionario general del mesón (`utils/sinonimos.js`), y
- los **otros nombres** propios de cada artículo, que el staff edita desde *Stock* (ej. la
  calculadora gráfica también es «la TI»).

También se puede buscar por el código del artículo (`CALC-01`).

### Decisión 3. Confirmar y poder revertir una devolución
Antes de registrar una devolución se muestra el estudiante (con RUT), el objeto con su **código** y
la fecha del préstamo, con el botón **Confirmar devolución**. Cada devolución queda en
**Movimientos del turno** (en la versión ajustada, *Movimientos de hoy*; junto a *Activos* y *Vencidos*) con un botón **Revertir**, que vuelve a
dejar activo el préstamo a nombre del mismo estudiante y registra quién lo revirtió y a qué hora.

Código: `components/ResumenDevolucion.jsx`, `ConfirmarDevolucionModal.jsx`, `MovimientosTurno.jsx`.

### Decisión 4. Reportar diferencias de disponibilidad
Al elegir un material por nombre (en la barra del mesón o en su ficha de Stock) aparece **Reportar
diferencia de disponibilidad**: el encargado indica cuántas unidades libres ve en el estante y, si
quiere, un comentario. La ficha queda con el aviso **Disponibilidad por revisar**. El reporte no
cambia las existencias: desde Stock, **Revisar** permite cerrarlo o corregir con *Ajustar stock*.

Código: `components/DisponibilidadPorRevisar.jsx`, API `reportarDiferenciaDisponibilidad` y
`revisarReporteDisponibilidad`.

### Decisión 5. Validar los datos al registrar materiales
Nuevo artículo, Ajustar stock, Nuevo insumo, Reponer y el nuevo **Agregar existencias** (elegir un
material registrado e indicar cuánto se agrega) exigen un nombre reconocible y una cantidad válida:
enteros ≥ 0 para el stock y > 0 para lo que se agrega. Al enviar, cada campo con problemas muestra
su mensaje al lado y lo demás se conserva. Un nombre ya registrado ofrece agregarle existencias.

Código: `components/FormularioValidado.jsx` (genérico), `FormulariosInventario.jsx`,
`utils/validacionInventario.js`.

### Decisión 6. Buscar personas y materiales desde una misma barra
La barra del mesón busca personas por nombre o RUT (con o sin puntos) además de materiales. Los
resultados se agrupan en **Personas** (nombre y RUT) y **Materiales** (nombre y disponibilidad); si
lo escrito coincide con ambos, se ven las dos secciones. ↑/↓ y Enter para elegir.

Código: `components/SugerenciasBusqueda.jsx`, `personasSugeridas` en `hooks/usePrestamosPageState.js`.

### Decisión 7. Diferenciar una lista vacía de una que todavía está cargando
Mientras se cargan los préstamos se ve **Cargando préstamos...**. Al terminar se muestran los
registros, o **No hay préstamos activos** si no hay ninguno (o *Sin resultados para esa búsqueda* si
se estaba filtrando). Si la conexión falla, se avisa y se ofrece **Reintentar**.

Código: `components/MensajeListaVacia.jsx`.

## Ajustes tras el testeo (Grupo 6, noviembre 2026)

El Grupo 6 probó el prototipo con 4 participantes (SUS promedio 53,1). En el encabezado del panel,
**Testeada / Ajustada** alterna entre la versión que se probó y la que incorpora estos ajustes, y
el botón ✦ muestra u oculta las marcas **Ajuste N** sobre lo que cambió. En el inicio, cada cambio abre
el panel con un **ejemplo armado** (por ejemplo, la búsqueda «Catalina Pizarro» ya escrita) y una
línea que dice qué mirar. Los ajustes se numeran
en el orden en que aparecen en el inicio, agrupados por tarea.

| Ajuste | Grupo | Hallazgo | Qué cambia |
|---|---|---|---|
| 1 | Prestar | Dos «Catalina Pizarro» y se elegía adivinando | Cada persona muestra carrera y préstamos activos, y un aviso si hay otra con nombre parecido; la tarjeta de la persona elegida muestra su RUT y, sin persona, dice «Esperando RUT». |
| 2 | Prestar | «¿Por qué aparecen materiales junto a personas?» | En la barra única, **Personas** y **Materiales** tienen su color e ícono. Se parte por el RUT: con números van primero las personas; con letras, los materiales (el nombre es respaldo). El texto guía queda en «RUT, nombre o material…» (la TUC trae el RUT: nombrarla aparte es redundante). La barra única se mantiene: es parte central del sistema. |
| 3 | Prestar | Cambios bruscos al elegir («¿ya seleccioné el material?») | Aviso "Atendiendo a…" y "… agregado al préstamo", y el artículo recién agregado se resalta un momento. |
| 4 | Prestar | «Calculadora científica #1 / #2» separadas | Una sola «Calculadora científica». Es un cambio de datos: aplica a ambas versiones. |
| 5 | Corregir y devolver | No se podía corregir un préstamo (4 de 4 devolvieron y volvieron a prestar) | **Corregir** (lápiz) en cada préstamo: *se llevó otro artículo* (cambia por el correcto) o *no se llevó nada* (anula, con motivo). No inventa una devolución; queda en Movimientos de hoy y se puede deshacer. |
| 6 | Corregir y devolver | «¿Para qué sirve traspasar?» | "Transferir" pasa a **Pasar a otra persona**, a la vista junto a Corregir, con explicación. |
| 7 | Corregir y devolver | El lápiz parecía "editar" pero era para notas | Ícono de nota y texto "Agregar nota" siempre visible. |
| 8 | Corregir y devolver | "Movimientos del turno" mostraba en realidad todo lo del día | Se llama **Movimientos de hoy** e indica que se vacía a medianoche (lo anterior queda en Historial). |
| 9 | Vencidos | Pedido del equipo: avisar a quienes no han devuelto | **Recordar** en cada persona de Vencidos abre un correo individual con el detalle de sus préstamos, con asunto y mensaje editables, revisión antes de enviar y respuesta a cai@caiuc.cl. **Recordar por correo** (arriba) avisa a varios a la vez: **un correo por persona** con todos sus vencidos y la multa total; se elige a quién, se ve el correo tal como llegará y se confirma antes de enviar. En Mailing, *Notificar* pasa por el mismo flujo. El sistema real envía uno por préstamo: llevarlo a producción requiere una plantilla y un endpoint nuevos. |
| 10 | Inventario | Reportar una diferencia de disponibilidad que el mismo miembro puede corregir era un paso de más | Al elegir un material en Nuevo préstamo, su **total** se ajusta con − / + ahí mismo, sin ir a Stock ni escribir un motivo. Cada cambio queda en **Stock › Cambios** (quién, cuándo, artículo, de cuánto a cuánto): una sola lista, últimos 30 días por defecto y búsqueda por artículo, para no cargar las tarjetas. Los clics seguidos de una persona sobre el mismo artículo se juntan en una fila con el cambio neto. En la versión ajustada desaparecen «Reportar diferencia de disponibilidad» (Decisión 4) y el botón «Agregar existencias» (redundante: sumar unidades se hace con − / + o tocando el total); si en «Nuevo artículo» el nombre ya existe, se ofrece ajustar su total. |
| 11 | General | Botón de confirmar y textos con poco contraste | Todo el texto con contraste WCAG AAA (7:1), en modo claro y oscuro; CSS generado por `scripts/contraste/generar.py`. |
| 12 | General | "Hace un momento" en préstamos de horas distintas | La última hora se cuenta en minutos ("hace 20 min"). |
| 13 | General | La ayuda describía el flujo anterior | La ayuda (botón *Ayuda*) se ordena por tarea y explica lo nuevo: buscar personas, poner en espera, corregir, revertir, notas, recordatorios y reportes de inventario. La versión testeada conserva la ayuda original. |

Código: catálogo en `src/modules/prestamos/novedades.js`; capa de versiones en `src/novedades/`
(`useNovedad`, `SoloConMejora`, `novedadActiva`, `MarcaNuevo`); corrección en
`components/CorregirPrestamoModal.jsx` y API `corregirArticuloPrestamo`, `anularPrestamo` y
`revertirMovimiento`.

## Qué está simulado

| En el sistema real | En el prototipo |
|---|---|
| API y base de datos | `src/mock/` — datos en memoria guardados en `localStorage` |
| Inicio de sesión | Usuario fijo; el rol (Admin / Miembro) se cambia arriba a la derecha |
| Código de verificación por correo | Siempre `123456` |
| Verificación anti-bot | Se aprueba sola |
| Envío de correos (Mailing) | No se envía nada; solo se registra en el historial |
| Búsqueda semántica de artículos | Búsqueda difusa (fuse.js) |

La regla de multas es la misma del sistema real: 48 horas hábiles de gracia, luego $500 por cada
24 horas hábiles de atraso, con tope de $6.000.

El botón ↻ del encabezado vuelve a los datos iniciales.

> Todos los nombres, RUT y correos son inventados.

## Correr en local

Requiere Node 20.19+.

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tests de componentes y de la API simulada
npm run build    # genera dist/ (sitio estático)
```

## Estructura

```
src/
  App.jsx                       inicio del prototipo y rutas
  mock/                         "backend" simulado (semilla + reglas de negocio)
  modules/prestamos/            módulo copiado tal cual del sistema real
    services/prestamosApi.js    misma interfaz que la API real, resuelta contra src/mock
    components/ hooks/ pages/   UI (aquí van las mejoras)
  modules/shared/               encabezado, layout y componentes públicos
  modules/auth/                 sesión simulada
  index.css                     tokens del design system (Tailwind 4, @theme)
```

Las mejoras de interfaz deberían tocar `components/`, `pages/` y `hooks/`. Si una mejora necesita
datos nuevos, se agregan en `src/mock/seed.js` y en `prestamosApi.js`.

## Publicación

Cada push a `main` publica el sitio en GitHub Pages (`.github/workflows/pages.yml`). La primera vez
hay que activar *Settings → Pages → Source: GitHub Actions*.
