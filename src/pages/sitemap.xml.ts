import type { APIRoute } from 'astro';
import { properties, propertyPath } from '../data/properties';

export const GET: APIRoute = ({ site }) => {
    const pages = [{ path: '/', priority: '1.0' }, ...properties.map(p => ({ path: propertyPath(p), priority: '0.8' }))];
    const urls = pages.map(
        ({ path, priority }) =>
            `    <url>\n        <loc>${new URL(path, site)}</loc>\n        <changefreq>monthly</changefreq>\n        <priority>${priority}</priority>\n    </url>`,
    );
    return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
        { headers: { 'Content-Type': 'application/xml' } },
    );
};
