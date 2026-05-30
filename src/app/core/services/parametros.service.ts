import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Parametro, ParametrosMap } from '../models/parametro.model';
import { HalconApiResponse } from '../models/banner.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ParametrosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getAll(): Observable<Parametro[]> {
    return this.http
      .get<HalconApiResponse<Parametro[]>>(`${this.baseUrl}/parametros`)
      .pipe(map(res => res.data));
  }

  getMap(): Observable<ParametrosMap> {
    return this.getAll().pipe(
      map(lista => Object.fromEntries(lista.map(p => [p.clave, p.valor])))
    );
  }
}
