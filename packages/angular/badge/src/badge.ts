import { ChangeDetectionStrategy, Component, computed, DOCUMENT, inject, input } from '@angular/core';
import { warnIfStylesMissing } from '@neverrestdev/angular/core';


export type NrBadgeTone = 'violet' | 'cyan' | 'orange' | 'neutral';

@Component({
  selector: 'nr-badge',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
})
export class NrBadge {
  constructor() {
    warnIfStylesMissing(inject(DOCUMENT));
  }

  readonly tone = input<NrBadgeTone>('neutral');

  protected readonly hostClass = computed(() => `nr-badge nr-badge--${this.tone()}`);
}
