import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { slug } from 'github-slugger';

const posts = defineCollection({
  loader: glob({
    pattern: ['*.md', '{personal,technical}/*.md'],
    base: './src/content/posts',
    // Keep the old path prefix for posts already published in a legacy folder.
    generateId: ({ entry, data }) => {
      const parts = entry.split('/');
      const filename = parts.pop()!;
      const id = data.slug ? String(data.slug) : slug(filename.slice(0, -3));
      return [...parts, id].join('/');
    },
  }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    toc: z.boolean().default(false),
    date: z.coerce.date().optional(),
    tags: z.array(z.string().trim().min(1).refine((tag) => !tag.includes(','))).default([]),
    excerpt: z.string().optional(),
    pubDate: z.coerce.date().optional(),
    description: z.string().optional(),
  }).transform(({ date, pubDate, excerpt, description, ...post }, context) => {
    const published = date ?? pubDate;
    const summary = excerpt ?? description;
    if (!published || summary === undefined) {
      context.addIssue({ code: 'custom', message: 'Posts need a date and an excerpt.' });
      return z.NEVER;
    }
    return { ...post, date: published, excerpt: summary };
  }),
});

export const collections = { posts };
