# Plan de implementación

**Objetivo:** publicar el 30 de diciembre un CRM jurídico web con acceso, clientes, expedientes, archivos, buscador, plazos y lectura de documentos con IA.

**Arquitectura:** Next.js lee los datos en Server Components y los modifica con Server Actions. Supabase aplica los permisos por fila, de modo que un fallo en una pantalla no expone datos de otro despacho. Los archivos van del navegador a Supabase Storage sin pasar por Vercel.

**Alcance y decisiones:** [plan.md](plan.md)

## Reglas comunes

- Todo el texto visible, en español. Fechas en formato `dd/mm/aaaa` y zona horaria `Europe/Madrid`.
- Solo datos ficticios. Los correos de ejemplo usan el dominio `example.com`.
- Ninguna clave en el repositorio: `.env.local` está ignorado y `.env.example` va sin valores.
- La clave secreta de Supabase solo se usa en scripts locales, nunca en la aplicación.
- Toda tabla lleva `despacho_id` y permisos por fila activados en la misma migración que la crea.
- Cada tarea empieza por su prueba, y termina con `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` sin errores.
- Un commit por paso terminado; una pull request por rama.

## Estructura

```
src/
  app/
    login/                  acceso
    (panel)/                pantallas con sesión y menú lateral
      page.tsx              inicio
      clientes/  expedientes/  documentos/  plazos/
    api/ia/documento/       lectura con IA
    api/cron/activo/        consulta diaria que evita la pausa de Supabase
  components/ui/            componentes de shadcn/ui
  components/               piezas compartidas
  features/<área>/          acciones, consultas, validación y componentes de cada área
  lib/supabase/             clientes de servidor y navegador, sesión
  lib/                      NIF, fechas y utilidades
  proxy.ts                  renueva la sesión y protege las páginas
supabase/migrations/        cambios de la base de datos
scripts/datos-demo.ts       crea y restaura los datos ficticios
tests/e2e/                  recorridos en el navegador
```

## Base de datos

| Tabla | Campos propios |
| --- | --- |
| `despachos` | `nombre` |
| `perfiles` | `id` (usuario), `despacho_id`, `nombre` |
| `clientes` | `tipo` (fisica, juridica), `nombre`, `nif`, `email`, `telefono`, `direccion`, `estado` (activo, potencial, inactivo), `notas` |
| `expedientes` | `cliente_id`, `referencia`, `titulo`, `estado` (abierto, en_tramite, suspendido, archivado, cerrado), `materia`, `organo`, `numero_autos`, `parte_contraria`, `responsable_id`, `fecha_apertura` |
| `actuaciones` | `expediente_id`, `tipo` (nota, llamada, reunion, escrito, notificacion, resolucion, vista), `fecha`, `descripcion`, `autor_id` |
| `documentos` | `cliente_id`, `expediente_id` (opcional), `nombre`, `ruta`, `tipo_mime`, `tamano`, `subido_por` |
| `plazos` | `expediente_id`, `documento_id` (opcional), `clase` (plazo, tarea), `titulo`, `fecha`, `responsable_id`, `completado_en` |
| `analisis_documentos` | `documento_id`, `resumen`, `partes`, `fechas`, `modelo` |

- El NIF es único por despacho cuando existe.
- Una clave externa compuesta obliga a que el expediente de un documento sea del mismo cliente, y a que ambos sean del mismo despacho.
- No se puede borrar un cliente con expedientes ni un expediente con documentos: se archivan.
- `mi_despacho()` devuelve el despacho del usuario; las políticas de todas las tablas la usan.
- El almacén `documentos` es privado, y la ruta es `<despacho_id>/<cliente_id>/<documento_id>/<archivo>`.

## Casos que se deben cubrir

1. Buscar «garcia» encuentra «García»; buscar un teléfono con espacios lo encuentra sin ellos. → Tareas 3 y 6
2. Pulsar dos veces «Guardar» no crea dos fichas. → Tarea 3
3. Una subida interrumpida no deja un documento que no se abre. → Tarea 5
4. Un nombre de archivo con tildes, espacios o `#` se sube, se abre y se descarga con su nombre original. → Tarea 5
5. Un plazo que vence hoy aparece como «Vence hoy», no como vencido, también de madrugada. → Tarea 7

