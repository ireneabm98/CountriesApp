import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { CountriesService } from '../../core/countries.service';
import { Country } from '../../core/models/country';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { startWith, map, combineLatestWith } from 'rxjs';
import { CountryDetailComponent } from '../country-detail/country-detail';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-countries',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule,
    MatOptionModule,
    MatIconModule,      
    CountryDetailComponent
  ],
  
  templateUrl: './countries.html',
  styleUrls: ['./countries.scss']
})
export class CountriesComponent {
  private countriesSrv = inject(CountriesService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // input del buscador
  search = new FormControl<string>('', { nonNullable: true });

  // país seleccionado
  selected = signal<Country | undefined>(undefined);

  // datos base (Observable)
  countries$ = this.countriesSrv.getAllCountries();

  // --- helper: convierte el valor del control (string u objeto) a texto
  private toQuery(term: unknown): string {
    if (typeof term === 'string') return term;
    if (term && typeof term === 'object') {
      const anyTerm = term as any;
      const name = anyTerm?.name;
      if (name?.common) return String(name.common);
      if (name?.official) return String(name.official);
    }
    return '';
  }

  //lista filtrada para el autocomplete
  filtered$ = this.countries$.pipe(
    combineLatestWith(this.search.valueChanges.pipe(startWith(this.search.value))),
    map(([countries, term]) => {
      const q = this.toQuery(term).trim().toLowerCase();
      if (!q) return countries.slice(0, 200);
      return countries
        .filter(
          (c) =>
            c.name.common.toLowerCase().includes(q) ||
            c.name.official.toLowerCase().includes(q)
        )
        .slice(0, 50);
    })
  );

  //Cómo mostrar el valor en el input cuando se selecciona un objeto
  displayCountry = (c?: Country | null) =>
    c ? `${c.name.common} — ${c.name.official}` : '';

  //Helpers para banderas con fallbacks
readonly placeholder24 =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="16">
       <rect width="100%" height="100%" fill="#f0f0f0"/>
       <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
             font-family="Arial, sans-serif" font-size="8" fill="#999">?</text>
     </svg>`
  );

//handler para cuando falle la carga del icono en el dropdown
onFlagError(evt: Event, c?: Country) {
  const img = evt.target as HTMLImageElement;
  const fallback = (c?.flags?.png || c?.flags?.svg || this.placeholder24) ?? this.placeholder24;
  if (img.src !== fallback) {
    img.src = fallback;
  }
}

  
  flagUrl(c: Country): string {
  const code = c?.cca2?.toLowerCase?.();
  const cdn = code ? `https://flagcdn.com/w24/${code}.png` : '';
  return cdn || c.flags?.png || c.flags?.svg || this.placeholder24;
}


  //Bandera pequeña en el prefix del input cuando hay selección
  flagUrlSelected(): string {
    const c = this.selected();
    if (!c) return '';
    const code = c.cca2?.toLowerCase?.();
    return code
      ? `https://flagcdn.com/w20/${code}.png`
      : (c.flags?.png || c.flags?.svg || '');
  }

  constructor() {
    // restaurar selección desde query params (?common=)
    this.countries$
      .pipe(
        combineLatestWith(this.route.queryParamMap),
        map(([list, qp]) => {
          const common = qp.get('common');
          return list.find((c) => c.name.common === common);
        })
      )
      .subscribe((found) => {
        if (found) {
          this.selected.set(found);
          this.search.setValue(this.displayCountry(found), { emitEvent: false });
        }
      });
  }

  onOptionSelected(c: Country) {
    this.selected.set(c);
    this.router.navigate([], {
      queryParams: { common: c.name.common },
      queryParamsHandling: 'merge'
    });
  }
}
