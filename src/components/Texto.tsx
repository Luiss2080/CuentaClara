import { Platform, Text as TextoRN, TextInput as CampoRN, type TextInputProps, type TextProps } from 'react-native';

/** Tipografía base de la app (Nunito). Los pesos se piden con las clases font-media, font-negrita o font-extra. */
export const FUENTE_BASE = 'Nunito_400Regular';

/** Si la clase ya elige una familia (font-…), no se pisa con la base. */
const base = (className?: string) => (className && /(^|\s)font-/.test(className) ? null : { fontFamily: FUENTE_BASE });

export function Text({ style, className, ...resto }: TextProps) {
  return <TextoRN {...resto} className={className} style={[base(className), style]} />;
}

/** En web se quita el contorno negro del navegador al enfocar: el campo en píldora ya marca el foco. */
const sinContorno =
  Platform.OS === 'web'
    ? ({
        outlineWidth: 0,
        outlineStyle: 'none',
      } as unknown as TextInputProps['style'])
    : null;

export function TextInput({ style, className, ...resto }: TextInputProps) {
  return <CampoRN {...resto} className={className} style={[base(className), sinContorno, style]} />;
}
