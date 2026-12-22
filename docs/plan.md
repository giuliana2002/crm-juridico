# Plan del CRM jurídico

Aplicación web para que un despacho pequeño gestione clientes, expedientes y archivos. Entrega: 30 de diciembre de 2026. Plazo oficial de la prueba: 30 de enero de 2027, 23:59 (hora peninsular).

## Problema que resuelve

Cuando un cliente llama, nadie encuentra su documentación ni sabe en qué punto está su asunto. La aplicación se organiza alrededor de esa llamada:

1. Se busca por nombre, teléfono, NIF o número de autos desde cualquier pantalla.
2. Se abre la ficha del cliente con sus expedientes.
3. Cada expediente muestra arriba su estado, la última actuación, el próximo plazo y sus documentos.

## Alcance

| Función | Prioridad |
| --- | --- |
| Acceso con usuario y contraseña, sin registro abierto | Mínimo |
| Clientes: crear, editar y buscar | Mínimo |
| Expedientes vinculados a un cliente, con actuaciones | Mínimo |
| Archivos: subir, guardar en cliente o expediente, encontrar y abrir (hasta 50 MB) | Mínimo |
| Buscador general y panel de inicio | Añadido |
| Plazos y tareas en lista, con aviso de vencidos | Añadido |
| Lectura de documentos con IA: resumen, partes y fechas; el abogado confirma los plazos | Añadido |
| Asistente del expediente y calendario mensual | Solo si sobra tiempo |

Fuera de esta versión: aplicación de escritorio, facturación, portal del cliente, LexNET, WhatsApp, firma electrónica y cálculo automático de plazos procesales.

## Tecnologías

| Pieza | Elección | Motivo |
| --- | --- | --- |
| Aplicación | Next.js 16 y TypeScript | Pantallas y servidor en un solo proyecto |
| Diseño | Tailwind CSS 4 y shadcn/ui | Componentes accesibles y adaptables |
| Datos, acceso y archivos | Supabase | Un solo servicio, con permisos por fila |
| Publicación | Vercel | Una dirección de prueba por rama |
| IA | AI SDK con Vercel AI Gateway | Crédito gratuito y cambio de modelo sencillo |
| Pruebas | Vitest y Playwright | Reglas y recorridos completos |

Alternativas descartadas: Next.js con Neon, Auth.js y Vercel Blob (tres servicios que unir); React con servidor NestJS (dos aplicaciones que mantener).

## Ramas

`main` siempre funciona y es la que se publica. Cada rama sale de `main` cuando le toca y vuelve mediante una pull request.

| Orden | Rama | Contenido | Fecha objetivo |
| --- | --- | --- | --- |
| 1 | `feat/base` | Proyecto, estilo, menú, comprobaciones y primera publicación | 23 dic |
| 2 | `feat/acceso` | Inicio de sesión, despacho y permisos | 23 dic |
| 3 | `feat/clientes` | Fichas, listado y búsqueda | 24 dic |
| 4 | `feat/expedientes` | Expedientes, estados y actuaciones | 25 dic |
| 5 | `feat/archivos` | Subida, visor, búsqueda y descarga | 26 dic |
| 6 | `feat/busqueda-inicio` | Buscador general y panel | 26 dic |
| 7 | `feat/plazos-tareas` | Plazos y tareas | 27 dic |
| 8 | `feat/ia-documentos` | Resumen, partes y fechas | 28 dic |
| 9 | `docs/entrega` | Datos ficticios, README y guion del vídeo | 29 dic |
| Opcional | `feat/ia-asistente` | Preguntas y borradores | Si sobra tiempo |

El 30 de diciembre queda para la revisión final y el envío. Si algo se retrasa, se recorta la IA de documentos; lo mínimo no se toca.

Una rama está terminada cuando funciona en su dirección de prueba, pasa las comprobaciones, se ve bien en el móvil y añade sus datos ficticios.
