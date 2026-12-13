# Estado del código

## Ya funciona
- Listado y alta de cliente: `app/index.tsx`, `app/nuevo.tsx`.
- Detalle con fiados, abonos y "deuda actual": `app/detalle/[id].tsx`.
- Validación de formularios con pruebas: `src/lib/modelo.ts`.
- Tablas en `src/db/schema.ts`; formularios y consultas en `src/config.ts`.

Falta probarlo en un teléfono o emulador. Todavía no se puede editar ni borrar.

## Siguiente (ver [PLAN.md](PLAN.md))
- [ ] Editar y borrar registros
- [ ] Anular movimientos
- [ ] Confirmar cuando se supera el límite (hoy se rechaza)
- [ ] Antigüedad de la deuda
- [ ] Estado de cuenta y recordatorio por WhatsApp

## Cómo empezar
```bash
npm install
npx expo start
```
