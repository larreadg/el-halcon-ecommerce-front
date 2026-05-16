import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Marca } from '../models/marca.model';
import { HalconApiResponse } from '../models/banner.model';

@Injectable({ providedIn: 'root' })
export class MarcasService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8000/api/public';
  readonly imageBase = 'http://localhost:8000/';

  getAll(): Observable<Marca[]> {
    return this.http
      .get<HalconApiResponse<Marca[]>>(`${this.baseUrl}/marcas`)
      .pipe(map(res => res.data));
  }
}
