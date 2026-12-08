import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import type { Category } from './blog';

function posts(category: Category) {
  return defineCollection({
    loader: glob({ pattern: '*.md', base: `./src/content/posts/${category}` }),
    schema: z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
    }),
  });
}

export const collections = {
  personal: posts('personal'),
  technical: posts('technical'),
};
