import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NrButton } from './button';

@Component({
  imports: [NrButton],
  template: `
    <button nrButton id="default">Join</button>
    <button nrButton variant="ghost" id="ghost">Explore</button>
    <a nrButton variant="secondary" href="#" id="link">Discord</a>
  `,
})
class Host {}

describe('NrButton', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return (id: string) => (fixture.nativeElement as HTMLElement).querySelector(`#${id}`)!;
  };

  it('defaults to primary', async () => {
    const el = await render();
    expect(el('default').className).toBe('nr-button nr-button--primary');
  });

  it('applies the variant class', async () => {
    const el = await render();
    expect(el('ghost').className).toBe('nr-button nr-button--ghost');
  });

  it('works on anchors', async () => {
    const el = await render();
    expect(el('link').className).toBe('nr-button nr-button--secondary');
  });
});
