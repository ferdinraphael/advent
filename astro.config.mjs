import { defineConfig } from 'astro/config';

// Project Pages uses /advent-companion/. Set PUBLIC_BASE=/ for a custom domain.
const base = process.env.PUBLIC_BASE ?? '/advent-companion/';
export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE || 'https://ferdinraphael.github.io',
  base,
  trailingSlash: 'always',
});
