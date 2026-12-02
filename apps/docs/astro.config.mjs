import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';
import { remarkGuidelineLinks } from './src/plugins/remark-guideline-links.mjs';
import { rehypeColorSwatches } from './src/plugins/rehype-color-swatches.mjs';
import { readGuidelines } from '../../scripts/lib/guidelines.mjs';

const SITE = 'https://brand.never-rest.ch';
const guidelines = await readGuidelines();
const topicIndex = [
  'Each topic is a standalone Markdown file. Read only the topics your task needs.',
  '',
  '## Topics',
  '',
  ...guidelines.map((g) => `- [${g.title}](${SITE}/guidelines/${g.name}.md): ${g.summary}`),
].join('\n');

export default defineConfig({
  site: SITE,
  markdown: {
    remarkPlugins: [remarkGuidelineLinks],
    rehypePlugins: [rehypeColorSwatches],
  },
  integrations: [
    starlight({
      title: 'NeverRest Brand',
      description: 'The NeverRest brand: voice, color, type, logo, assets and UI components.',
      logo: { src: './src/assets/astronaut.png', alt: 'NeverRest astronaut' },
      favicon: '/brand-assets/favicon/favicon.ico',
      social: [
        { icon: 'github', label: 'GitHub', href: 'https://github.com/NeverRestDev/neverrest-design' },
        { icon: 'discord', label: 'Discord', href: 'https://discord.gg/SabFsKS5du' },
      ],
      editLink: { baseUrl: 'https://github.com/NeverRestDev/neverrest-design/edit/main/guidelines/' },
      // Components only: the @neverrest/css base (reset, typography) would restyle Starlight's own UI.
      customCss: [
        './src/styles/layers.css',
        '@neverrest/assets/fonts.css',
        '@neverrest/tokens/tokens.css',
        ...['button', 'card', 'badge', 'field', 'eyebrow', 'section-heading'].map((name) => `@neverrest/css/components/${name}.css`),
        './src/styles/theme.css',
      ],
      components: { ThemeSelect: './src/components/Empty.astro' },
      plugins: [
        starlightLlmsTxt({
          projectName: 'NeverRest',
          description: 'Brand guide of NeverRest, a Swiss gaming community based in Bern.',
          details: topicIndex,
        }),
      ],
      sidebar: [
        {
          label: 'Brand',
          items: [{ label: 'What NeverRest is', link: '/' }, { slug: 'voice' }, { slug: 'language' }],
        },
        {
          label: 'Visual',
          items: [{ slug: 'color' }, { slug: 'typography' }, { slug: 'logo-and-mascots' }, { slug: 'imagery' }, { label: 'Downloads', link: '/downloads/' }],
        },
        { label: 'Channels', items: [{ slug: 'discord' }] },
        {
          label: 'Build',
          items: [
            { slug: 'components' },
            { label: 'Component examples', link: '/build/components/' },
            { label: 'Tokens', link: '/build/tokens/' },
            { label: 'Packages and agents', link: '/build/packages/' },
          ],
        },
        { label: 'Open decisions', items: [{ slug: 'open-decisions' }] },
      ],
    }),
  ],
});
