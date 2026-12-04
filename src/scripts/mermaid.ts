// 只在页面存在 mermaid 代码块时才加载 mermaid，并随深浅色主题重新渲染。
const blocks = [...document.querySelectorAll<HTMLElement>('pre > code.language-mermaid')];

if (blocks.length) {
  const sources = blocks.map((code) => code.textContent ?? '');
  const hosts = blocks.map((code) => {
    const host = document.createElement('div');
    host.className = 'mermaid-diagram';
    code.parentElement!.replaceWith(host);
    return host;
  });

  const render = async () => {
    const { default: mermaid } = await import('mermaid');
    const dark = document.documentElement.classList.contains('dark');
    const font = getComputedStyle(document.body).fontFamily;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      // 时序图消息文字长，按原始尺寸渲染并允许横向滚动，避免被缩到看不清。
      sequence: { useMaxWidth: false, actorMargin: 30, messageFontSize: 13, actorFontSize: 13, noteFontSize: 13 },
      theme: 'base',
      themeVariables: dark
        ? {
            darkMode: true,
            fontFamily: font,
            background: '#161618',
            primaryColor: '#1d1d21',
            primaryBorderColor: '#3a3a40',
            primaryTextColor: '#e8e8ea',
            secondaryColor: '#1a1a1d',
            tertiaryColor: '#151518',
            lineColor: '#7a7a82',
            textColor: '#e8e8ea',
            clusterBkg: '#151518',
            clusterBorder: '#2a2a2e',
            edgeLabelBackground: '#161618',
            actorBkg: '#1d1d21',
            actorBorder: '#3a3a40',
            actorTextColor: '#e8e8ea',
            signalColor: '#b5b5bc',
            signalTextColor: '#e8e8ea',
            noteBkgColor: '#1a1a1d',
            noteTextColor: '#e8e8ea',
            noteBorderColor: '#3a3a40',
          }
        : {
            fontFamily: font,
            background: '#ffffff',
            primaryColor: '#f2f2ef',
            primaryBorderColor: '#c9c9c4',
            primaryTextColor: '#1c1c1e',
            secondaryColor: '#f6f6f3',
            tertiaryColor: '#fbfbfa',
            lineColor: '#8a8a90',
            textColor: '#1c1c1e',
            clusterBkg: '#fbfbfa',
            clusterBorder: '#e0e0dc',
            edgeLabelBackground: '#ffffff',
            actorBkg: '#f2f2ef',
            actorBorder: '#c9c9c4',
            actorTextColor: '#1c1c1e',
            signalColor: '#55555b',
            signalTextColor: '#1c1c1e',
            noteBkgColor: '#f6f6f3',
            noteTextColor: '#1c1c1e',
            noteBorderColor: '#c9c9c4',
          },
    });
    for (const [i, host] of hosts.entries()) {
      try {
        const { svg } = await mermaid.render(`mermaid-${i}-${Date.now()}`, sources[i]!);
        host.innerHTML = svg;
      } catch (err) {
        host.textContent = sources[i]!;
        console.error('mermaid render failed', err);
      }
    }
  };

  render();
  window.addEventListener('themechange', render);
}
