import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Producto } from '../models/producto.model';
import { HalconApiResponse } from '../models/banner.model';

@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8000/api/public';
  readonly imageBase = 'http://localhost:8000/';

  getDestacados(): Observable<Producto[]> {
    return this.http
      .get<HalconApiResponse<Producto[]>>(`${this.baseUrl}/productos/destacados`)
      .pipe(map(res => res.data));
  }

  getOfertas(): Observable<Producto[]> {
    return this.http
      .get<HalconApiResponse<Producto[]>>(`${this.baseUrl}/productos/ofertas`)
      .pipe(map(res => res.data));
  }
}
