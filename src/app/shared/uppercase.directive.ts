import { Directive } from '@angular/core';

@Directive({
  selector: '[app-uppercase]',   // kebab-case (evita warnings del validador HTML)
  standalone: true,
  host: { '[style.text-transform]': '"uppercase"' }
})
export class UppercaseDirective {}
