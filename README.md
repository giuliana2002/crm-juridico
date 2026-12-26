# CRM jurídico

Aplicación web para que un despacho pequeño tenga en un solo sitio sus clientes, expedientes, documentos y plazos.

Resuelve un problema concreto: **llama un cliente y nadie encuentra sus papeles ni sabe en qué punto está su asunto.** Aquí se pulsa Ctrl+K, se escribe su nombre o su teléfono y aparecen su ficha, sus expedientes y sus documentos.

**Web:** https://crm-juridico-ivory.vercel.app. El usuario de prueba y su contraseña van en el mensaje de entrega.

Todos los datos son ficticios: personas, empresas, juzgados y documentos.

## Qué se puede hacer

- **Clientes:** crear, editar y buscar por nombre, teléfono, NIF o correo. La ficha reúne sus asuntos y sus documentos, y arriba lleva un **resumen para la llamada**: cómo va cada asunto, qué vence y qué papel falta.
- **Expedientes:** cada uno es una carpeta ligada a un cliente, con su fase, los datos del juzgado, lo que toca hacer y todo lo que ha pasado.
- **Documentos:** se suben arrastrándolos a un cliente o a un expediente, hasta 50 MB cada uno. Se buscan por archivo, cliente o asunto, y los PDF y las imágenes se ven sin descargarlos.
- **Anotar una llamada:** desde la ficha o la carpeta, una sola ventana guarda qué se ha hablado y la siguiente tarea con su fecha.
- **Conflicto de intereses:** al dar de alta un cliente o un expediente, avisa si la parte contraria ya es cliente o si quien llega es el contrario en otro asunto. Solo compara nombres; decide el abogado.
- **Lectura de documentos con IA, simulada:** resume un documento, dice quién aparece y qué fechas trae, con la frase de donde salen, y propone qué apuntar. Nada se guarda hasta que el abogado lo confirma. [Qué hay de simulado](#lectura-de-documentos-simulada).
- **Plazos y tareas:** ordenados por urgencia, con los vencidos primero. Inicio enseña lo más urgente y los próximos diez días.
- **Quién puede entrar:** la administración acepta o rechaza solicitudes, invita con códigos de un solo uso y quita accesos. Quien necesita un abogado deja su nombre, su teléfono y cuándo llamarle. Cada cliente ve solo por dónde van sus asuntos.
- **Perfiles:** cada abogado pone su foto, sus datos y si está en línea, no disponible o de vacaciones, con quién atiende mientras. Cada cliente completa su foto, su DNI y sus datos, que solo ve su despacho.
- **A gusto de cada uno:** el despacho pone su nombre, logotipo, color y saludo; cada abogado, su fondo, el orden de las carpetas y con cuántos días se destaca un plazo; cada cliente, el tamaño de la letra, el fondo, cómo se le llama y cómo prefiere que le avisen.
- **Buscador general** desde cualquier pantalla, sin que importen tildes ni espacios.

Funciona en ordenador y en móvil.

## Cómo está hecho

Next.js y TypeScript, publicados en Vercel. Supabase pone la base de datos, el inicio de sesión y el almacén de archivos, en la Unión Europea. Todo con planes gratuitos.

```
src/app/         páginas y direcciones
src/features/    una carpeta por parte: acceso, clientes, expedientes, documentos, lectura, plazos y búsqueda
src/components/  piezas comunes: formularios, menú y paginación
src/lib/         fechas, validación, búsqueda y conexión con Supabase
supabase/        tablas y permisos, en migraciones
scripts/         datos ficticios
tests/           pruebas de permisos y recorridos en el navegador
```

Cada parte se hizo en su rama y tiene su pull request. El porqué de cada decisión está en el [plan](docs/plan.md) y los pasos, en el [plan de implementación](docs/implementacion.md).

### Seguridad

- Los permisos están en la base de datos: cada tabla comprueba el despacho de quien pregunta. Aunque fallara una pantalla, no se verían datos de otro despacho.
- Los archivos están en un almacén privado y se abren con enlaces que caducan a los cinco minutos.
- La actividad de un expediente no se puede editar ni borrar. Los clientes no se borran: pasan a inactivos.
- Las claves están en variables de entorno, fuera del repositorio.
- **Contraseñas:** para cambiarla hay que escribir la actual. Tras ocho fallos, esa persona espera un cuarto de hora; las demás siguen entrando.
- **Segundo paso:** la administración puede pedir, además, un código del móvil desde «Mi perfil». Sin él, la base de datos no enseña nada. Quien pierda el móvil necesita que se quite su factor en Supabase, en Authentication, Users.
- **Cuentas de prueba:** están marcadas como compartidas y nadie puede cambiarles la contraseña ni ponerles el segundo paso.
- **Solicitudes de la web:** cinco por hora y persona. Quien envíe muchas se frena solo a sí mismo.
- **En el navegador:** la página solo ejecuta sus propios programas y la sesión no se puede leer desde ellos.

En un proyecto de Supabase publicado hay que activar a mano, en Authentication, Providers, Email, la opción que exige la contraseña actual para cambiarla.

## Herramientas de IA

Todo el proyecto se ha hecho con **Claude Code**, de Anthropic:

- **Planificar:** comparar tecnologías, repartir el trabajo en ramas y decidir qué dejar fuera.
- **Diseñar:** estudiar otros programas para despachos y preparar una maqueta, corregida varias veces antes de programar.
- **Programar:** escribir el código, las tablas y los permisos.
- **Comprobar:** escribir y ejecutar las pruebas, y revisar capturas de cada pantalla en ordenador y móvil.
- **Datos y textos:** inventar los datos de prueba y redactar esta documentación.

Las decisiones de alcance, plazos y diseño las ha tomado Giuliana. La aplicación publicada no envía datos a ninguna IA.

### Lectura de documentos, simulada

No hay ninguna IA conectada, porque haría falta una clave de pago. Las lecturas de los 26 documentos de ejemplo están preparadas y la pantalla lo avisa. La aplicación reconoce cada uno por su contenido, aunque se vuelva a subir con otro nombre. De cualquier otro documento dice que no lo ha leído, sin inventarse nada.

Lo demás funciona de verdad: revisar cada propuesta, apuntarla en Plazos y guardar el resumen en la actividad. Para conectar una IA habría que cambiar `leerDocumento`, en `src/features/lectura/lectura.ts`.

## Mejoras pendientes

- Conectar la lectura de documentos a una IA de verdad.
- Avisos por correo. Por ahora, lo que elige el cliente se ve en su ficha y el despacho le avisa a mano.
- Quitar un documento subido por error. Hoy no se puede.
- Reanudar subidas grandes si se corta la conexión. Hoy se reintentan desde el principio.
- Buscar dentro del texto de los documentos.

La aplicación no calcula plazos procesales: la fecha la pone el abogado.

## Ponerlo en marcha

Hacen falta Node.js 24 y Docker en marcha.

```
npm install
npm run bd:iniciar
npm run dev
```

`bd:iniciar` prepara una base de datos en tu ordenador con datos ficticios y escribe sus claves en `.env.local`, que no se sube. La aplicación se abre en http://localhost:3000. Entra con `demo@example.com` y la contraseña que aparece como `DEMO_PASSWORD` en `.env.local`. Con la misma contraseña, `abogado@example.com` entra como abogado y `cliente@example.com` como cliente.

`npm run datos-demo` restaura los datos ficticios y `npm run bd:parar` apaga la base de datos.

| Comando | Qué comprueba |
| --- | --- |
| `npm run lint` | Estilo del código |
| `npm run typecheck` | Tipos |
| `npm test` | Reglas |
| `npm run test:permisos` | Que un despacho no ve los datos de otro, y que funciona con más de mil clientes |
| `npm run test:e2e` | Recorridos en el navegador, en ordenador y móvil. La primera vez: `npx playwright install chromium` |
