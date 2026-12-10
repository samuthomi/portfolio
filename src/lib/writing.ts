import { getCollection, type CollectionEntry } from 'astro:content';

export type Article = CollectionEntry<'writing'>;

export async function publishedArticles() {
  const now = Date.now();
  const entries = await getCollection('writing', ({ data }) =>
    !data.draft && !!data.publishedAt && data.publishedAt.getTime() <= now
  );
  for (const article of entries) {
    if (!article.body?.trim()) throw new Error(`Published article has no body: ${article.data.slug}`);
  }
  if (new Set(entries.map(a => a.data.slug)).size !== entries.length) throw new Error('Duplicate published writing slugs');
  return entries.sort((a, b) => b.data.publishedAt!.getTime() - a.data.publishedAt!.getTime());
}

export function readingTime(article: Article) {
  const plain = (article.body ?? '').replace(/^import .*$/gm, '')
    .replace(/<[^>]*>/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
  const words = plain.match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(words / 225));
}

export const formatDate = (date: Date) => new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
}).format(date);

/** Show drafts for local review and the designated Cloudflare feature preview only. */
export function isWritingPreview() {
  return import.meta.env.DEV || (
    process.env.CF_PAGES === '1' && process.env.CF_PAGES_BRANCH === 'feature/writing-section'
  );
}
export async function visibleArticles() {
  return isWritingPreview() ? (await getCollection('writing')).sort((a, b) =>
    (b.data.publishedAt?.getTime() ?? 0) - (a.data.publishedAt?.getTime() ?? 0)
  ) : publishedArticles();
}
