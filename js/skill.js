  // Gear Design Skill：渲染说明、复制与下载 SKILL.md
  const skillPre = document.getElementById('skill-pre');
  const skillSource = document.getElementById('skill-doc-src');

  if (skillPre && skillSource) {
    const skillDoc = skillSource.textContent.trim();
    skillPre.textContent = skillDoc;

    const skillCopy = document.getElementById('skill-copy');
    const skillCopyLabel = document.getElementById('skill-copy-label');

    skillCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(skillDoc);
        skillCopyLabel.textContent = '已复制';
      } catch {
        skillCopyLabel.textContent = '复制失败';
      }
      setTimeout(() => { skillCopyLabel.textContent = '复制'; }, 1600);
    });

    const skillDownload = document.getElementById('skill-download');
    skillDownload.addEventListener('click', () => {
      const blob = new Blob([skillDoc], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'SKILL.md';
      document.body.append(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

