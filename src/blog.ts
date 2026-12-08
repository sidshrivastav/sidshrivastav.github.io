export const categories = {
  personal: { title: 'Personal', description: 'Reflections and notes from everyday life.' },
  technical: { title: 'Technical', description: 'Programming notes and lessons from building software.' },
};

export type Category = keyof typeof categories;

export function categoryUrl(category: Category) {
  return `/blog/${category}/`;
}
