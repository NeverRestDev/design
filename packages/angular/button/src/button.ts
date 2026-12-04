import { computed, Directive, DOCUMENT, inject, input } from '@angular/core';
import { warnIfStylesMissing } from '@neverrestdev/angular/core';


export type NrButtonVariant = 'primary' | 'secondary' | 'ghost';

@Directive({
  selector: 'button[nrButton], a[nrButton]',
  host: { '[class]': 'hostClass()' },
})
export class NrButton {
  constructor() {
    warnIfStylesMissing(inject(DOCUMENT));
  }

  readonly variant = input<NrButtonVariant>('primary');

  protected readonly hostClass = computed(() => `nr-button nr-button--${this.variant()}`);
}
