import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { environment } from '../../../environments/environment';

/**
 * Cliente único de Supabase para el catálogo público.
 *
 * El sitio es de solo lectura y anónimo: no hay login, así que se deshabilita
 * todo el manejo de sesión. El acceso lo controla RLS con políticas para el rol
 * `anon` (ver supabase/anon-policies.sql).
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly client: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
