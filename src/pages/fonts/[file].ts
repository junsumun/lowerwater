import type { APIRoute } from 'astro';
import { koreanFont, koreanFontUrl } from '../../data/korean-font';

export const getStaticPaths = async () => [{ params: { file: (await koreanFontUrl).split('/').pop() } }];

export const GET: APIRoute = async () =>
    new Response(new Uint8Array(await koreanFont), { headers: { 'Content-Type': 'font/woff2' } });
