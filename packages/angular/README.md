Requires `@neverrest/css` and `@neverrest/assets/fonts.css` in your global styles.

# @neverrest/angular

Angular components for the NeverRest design system. They add behavior and accessibility and apply `@neverrest/css` classes; they ship no styles of their own.

```css
/* styles.css */
@import '@neverrest/assets/fonts.css';
@import '@neverrest/css';
```

| Import | Use |
|---|---|
| `@neverrest/angular/button` | `<button nrButton variant="primary\|secondary\|ghost">` |
| `@neverrest/angular/card` | `<nr-card>` |
| `@neverrest/angular/badge` | `<nr-badge tone="violet\|cyan\|orange\|neutral">` |
| `@neverrest/angular/form-field` | `<nr-form-field label hint error><input nrInput /></nr-form-field>` |
| `@neverrest/angular/eyebrow` | `<nr-eyebrow [index]="1">Community</nr-eyebrow>` |

Docs: https://brand.never-rest.ch
