import { getCollection } from 'astro:content';
import type { CollectionEntry } from 'astro:content';

// Tags carry slashes and dots ('kotlin/native', 'uikit'), so the row on the
// post and the route have to agree on one canonical URL form.
export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface TagPage {
  tag: string;
  slug: string;
  posts: CollectionEntry<'blog'>[];
}

// One page per tag, alphabetical by tag, posts newest first.
export async function tagPages(): Promise<TagPage[]> {
  const posts = await getCollection('blog');
  const bySlug = new Map<string, TagPage>();

  for (const post of posts) {
    for (const tag of post.data.tags ?? []) {
      const slug = tagSlug(tag);
      if (!slug) continue;
      const entry = bySlug.get(slug) ?? { tag, slug, posts: [] };
      entry.posts.push(post);
      bySlug.set(slug, entry);
    }
  }

  const pages = [...bySlug.values()];
  for (const page of pages) {
    page.posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
  }
  return pages.sort((a, b) => a.tag.localeCompare(b.tag));
}
