# CRM jurídico

Aplicación web para que un despacho de abogados gestione sus clientes, expedientes y archivos. En desarrollo.

- [Plan: alcance, tecnologías, ramas y fechas](docs/plan.md)
- [Plan de implementación](docs/implementacion.md)

Todos los datos de ejemplo son ficticios.

## Ponerlo en marcha

Hace falta Node.js 24.

```
npm install
npm run dev
```

La aplicación se abre en http://localhost:3000.

| Comando | Qué comprueba |
| --- | --- |
| `npm run lint` | Estilo del código |
| `npm run typecheck` | Tipos |
| `npm test` | Reglas |
| `npm run test:e2e` | Recorridos en el navegador, en ordenador y móvil. La primera vez: `npx playwright install chromium` |
