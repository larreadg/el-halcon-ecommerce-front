import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'buscar/productos',
    loadComponent: () => import('./pages/buscar/buscar.component').then(m => m.BuscarComponent),
    data: { scope: 'general' }
  },
  {
    path: 'buscar/marcas/:id',
    loadComponent: () => import('./pages/buscar/buscar.component').then(m => m.BuscarComponent),
    data: { scope: 'marca' }
  },
  {
    path: 'buscar/categorias/:id',
    loadComponent: () => import('./pages/buscar/buscar.component').then(m => m.BuscarComponent),
    data: { scope: 'tipo' }
  },
  { path: 'item/:id', loadComponent: () => import('./pages/item/item.component').then(m => m.ItemComponent) },
];
