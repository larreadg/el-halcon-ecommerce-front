export interface Categoria {
  id: number;
  nombre: string;
  padre_id: number | null;
  padre_nombre: string | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
