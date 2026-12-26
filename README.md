# CRM jurídico

Aplicación web para que un despacho de abogados gestione sus clientes, expedientes y archivos. En desarrollo.

- [Plan: alcance, tecnologías, ramas y fechas](docs/plan.md)
- [Plan de implementación](docs/implementacion.md)

Todos los datos de ejemplo son ficticios.

## Ponerlo en marcha

Hacen falta Node.js 24 y Docker en marcha.

```
npm install
npm run bd:iniciar
npm run dev
```

`bd:iniciar` prepara una base de datos en tu ordenador con datos ficticios y escribe sus claves en `.env.local`, que no se sube. La aplicación se abre en http://localhost:3000. Entra con `demo@example.com` y la contraseña que aparece como `DEMO_PASSWORD` en `.env.local`.

`npm run datos-demo` restaura los datos ficticios y `npm run bd:parar` apaga la base de datos.

| Comando | Qué comprueba |
| --- | --- |
| `npm run lint` | Estilo del código |
| `npm run typecheck` | Tipos |
| `npm test` | Reglas |
| `npm run test:permisos` | Que un despacho no ve los datos de otro |
| `npm run test:e2e` | Recorridos en el navegador, en ordenador y móvil. La primera vez: `npx playwright install chromium` |
