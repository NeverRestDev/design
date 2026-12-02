import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NrBadge } from './badge';

@Component({
  imports: [NrBadge],
  template: `<nr-badge id="default">LVL 12</nr-badge><nr-badge tone="orange" id="orange">Live</nr-badge>`,
})
class Host {}

describe('NrBadge', () => {
  it('defaults to neutral and applies tones', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('#default')!.className).toBe('nr-badge nr-badge--neutral');
    expect(root.querySelector('#orange')!.className).toBe('nr-badge nr-badge--orange');
  });
});
