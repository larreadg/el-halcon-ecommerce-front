export interface Banner {
  id: number;
  nombre: string;
  descripcion: string | null;
  imagen: string;
  fecha_desde: string;
  fecha_hasta: string;
}

export interface HalconApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}
