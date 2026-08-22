import { Component, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { Producto } from '../../core/models/producto.model';

@Component({
  selector: 'app-producto-card',
  imports: [ButtonModule, TagModule, DecimalPipe, RouterLink],
  templateUrl: './producto-card.component.html',
  styleUrl: './producto-card.component.scss',
})
export class ProductoCardComponent {
  producto       = input.required<Producto>();
  imageBase      = input.required<string>();
  whatsappUrl    = input<string>('#');
  showTaxonomy   = input<boolean>(false);
  mostrarPrecios = input<boolean>(true);

  openWhatsapp(): void {
    const url = this.whatsappUrl();
    if (url !== '#') window.open(url, '_blank', 'noopener,noreferrer');
  }
}
