export interface Banner {
  id: number;
  nombre: string;
  descripcion: string | null;
  imagen: string;
  imagen_mobile: string | null;
  fecha_desde: string;
  fecha_hasta: string;
}

export interface HalconApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}
