import { Directive, computed, input } from '@angular/core';

export type NrButtonVariant = 'primary' | 'secondary' | 'ghost';

@Directive({
  selector: 'button[nrButton], a[nrButton]',
  host: { '[class]': 'hostClass()' },
})
export class NrButton {
  readonly variant = input<NrButtonVariant>('primary');

  protected readonly hostClass = computed(() => `nr-button nr-button--${this.variant()}`);
}
