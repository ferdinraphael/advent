import { defineConfig } from 'astro/config';

// Use root paths in local development. GitHub Actions sets PUBLIC_BASE to
// the current repository name for GitHub Pages project-site deployments.
const base = process.env.PUBLIC_BASE ?? '/';

export default defineConfig({
  output: 'static',
  site: process.env.PUBLIC_SITE || 'https://ferdinraphael.github.io',
  base,
  trailingSlash: 'always',
});
