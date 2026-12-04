// 给正文代码块加语言标签与复制按钮。外层容器接管 pre 的外边距，所以不会产生布局位移。
for (const pre of document.querySelectorAll<HTMLPreElement>('.prose pre.astro-code')) {
  const wrap = document.createElement('div');
  wrap.className = 'code-block';
  pre.replaceWith(wrap);
  wrap.append(pre);

  const tools = document.createElement('div');
  tools.className = 'code-tools';
  const lang = pre.dataset.language;
  if (lang && lang !== 'plaintext' && lang !== 'text') {
    const label = document.createElement('span');
    label.className = 'code-lang';
    label.textContent = lang;
    tools.append(label);
  }
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'code-copy';
  btn.textContent = '复制';
  btn.setAttribute('aria-label', '复制代码');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.querySelector('code')?.innerText ?? pre.innerText);
      btn.textContent = '已复制';
      btn.dataset.copied = '';
    } catch {
      btn.textContent = '复制失败';
    }
    setTimeout(() => {
      btn.textContent = '复制';
      delete btn.dataset.copied;
    }, 1600);
  });
  tools.append(btn);
  wrap.append(tools);
}
