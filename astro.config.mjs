import { defineConfig } from 'astro/config';

const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  site: 'https://eleawa.github.io',
  base,
  output: 'static',
  devToolbar: {
    enabled: false,
  },
});
