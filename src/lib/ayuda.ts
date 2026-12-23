/** Preguntas frecuentes de la ayuda, agrupadas por tema. */
export type Pregunta = { pregunta: string; respuesta: string };
export type TemaAyuda = { clave: string; titulo: string; icono: 'book' | 'shield-checkmark' | 'logo-whatsapp' | 'cloud-download' | 'people'; preguntas: Pregunta[] };

export const AYUDA: TemaAyuda[] = [
  {
    clave: 'libreta',
    titulo: 'La libreta',
    icono: 'book',
    preguntas: [
      { pregunta: '¿Cómo anoto un fiado?', respuesta: 'Toca el botón Fiar de la barra, elige al cliente, suma los productos del catálogo o escribe el monto, y toca «Anotar fiado». El saldo del cliente se actualiza al momento.' },
      { pregunta: '¿Cómo registro un pago?', respuesta: 'En la ficha del cliente toca «Abonar», escribe el monto o usa los montos rápidos. El abono cancela primero los fiados más viejos y no puede ser mayor a lo que debe.' },
      { pregunta: '¿Me equivoqué, cómo lo corrijo?', respuesta: 'Abre el movimiento desde el historial y toca «Anular» con un motivo. Queda tachado en el historial y deja de contar en el saldo. Si ya hay abonos posteriores, anula primero esos abonos.' },
      { pregunta: '¿Para qué sirven los favoritos?', respuesta: 'Marca con la estrella a los clientes que vienen seguido: aparecen arriba en el inicio para fiarles o cobrarles con un toque.' },
    ],
  },
  {
    clave: 'limite',
    titulo: 'Límite y confirmación',
    icono: 'shield-checkmark',
    preguntas: [
      { pregunta: '¿Qué pasa si un cliente pasa su límite?', respuesta: 'La app te avisa antes de anotar y te pide confirmar. Sin límite definido no se avisa. En Avisos ves quién está cerca o pasó su límite.' },
      { pregunta: '¿Cómo confirma el cliente su deuda?', respuesta: 'Puede firmar con el dedo en tu teléfono o responder «OK» con el código que le llega por WhatsApp. Mientras no confirme, el fiado cuenta igual pero queda marcado como pendiente.' },
    ],
  },
  {
    clave: 'cobrar',
    titulo: 'Cobrar y recordar',
    icono: 'logo-whatsapp',
    preguntas: [
      { pregunta: '¿Cómo mando un recordatorio?', respuesta: 'En «Cobrar» o en la ficha toca «Recordar»: se abre WhatsApp con el nombre y el monto escritos. Puedes cambiar el texto en «Mensajes de WhatsApp».' },
      { pregunta: '¿Qué es el reporte de antigüedad?', respuesta: 'Agrupa lo que te deben en 0 a 30, 31 a 60 y más de 60 días, para que cobres primero lo más viejo. Lo puedes compartir en PDF o CSV.' },
    ],
  },
  {
    clave: 'datos',
    titulo: 'Tus datos',
    icono: 'cloud-download',
    preguntas: [
      { pregunta: '¿Necesito internet?', respuesta: 'No. Todo se guarda en este teléfono. Solo necesitas internet para mandar mensajes por WhatsApp o compartir archivos.' },
      { pregunta: '¿Cómo no pierdo la libreta si cambio de teléfono?', respuesta: 'En Cuenta, «Respaldo de datos», guarda un archivo cada semana y mándalo a tu correo o a la nube. En el teléfono nuevo lo restauras desde la misma pantalla.' },
    ],
  },
  {
    clave: 'equipo',
    titulo: 'Ayudantes',
    icono: 'people',
    preguntas: [
      { pregunta: '¿Qué puede hacer un ayudante?', respuesta: 'Anota fiados y abonos, pide confirmaciones y manda recordatorios. No borra, no anula ni ve los reportes: eso queda para el dueño.' },
      { pregunta: 'Olvidé mi contraseña', respuesta: 'Si eres ayudante, pídele al dueño que te ponga una nueva desde «Ayudantes». Si eres el dueño y no recuerdas la contraseña, solo se puede recuperar la libreta con un respaldo.' },
    ],
  },
];

/** Busca en preguntas y respuestas sin importar tildes ni mayúsculas. */
export function buscarAyuda(texto: string, temas: TemaAyuda[] = AYUDA): TemaAyuda[] {
  const limpio = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const q = limpio(texto.trim());
  if (!q) return temas;
  return temas.map((t) => ({ ...t, preguntas: t.preguntas.filter((p) => limpio(p.pregunta + ' ' + p.respuesta).includes(q)) })).filter((t) => t.preguntas.length);
}
