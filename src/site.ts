export const SITE = {
  url: 'https://blog.pollochen.com',
  title: 'Pollo',
  description: 'Pollo 的个人技术博客，收录工程笔记与开源项目。',
  lang: 'zh-CN',
  author: 'Pollo',
  github: 'https://github.com/Pollo3470',
  x: 'https://x.com/Pollo3470',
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
    description:
      '覆盖 VPS 初始化、Xray（VLESS+Vision+Reality）、SmartDNS、Cloudflare DNS、acme.sh 证书、Nginx 反向代理与 Stream SNI 分流。',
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
