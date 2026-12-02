import StyleDictionary from 'style-dictionary';

const TAILWIND_NAMESPACES = [
  [['color'], 'color-nr'],
  [['discord'], 'color-nr-discord'],
  [['font', 'family'], 'font-nr'],
  [['font', 'weight'], 'font-weight-nr'],
  [['font', 'size'], 'text-nr'],
  [['space'], 'spacing-nr'],
  [['radius'], 'radius-nr'],
  [['motion', 'easing'], 'ease-nr'],
];

const tailwindName = (path) => {
  for (const [prefix, namespace] of TAILWIND_NAMESPACES) {
    if (prefix.every((part, index) => path[index] === part)) {
      return `--${[namespace, ...path.slice(prefix.length)].join('-')}`;
    }
  }
  return null;
};

StyleDictionary.registerFormat({
  name: 'tailwind/theme',
  format: ({ dictionary }) => {
    const lines = dictionary.allTokens
      .map((token) => [tailwindName(token.path), token.$value ?? token.value])
      .filter(([name]) => name)
      .map(([name, value]) => `  ${name}: ${value};`);
    return `@theme {\n${lines.join('\n')}\n}\n`;
  },
});

export default {
  source: ['../../tokens/*.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      prefix: 'nr',
      buildPath: 'dist/',
      files: [{ destination: 'tokens.css', format: 'css/variables' }],
    },
    tailwind: {
      transformGroup: 'css',
      buildPath: 'dist/',
      files: [{ destination: 'tailwind.css', format: 'tailwind/theme' }],
    },
    json: {
      transformGroup: 'css',
      buildPath: 'dist/',
      files: [{ destination: 'tokens.json', format: 'json/nested' }],
    },
    js: {
      transformGroup: 'js',
      buildPath: 'dist/',
      files: [
        { destination: 'tokens.js', format: 'javascript/es6' },
        { destination: 'tokens.d.ts', format: 'typescript/es6-declarations' },
      ],
    },
  },
};
