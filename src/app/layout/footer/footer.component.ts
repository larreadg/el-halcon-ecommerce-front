import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ParametrosService } from '../../core/services/parametros.service';
import { ParametrosMap } from '../../core/models/parametro.model';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent implements OnInit {
  private readonly parametrosService = inject(ParametrosService);
  private readonly router = inject(Router);

  parametros = signal<ParametrosMap>({});
  readonly currentYear = new Date().getFullYear();

  get whatsappUrl(): string {
    const num = this.parametros()['whatsapp'];
    return num ? `https://wa.me/${num}` : '#';
  }

  irABuscar(): void {
    if (this.router.url === '/') {
      const el = document.getElementById('busqueda-home') as HTMLInputElement | null;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
        return;
      }
    }
    void this.router.navigate(['/buscar/productos']);
  }

  get googleMapsUrl(): string {
    return this.parametros()['google_maps'] ?? '#';
  }

  ngOnInit(): void {
    this.parametrosService.getMap().subscribe({
      next: data => this.parametros.set(data)
    });
  }
}
