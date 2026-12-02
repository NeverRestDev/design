import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const INDEX_DIGITS = 2;

@Component({
  selector: 'nr-eyebrow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'nr-eyebrow' },
  template: `
    @if (prefix(); as prefix) {
      {{ prefix }}
    }
    <ng-content />
  `,
})
export class NrEyebrow {
  readonly index = input<number>();

  protected readonly prefix = computed(() => {
    const index = this.index();
    return index === undefined ? null : `${String(index).padStart(INDEX_DIGITS, '0')} /`;
  });
}
