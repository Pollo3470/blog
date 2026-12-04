import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
const GROUP_RANK = { featured: 0, contribution: 1, work: 2 } as const;

/** 按分区 → order 升序 排列（分区顺序：主项目、上游贡献、其他作品）。 */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects');
  return all.sort(
    (a, b) =>
      GROUP_RANK[a.data.group] - GROUP_RANK[b.data.group] ||
      a.data.order - b.data.order ||
      a.data.name.localeCompare(b.data.name),
  );
}