## Tarea 1. `feat/base`

**Produce:** `formatearFecha(iso: string): string` en `src/lib/fechas.ts`; estructura de pantallas con menú; comandos `lint`, `typecheck`, `test`, `test:e2e` y `build`.

- [x] Crear el proyecto Next.js con TypeScript, ESLint, Tailwind, `src/` y App Router; añadir shadcn/ui, Vitest y Playwright.
- [x] Prueba: `formatearFecha("2026-12-30")` devuelve `"30/12/2026"`. Comprobar que falla, implementarla y comprobar que pasa.
- [x] Definir colores, tipografía y menú lateral: Inicio, Clientes, Expedientes, Documentos y Plazos. En el móvil, el menú se abre con un botón.
- [x] Añadir en GitHub Actions las comprobaciones de cada pull request.
- [x] Conectar Vercel con el repositorio y comprobar que la dirección de prueba abre.

## Tarea 2. `feat/acceso`

**Produce:** `crearClienteServidor()` en `src/lib/supabase/servidor.ts`; `obtenerPerfil(): Promise<Perfil>` con `{ id, nombre, despachoId, despacho }`; función SQL `privado.mi_despacho(): uuid`.

- [x] Migración con `despachos`, `perfiles`, `mi_despacho()` y sus permisos. Desactivar el registro de usuarios en Supabase.
- [x] Script de datos con dos despachos y un usuario en cada uno; la contraseña se lee de `.env.local`.
- [x] Prueba de permisos: el usuario del despacho A no lee ni modifica filas del despacho B.
- [x] Prueba en navegador: sin sesión, `/clientes` lleva a `/login`; con datos incorrectos aparece «Correo o contraseña incorrectos»; con datos correctos se entra; al salir, la página vuelve a estar protegida.
- [x] Implementar `proxy.ts` con `getClaims()`, la pantalla de acceso y el cierre de sesión.

## Tarea 3. `feat/clientes`

**Produce:** `validarNif(valor: string): boolean` y `normalizarNif(valor: string): string` en `src/lib/nif.ts`; `normalizarBusqueda(texto: string): string` en `src/lib/busqueda.ts`; `guardarCliente(supabase, datos, { nuevo })`, `buscarClientes(supabase, texto, pagina)` y `obtenerCliente(supabase, id)` en `src/features/clientes/datos.ts`.

- [x] Pruebas de NIF: `12345678Z` y `X1234567L` son válidos; `12345678A` no lo es; `" 12345678-z "` se normaliza a `12345678Z`. Admitir también el CIF.
- [x] Prueba de búsqueda: `normalizarBusqueda("García ")` devuelve `"garcia"`.
- [x] Migración de `clientes` con permisos, NIF único por despacho e índice de búsqueda sin tildes.
- [x] Pruebas en navegador: crear, editar y encontrar un cliente por nombre sin tilde, NIF y teléfono con espacios; un NIF repetido muestra «Ya existe un cliente con este NIF»; una doble pulsación crea una sola ficha.
- [x] Implementar listado, ficha y formulario. Solo el nombre es obligatorio.

## Tarea 4. `feat/expedientes`

**Consume:** `obtenerCliente`. **Produce:** `guardarExpediente(datos)`, `obtenerExpediente(id)`, `listarExpedientes(filtros)` y `registrarActuacion(datos)` en `src/features/expedientes/`.

- [x] Migración de `expedientes` y `actuaciones` con permisos. La referencia es automática, `AAAA/NNNN`, única por despacho.
- [x] Prueba: dos expedientes creados a la vez reciben referencias distintas.
- [x] Prueba en navegador: crear un expediente desde la ficha del cliente, cambiar su estado, anotar una llamada y verla como última actuación.
- [x] Implementar listado con filtros por estado y ficha con la cabecera «en qué punto está». Por defecto no se muestran los archivados ni los cerrados.

## Tarea 5. `feat/archivos`

