import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { warnIfStylesMissing } from '@neverrestdev/angular/core';


@Component({
  selector: 'nr-card',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'nr-card' },
})
export class NrCard {
  constructor() {
    warnIfStylesMissing(inject(DOCUMENT));
  }
}
