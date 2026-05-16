import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Banner, HalconApiResponse } from '../models/banner.model';

@Injectable({ providedIn: 'root' })
export class BannersService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8000/api/public';
  readonly imageBase = 'http://localhost:8000/';

  getAll(): Observable<Banner[]> {
    return this.http
      .get<HalconApiResponse<Banner[]>>(`${this.baseUrl}/banners`)
      .pipe(map(res => res.data));
  }
}