**Consume:** `obtenerCliente`, `obtenerExpediente`. **Produce:** `prepararSubida(datos)`, `confirmarSubida(id)`, `obtenerEnlace(id): Promise<string>` y `buscarDocumentos(texto)` en `src/features/documentos/`.

- [x] Migración de `documentos` con permisos, almacén privado y sus políticas por despacho.
- [x] Pruebas: el usuario del despacho A no abre un archivo del B; un documento no puede ir a un expediente de otro cliente.
- [x] Pruebas en navegador: subir, encontrar, ver y descargar `Demanda nº 1 #final.pdf` conservando el nombre; un archivo de más de 50 MB muestra «El archivo supera los 50 MB»; una subida cortada no aparece en el listado.
- [x] Implementar subida directa con progreso y arrastre, visor de PDF e imágenes, y descarga del resto. Los enlaces caducan a los 5 minutos.

## Tarea 6. `feat/busqueda-inicio`

**Consume:** `normalizarBusqueda`. **Produce:** `buscarTodo(texto): Promise<{ clientes, expedientes, documentos }>` en `src/features/busqueda/`.

- [x] Prueba: buscar por nombre, teléfono, NIF, número de autos y nombre de archivo devuelve el elemento correcto en su grupo.
- [x] Prueba en navegador: `Ctrl+K` abre el buscador; con las flechas y `Intro` se llega a la ficha.
- [x] Implementar el buscador en todas las pantallas y el inicio con expedientes recientes. Sin resultados, ofrecer «Crear cliente».

## Tarea 7. `feat/plazos-tareas`

**Produce:** `estadoPlazo(fecha: string, ahora: Date): "vencido" | "hoy" | "proximo" | "futuro"` en `src/lib/fechas.ts`; `guardarPlazo(datos)` y `completarPlazo(id)` en `src/features/plazos/`.

- [x] Pruebas de `estadoPlazo` para el `2026-12-28`: a las `2026-12-27T23:30:00Z` es `"hoy"`; a las `2026-12-28T23:30:00Z` es `"vencido"`. «Próximo» son los 7 días siguientes.
- [x] Migración de `plazos` con permisos.
- [x] Prueba en navegador: crear un plazo, verlo en Inicio y en su expediente, completarlo y deshacerlo.
- [x] Implementar la lista por urgencia y añadir los plazos a Inicio y a la cabecera del expediente.

## Tarea 8. `feat/ia-documentos`

**Consume:** `obtenerEnlace`, `guardarPlazo`. **Produce:** `analizarDocumento(id): Promise<Analisis>`, con `resumen`, `partes: { nombre, papel }[]` y `fechas: { fecha, motivo, cita }[]`.

- [ ] Elegir el modelo: probar con un PDF ficticio los modelos del nivel gratuito de AI Gateway. Si ninguno sirve, decidir si se usa la API de Claude o una respuesta simulada e indicada.
- [ ] Pruebas con respuestas simuladas: una respuesta con formato incorrecto o sin crédito muestra un aviso y no guarda nada; ninguna fecha se convierte en plazo sin confirmación.
- [ ] Migración de `analisis_documentos` con permisos. Límite de 20 análisis por despacho y día.
- [ ] Implementar el panel junto al documento, con el aviso de contenido generado por IA y el botón «Añadir como plazo».
- [ ] Tratar el texto del documento como datos: las instrucciones escritas dentro de un PDF no cambian el comportamiento.

## Tarea 9. `docs/entrega`

- [x] Completar los datos ficticios: 12 clientes, 18 expedientes, 25 documentos y 16 plazos, casi todos relativos al día de ejecución. `npm run datos-demo` los restaura.
- [x] Programar la consulta diaria que mantiene activa la base de datos. No necesita clave: solo pregunta la hora.
- [ ] Revisar los avisos de seguridad de Supabase, los permisos y que no haya claves en el historial.
- [ ] Recorrer en la web publicada, en ordenador y móvil, todo lo que probará quien evalúa.
- [x] Escribir el README: qué es, organización, herramientas de IA usadas y para qué, y mejoras pendientes. Preparar el guion del vídeo.
- [ ] Preparar el mensaje de entrega con el enlace, el usuario de prueba y el acceso al repositorio.
