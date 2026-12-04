import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { warnIfStylesMissing } from './styles-check';
import { NrCard } from '../../card/src/card';

const fakeDocument = (bg: string) =>
  ({
    documentElement: {},
    defaultView: { getComputedStyle: () => ({ getPropertyValue: () => bg }) },
  }) as unknown as Document;

describe('warnIfStylesMissing', () => {
  afterEach(() => vi.restoreAllMocks());

  it('warns once per document when @neverrestdev/css is not loaded', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const doc = fakeDocument('');
    warnIfStylesMissing(doc);
    warnIfStylesMissing(doc);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('@neverrestdev/css');
  });

  it('stays quiet when the tokens are present', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfStylesMissing(fakeDocument('#080a13'));
    expect(warn).not.toHaveBeenCalled();
  });

  it('skips documents without a view (server rendering)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    warnIfStylesMissing({ documentElement: {}, defaultView: null } as unknown as Document);
    expect(warn).not.toHaveBeenCalled();
  });

  it('runs when a component is created', async () => {
    @Component({ imports: [NrCard], template: '<nr-card>hi</nr-card>' })
    class Host {}
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('@neverrestdev/css'));
  });
});
