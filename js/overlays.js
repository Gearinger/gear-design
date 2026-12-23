  // 对话框
  const dialog = document.getElementById('delete-dialog');
  const deleteInput = document.getElementById('delete-confirm');
  const deleteButton = dialog.querySelector('[value="confirm"]');
  deleteInput.addEventListener('input', () => { deleteButton.disabled = deleteInput.value.trim() !== '官网首页改版'; });
  dialog.addEventListener('close', () => { deleteInput.value = ''; deleteButton.disabled = true; });
  document.getElementById('dialog-open').addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  // Toast 关闭
  document.querySelectorAll('.toast__close').forEach((btn) => {
    btn.addEventListener('click', () => btn.closest('.toast').remove());
  });

  // 命令面板：点击搜索或按 ⌘K / Ctrl+K
  const palette = document.getElementById('palette');
  const paletteInput = document.getElementById('palette-input');
  const paletteItems = [...document.querySelectorAll('[data-palette-item]')];
  const paletteEmpty = document.getElementById('palette-empty');

  function filterPalette() {
    const query = paletteInput.value.trim().toLowerCase();
    let visible = 0;
    paletteItems.forEach((item) => {
      const matched = !query || item.textContent.toLowerCase().includes(query);
      item.hidden = !matched;
      if (matched) visible += 1;
    });
    paletteEmpty.hidden = visible > 0;
  }

  function openPalette() {
    if (palette.open) return;
    paletteInput.value = '';
    filterPalette();
    palette.showModal();
    paletteInput.focus();
  }

  document.querySelector('.search').addEventListener('click', openPalette);

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openPalette();
    }
  });

  paletteInput.addEventListener('input', filterPalette);

  function navigatePalette(item) {
    const hash = item.getAttribute('href');
    palette.close();
    if (location.hash !== hash) location.hash = hash;
    // Let the hash router reveal the overview before moving focus to its target.
    window.setTimeout(() => {
      const heading = document.querySelector(hash)?.querySelector('h2');
      if (heading) { heading.tabIndex = -1; heading.focus(); }
    }, 0);
  }

  paletteInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const first = paletteItems.find((item) => !item.hidden);
    if (!first) return;
    event.preventDefault();
    navigatePalette(first);
  });

  paletteItems.forEach((item) => item.addEventListener('click', (event) => {
    event.preventDefault();
    navigatePalette(item);
  }));

  palette.addEventListener('click', (event) => {
    if (event.target === palette) palette.close();
  });

  // 浮层通知：右下角出现，4 秒后自动移除
  const toasts = document.getElementById('toasts');
  const toastTrigger = document.getElementById('toast-trigger');

  toastTrigger.addEventListener('click', () => {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span class="toast__dot" aria-hidden="true"></span>
      <div class="toast__text"><strong>已发布到生产环境</strong>版本 v2.4.2 · 刚刚</div>
      <button class="toast__close" type="button" aria-label="关闭通知">
        <span class="icon icon-i-x" aria-hidden="true"></span>
      </button>
    `;
    toast.querySelector('.toast__close').addEventListener('click', () => toast.remove());
    toasts.append(toast);
    setTimeout(() => toast.remove(), 4000);
  });

  // 菜单键盘导航：↑↓ / Home / End / Esc
  document.querySelectorAll('.menu[role="menu"]:not(.theme-menu__panel)').forEach((menu) => {
    const items = [...menu.querySelectorAll('[role="menuitem"]')];
    items.forEach((item, index) => {
      item.tabIndex = index === 0 ? 0 : -1;
    });

    menu.addEventListener('keydown', (event) => {
      const current = items.indexOf(document.activeElement);
      if (current === -1) return;

      const moveTo = (next) => {
        event.preventDefault();
        items[current].tabIndex = -1;
        items[next].tabIndex = 0;
        items[next].focus();
      };

      if (event.key === 'ArrowDown') moveTo((current + 1) % items.length);
      else if (event.key === 'ArrowUp') moveTo((current - 1 + items.length) % items.length);
      else if (event.key === 'Home') moveTo(0);
      else if (event.key === 'End') moveTo(items.length - 1);
      else if (event.key === 'Escape') {
        event.preventDefault();
        document.activeElement.blur();
      }
    });
  });

  // 标签页：点击与 ←→ / Home / End 切换
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];

    const select = (index, focus = true) => {
      tabs.forEach((tab, i) => {
        const active = i === index;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
      if (list.getAttribute('aria-label') === '登录方式') {
        const registering = tabs[index].id === 'lg-tab-reg';
        document.getElementById('auth-title').textContent = registering ? '创建账号' : '欢迎回来';
        document.getElementById('auth-sub').textContent = registering ? '创建账号，开始使用 Gear Design 工作台' : '登录 Gear Design 工作台，继续管理你的项目与流程';
      }
      if (focus) tabs[index].focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index, false));
      tab.addEventListener('keydown', (event) => {
        const keys = {
          ArrowRight: (index + 1) % tabs.length,
          ArrowLeft: (index - 1 + tabs.length) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select(keys[event.key]);
      });
    });
  });

  // 分页：上一页 / 下一页与页码切换，同步 aria-current 与禁用态
  document.querySelectorAll('.pager').forEach((pager) => {
    const pages = [...pager.querySelectorAll('[data-page]')];
    const prev = pager.querySelector('[data-dir="prev"]');
    const next = pager.querySelector('[data-dir="next"]');
    const status = pager.parentElement.querySelector('[role="status"]');
    if (!pages.length || !prev || !next) return;
    const total = Number(pages[pages.length - 1].dataset.page);
    let current = Number(pages.find((button) => button.getAttribute('aria-current') === 'page')?.dataset.page || 1);
    // Replace abbreviated page numbers with a compact sliding window so adjacent navigation never skips a page.
    pager.querySelectorAll('[data-page], .pager__gap').forEach((element) => element.remove());
    const numbers = document.createElement('span');
    numbers.className = 'pager__numbers';
    pager.insertBefore(numbers, next);
    const setPage = (value) => {
      current = Math.max(1, Math.min(total, value));
      const selected = new Set([1, total]);
      for (let i = Math.max(1, current - 1); i <= Math.min(total, current + 1); i++) selected.add(i);
      const values = [...selected].sort((a, b) => a - b);
      numbers.replaceChildren();
      values.forEach((page, i) => {
        if (i && page - values[i - 1] > 1) {
          const gap = document.createElement('span');
          gap.className = 'pager__gap'; gap.setAttribute('aria-hidden', 'true'); gap.textContent = '…'; numbers.append(gap);
        }
        const button = document.createElement('button');
        button.type = 'button'; button.className = 'pager__btn'; button.dataset.page = page;
        button.textContent = page; button.setAttribute('aria-label', `第 ${page} 页`);
        if (page === current) button.setAttribute('aria-current', 'page');
        button.addEventListener('click', () => { setPage(page); numbers.querySelector(`[data-page="${page}"]`)?.focus(); });
        numbers.append(button);
      });
      prev.disabled = current === 1;
      next.disabled = current === total;
      if (status) status.textContent = `示例第 ${current} 页，共 ${total} 页`;
    };
    prev.addEventListener('click', () => setPage(current - 1));
    next.addEventListener('click', () => setPage(current + 1));
    setPage(current);
  });

  document.querySelectorAll('[data-tab-target]').forEach((button) => {
    button.addEventListener('click', () => document.getElementById(button.dataset.tabTarget)?.click());
  });

