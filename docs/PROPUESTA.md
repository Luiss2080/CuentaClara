# CuentaClara: propuesta comercial

**Propuesta de valor:** Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.

**Cliente objetivo:** Tiendas y distribuidoras pequeñas.

Este documento define las funciones que se van a construir. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## Funciones y criterios de aceptación

### P-01 Cuenta por cliente
- [ ] Veo cada fiado y abono con fecha y el saldo coincide.

### P-02 Límite de crédito
- [ ] La app avisa antes de superar el límite del cliente.

### P-03 Confirmación de la deuda por el cliente
- [ ] La deuda queda marcada como confirmada con fecha.
- Requiere servidor.

### P-04 Recordatorio por WhatsApp
- [ ] Se abre WhatsApp con el monto adeudado prellenado.

### P-05 Reporte de antigüedad
- [ ] Las deudas se agrupan en 0-30, 31-60 y más de 60 días.

## Servidor
Necesitan un servidor, todavía por definir: Confirmación de la deuda por el cliente. Antes de empezarlas, decidí el servidor y anotá la decisión en PROPUESTA.md.

## Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## Por validar
Que tiendas y distribuidoras pequeñas tengan este problema y paguen por resolverlo.
