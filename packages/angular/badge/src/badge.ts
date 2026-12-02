import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type NrBadgeTone = 'violet' | 'cyan' | 'orange' | 'neutral';

@Component({
  selector: 'nr-badge',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'hostClass()' },
})
export class NrBadge {
  readonly tone = input<NrBadgeTone>('neutral');

  protected readonly hostClass = computed(() => `nr-badge nr-badge--${this.tone()}`);
}
