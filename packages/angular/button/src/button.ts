import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type NrButtonVariant = 'primary' | 'secondary' | 'ghost';

@Component({
  selector: 'button[nrButton], a[nrButton]',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
})
export class NrButton {
  readonly variant = input<NrButtonVariant>('primary');

  protected readonly hostClass = computed(() => `nr-button nr-button--${this.variant()}`);
}
