import { Injectable, inject } from '@angular/core';
import { from, Observable } from 'rxjs';
import { Marca } from '../models/marca.model';
import { environment } from '../../../environments/environment';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable({ providedIn: 'root' })
export class MarcasService {
  private readonly sb = inject(SupabaseService);
  readonly imageBase = environment.imageBase;

  getAll(): Observable<Marca[]> {
    return from(this.getAllAsync());
  }

  private async getAllAsync(): Promise<Marca[]> {
    const { data, error } = await this.sb.client
      .from('marca')
      .select('id, nombre, imagen')
      .order('nombre');
    if (error) throw error;
    return (data ?? []) as Marca[];
  }
}
