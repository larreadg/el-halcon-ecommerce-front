import { Component, inject, signal, OnInit } from '@angular/core';
import { ParametrosService } from '../../core/services/parametros.service';
import { ParametrosMap } from '../../core/models/parametro.model';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent implements OnInit {
  private readonly parametrosService = inject(ParametrosService);

  parametros = signal<ParametrosMap>({});
  readonly currentYear = new Date().getFullYear();

  get whatsappUrl(): string {
    const num = this.parametros()['whatsapp'];
    return num ? `https://wa.me/${num}` : '#';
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
