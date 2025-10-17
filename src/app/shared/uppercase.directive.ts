import { Directive } from '@angular/core';

@Directive({
  selector: '[app-uppercase]', 
  standalone: true,
  host: { '[style.text-transform]': '"uppercase"' }
})
export class UppercaseDirective {}
