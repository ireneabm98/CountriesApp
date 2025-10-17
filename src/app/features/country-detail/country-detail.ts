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
  imgSrc = '';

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
    this.imgSrc = this.flagUrl(this.country) || this.placeholder;
  }

  flagUrl(c?: Country): string | '' {
    if (!c?.cca2) return '';
    const cdn = `https://flagcdn.com/w160/${c.cca2.toLowerCase()}.png`;
    return cdn || c.flags.png || c.flags.svg || '';
  }

  onImgError(): void {
    if (this.country?.flags?.png && this.imgSrc !== this.country.flags.png) {
      this.imgSrc = this.country.flags.png;
    } else if (this.country?.flags?.svg && this.imgSrc !== this.country.flags.svg) {
      this.imgSrc = this.country.flags.svg;
    } else {
      this.imgSrc = this.placeholder;
    }
  }
}
