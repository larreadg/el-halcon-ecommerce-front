export interface ProductoImagen {
  id: number;
  producto_id: number;
  imagen: string;
  orden: number;
}

export interface ProductoEtiqueta {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  nombre: string;
  codigo: string | null;
  descripcion: string | null;
  precio: number;
  precio_final: number;
  descuento: number;
  marca_id: number;
  categoria_id: number;
  marca_nombre: string;
  categoria_nombre: string;
  imagenes: ProductoImagen[];
  etiquetas: ProductoEtiqueta[];
}
