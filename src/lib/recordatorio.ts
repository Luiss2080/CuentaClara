/** Recordatorios y pedidos de confirmación por WhatsApp (HU-03, HU-04), sin servidor: se abre wa.me con el texto listo. */
import { MENSAJES } from './cuenta';

export type DatosMensaje = {
  cliente: string;
  saldo: string;
  tienda: string;
  dias?: string;
  fecha?: string;
  detalle?: string;
  monto?: string;
  codigo?: string;
};

/** Variables que se pueden usar en las plantillas, con su explicación para el editor. */
export const VARIABLES: { clave: keyof DatosMensaje; texto: string }[] = [
  { clave: 'cliente', texto: 'Nombre del cliente' },
  { clave: 'saldo', texto: 'Lo que debe en total' },
  { clave: 'tienda', texto: 'Nombre de tu tienda' },
  { clave: 'dias', texto: 'Días de la deuda más vieja' },
  { clave: 'fecha', texto: 'Fecha del fiado' },
  { clave: 'detalle', texto: 'Lo que llevó' },
  { clave: 'monto', texto: 'Monto del fiado' },
  { clave: 'codigo', texto: 'Código para confirmar' },
];

export type ClavePlantilla = 'recordatorio' | 'recordatorio_firme' | 'confirmacion';

export const PLANTILLAS_INICIALES: { clave: ClavePlantilla; nombre: string; texto: string }[] = [
  {
    clave: 'recordatorio',
    nombre: 'Recordatorio amable',
    texto: 'Hola {cliente}, te saluda {tienda}. Te recordamos que tu cuenta tiene un saldo de {saldo}. Cuando puedas pasa a abonar. ¡Gracias por tu confianza!',
  },
  {
    clave: 'recordatorio_firme',
    nombre: 'Recordatorio de deuda vieja',
    texto: 'Hola {cliente}, te escribe {tienda}. Tu cuenta tiene {saldo} pendientes desde hace {dias} días. Te pedimos ponerte al día esta semana. Gracias.',
  },
  {
    clave: 'confirmacion',
    nombre: 'Confirmación de fiado',
    texto: 'Hola {cliente}, en {tienda} anotamos el {fecha} un fiado de {monto}: {detalle}. Tu saldo queda en {saldo}. Si está bien, responde «OK {codigo}».',
  },
];

/** Reemplaza {variable} por su valor; las variables desconocidas quedan como están. */
export function llenarPlantilla(texto: string, datos: DatosMensaje): string {
  return texto.replace(/\{(\w+)\}/g, (todo, clave: string) => {
    const valor = (datos as Record<string, string | undefined>)[clave];
    return valor ?? todo;
  });
}

/** Variables escritas en la plantilla que la app no conoce (para avisar en el editor). */
export function variablesDesconocidas(texto: string): string[] {
  const conocidas = new Set(VARIABLES.map((v) => v.clave as string));
  return [...new Set([...texto.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).filter((v) => !conocidas.has(v)))];
}

export function validarPlantilla(texto: string): string | null {
  const t = texto.trim();
  if (!t) return 'Completa este campo';
  if (t.length < 15) return 'Escribe un mensaje un poco más largo';
  if (t.length > 600) return 'Usa como máximo 600 caracteres';
  const raras = variablesDesconocidas(t);
  if (raras.length) return `No existe la variable {${raras[0]}}`;
  return null;
}

/**
 * Teléfono para WhatsApp con código de país. Acepta «71234567», «7123-4567», «+591 71234567» o «59171234567».
 * Un número boliviano de 8 cifras (empieza con 6 o 7) recibe el 591. Devuelve null si no sirve.
 */
export function normalizarTelefono(texto: string | null | undefined): string | null {
  if (!texto) return null;
  const cifras = texto.replace(/\D/g, '');
  if (/^[67]\d{7}$/.test(cifras)) return `591${cifras}`;
  if (/^591[67]\d{7}$/.test(cifras)) return cifras;
  if (texto.trim().startsWith('+') && cifras.length >= 10 && cifras.length <= 15) return cifras;
  return null;
}

/** Validación del campo teléfono (opcional). */
export function validarTelefono(texto: string): string | null {
  if (!texto.trim()) return null;
  return normalizarTelefono(texto) ? null : 'Escribe un celular de 8 cifras (ej.: 71234567) o con código de país (+591…)';
}

/** «+591 712 34567» para mostrar. */
export function mostrarTelefono(texto: string | null | undefined): string {
  const n = normalizarTelefono(texto);
  if (!n) return texto ?? '';
  if (n.startsWith('591')) return `+591 ${n.slice(3, 6)} ${n.slice(6)}`;
  return `+${n}`;
}

export function enlaceWhatsApp(telefono: string, mensaje: string): string {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * RP-04: por qué no se puede mandar el recordatorio (o null si se puede).
 * Sin teléfono el botón explica qué falta.
 */
export function motivoSinRecordatorio(cliente: { nombre: string; telefono: string | null }, deuda: number): string | null {
  if (!cliente.telefono?.trim()) return `Falta el teléfono de ${cliente.nombre}. Agregalo en «Editar cliente» para mandarle el recordatorio.`;
  if (!normalizarTelefono(cliente.telefono)) return `El teléfono de ${cliente.nombre} no es válido. Corregilo en «Editar cliente».`;
  if (deuda <= 0) return `${cliente.nombre} está al día: no hay nada que recordar.`;
  return null;
}

export { MENSAJES };

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Código corto para que el cliente confirme el fiado respondiendo el mensaje (sin 0/O ni 1/I). */
export function generarCodigo(aleatorio: () => number = Math.random): string {
  let c = '';
  for (let i = 0; i < 6; i++) c += LETRAS[Math.floor(aleatorio() * LETRAS.length)];
  return c;
}
