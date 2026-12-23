import { defineConfig } from 'astro/config';

export default defineConfig({
    site: 'https://lowerwater.ca',
    // Keep the existing addresses: /property-983-queen-st-e.html
    build: { format: 'file' },
    // Load the next page while the visitor is still pointing at its link
    prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
