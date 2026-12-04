export const SITE = {
  url: 'https://blog.pollochen.com',
  title: 'Pollo',
  description: 'Pollo 的技术博客：AI Agent、开源项目与折腾记录。',
  lang: 'zh-CN',
  author: 'Pollo',
  github: 'https://github.com/Pollo3470',
  avatar: 'https://pic.pollochen.com/picgo/2026/01/6e2212e169a2c43f51f04a1fa4937675.png',
} as const;

export const NAV = [
  { href: '/', label: '文章' },
  { href: '/projects', label: '项目' },
  { href: '/about', label: '关于' },
] as const;

export const SERIES: Record<string, { title: string; description: string }> = {
  'vps-xray': {
    title: 'VPS 节点搭建系列教程',
    description: '从 VPS 初始化到 Nginx Stream SNI 分流，一步步搭建 VLESS+Vision+Reality 节点。',
  },
};

/** Giscus 评论（GitHub Discussions）。repoId 为空时不渲染评论区。 */
export const GISCUS = {
  repo: 'Pollo3470/blog',
  repoId: 'R_kgDOWG71QQ',
  // Announcements 类别只有维护者与 giscus 能新建讨论，访客无法绕过页面直接开帖。
  category: 'Announcements',
  categoryId: 'DIC_kwDOWG71Qc4DMqUc',
} as const;
