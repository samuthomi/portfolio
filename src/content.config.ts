import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const metric = z.object({ number: z.string(), label: z.string() });

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/case-studies' }),
  schema: z.object({
    // Must equal the old filename stem, because it is the public URL.
    slug: z.string().regex(/^case-study-[a-z0-9-]+$/),
    title: z.string(),
    pageTitle: z.string(),
    description: z.string(),
    subtitle: z.string().optional(),
    // Shown when the link is shared. The image is /images/og/<slug>.jpg (1200x630).
    previewDescription: z.string().optional(),
    year: z.number().int(),
    order: z.number(),
    listed: z.boolean(),
    noindex: z.boolean().default(false),
    metrics: z.array(metric).optional(),
    meta: z.object({
      team: z.string(),
      timeline: z.string().optional(),
      role: z.string(),
    }),
    cover: z
      .object({
        src: z.string(),
        width: z.number(),
        height: z.number(),
        mobileSrc: z.string().optional(),
        mobileWidth: z.number().optional(),
        mobileHeight: z.number().optional(),
        alt: z.string(),
      })
      .optional(),
    card: z
      .object({ thumb: z.string(), thumbAlt: z.string(), text: z.string(), result: z.string() })
      .optional(),
    moreWork: z.array(z.string().regex(/^case-study-[a-z0-9-]+$/)),
  }),
});

const writing = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/writing' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
    draft: z.boolean().default(true),
    cover: z.object({
      staticSrc: z.string(),
      mobileStaticSrc: z.string().optional(),
      animatedSrc: z.string().optional(),
      mobileAnimatedSrc: z.string().optional(),
      durationMs: z.number().int().positive().optional(),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      alt: z.string(),
    }).optional(),
    thumbnail: z.string().optional(),
    previewImage: z.string().optional(),
    previewDescription: z.string().optional(),
  }).refine(data => data.draft || !!data.publishedAt, {
    message: 'Published articles need their actual publication date',
    path: ['publishedAt'],
  }).refine(data => !data.cover?.animatedSrc || !!data.cover.durationMs, {
    message: 'Animated covers require the duration of one cycle',
    path: ['cover', 'durationMs'],
  }),
});

export const collections = { caseStudies, writing };
