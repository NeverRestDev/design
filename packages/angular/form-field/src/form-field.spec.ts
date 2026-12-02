import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NrFormField, NrInput } from './form-field';

@Component({
  imports: [NrFormField, NrInput],
  template: `
    <nr-form-field label="Discord name" hint="As shown on the server" [error]="error()">
      <input nrInput />
    </nr-form-field>
    <nr-form-field label="Own id"><input nrInput id="custom" /></nr-form-field>
  `,
})
class Host {
  readonly error = signal<string | null>(null);
}

describe('NrFormField', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const [field] = Array.from(root.querySelectorAll('nr-form-field'));
    return { fixture, root, field, input: field.querySelector('input')!, label: field.querySelector('label')! };
  };

  it('links the label to an auto-generated input id', async () => {
    const { input, label } = await setup();
    expect(input.id).toMatch(/^nr-input-\d+$/);
    expect(label.htmlFor).toBe(input.id);
    expect(label.textContent?.trim()).toBe('Discord name');
    expect(input.classList).toContain('nr-input');
  });

  it('keeps an existing input id', async () => {
    const { root } = await setup();
    const label = root.querySelectorAll('nr-form-field')[1].querySelector('label')!;
    expect(label.htmlFor).toBe('custom');
  });

  it('describes the input by its hint when valid', async () => {
    const { field, input } = await setup();
    const hint = field.querySelector('.nr-field__hint')!;
    expect(input.getAttribute('aria-describedby')).toBe(hint.id);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
  });

  it('marks the input invalid and describes it by the error', async () => {
    const { fixture, field, input } = await setup();
    fixture.componentInstance.error.set('Required');
    await fixture.whenStable();
    const error = field.querySelector('.nr-field__error')!;
    expect(error.textContent?.trim()).toBe('Required');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain(error.id);
  });
});
