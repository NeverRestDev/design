Requires `@neverrestdev/css` and `@neverrestdev/assets/fonts.css` in your global styles.

# @neverrestdev/angular

Angular components for the NeverRest design system. They add behavior and accessibility and apply `@neverrestdev/css` classes; they ship no styles of their own.

```css
/* styles.css */
@import '@neverrestdev/assets/fonts.css';
@import '@neverrestdev/css';
```

| Import | Use |
|---|---|
| `@neverrestdev/angular/button` | `<button nrButton variant="primary\|secondary\|ghost">` |
| `@neverrestdev/angular/card` | `<nr-card>` |
| `@neverrestdev/angular/badge` | `<nr-badge tone="violet\|cyan\|orange\|neutral">` |
| `@neverrestdev/angular/form-field` | `<nr-form-field label hint error><input nrInput /></nr-form-field>` |
| `@neverrestdev/angular/eyebrow` | `<nr-eyebrow [index]="1">Community</nr-eyebrow>` |

Docs: https://brand.never-rest.ch
