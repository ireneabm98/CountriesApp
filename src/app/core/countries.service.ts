import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Country } from './models/country';
import { Observable, map, catchError, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CountriesService {
  
  private readonly url = 'https://restcountries.com/v3.1/all?fields=name,flags,cca2';

  constructor(private http: HttpClient) {}

  getAllCountries(): Observable<Country[]> {
    return this.http.get<Country[]>(this.url).pipe(
      map(countries =>
        [...countries].sort((a, b) =>
          a.name.common.localeCompare(b.name.common, 'en', { sensitivity: 'base' })
        )
      ),
      catchError(() => of([]))
    );
  }
}

