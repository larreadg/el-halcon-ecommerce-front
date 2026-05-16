export interface Parametro {
  clave: string;
  valor: string;
  descripcion: string | null;
}

export type ParametrosMap = Record<string, string>;
