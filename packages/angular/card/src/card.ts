import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'nr-card',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'nr-card' },
})
export class NrCard {}
