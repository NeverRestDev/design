import { ChangeDetectionStrategy, Component, computed, contentChild, Directive, DOCUMENT, effect, ElementRef, inject, input, signal } from '@angular/core';
import { warnIfStylesMissing } from '@neverrestdev/angular/core';


let nextId = 0;
const uniqueId = (prefix: string) => `${prefix}-${nextId++}`;

@Directive({
  selector: 'input[nrInput], textarea[nrInput]',
  host: {
    class: 'nr-input',
    '[id]': 'id',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
  },
})
export class NrInput {
  readonly id: string = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement.id || uniqueId('nr-input');
  readonly describedBy = signal<string | null>(null);
  readonly invalid = signal(false);
}

@Component({
  selector: 'nr-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'nr-field' },
  template: `
    <label class="nr-field__label" [for]="control().id">{{ label() }}</label>
    <ng-content />
    @if (hint()) {
      <span class="nr-field__hint" [id]="hintId">{{ hint() }}</span>
    }
    @if (error()) {
      <span class="nr-field__error" [id]="errorId" role="alert">{{ error() }}</span>
    }
  `,
})
export class NrFormField {
  readonly label = input.required<string>();
  readonly hint = input<string>();
  readonly error = input<string | null>(null);

  protected readonly control = contentChild.required(NrInput);
  protected readonly hintId = uniqueId('nr-field-hint');
  protected readonly errorId = uniqueId('nr-field-error');

  private readonly describedBy = computed(() => {
    const ids = [this.hint() ? this.hintId : null, this.error() ? this.errorId : null].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  });

  constructor() {
    warnIfStylesMissing(inject(DOCUMENT));
    effect(() => {
      const control = this.control();
      control.describedBy.set(this.describedBy());
      control.invalid.set(!!this.error());
    });
  }
}
