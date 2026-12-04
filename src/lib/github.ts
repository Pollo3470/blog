/**
 * 构建期读取 GitHub 仓库数据。网络失败、限流或超时一律返回 undefined，
 * 页面就不显示对应数字，构建不会因此失败。设置 GITHUB_TOKEN 可提高限额。
 */
export interface RepoInfo {
  stars: number;
  forks: number;
  license?: string;
  release?: string;
}

const cache = new Map<string, Promise<RepoInfo | undefined>>();

export function repoInfo(repo: string): Promise<RepoInfo | undefined> {
  if (!cache.has(repo)) cache.set(repo, fetchRepo(repo));
  return cache.get(repo)!;
}

export async function repoStars(repo: string): Promise<number | undefined> {
  return (await repoInfo(repo))?.stars;
}

async function api<T>(path: string): Promise<T | undefined> {
  try {
    const token = process.env.GITHUB_TOKEN;
    const res = await fetch(`https://api.github.com/${path}`, {
      headers: { Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? ((await res.json()) as T) : undefined;
  } catch {
    return undefined;
  }
}

async function fetchRepo(repo: string): Promise<RepoInfo | undefined> {
  const [info, release] = await Promise.all([
    api<{ stargazers_count: number; forks_count: number; license?: { spdx_id?: string } | null }>(`repos/${repo}`),
    api<{ tag_name?: string }>(`repos/${repo}/releases/latest`),
  ]);
  if (!info) return undefined;
  const license = info.license?.spdx_id;
  return {
    stars: info.stargazers_count,
    forks: info.forks_count,
    license: license && license !== 'NOASSERTION' ? license : undefined,
    release: release?.tag_name,
  };
}

export function formatCount(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '')}k` : String(n);
}
