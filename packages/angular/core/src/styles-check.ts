import { isDevMode } from '@angular/core';

const PROBE_PROPERTY = '--nr-color-bg';
const MESSAGE =
  '[@neverrestdev/angular] NeverRest styles are missing, components will render unstyled. ' +
  "Add `@import '@neverrestdev/assets/fonts.css'; @import '@neverrestdev/css';` to your global styles.";

const checked = new WeakSet<Document>();

export function warnIfStylesMissing(doc: Document): void {
  if (!isDevMode() || checked.has(doc)) return;
  const view = doc.defaultView;
  if (!view) return;
  checked.add(doc);
  if (!view.getComputedStyle(doc.documentElement).getPropertyValue(PROBE_PROPERTY).trim()) {
    console.warn(MESSAGE);
  }
}
