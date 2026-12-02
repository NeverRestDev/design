import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NrCard } from './card';

@Component({
  imports: [NrCard],
  template: `<nr-card><h3>PLAY.</h3></nr-card>`,
})
class Host {}

describe('NrCard', () => {
  it('renders with the card class and projects content', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector('nr-card')!;
    expect(card.classList).toContain('nr-card');
    expect(card.querySelector('h3')?.textContent).toBe('PLAY.');
  });
});
