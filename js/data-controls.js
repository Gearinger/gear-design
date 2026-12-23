  // 表格排序：点击表头在升序 / 降序之间切换
  document.querySelectorAll('[data-sort-table]').forEach((table) => {
    const headers = [...table.querySelectorAll('th[data-sort]')];

    headers.forEach((th) => {
      th.querySelector('.table__sort').addEventListener('click', () => {
        const ascending = th.getAttribute('aria-sort') !== 'ascending';
        headers.forEach((other) => other.removeAttribute('aria-sort'));
        th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');

        const index = [...th.parentElement.children].indexOf(th);
        const numeric = th.dataset.sort === 'num';
        const rows = [...table.tBodies[0].rows];

        rows.sort((a, b) => {
          const read = (row) => row.cells[index].dataset.value ?? row.cells[index].textContent.trim();
          const order = numeric
            ? Number(read(a)) - Number(read(b))
            : String(read(a)).localeCompare(String(read(b)), 'zh-Hans-CN');
          return ascending ? order : -order;
        });

        rows.forEach((row) => table.tBodies[0].append(row));
      });
    });
  });

  // 表格筛选：单选 chip 过滤行并回显条数
  document.querySelectorAll('[data-filter-bar]').forEach((bar) => {
    const table = document.getElementById(bar.dataset.filterBar);
    const chips = [...bar.querySelectorAll('.chip')];
    const count = bar.querySelector('.filter-bar__count');
    const rows = [...table.tBodies[0].rows];

    const apply = (value) => {
      let visible = 0;
      rows.forEach((row) => {
        const matched = value === 'all' || row.dataset.filter === value;
        row.hidden = !matched;
        if (matched) visible += 1;
      });
      if (count) count.textContent = `显示 ${visible} / ${rows.length} 条`;
    };

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
        apply(chip.dataset.filter);
      });
    });

    apply('all');
  });

  // 日期区间：快捷选项写入开始 / 结束日期
  const rangeStart = document.getElementById('range-start');
  const rangeEnd = document.getElementById('range-end');
  const rangeChips = [...document.querySelectorAll('[data-range]')];

  if (rangeStart && rangeEnd) {
    const isoDate = (offset) => {
      const date = new Date();
      date.setDate(date.getDate() + offset);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    rangeChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        rangeChips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
        rangeStart.value = isoDate(-Number(chip.dataset.range));
        rangeEnd.value = isoDate(0);
      });
    });
  }

  // 树形：点击展开 / 选中，方向键导航
  const tree = document.getElementById('demo-tree');

  if (tree) {
    const treeItems = () => [...tree.querySelectorAll('[role="treeitem"]')];
    const visibleTreeItems = () => treeItems().filter((item) => item.offsetParent !== null);

    const selectTreeItem = (item) => {
      treeItems().forEach((other) => {
        other.setAttribute('aria-selected', String(other === item));
        other.tabIndex = other === item ? 0 : -1;
      });
      item.focus();
    };

    tree.addEventListener('click', (event) => {
      const item = event.target.closest('[role="treeitem"]');
      if (!item) return;
      if (item.hasAttribute('aria-expanded')) {
        item.setAttribute('aria-expanded', String(item.getAttribute('aria-expanded') !== 'true'));
      }
      selectTreeItem(item);
    });

    tree.addEventListener('keydown', (event) => {
      const item = event.target.closest('[role="treeitem"]');
      if (!item) return;

      const list = visibleTreeItems();
      const index = list.indexOf(item);
      const hasChildren = item.hasAttribute('aria-expanded');
      const expanded = item.getAttribute('aria-expanded') === 'true';
      let target = null;

      if (event.key === 'Home') target = list[0];
      else if (event.key === 'End') target = list[list.length - 1];
      else if (event.key === 'ArrowDown') target = list[Math.min(index + 1, list.length - 1)];
      else if (event.key === 'ArrowUp') target = list[Math.max(index - 1, 0)];
      else if (event.key === 'ArrowRight' && hasChildren) {
        if (expanded) target = list[index + 1] ?? null;
        else item.setAttribute('aria-expanded', 'true');
      } else if (event.key === 'ArrowLeft') {
        if (hasChildren && expanded) item.setAttribute('aria-expanded', 'false');
        else target = item.parentElement.closest('[role="treeitem"]');
      } else if (event.key === 'Enter' || event.key === ' ') {
        selectTreeItem(item);
        event.preventDefault();
        return;
      } else {
        return;
      }

      event.preventDefault();
      if (target) selectTreeItem(target);
    });
  }

  // 穿梭框：把勾选项搬到另一侧并更新计数
  const transferLeft = document.getElementById('transfer-left');
  const transferRight = document.getElementById('transfer-right');

  if (transferLeft && transferRight) {
    const leftCount = document.getElementById('transfer-left-count');
    const rightCount = document.getElementById('transfer-right-count');

    const syncTransfer = () => {
      leftCount.textContent = String(transferLeft.querySelectorAll('.transfer__item').length);
      rightCount.textContent = String(transferRight.querySelectorAll('.transfer__item').length);
    };

    const moveItems = (from, to) => {
      [...from.querySelectorAll('input:checked')].forEach((input) => {
        input.checked = false;
        to.append(input.closest('.transfer__item'));
      });
      syncTransfer();
    };

    document.getElementById('transfer-to-right').addEventListener('click', () => moveItems(transferLeft, transferRight));
    document.getElementById('transfer-to-left').addEventListener('click', () => moveItems(transferRight, transferLeft));
    syncTransfer();
  }

  // 通知中心：点开即已读，全部已读后隐藏未读数
  const inbox = document.getElementById('inbox-panel');

  if (inbox) {
    const inboxItems = [...inbox.querySelectorAll('.inbox__item')];
    const inboxCount = document.getElementById('inbox-count');

    const syncInbox = () => {
      const unread = inboxItems.filter((item) => !item.classList.contains('is-read')).length;
      inboxItems.forEach((item) => { item.querySelector('.inbox__state').textContent = item.classList.contains('is-read') ? '已读' : '未读'; });
      document.getElementById('inbox-announcement').textContent = unread ? `${unread} 条未读通知` : '没有未读通知';
      inboxCount.textContent = String(unread);
      inboxCount.hidden = unread === 0;
    };

    inboxItems.forEach((item) => {
      item.addEventListener('click', () => {
        item.classList.add('is-read');
        syncInbox();
      });
    });

    document.getElementById('inbox-read-all').addEventListener('click', () => {
      inboxItems.forEach((item) => item.classList.add('is-read'));
      syncInbox();
    });

    syncInbox();
  }

  // 代码片段：复制后短暂回显
  const codeCopy = document.getElementById('code-copy');

  if (codeCopy) {
    const codeCopyLabel = document.getElementById('code-copy-label');
    const codeSource = document.querySelector('.code__pre');

    codeCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(codeSource.innerText);
        codeCopyLabel.textContent = '已复制';
      } catch {
        codeCopyLabel.textContent = '复制失败';
      }
      setTimeout(() => { codeCopyLabel.textContent = '复制'; }, 1600);
    });
  }

