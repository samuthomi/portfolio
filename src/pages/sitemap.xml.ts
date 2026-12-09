import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { publishedArticles } from '../lib/writing';
export const GET: APIRoute = async ({ site }) => {
  const studies = await getCollection('caseStudies', ({ data }) => !data.noindex);
  const articles = await publishedArticles();
  const paths = ['/', '/resume', '/contact', '/writing', ...studies.map(s => '/' + s.data.slug), ...articles.map(a => '/writing/' + a.data.slug)];
  const urls = paths.map(path => '<url><loc>' + new URL(path, site).href.replace(/&/g, '&amp;') + '</loc></url>').join('');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + '</urlset>', { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
