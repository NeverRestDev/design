import { ChangeDetectionStrategy, Component, computed, DOCUMENT, inject, input } from '@angular/core';
import { warnIfStylesMissing } from '@neverrestdev/angular/core';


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
  constructor() {
    warnIfStylesMissing(inject(DOCUMENT));
  }

  readonly index = input<number>();

  protected readonly prefix = computed(() => {
    const index = this.index();
    return index === undefined ? null : `${String(index).padStart(INDEX_DIGITS, '0')} /`;
  });
}
