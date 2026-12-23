/** Roles y permisos. El dueño administra todo; el ayudante atiende: anota fiados, cobra y recuerda. */
export type Rol = 'dueno' | 'ayudante';

export type Accion =
  | 'fiar'
  | 'abonar'
  | 'recordar'
  | 'alta_cliente'
  | 'editar_cliente'
  | 'borrar_cliente'
  | 'cambiar_limite'
  | 'anular'
  | 'ver_reportes'
  | 'catalogo'
  | 'plantillas'
  | 'configurar'
  | 'usuarios'
  | 'respaldo';

const PERMISOS: Record<Rol, readonly Accion[]> = {
  dueno: ['fiar', 'abonar', 'recordar', 'alta_cliente', 'editar_cliente', 'borrar_cliente', 'cambiar_limite', 'anular', 'ver_reportes', 'catalogo', 'plantillas', 'configurar', 'usuarios', 'respaldo'],
  ayudante: ['fiar', 'abonar', 'recordar', 'alta_cliente'],
};

export function puede(rol: Rol | null | undefined, accion: Accion): boolean {
  return !!rol && PERMISOS[rol].includes(accion);
}

export const NOMBRE_ROL: Record<Rol, string> = { dueno: 'Dueño de la tienda', ayudante: 'Ayudante' };

export const esRol = (valor: string): valor is Rol => valor === 'dueno' || valor === 'ayudante';

/** Usuario: letras, números, punto, guion o guion bajo; de 3 a 30 caracteres. */
export function validarUsuario(usuario: string): string | null {
  const limpio = usuario.trim();
  if (!limpio) return 'Completá este campo';
  if (limpio.length < 3) return 'Usá al menos 3 caracteres';
  if (limpio.length > 30) return 'Usá como máximo 30 caracteres';
  if (!/^[a-z0-9._-]+$/i.test(limpio)) return 'Solo letras, números, punto, guion o guion bajo (sin espacios ni tildes)';
  return null;
}

export const CLAVE_MIN = 6;

export function validarClave(clave: string): string | null {
  if (!clave) return 'Completá este campo';
  if (clave.length < CLAVE_MIN) return `Usá al menos ${CLAVE_MIN} caracteres`;
  return null;
}
