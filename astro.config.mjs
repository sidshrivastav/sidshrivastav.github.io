import { defineConfig } from 'astro/config';

// Shiki highlights Markdown at build time.
const theme = {
  name: 'rose-pine-paper',
  type: 'dark',
  colors: {
    'editor.background': '#1f1d2e',
    'editor.foreground': '#e0def4',
  },
  tokenColors: [
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: '#6e6a86', fontStyle: 'italic' } },
    { scope: ['keyword', 'storage'], settings: { foreground: '#5ba3c0' } },
    { scope: ['string', 'constant.numeric'], settings: { foreground: '#f6c177' } },
    { scope: ['entity.name.function', 'support.function', 'variable.function'], settings: { foreground: '#ebbcba' } },
  ],
};

export default defineConfig({
  site: 'https://sidshrivastav.github.io',
  output: 'static',
  trailingSlash: 'always',
  markdown: { shikiConfig: { theme } },
});
