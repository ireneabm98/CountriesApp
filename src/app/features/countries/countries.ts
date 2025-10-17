import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';

import { CountriesService } from '../../core/countries.service';
import { Country } from '../../core/models/country';

// Angular Material
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatOptionModule } from '@angular/material/core';

import { startWith, map, combineLatestWith } from 'rxjs';
import { CountryDetailComponent } from '../country-detail/country-detail';

// Router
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

  // datos base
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

  // lista filtrada para el autocomplete
  filtered$ = this.countries$.pipe(
    combineLatestWith(this.search.valueChanges.pipe(startWith(this.search.value))),
    map(([countries, term]) => {
      const q = this.toQuery(term).trim().toLowerCase();
      if (!q) return countries.slice(0, 50);
      return countries
        .filter(
          (c) =>
            c.name.common.toLowerCase().includes(q) ||
            c.name.official.toLowerCase().includes(q)
        )
        .slice(0, 50);
    })
  );

  // cómo mostrar el valor en el input cuando se selecciona un objeto
  displayCountry = (c?: Country | null) =>
    c ? `${c.name.common} — ${c.name.official}` : '';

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

