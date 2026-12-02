import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NrEyebrow } from './eyebrow';

@Component({
  imports: [NrEyebrow],
  template: `<nr-eyebrow [index]="1" id="numbered">Community</nr-eyebrow><nr-eyebrow id="plain">Signal acquired</nr-eyebrow>`,
})
class Host {}

describe('NrEyebrow', () => {
  it('prefixes a zero-padded index', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#numbered')!.textContent?.trim()).toBe('01 / Community');
    expect(root.querySelector('#plain')!.textContent?.trim()).toBe('Signal acquired');
    expect(root.querySelector('#numbered')!.classList).toContain('nr-eyebrow');
  });
});
