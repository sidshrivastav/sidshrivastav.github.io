import { getCollection, type CollectionEntry } from 'astro:content';

export const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

export function postInfo({ id, data }: CollectionEntry<'posts'>) {
  return {
    title: data.title,
    url: `/blog/${id}/`,
    date: data.date.toISOString().slice(0, 10),
    tags: [...new Set(data.tags)],
    excerpt: data.subtitle ?? data.excerpt,
  };
}

export async function allPosts() {
  return (await getCollection('posts')).map(postInfo).sort((a, b) => b.date.localeCompare(a.date));
}
