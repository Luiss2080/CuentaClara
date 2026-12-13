#!/usr/bin/env bash
# Crea los issues del plan de CuentaClara. Ejecutar una sola vez dentro del repo.
set -e
gh issue create --title "[F1-T1] Probar la base en un teléfono" --body "Fase 1: Completar la base. Criterio: Creo y consulto registros en modo avión sin errores. Ver docs/PLANNING.md."
gh issue create --title "[F1-T2] Editar y borrar registros" --body "Fase 1: Completar la base. Criterio: Corrijo o elimino un registro, con confirmación antes de borrar. Ver docs/PLANNING.md."
gh issue create --title "[F2-T1] Cuenta por cliente" --body "Fase 2: Núcleo de la propuesta. Criterio: Veo cada fiado y abono con fecha y el saldo coincide. Ver docs/PLANNING.md."
gh issue create --title "[F2-T2] Límite de crédito" --body "Fase 2: Núcleo de la propuesta. Criterio: La app avisa antes de superar el límite del cliente. Ver docs/PLANNING.md."
gh issue create --title "[F2-T3] Confirmación de la deuda por el cliente" --body "Fase 2: Núcleo de la propuesta. Criterio: La deuda queda marcada como confirmada con fecha. Ver docs/PLANNING.md."
gh issue create --title "[F3-T1] Recordatorio por WhatsApp" --body "Fase 3: Diferenciador. Criterio: Se abre WhatsApp con el monto adeudado prellenado. Ver docs/PLANNING.md."
gh issue create --title "[F3-T2] Reporte de antigüedad" --body "Fase 3: Diferenciador. Criterio: Las deudas se agrupan en 0-30, 31-60 y más de 60 días. Ver docs/PLANNING.md."
gh issue create --title "[F4-T1] Piloto con 1 a 3 clientes" --body "Fase 4: Piloto y lanzamiento. Criterio: Usan la app dos semanas y anoto qué falta. Ver docs/PLANNING.md."
gh issue create --title "[F4-T2] APK y release v1.0.0" --body "Fase 4: Piloto y lanzamiento. Criterio: El APK instala y funciona en un teléfono limpio. Ver docs/PLANNING.md."
