import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
const GROUP_RANK = { featured: 0, contribution: 1, work: 2 } as const;

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort(
    (a, b) =>
      GROUP_RANK[a.data.group] - GROUP_RANK[b.data.group] ||
      a.data.order - b.data.order ||
      a.data.name.localeCompare(b.data.name),
  );
}
