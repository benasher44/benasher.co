// @ts-check
import { defineConfig } from 'astro/config';
import { SITE_URL } from './src/lib/site';

// https://astro.build/config
export default defineConfig({
  site: SITE_URL,
  // CSP is emitted as a <meta> tag with auto-generated hashes for the inline
  // theme scripts and for Astro's own styles. script-src/style-src are managed
  // by Astro; `directives` covers everything else.
  security: {
    csp: {
      // Shiki emits one style *attribute* per token (206 on a code-heavy post),
      // so style-src-attr needs 'unsafe-inline' or every code block loses its
      // colors and the overflow-x:auto scroller. Scoping it to `attribute`
      // keeps inline <style> elements restricted to 'self' + Astro's hashes,
      // and script-src stays hash-locked either way.
      styleDirective: {
        resources: [{ resource: "'unsafe-inline'", kind: 'attribute' }],
      },
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "base-uri 'self'",
        "form-action 'self'",
        "object-src 'none'",
      ],
    },
  },
  build: {
    format: 'directory',
  },
  markdown: {
    // code blocks stay dark in both page themes (see main.css: pre background);
    // high-contrast variant keeps even comment grays WCAG-AA on near-black.
    // themes + defaultColor:false make shiki emit --shiki-* css variables
    // instead of inline colors/background — main.css needs no !important.
    shikiConfig: {
      themes: {
        light: 'github-dark-high-contrast',
        dark: 'github-dark-high-contrast',
      },
      defaultColor: false,
    },
  },
});
