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
  activo: number;
  marca_id: number;
  categoria_id: number;
  creado_por: number | null;
  modificado_por: number | null;
  creado_el: string;
  modificado_el: string | null;
  marca_nombre: string;
  marca_imagen: string | null;
  categoria_nombre: string;
  categoria_padre_id: number | null;
  categoria_padre_nombre: string | null;
  imagenes: ProductoImagen[];
  etiquetas: ProductoEtiqueta[];
}
