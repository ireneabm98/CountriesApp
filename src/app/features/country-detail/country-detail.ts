import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UppercaseDirective } from '../../shared/uppercase.directive';
import { Country } from '../../core/models/country';

@Component({
  selector: 'app-country-detail',
  standalone: true,
  imports: [CommonModule, UppercaseDirective],
  templateUrl: './country-detail.html',
  styleUrls: ['./country-detail.scss']
})
export class CountryDetailComponent implements OnChanges {
  @Input() country?: Country;

  // src actual de la imagen que se mostrará
  imgSrc = '';

  // Placeholder inline SVG (texto “No flag”)
  private readonly placeholder =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="100">
        <rect width="100%" height="100%" fill="#f0f0f0"/>
        <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
              font-family="Arial, sans-serif" font-size="14" fill="#999">No flag</text>
      </svg>`
    );

  ngOnChanges(): void {
    // Al recibir país, inicializa a SVG -> PNG -> placeholder
    this.imgSrc =
      this.country?.flags?.svg ||
      this.country?.flags?.png ||
      this.placeholder;
  }

  // Si falla la carga, intenta PNG y luego placeholder
  onImgError() {
    const svg = this.country?.flags?.svg;
    const png = this.country?.flags?.png;

    if (this.imgSrc === svg && png) {
      this.imgSrc = png;      // fallback a PNG
    } else {
      this.imgSrc = this.placeholder; // último recurso
    }
  }
}

